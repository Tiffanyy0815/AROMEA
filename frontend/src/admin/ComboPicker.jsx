import { useId, useRef, useEffect } from 'react'
import { INPUT, formatMoney, nuevaClave } from './adminData.js'

const nuevaFila = () => ({ key: nuevaClave(), nombre: '', cantidad: 1, producto: '' })
const normalizar = (s) => s.trim().toLowerCase()

// Lo que trae un combo: una fila por producto con nombre y cantidad. Si el nombre coincide con
// un producto de la tienda (se sugiere al escribir), queda enlazado a él.
// value: [{ key, nombre, cantidad, producto }]
export default function ComboPicker({ productos, value, onChange }) {
  const listId = useId()
  const lastInput = useRef(null)
  const focusNueva = useRef(false)

  // Al pulsar "Agregar producto" se enfoca la fila nueva
  useEffect(() => {
    if (focusNueva.current) {
      lastInput.current?.focus()
      focusNueva.current = false
    }
  }, [value.length])

  const porNombre = new Map(productos.map((p) => [normalizar(p.nombre), p]))
  const porId = new Map(productos.map((p) => [p.id, p]))

  const update = (key, cambios) => onChange(value.map((c) => (c.key === key ? { ...c, ...cambios } : c)))

  const setNombre = (key, nombre) => {
    const enlazado = porNombre.get(normalizar(nombre))
    update(key, { nombre, producto: enlazado?.id ?? '' })
  }

  const agregar = () => {
    focusNueva.current = true
    onChange([...value, nuevaFila()])
  }

  const quitar = (key) => onChange(value.filter((c) => c.key !== key))

  const enlazados = value.filter((c) => c.producto && porId.has(c.producto))
  const todosEnlazados = value.length > 0 && enlazados.length === value.length
  const sumaSeparado = enlazados.reduce((s, c) => s + porId.get(c.producto).precio * (Number(c.cantidad) || 1), 0)

  return (
    <div>
      <p className="mb-1 text-sm font-semibold">Productos que lleva el combo</p>
      <p className="mb-3 text-xs text-[#6D6877]">
        Se muestran al abrir el combo en la tienda. Si el producto también se vende suelto, elígelo de la lista al escribir.
      </p>

      {value.length > 0 && (
        <ul className="mb-3 space-y-2">
          {value.map((c, i) => {
            const enlazado = c.producto ? porId.get(c.producto) : null
            return (
              <li key={c.key} className="rounded-lg border border-[#E6DAD3] p-2.5">
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`${listId}-n-${c.key}`}>Producto {i + 1}</label>
                  <input
                    id={`${listId}-n-${c.key}`}
                    ref={i === value.length - 1 ? lastInput : undefined}
                    list={listId}
                    value={c.nombre}
                    onChange={(e) => setNombre(c.key, e.target.value)}
                    placeholder="Ej. Loción corporal 236 ml"
                    className={`${INPUT} flex-1`}
                  />
                  <label className="sr-only" htmlFor={`${listId}-q-${c.key}`}>Cantidad del producto {i + 1}</label>
                  <input
                    id={`${listId}-q-${c.key}`}
                    type="number"
                    min="1"
                    max="99"
                    step="1"
                    value={c.cantidad}
                    onChange={(e) => update(c.key, { cantidad: e.target.value })}
                    className={`${INPUT} w-16 text-center`}
                    title="Cantidad"
                  />
                  <button
                    type="button"
                    onClick={() => quitar(c.key)}
                    aria-label={`Quitar producto ${i + 1} del combo`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-lg text-[#8A3B22] hover:bg-[#FFF4EE]"
                  >
                    ×
                  </button>
                </div>
                {enlazado && (
                  <p className="mt-1.5 text-xs text-[#1F5A33]">
                    ✓ Enlazado a la tienda · {formatMoney(enlazado.precio)}
                    {!enlazado.activo && <span className="text-[#8A8590]"> (oculto en la tienda)</span>}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <datalist id={listId}>
        {productos.map((p) => (
          <option key={p.id} value={p.nombre} />
        ))}
      </datalist>

      <button
        type="button"
        onClick={agregar}
        className="rounded-lg border border-dashed border-[#FDAB8F] px-4 py-2.5 text-sm font-semibold text-[#2E2A3B] transition hover:bg-[#FFF4EE]"
      >
        + Agregar producto
      </button>

      {todosEnlazados && (
        <p className="mt-2 text-xs text-[#6D6877]">Por separado costarían {formatMoney(sumaSeparado)}.</p>
      )}
    </div>
  )
}
