import { getAvatarTone, getInitials } from '../../utils/avatar';

export function AvatarBadge({ name, large = false }) {
  const tone = getAvatarTone(name);
  return (
    <span
      className={large ? 'avatar avatar--lg' : 'avatar'}
      style={{ backgroundColor: tone.bg, color: tone.fg }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
