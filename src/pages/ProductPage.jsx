import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  departmentLabel,
  fetchProduct,
  fetchRelated,
  formatPrice,
} from '../api/catalog.js';
import Rating from '../components/Rating.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import Toast from '../components/Toast.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setActiveImage(0);
    setQuantity(1);

    fetchProduct(id, { signal: controller.signal })
      .then((item) => {
        setProduct(item);
        setStatus('ready');
        return fetchRelated(item.category, item.id, { signal: controller.signal });
      })
      .then((items) => {
        if (items) setRelated(items);
      })
      .catch((cause) => {
        if (cause.name === 'AbortError') return;
        setError(cause.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [id]);

  if (status === 'loading') {
    return (
      <div className="container product product--loading">
        <div className="product__gallery">
          <div className="product__main skeleton" />
        </div>
        <div className="product__info">
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line" />
        </div>
      </div>
    );
  }

  if (status === 'error' || !product) {
    return (
      <div className="container notice notice--error notice--page">
        <h3>We could not load this product</h3>
        <p>{error || 'It may have been removed from the shelf.'}</p>
        <Link to="/" className="button button--ghost">
          Back to the shop
        </Link>
      </div>
    );
  }

  const images = product.images && product.images.length ? product.images : [product.thumbnail];

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Shop</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/?category=${product.category}`}>{departmentLabel(product.category)}</Link>
          <span aria-hidden="true">/</span>
          <span>{product.title}</span>
        </nav>

        <section className="product">
          <div className="product__gallery">
            <div className="product__main">
              <img src={images[activeImage]} alt={product.title} />
            </div>
            {images.length > 1 ? (
              <div className="product__thumbs">
                {images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    className={`product__thumb ${index === activeImage ? 'is-active' : ''}`}
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show image ${index + 1}`}
                  >
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="product__info">
            <span className="eyebrow">{departmentLabel(product.category)}</span>
            <h1 className="product__title">{product.title}</h1>
            <div className="product__meta">
              <Rating value={product.rating} />
              <span className={`stock ${product.inStock ? '' : 'stock--out'}`}>
                {product.inStock ? `${product.stock} in stock` : 'Sold out'}
              </span>
            </div>

            <div className="product__price">
              <span className="product__price-now">{formatPrice(product.price)}</span>
              {product.originalPrice ? (
                <s className="product__price-was">{formatPrice(product.originalPrice)}</s>
              ) : null}
            </div>

            <p className="product__description">{product.description}</p>

            <div className="product__buy">
              <div className="quantity" role="group" aria-label="Quantity">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="button button--primary button--wide"
                disabled={!product.inStock}
                onClick={() => addItem(product, quantity)}
              >
                {product.inStock ? 'Add to cart' : 'Sold out'}
              </button>
            </div>

            <dl className="specs">
              <div>
                <dt>Brand</dt>
                <dd>{product.brand}</dd>
              </div>
              <div>
                <dt>SKU</dt>
                <dd>{product.sku || `LM-${product.id}`}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>{product.shippingInformation || 'Ships in 2 days'}</dd>
              </div>
              <div>
                <dt>Returns</dt>
                <dd>{product.returnPolicy || '30-day returns'}</dd>
              </div>
              <div>
                <dt>Warranty</dt>
                <dd>{product.warrantyInformation || '2-year warranty'}</dd>
              </div>
            </dl>
          </div>
        </section>

        {related.length > 0 ? (
          <section className="related">
            <h2 className="section-title">More in {departmentLabel(product.category)}</h2>
            <ProductGrid products={related} />
          </section>
        ) : null}
      </div>
      <Toast />
    </>
  );
}
