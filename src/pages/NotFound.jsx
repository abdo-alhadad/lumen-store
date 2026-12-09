import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container notice notice--page">
      <h1>Page not found</h1>
      <p>That shelf does not exist. The shop is still open though.</p>
      <Link to="/" className="button button--primary">
        Back to the shop
      </Link>
    </div>
  );
}
