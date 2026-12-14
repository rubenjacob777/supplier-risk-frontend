export default function RiskBadge({ level }) {
  const key = level ? level.toLowerCase() : "pending";
  return <span className={`badge badge-${key}`}>{level || "Not scored"}</span>;
}
