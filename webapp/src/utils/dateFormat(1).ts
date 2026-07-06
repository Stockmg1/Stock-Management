const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

/**
 * Format a date string (YYYY-MM-DD or ISO) to Thai short format
 * e.g. '2026-03-21' → '21 มี.ค. 69'
 */
export function formatThaiDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  const clean = String(dateStr).split('T')[0];
  const parts = clean.split('-');
  if (parts.length < 3) return dateStr as string;

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  if (isNaN(year) || isNaN(month) || isNaN(day)) return dateStr as string;

  const beYear = year + 543;
  const shortYear = beYear % 100; // last 2 digits
  const monthName = THAI_MONTHS_SHORT[month - 1] || '?';

  return `${day} ${monthName} ${shortYear}`;
}
