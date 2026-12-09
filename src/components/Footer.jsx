import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <span className="brand__mark" aria-hidden="true" />
          <p>
            Lumen is a small store for design-led tech and objects. Every piece is picked by hand,
            shipped from our own shelf.
          </p>
        </div>
        <div className="site-footer__col">
          <h3>Shop</h3>
          <Link to="/?category=laptops">Laptops</Link>
          <Link to="/?category=smartphones">Phones</Link>
          <Link to="/?category=furniture">Furniture</Link>
          <Link to="/?category=home-decoration">Home</Link>
        </div>
        <div className="site-footer__col">
          <h3>Help</h3>
          <span>Shipping &amp; returns</span>
          <span>Warranty</span>
          <span>Contact</span>
        </div>
        <div className="site-footer__col">
          <h3>Store</h3>
          <span>Free shipping over $80</span>
          <span>30-day returns</span>
          <span>Secure checkout</span>
        </div>
      </div>
      <div className="container site-footer__legal">
        <span>© {new Date().getFullYear()} Lumen. A demo storefront built with React.</span>
        <span>Product data from the DummyJSON API</span>
      </div>
    </footer>
  );
}
