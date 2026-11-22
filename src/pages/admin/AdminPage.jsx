import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminAuth } from '../../admin/AdminAuthContext.jsx';
import {
  ORDER_STATUSES,
  createProduct,
  deleteProduct,
  fetchAdminProducts,
  fetchCategories,
  fetchOrders,
  summarizeOrders,
  updateOrderStatus,
  updateProduct,
} from '../../admin/adminData.js';
import { formatPrice } from '../../utils/format.js';

const inputClass = 'w-full border border-stone-300 p-2 text-sm bg-white focus:border-brand-black outline-none';
const labelClass = 'block text-xs uppercase tracking-widest font-semibold text-stone-700 mb-1';
const btnDark =
  'bg-brand-black text-white px-4 py-2 text-xs uppercase tracking-widest font-semibold hover:bg-stone-800 transition-colors disabled:opacity-50';
const btnLight =
  'border border-brand-black px-4 py-2 text-xs uppercase tracking-widest font-semibold hover:bg-brand-black hover:text-white transition-colors';

export default function AdminPage() {
  const { admin, checking } = useAdminAuth();
  if (checking) return <Centered>Verificando sesión…</Centered>;
  return admin ? <Dashboard /> : <LoginForm />;
}

function Centered({ children }) {
  return <main className="min-h-screen flex items-center justify-center bg-brand-beige p-4">{children}</main>;
}

// ---------- login ----------

function LoginForm() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Centered>
      <form onSubmit={submit} className="bg-white border border-brand-sand p-8 w-full max-w-sm shadow-sm">
        <h1 className="font-serif text-2xl text-brand-black mb-1">Panel AROMÉA</h1>
        <p className="text-xs text-stone-500 mb-6">Acceso solo para administradores.</p>
        <label className={labelClass} htmlFor="adm-email">Correo</label>
        <input id="adm-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} mb-4`} />
        <label className={labelClass} htmlFor="adm-pass">Contraseña</label>
        <input id="adm-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} mb-4`} />
        {error && <p role="alert" className="text-xs text-red-600 mb-4">{error}</p>}
        <button type="submit" disabled={sending} className={`${btnDark} w-full py-3`}>
          {sending ? 'Entrando…' : 'Entrar'}
        </button>
        <Link to="/" className="block text-center text-xs text-stone-500 underline mt-4">Volver a la tienda</Link>
      </form>
    </Centered>
  );
}

// ---------- panel ----------

function Dashboard() {
  const { admin, logout } = useAdminAuth();
  const [tab, setTab] = useState('pedidos');

  return (
    <div className="min-h-screen bg-brand-beige">
      <header className="bg-white border-b border-brand-sand">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-serif text-xl text-brand-black">Panel AROMÉA</h1>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-stone-500">{admin.email}</span>
            <Link to="/" className="underline text-stone-600">Tienda</Link>
            <button onClick={logout} className="underline text-stone-600">Cerrar sesión</button>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 flex gap-6 text-xs uppercase tracking-widest">
          {[
            ['pedidos', 'Pedidos'],
            ['productos', 'Productos'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`pb-3 border-b-2 ${tab === id ? 'border-brand-black font-bold' : 'border-transparent text-stone-500'}`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">{tab === 'pedidos' ? <OrdersTab /> : <ProductsTab />}</main>
    </div>
  );
}

// Carga datos con el token y cierra sesión si la API responde 401
function useAdminLoader(loader) {
  const { token, logout } = useAdminAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(
    () =>
      loader(token)
        .then((d) => {
          setData(d);
          setError(null);
        })
        .catch((err) => {
          if (err.status === 401 || err.status === 403) logout();
          else setError(err.message);
        }),
    [loader, token, logout]
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload, token, setError };
}

// ---------- pedidos ----------

function OrdersTab() {
  const [filter, setFilter] = useState('');
  const loader = useCallback((token) => fetchOrders(token, filter), [filter]);
  const { data: orders, error, reload, token, setError } = useAdminLoader(loader);

  const changeStatus = async (order, estado) => {
    if (estado === 'Cancelado' && !window.confirm(`¿Cancelar el pedido #${order.numero}? El stock se devolverá.`)) return;
    try {
      await updateOrderStatus(token, order._id, estado);
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const stats = orders ? summarizeOrders(orders) : null;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        {stats && (
          <div className="flex gap-4">
            <Stat label="Pedidos" value={stats.total} />
            <Stat label="Pendientes" value={stats.pendientes} />
            <Stat label="Ventas (sin cancelados)" value={formatPrice(stats.ventas)} />
          </div>
        )}
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrar por estado" className={`${inputClass} w-auto`}>
          <option value="">Todos los estados</option>
          {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="text-sm text-red-600 mb-4">{error}</p>}
      {!orders ? (
        <p className="text-sm text-stone-500">Cargando pedidos…</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-stone-500">No hay pedidos.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <article key={o._id} className="bg-white border border-brand-sand p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">
                    #{o.numero} · {o.cliente.nombre}{' '}
                    <span className="font-normal text-stone-500">({o.cliente.email})</span>
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    {new Date(o.fecha).toLocaleDateString('es-DO')} · {o.metodoPago}
                    {o.envio?.ciudad ? ` · ${[o.envio.tipo, o.envio.sector, o.envio.ciudad].filter(Boolean).join(', ')}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm">{formatPrice(o.total)}</span>
                  <select
                    value={o.estado}
                    disabled={o.estado === 'Cancelado'}
                    onChange={(e) => changeStatus(o, e.target.value)}
                    aria-label={`Estado del pedido ${o.numero}`}
                    className="border border-stone-300 p-1 text-xs bg-white disabled:opacity-60"
                  >
                    {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <ul className="mt-3 text-xs text-stone-700 space-y-1">
                {o.items.map((i) => (
                  <li key={i.productoId}>
                    {i.qty} × {i.nombre} — {formatPrice(i.precio * i.qty)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-white border border-brand-sand px-4 py-3">
      <p className="text-[10px] uppercase tracking-widest text-stone-500">{label}</p>
      <p className="font-serif text-lg">{value}</p>
    </div>
  );
}

// ---------- productos ----------

const EMPTY_PRODUCT = { ref: '', nombre: '', marca: '', categoria: '', precio: '', stock: 0, descripcion: '', img: '', activo: true };

function ProductsTab() {
  const { data: products, error, reload, token, setError } = useAdminLoader(fetchAdminProducts);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null | { id?, ...form }

  useEffect(() => {
    fetchCategories().then(setCategories).catch((err) => setError(err.message));
  }, [setError]);

  const remove = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"? Si solo quieres ocultarlo, desmarca "Activo".`)) return;
    try {
      await deleteProduct(token, p.id);
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const catLabel = (id) => categories.find((c) => c.id === id)?.label ?? id;

  return (
    <section>
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-serif text-xl">Productos</h2>
        <button className={btnDark} onClick={() => setEditing({ ...EMPTY_PRODUCT, categoria: categories[0]?.id ?? '' })}>
          Nuevo producto
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-red-600 mb-4">{error}</p>}
      {editing && (
        <ProductForm
          initial={editing}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSave={async (form) => {
            if (editing.id) await updateProduct(token, editing.id, form);
            else await createProduct(token, form);
            setEditing(null);
            reload();
          }}
        />
      )}

      {!products ? (
        <p className="text-sm text-stone-500">Cargando productos…</p>
      ) : (
        <div className="overflow-x-auto bg-white border border-brand-sand">
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-widest text-stone-500 text-left border-b border-brand-sand">
              <tr>
                <th className="p-3">Ref</th>
                <th className="p-3">Producto</th>
                <th className="p-3">Categoría</th>
                <th className="p-3 text-right">Precio</th>
                <th className="p-3 text-right">Stock</th>
                <th className="p-3">Estado</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-brand-sand last:border-0">
                  <td className="p-3 text-xs text-stone-500 whitespace-nowrap">{p.ref}</td>
                  <td className="p-3">
                    <p className="font-medium">{p.nombre}</p>
                    <p className="text-xs text-stone-500">{p.marca}</p>
                  </td>
                  <td className="p-3 text-xs">{catLabel(p.categoria)}</td>
                  <td className="p-3 text-right whitespace-nowrap">{formatPrice(p.precio)}</td>
                  <td className={`p-3 text-right ${p.stock === 0 ? 'text-red-600 font-semibold' : ''}`}>{p.stock}</td>
                  <td className="p-3 text-xs">{p.activo ? 'Activo' : <span className="text-stone-400">Oculto</span>}</td>
                  <td className="p-3 text-right whitespace-nowrap space-x-3 text-xs">
                    <button className="underline" onClick={() => setEditing({ ...p })}>Editar</button>
                    <button className="underline text-red-600" onClick={() => remove(p)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ProductForm({ initial, categories, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white border border-brand-sand p-6 mb-6 grid gap-4 sm:grid-cols-2">
      <h3 className="font-serif text-lg sm:col-span-2">{initial.id ? 'Editar producto' : 'Nuevo producto'}</h3>
      <Field label="Referencia"><input required value={form.ref ?? ''} onChange={set('ref')} className={inputClass} placeholder="L1·1" /></Field>
      <Field label="Nombre"><input required value={form.nombre} onChange={set('nombre')} className={inputClass} /></Field>
      <Field label="Marca"><input value={form.marca ?? ''} onChange={set('marca')} className={inputClass} /></Field>
      <Field label="Categoría">
        <select required value={form.categoria} onChange={set('categoria')} className={inputClass}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </Field>
      <Field label="Precio (RD$)"><input required type="number" min="1" step="any" value={form.precio} onChange={set('precio')} className={inputClass} /></Field>
      <Field label="Stock"><input required type="number" min="0" step="1" value={form.stock} onChange={set('stock')} className={inputClass} /></Field>
      <Field label="URL de imagen" wide><input type="url" value={form.img ?? ''} onChange={set('img')} className={inputClass} placeholder="https://…" /></Field>
      <Field label="Descripción" wide><textarea rows={3} value={form.descripcion ?? ''} onChange={set('descripcion')} className={inputClass} /></Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" checked={form.activo} onChange={set('activo')} /> Activo (visible en la tienda)
      </label>
      {error && <p role="alert" className="text-xs text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={saving} className={btnDark}>{saving ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" onClick={onCancel} className={btnLight}>Cancelar</button>
      </div>
    </form>
  );
}

function Field({ label, wide, children }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <span className={labelClass}>{label}</span>
      {children}
    </div>
  );
}
