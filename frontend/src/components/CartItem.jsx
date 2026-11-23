import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { sizedImage } from '../utils/image.js';

export default function CartItem({ product, qty }) {
  const { setQty, removeItem } = useCart();

  return (
    <div className="flex items-center gap-4 border-b border-brand-line pb-4">
      <img src={sizedImage(product.img, 200)} alt={product.nombre} className="h-20 w-16 rounded-2xl bg-brand-mist object-cover" />
      <div className="flex-1">
        <h5 className="text-sm font-semibold leading-snug">{product.nombre}</h5>
        <p className="mt-1 text-sm font-bold">{formatPrice(product.precio * qty)}</p>
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-mist p-1">
          <button onClick={() => setQty(product.id, qty - 1)} aria-label="Quitar una unidad" className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-white">
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-6 text-center text-sm font-semibold">{qty}</span>
          <button onClick={() => setQty(product.id, qty + 1)} aria-label="Agregar una unidad" className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-white">
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
      <button onClick={() => removeItem(product.id)} aria-label="Eliminar producto" className="grid h-9 w-9 place-items-center rounded-full text-brand-muted transition hover:bg-[#FFE7DF] hover:text-brand-alert">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
