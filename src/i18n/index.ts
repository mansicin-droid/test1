import ru from './ru.json';

export type Translations = typeof ru;
export const t: Translations = ru;

/**
 * Doğru Rusça çoğul kuralı: 1 товар, 2 товара, 5 товаров
 */
export function pluralizeRu(count: number, forms: [string, string, string]): string {
  const absCount = Math.abs(count);
  const mod100 = absCount % 100;
  const mod10 = absCount % 10;

  let word = forms[2];
  if (mod100 < 11 || mod100 > 19) {
    if (mod10 === 1) {
      word = forms[0];
    } else if (mod10 >= 2 && mod10 <= 4) {
      word = forms[1];
    }
  }

  return `${count} ${word}`;
}

/**
 * Para birimi formatı: «1 250 ₽»
 */
export function formatRub(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${formatted} ₽`;
}

/**
 * Tarih formatı: DD.MM.YYYY
 */
export function formatDateRu(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

/**
 * Telefon formatı: +7 (900) 123-45-67
 */
export function formatPhoneRu(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8') || digits.startsWith('7')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  if (digits.length === 0) return '';
  let result = '+7';
  if (digits.length > 0) {
    result += ` (${digits.slice(0, 3)}`;
  }
  if (digits.length >= 3) {
    result += ')';
  }
  if (digits.length > 3) {
    result += ` ${digits.slice(3, 6)}`;
  }
  if (digits.length > 6) {
    result += `-${digits.slice(6, 8)}`;
  }
  if (digits.length > 8) {
    result += `-${digits.slice(8, 10)}`;
  }
  return result;
}

export function isValidRuPhone(formatted: string): boolean {
  const digits = formatted.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('7');
}
