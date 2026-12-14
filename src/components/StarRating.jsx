export default function StarRating({ rating }) {
  if (!rating) return <span className="badge badge-pending">Not rated</span>;

  return (
    <span className="rating" title={`${rating.score} / 100`}>
      <span className="stars">
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, rating.stars - (i - 1))) * 100;
          return (
            <span className="star" key={i}>
              ★<span className="star-fill" style={{ width: `${fill}%` }}>★</span>
            </span>
          );
        })}
      </span>
      <span className="rating-num">{rating.score}</span>
      <span className={`grade grade-${rating.grade}`}>{rating.grade}</span>
    </span>
  );
}
