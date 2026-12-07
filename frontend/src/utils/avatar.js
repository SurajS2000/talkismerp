const AVATAR_TONES = [
  { bg: '#e3efe9', fg: '#0f4531' },
  { bg: '#f3ebd9', fg: '#6b4714' },
  { bg: '#e4eaf1', fg: '#1f3b5c' },
  { bg: '#efe4ea', fg: '#5c2644' },
  { bg: '#ece8df', fg: '#3f3d35' },
];

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ER';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarTone(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}
