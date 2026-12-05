/**
 * Форматирует сумму в Узбекских сумах (например, 150 000 сум).
 */
export function formatUZS(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const grouped = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return `${grouped}\u00A0сум`;
}

/**
 * Форматирует телефонный номер Узбекистана в формат +998 XX XXX-XX-XX.
 */
export function formatUzPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("998")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("8") && digits.length >= 10) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 9);

  if (digits.length === 0) {
    return "+998 ";
  }

  const p1 = digits.slice(0, 2);
  const p2 = digits.slice(2, 5);
  const p3 = digits.slice(5, 7);
  const p4 = digits.slice(7, 9);

  let out = `+998 ${p1}`;
  if (p2) out += ` ${p2}`;
  if (p3) out += `-${p3}`;
  if (p4) out += `-${p4}`;
  return out;
}

/**
 * Проверяет корректность узбекского номера (+998 и ровно 9 цифр после кода).
 */
export function isValidUzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return /^998\d{9}$/.test(digits);
}

/**
 * Нормализует вопрос для поиска по базе знаний администратора.
 */
export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
