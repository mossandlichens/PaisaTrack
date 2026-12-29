/**
 * Currencies, detecting the default from the browser, and formatting money.
 * Detection uses only the browser's language region and time zone: no location permission and
 * nothing leaves the device (see the design of add-multi-currency-and-statement-import).
 */

export const DEFAULT_CURRENCY = 'INR';

/**
 * Currencies offered in Settings and on expenses: code, name and the locale whose number format
 * is used (the euro follows Germany: 1.234,50 €).
 */
export const CURRENCIES = [
  { code: 'INR', name: 'Indian rupee', locale: 'en-IN' },
  { code: 'USD', name: 'US dollar', locale: 'en-US' },
  { code: 'EUR', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', name: 'British pound', locale: 'en-GB' },
  { code: 'AED', name: 'UAE dirham', locale: 'en-AE' },
  { code: 'AUD', name: 'Australian dollar', locale: 'en-AU' },
  { code: 'BRL', name: 'Brazilian real', locale: 'pt-BR' },
  { code: 'CAD', name: 'Canadian dollar', locale: 'en-CA' },
  { code: 'CHF', name: 'Swiss franc', locale: 'de-CH' },
  { code: 'CNY', name: 'Chinese yuan', locale: 'zh-CN' },
  { code: 'CZK', name: 'Czech koruna', locale: 'cs-CZ' },
  { code: 'DKK', name: 'Danish krone', locale: 'da-DK' },
  { code: 'HKD', name: 'Hong Kong dollar', locale: 'en-HK' },
  { code: 'IDR', name: 'Indonesian rupiah', locale: 'id-ID' },
  { code: 'ILS', name: 'Israeli shekel', locale: 'he-IL' },
  { code: 'JPY', name: 'Japanese yen', locale: 'ja-JP' },
  { code: 'KRW', name: 'South Korean won', locale: 'ko-KR' },
  { code: 'LKR', name: 'Sri Lankan rupee', locale: 'si-LK' },
  { code: 'MXN', name: 'Mexican peso', locale: 'es-MX' },
  { code: 'MYR', name: 'Malaysian ringgit', locale: 'ms-MY' },
  { code: 'NOK', name: 'Norwegian krone', locale: 'nb-NO' },
  { code: 'NPR', name: 'Nepalese rupee', locale: 'ne-NP' },
  { code: 'NZD', name: 'New Zealand dollar', locale: 'en-NZ' },
  { code: 'PHP', name: 'Philippine peso', locale: 'en-PH' },
  { code: 'PKR', name: 'Pakistani rupee', locale: 'en-PK' },
  { code: 'PLN', name: 'Polish zloty', locale: 'pl-PL' },
  { code: 'SAR', name: 'Saudi riyal', locale: 'ar-SA' },
  { code: 'SEK', name: 'Swedish krona', locale: 'sv-SE' },
  { code: 'SGD', name: 'Singapore dollar', locale: 'en-SG' },
  { code: 'THB', name: 'Thai baht', locale: 'th-TH' },
  { code: 'TRY', name: 'Turkish lira', locale: 'tr-TR' },
  { code: 'ZAR', name: 'South African rand', locale: 'en-ZA' },
];

const BY_CODE = new Map(CURRENCIES.map((c) => [c.code, c]));
export const isSupportedCurrency = (code) => BY_CODE.has(code);

const EURO_REGIONS = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');

/** Country (ISO region) to currency. */
const REGION_CURRENCY = {
  IN: 'INR',
  US: 'USD',
  GB: 'GBP',
  AE: 'AED',
  AU: 'AUD',
  BR: 'BRL',
  CA: 'CAD',
  CH: 'CHF',
  CN: 'CNY',
  CZ: 'CZK',
  DK: 'DKK',
  HK: 'HKD',
  ID: 'IDR',
  IL: 'ILS',
  JP: 'JPY',
  KR: 'KRW',
  LK: 'LKR',
  MX: 'MXN',
  MY: 'MYR',
  NO: 'NOK',
  NP: 'NPR',
  NZ: 'NZD',
  PH: 'PHP',
  PK: 'PKR',
  PL: 'PLN',
  SA: 'SAR',
  SE: 'SEK',
  SG: 'SGD',
  TH: 'THB',
  TR: 'TRY',
  ZA: 'ZAR',
  ...Object.fromEntries(EURO_REGIONS.map((r) => [r, 'EUR'])),
};

/** IANA time zone to country, for browsers whose language has no region (for example just "en"). */
const TIMEZONE_REGION = {
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Karachi': 'PK',
  'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Bangkok': 'TH',
  'Asia/Jakarta': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Hong_Kong': 'HK',
  'Asia/Shanghai': 'CN',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Jerusalem': 'IL',
  'Europe/Istanbul': 'TR',
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Vienna': 'AT',
  'Europe/Lisbon': 'PT',
  'Europe/Athens': 'GR',
  'Europe/Helsinki': 'FI',
  'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Mexico_City': 'MX',
  'America/Sao_Paulo': 'BR',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Brisbane': 'AU',
  'Pacific/Auckland': 'NZ',
  'Africa/Johannesburg': 'ZA',
};

function regionOf(tag) {
  try {
    return new Intl.Locale(tag).region ?? null;
  } catch {
    return null;
  }
}

/**
 * The currency for this browser: the country of its time zone (where the device is), else the
 * first language with a known region (what the person reads), else rupees. `env` is injectable
 * for tests.
 */
export function detectCurrency(env = {}) {
  let timeZone = env.timeZone;
  if (timeZone === undefined) {
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      timeZone = '';
    }
  }
  const byZone = REGION_CURRENCY[TIMEZONE_REGION[timeZone]];
  if (byZone) return byZone;
  const languages =
    env.languages ??
    (typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]));
  for (const tag of languages) {
    const currency = REGION_CURRENCY[regionOf(tag)];
    if (currency) return currency;
  }
  return DEFAULT_CURRENCY;
}

const formatters = new Map();
function formatterFor(currency) {
  if (!formatters.has(currency)) {
    const locale = BY_CODE.get(currency)?.locale ?? 'en-US';
    // Rupee amounts keep the app's compact style (₹1,200, ₹99.5); others use their usual decimals.
    const options =
      currency === 'INR' ? { minimumFractionDigits: 0, maximumFractionDigits: 2 } : {};
    formatters.set(
      currency,
      new Intl.NumberFormat(locale, { style: 'currency', currency, ...options }),
    );
  }
  return formatters.get(currency);
}

/** Money in a currency with its symbol and grouping, e.g. (100000, 'INR') -> "₹1,00,000". */
export function formatMoney(amount, currency = DEFAULT_CURRENCY) {
  const n = Number(amount);
  return formatterFor(currency).format(Number.isFinite(n) ? n : 0);
}

/** Just the symbol, e.g. "₹" or "$". */
export function currencySymbol(currency = DEFAULT_CURRENCY) {
  return (
    formatterFor(currency)
      .formatToParts(0)
      .find((p) => p.type === 'currency')?.value ?? currency
  );
}

/** Number of decimals the currency normally shows (JPY 0, most 2). */
export function currencyDigits(currency) {
  return formatterFor(currency).resolvedOptions().maximumFractionDigits;
}
