import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../api/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import Toast from '../components/Toast.jsx';

const FREE_SHIPPING_THRESHOLD = 80;
const SHIPPING_FLAT = 6.5;

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem, clearCart } = useCart();
  const [placed, setPlaced] = useState(false);

  const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const total = subtotal + shipping;

  if (placed) {
    return (
      <div className="container notice notice--page">
        <h1>Order placed</h1>
        <p>This is a demo checkout, so nothing was charged and nothing will ship.</p>
        <Link to="/" className="button button--primary">
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="container cart">
        <div className="cart__main">
          <h1 className="section-title">Your cart</h1>
          {items.length === 0 ? (
            <div className="notice">
              <h3>Nothing in here yet</h3>
              <p>Add something from the collection and it will show up here.</p>
              <Link to="/" className="button button--primary">
                Browse the shop
              </Link>
            </div>
          ) : (
            <ul className="cart__list">
              {items.map((item) => (
                <li key={item.id} className="cart-line">
                  <Link to={`/product/${item.id}`} className="cart-line__media">
                    <img src={item.thumbnail} alt={item.title} />
                  </Link>
                  <div className="cart-line__info">
                    <Link to={`/product/${item.id}`} className="cart-line__title">
                      {item.title}
                    </Link>
                    <span className="cart-line__brand">{item.brand}</span>
                    <button type="button" className="link-button" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </div>
                  <div className="quantity quantity--small" role="group" aria-label={`Quantity for ${item.title}`}>
                    <button type="button" onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, Math.min(99, item.quantity + 1))}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <span className="cart-line__price">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <aside className="cart__summary">
            <h2>Summary</h2>
            <dl>
              <div>
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
              </div>
              <div className="cart__total">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>
            <button type="button" className="button button--primary button--wide" onClick={() => {
              clearCart();
              setPlaced(true);
            }}>
              Checkout
            </button>
            <button type="button" className="link-button" onClick={clearCart}>
              Clear cart
            </button>
            <p className="cart__note">
              {subtotal < FREE_SHIPPING_THRESHOLD
                ? `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.`
                : 'Free shipping applied.'}
            </p>
          </aside>
        ) : null}
      </div>
      <Toast />
    </>
  );
}
