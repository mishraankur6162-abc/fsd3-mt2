const BADGE_CLASS_MAP = {
  Lost: 'badge--lost',
  Found: 'badge--found',
  Open: 'badge--open',
  Claimed: 'badge--claimed',
  Returned: 'badge--returned',
};

export default function StatusBadge({ value, variant = 'status' }) {
  const safeValue = value || 'Unknown';
  const modifier = BADGE_CLASS_MAP[safeValue] || 'badge--neutral';

  return (
    <span
      className={`badge badge--${variant} ${modifier}`}
      aria-label={`${variant === 'type' ? 'Report type' : 'Status'}: ${safeValue}`}
    >
      <span className="badge__dot" aria-hidden="true" />
      <span>{safeValue}</span>
    </span>
  );
}
