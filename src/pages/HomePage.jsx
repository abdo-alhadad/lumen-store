import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DEPARTMENTS, fetchCatalog, formatPrice, searchCatalog, sortProducts } from '../api/catalog.js';
import ProductGrid from '../components/ProductGrid.jsx';
import { GridSkeleton } from '../components/Skeletons.jsx';
import Rating from '../components/Rating.jsx';
import Toast from '../components/Toast.jsx';
import { useCart } from '../context/CartContext.jsx';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'all';
  const query = params.get('q') || '';
  const [sort, setSort] = useState('featured');
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    const load = query.trim()
      ? searchCatalog(query, { signal: controller.signal })
      : fetchCatalog({ signal: controller.signal });

    load
      .then((items) => {
        setProducts(items);
        setStatus('ready');
      })
      .catch((cause) => {
        if (cause.name === 'AbortError') return;
        setError(cause.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [query]);

  const visible = useMemo(() => {
    const filtered = category === 'all' ? products : products.filter((p) => p.category === category);
    return sortProducts(filtered, sort);
  }, [products, category, sort]);

  const featured = useMemo(() => {
    if (!products.length) return null;
    return [...products].sort((a, b) => b.rating - a.rating)[0];
  }, [products]);

  function selectCategory(slug) {
    const next = new URLSearchParams(params);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setParams(next, { replace: false });
  }

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="eyebrow">Winter 26 — new arrivals</span>
            <h1 className="hero__title">
              Objects that
              <br />
              earn their place.
            </h1>
            <p className="hero__text">
              A tight edit of tech and furniture we would keep for ourselves. Real stock, real
              prices, shipped from one small warehouse.
            </p>
            <div className="hero__actions">
              <button type="button" className="button button--primary" onClick={() => selectCategory('all')}>
                Shop the collection
              </button>
              <Link to="/?category=furniture" className="button button--ghost">
                Browse furniture
              </Link>
            </div>
            <ul className="hero__points">
              <li>Free shipping over $80</li>
              <li>30-day returns</li>
              <li>2-year warranty</li>
            </ul>
          </div>

          <div className="hero__feature">
            {featured ? (
              <Link to={`/product/${featured.id}`} className="feature-card">
                <div className="feature-card__media">
                  <img src={featured.thumbnail} alt={featured.title} />
                </div>
                <div className="feature-card__info">
                  <span className="eyebrow">Editor&apos;s pick</span>
                  <h2>{featured.title}</h2>
                  <div className="feature-card__meta">
                    <Rating value={featured.rating} compact />
                    <span className="feature-card__price">{formatPrice(featured.price)}</span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="feature-card feature-card--skeleton" aria-hidden="true">
                <div className="feature-card__media skeleton" />
              </div>
            )}
            <div className="hero__stat">
              <strong>4.9 / 5</strong>
              <span>average rating across 1,240 orders · free 2-day delivery</span>
            </div>
          </div>
        </div>
      </section>

      <section className="catalog container" id="catalog">
        <div className="catalog__head">
          <div>
            <h2 className="section-title">{query ? `Results for “${query}”` : 'The collection'}</h2>
            <p className="catalog__count">
              {status === 'ready' ? `${visible.length} products` : 'Loading the shelf…'}
            </p>
          </div>
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="chips" role="tablist" aria-label="Departments">
          <button
            type="button"
            role="tab"
            aria-selected={category === 'all'}
            className={`chip ${category === 'all' ? 'is-active' : ''}`}
            onClick={() => selectCategory('all')}
          >
            All
          </button>
          {DEPARTMENTS.map((department) => (
            <button
              key={department.slug}
              type="button"
              role="tab"
              aria-selected={category === department.slug}
              className={`chip ${category === department.slug ? 'is-active' : ''}`}
              onClick={() => selectCategory(department.slug)}
            >
              {department.label}
            </button>
          ))}
        </div>

        {status === 'loading' ? <GridSkeleton count={8} /> : null}

        {status === 'error' ? (
          <div className="notice notice--error">
            <h3>We could not reach the catalog</h3>
            <p>{error}</p>
            <button type="button" className="button button--ghost" onClick={() => setStatus('loading')}>
              Try again
            </button>
          </div>
        ) : null}

        {status === 'ready' && visible.length === 0 ? (
          <div className="notice">
            <h3>Nothing matches that yet</h3>
            <p>Try another department, or search for something else.</p>
            <button type="button" className="button button--ghost" onClick={() => selectCategory('all')}>
              Clear filters
            </button>
          </div>
        ) : null}

        {status === 'ready' && visible.length > 0 ? <ProductGrid products={visible} /> : null}
      </section>

      <section className="strip">
        <div className="container strip__inner">
          <div>
            <strong>Built for the long run</strong>
            <p>Every product is checked in by hand before it ships.</p>
          </div>
          <div>
            <strong>Two-day delivery</strong>
            <p>Orders before 2pm leave the same day.</p>
          </div>
          <div>
            <strong>Talk to a human</strong>
            <p>Questions go to the same three people who pack the boxes.</p>
          </div>
        </div>
      </section>

      <Toast />
    </>
  );
}
