import { useCallback, useEffect, useRef, useState } from 'react'
import { BTN, INPUT, esCombo } from './adminData.js'
import ImagePicker from './ImagePicker.jsx'
import ComboPicker from './ComboPicker.jsx'

const VACIO = { ref: '', nombre: '', marca: '', categoria: '', precio: '', stock: '', descripcion: '', imagen: '', componentes: [], activo: true }

function Field({ label, htmlFor, error, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-[#8A3B22]">{error}</p>}
    </div>
  )
}

export default function ProductModal({ producto, productos = [], categorias, onSave, onClose, onUpload, onDiscardUploads }) {
  const [form, setForm] = useState(producto ?? { ...VACIO, categoria: categorias[0]?.id ?? '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [apiError, setApiError] = useState('')
  // Fotos subidas mientras el formulario está abierto: las que no se usen se descartan al cerrar
  const sessionUploads = useRef([])

  const upload = async (blob) => {
    const url = await onUpload(blob)
    sessionUploads.current.push(url)
    return url
  }

  const cancel = useCallback(() => {
    onDiscardUploads(sessionUploads.current)
    onClose()
  }, [onClose, onDiscardUploads])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && cancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cancel])

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!form.nombre.trim()) next.nombre = 'Escribe el nombre del producto.'
    if (!form.categoria) next.categoria = 'Elige una categoría.'
    if (form.precio === '' || !(Number(form.precio) >= 1)) next.precio = 'Indica un precio de al menos RD$1.'
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock)))
      next.stock = 'Indica las unidades disponibles (número entero).'
    if (esCombo(form.categoria)) {
      const filas = (form.componentes ?? []).filter((c) => c.nombre.trim() || c.producto)
      const cantidadMala = filas.some((c) => {
        const n = Number(c.cantidad)
        return !Number.isInteger(n) || n < 1 || n > 99
      })
      if (cantidadMala) next.componentes = 'La cantidad de cada producto debe ser un número entero entre 1 y 99.'
    }
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    setApiError('')
    try {
      await onSave({ ...form, nombre: form.nombre.trim(), precio: Number(form.precio), stock: Number(form.stock) })
      onDiscardUploads(sessionUploads.current.filter((url) => url !== form.imagen))
    } catch (err) {
      setApiError(err.message || 'No se pudo guardar el producto.')
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E2A3B]/30 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && cancel()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="producto-titulo"
        onSubmit={submit}
        noValidate
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-[2rem] bg-white p-6 shadow-[0_30px_80px_-20px_rgba(143,226,253,0.8)] sm:p-8"
      >
        <h2 id="producto-titulo" className="text-2xl font-extrabold">
          {producto ? 'Editar producto' : 'Nuevo producto'}
        </h2>

        <Field label="Nombre" htmlFor="p-nombre" error={errors.nombre}>
          <input id="p-nombre" autoFocus value={form.nombre} onChange={set('nombre')} placeholder="Ej. Vela Aromática Alba" className={INPUT} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Marca" htmlFor="p-marca">
            <input id="p-marca" value={form.marca} onChange={set('marca')} className={INPUT} />
          </Field>
          <Field label="Referencia" htmlFor="p-ref">
            <input id="p-ref" value={form.ref} onChange={set('ref')} placeholder="Opcional, única" className={INPUT} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Categoría" htmlFor="p-cat" error={errors.categoria}>
            <select id="p-cat" value={form.categoria} onChange={set('categoria')} className={INPUT}>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Precio (RD$)" htmlFor="p-precio" error={errors.precio}>
            <input id="p-precio" type="number" min="1" step="0.01" value={form.precio} onChange={set('precio')} className={INPUT} />
          </Field>
        </div>

        <Field label="Unidades en stock" htmlFor="p-stock" error={errors.stock}>
          <input id="p-stock" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} className={INPUT} />
        </Field>

        <Field label="Descripción" htmlFor="p-desc">
          <textarea
            id="p-desc"
            rows={6}
            value={form.descripcion}
            onChange={set('descripcion')}
            placeholder={'Se muestra al abrir el producto en la tienda. Ej.:\nNotas de salida: bergamota y pera.\nTamaño: 100 ml. Duración: 8 horas.'}
            className={INPUT}
          />
        </Field>

        {esCombo(form.categoria) && (
          <ComboPicker
            productos={productos.filter((p) => p.id !== producto?.id && !esCombo(p.categoria))}
            value={form.componentes ?? []}
            onChange={(componentes) => setForm((f) => ({ ...f, componentes }))}
          />
        )}
        {errors.componentes && <p className="-mt-2 text-xs text-[#8A3B22]">{errors.componentes}</p>}

        <ImagePicker
          value={form.imagen}
          onChange={(imagen) => setForm((f) => ({ ...f, imagen }))}
          onUpload={upload}
          onBusyChange={setUploading}
        />

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-[#6D6877]">
          <input type="checkbox" checked={form.activo} onChange={set('activo')} className="h-4 w-4 rounded accent-[#FDAB8F]" />
          Visible en la tienda
        </label>

        {apiError && (
          <p role="alert" className="rounded-xl bg-[#FFE7DF] px-4 py-3 text-sm text-[#8A3B22]">{apiError}</p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={cancel} className="rounded-2xl px-5 py-3 text-sm font-semibold text-[#6D6877] hover:bg-[#F7F3F1]">
            Cancelar
          </button>
          <button type="submit" disabled={saving || uploading} className={BTN}>
            {saving ? 'Guardando…' : uploading ? 'Subiendo imagen…' : producto ? 'Guardar cambios' : 'Agregar producto'}
          </button>
        </div>
      </form>
    </div>
  )
}
