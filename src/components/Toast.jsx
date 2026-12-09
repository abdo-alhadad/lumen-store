import { useCart } from '../context/CartContext.jsx';

export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span className="toast__dot" aria-hidden="true" />
      {toast.message}
    </div>
  );
}
