import { useState } from 'react';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useCatalog } from '../context/CatalogContext.jsx';
import { api } from '../api/client.js';
import { useModal } from '../hooks/useModal.js';
import { PAYMENT_METHODS } from '../data/site.js';
import { formatPrice } from '../utils/format.js';
import { buildOrderUrl } from '../utils/whatsapp.js';
import CartItem from './CartItem.jsx';

export default function CartDrawer() {
  const { lines, total, isOpen, closeCart, clear } = useCart();
  const { reload } = useCatalog();
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].value);
  const [guest, setGuest] = useState({ nombre: '', email: '' });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  useModal(isOpen, closeCart);
  if (!isOpen) return null;

  const finalizar = async () => {
    if (lines.length === 0 || sending) return;
    if (!guest.nombre.trim() || !guest.email.trim()) {
      setError('Indica tu nombre y tu correo para registrar el pedido.');
      return;
    }
    setError(null);
    setSending(true);
    // La pestaña se abre ya (dentro del clic) para que el navegador no la bloquee;
    // cuando el pedido se guarda, se le asigna la URL de WhatsApp.
    const waTab = window.open('', '_blank');
    if (waTab) waTab.opener = null;
    try {
      const pedido = await api('/pedidos', {
        method: 'POST',
        body: {
          items: lines.map((l) => ({ productoId: l.product.id, qty: l.qty })),
          metodoPago: paymentMethod,
          cliente: { nombre: guest.nombre.trim(), email: guest.email.trim() },
        },
      });
      const url = buildOrderUrl({ lines, total: pedido.total, paymentMethod, user: guest, numero: pedido.numero });
      if (waTab) waTab.location.href = url;
      else window.location.href = url;
      clear();
      reload(); // refresca el stock
      closeCart();
    } catch (err) {
      waTab?.close();
      setError(err.message);
      if (err.status === 409) reload(); // stock cambiado: refrescar catálogo
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Carrito de compras">
      <div onClick={closeCart} className="fixed inset-0 bg-brand-ink/30 backdrop-blur-sm" />

      <div className="fixed inset-y-0 right-0 flex max-w-full p-2 pl-10 sm:p-3 sm:pl-10">
        <div className="flex w-screen max-w-md flex-col overflow-hidden rounded-[2rem] bg-white shadow-soft">
          <div className="flex items-center justify-between bg-gradient-to-br from-brand-peach-soft to-brand-sky-soft px-6 py-5">
            <h2 className="text-2xl font-extrabold">Tu carrito</h2>
            <button onClick={closeCart} aria-label="Cerrar carrito" className="grid h-10 w-10 place-items-center rounded-full bg-white/70 transition hover:bg-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {lines.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-lg font-bold">Tu carrito está vacío</p>
                <p className="mt-1 text-sm text-brand-muted">Agrega tus favoritos desde la tienda.</p>
              </div>
            ) : (
              lines.map((l) => <CartItem key={l.product.id} product={l.product} qty={l.qty} />)
            )}
          </div>

          <div className="border-t border-brand-line bg-brand-cream/60 p-6">
            <label htmlFor="payment-method" className="mb-2 block text-sm font-bold">
              Método de pago
            </label>
            <select
              id="payment-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="field mb-4 bg-white"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>

            {lines.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                <input
                  aria-label="Tu nombre"
                  placeholder="Tu nombre"
                  value={guest.nombre}
                  onChange={(e) => setGuest((g) => ({ ...g, nombre: e.target.value }))}
                  className="field bg-white"
                />
                <input
                  aria-label="Tu correo"
                  type="email"
                  placeholder="Tu correo"
                  value={guest.email}
                  onChange={(e) => setGuest((g) => ({ ...g, email: e.target.value }))}
                  className="field bg-white"
                />
              </div>
            )}

            <div className="mb-4 flex items-baseline justify-between">
              <p className="text-sm font-semibold text-brand-muted">Subtotal</p>
              <p className="font-display text-2xl font-bold">{formatPrice(total)}</p>
            </div>

            {error && <p role="alert" className="mb-3 rounded-xl bg-[#FFE7DF] px-4 py-3 text-sm text-brand-alert">{error}</p>}

            <button
              onClick={finalizar}
              disabled={lines.length === 0 || sending}
              className="btn-peach w-full"
            >
              {sending ? 'Registrando pedido…' : 'Finalizar pedido por WhatsApp'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
