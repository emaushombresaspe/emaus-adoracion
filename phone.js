// Validación estructural: no comprueba titularidad ni existencia de la línea.
export const CONSENT_VERSION = '2026-12-v4.3';
export const PHONE_HELP = 'Introduce 9 cifras de España o un número internacional con + o 00 y prefijo de país.';
export function normalizePhone(value) {
  if (typeof value !== 'string' || value.length > 40) return null;
  const raw = value.trim();
  if (!/^[+0-9 ().-]+$/.test(raw)) return null;
  let phone = raw.replace(/[ ().-]/g, '');
  if (phone.startsWith('00')) phone = '+' + phone.slice(2);
  else if (/^[6789][0-9]{8}$/.test(phone)) phone = '+34' + phone;
  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) return null;
  if (phone.startsWith('+34') && !/^\+34[6789][0-9]{8}$/.test(phone)) return null;
  return phone;
}
export function csvCell(value) {
  let s = String(value ?? '');
  // Protect spreadsheet formula cells, also following initial whitespace.
  if (/^[\s\uFEFF]*[=+@-]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
