interface Props {
  rating: number;
  className?: string;
}

export function StarRating({ rating, className = '' }: Props) {
  return (
    <span className={`text-ochre ${className}`} aria-label={`Rated ${rating} out of 5`}>
      <span aria-hidden="true">
        {'★'.repeat(rating)}
        <span className="text-line">{'★'.repeat(5 - rating)}</span>
      </span>
    </span>
  );
}
