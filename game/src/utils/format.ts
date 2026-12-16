const numberFormatter = new Intl.NumberFormat('ru-RU');

/** Очки всегда с разделителем тысяч: 12500 -> "12 500". */
export function formatScore(value: number | null | undefined): string {
  return numberFormatter.format(value ?? 0);
}

/** ISO-8601 (UTC) с сервера -> локальное время браузера. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

/** "core.levelTypes.example" -> "example": короткая подпись узла под кружком. */
export function shortLevelName(catalogLevelId: string): string {
  const parts = catalogLevelId.split('.').filter(Boolean);
  return parts[parts.length - 1] ?? catalogLevelId;
}

export function initials(nickname: string): string {
  return nickname.trim().slice(0, 2).toUpperCase() || '??';
}
