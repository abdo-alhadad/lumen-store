import { Link } from 'react-router-dom';
import Rating from './Rating.jsx';
import { formatPrice, departmentLabel } from '../api/catalog.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const discount = Math.round(product.discountPercentage || 0);

  return (
    <article className="card">
      <Link to={`/product/${product.id}`} className="card__media" aria-label={product.title}>
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
        {discount > 0 ? <span className="badge badge--sale">-{discount}%</span> : null}
        {!product.inStock ? <span className="badge badge--out">Sold out</span> : null}
      </Link>
      <div className="card__body">
        <span className="card__eyebrow">{departmentLabel(product.category)}</span>
        <Link to={`/product/${product.id}`} className="card__title">
          {product.title}
        </Link>
        <Rating value={product.rating} compact />
        <div className="card__footer">
          <div className="card__price">
            <span>{formatPrice(product.price)}</span>
            {product.originalPrice ? (
              <s>{formatPrice(product.originalPrice)}</s>
            ) : null}
          </div>
          <button
            type="button"
            className="card__add"
            onClick={() => addItem(product)}
            disabled={!product.inStock}
            aria-label={`Add ${product.title} to cart`}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
