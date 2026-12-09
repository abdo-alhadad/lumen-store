export default function Rating({ value, count, compact = false }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className={`rating ${compact ? 'rating--compact' : ''}`} aria-label={`Rated ${value} out of 5`}>
      <span className="rating__stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} viewBox="0 0 20 20" width="14" height="14" className={star <= rounded ? 'is-on' : ''}>
            <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
          </svg>
        ))}
      </span>
      <span className="rating__value">{value.toFixed(1)}</span>
      {count ? <span className="rating__count">({count})</span> : null}
    </span>
  );
}
