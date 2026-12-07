export function BrandMark({
  className = "h-6 w-7",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points="30.5,1 1,35 1,54 30.5,38"
        fill={inverted ? "#ffffff" : "#0f172a"}
      />
      <polygon points="33.5,1 63,35 63,54 33.5,38" fill="#10b981" />
    </svg>
  );
}
