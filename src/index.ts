/**
 * regexx: typed, dependency-free validators and regular expressions for common formats.
 * Every `validate*` function returns `false` for non-string input instead of throwing.
 *
 * @see https://github.com/shippusharma/regexx
 */

export type DateFormat = 'ddmmyy' | 'mmddyy' | 'yymmdd' | 'iso';
export type TimeFormat = 'hhmm' | 'hhmmss';
export type CardType = 'visa' | 'mastercard' | 'amex' | 'discover';
export type PasswordStrength = 'weak' | 'medium' | 'strong';

// ─── Patterns ────────────────────────────────────────────────────────────────

const IPV4_OCTET = String.raw`(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)`;
const IPV4_SRC = String.raw`(?:${IPV4_OCTET}\.){3}${IPV4_OCTET}`;
// RFC 3986 IPv6address grammar.
const H16 = '[0-9a-f]{1,4}';
const LS32 = `(?:${H16}:${H16}|${IPV4_SRC})`;
const IPV6_SRC = [
  `(?:${H16}:){6}${LS32}`,
  `::(?:${H16}:){5}${LS32}`,
  `(?:${H16})?::(?:${H16}:){4}${LS32}`,
  `(?:(?:${H16}:){0,1}${H16})?::(?:${H16}:){3}${LS32}`,
  `(?:(?:${H16}:){0,2}${H16})?::(?:${H16}:){2}${LS32}`,
  `(?:(?:${H16}:){0,3}${H16})?::${H16}:${LS32}`,
  `(?:(?:${H16}:){0,4}${H16})?::${LS32}`,
  `(?:(?:${H16}:){0,5}${H16})?::${H16}`,
  `(?:(?:${H16}:){0,6}${H16})?::`,
].join('|');
const DOMAIN_SRC = String.raw`(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})`;
const HOST_AND_PATH_SRC = String.raw`(?:localhost|${IPV4_SRC}|${DOMAIN_SRC})(?::\d{1,5})?(?:[/?#]\S*)?`;
const EMAIL_LOCAL_SRC = /[\w!#$%&'*+/=?^`{|}~-]+(?:\.[\w!#$%&'*+/=?^`{|}~-]+)*/.source;

const EMAIL = new RegExp(`^(?=[^@]{1,64}@)(?=.{3,254}$)${EMAIL_LOCAL_SRC}@${DOMAIN_SRC}$`, 'i');
const URL_PATTERN = new RegExp(
  String.raw`^(?:https?|ftp):\/\/(?:[^\s:@/]+(?::[^\s@/]*)?@)?${HOST_AND_PATH_SRC}$`,
  'i',
);
const LINK = new RegExp(String.raw`^(?:(?:https?|ftp):\/\/)?${HOST_AND_PATH_SRC}$`, 'i');
const DOMAIN = new RegExp(`^(?=.{1,253}$)${DOMAIN_SRC}$`, 'i');
const IPV4 = new RegExp(`^${IPV4_SRC}$`);
const IPV6 = new RegExp(`^(?:${IPV6_SRC})$`, 'i');
const MAC_ADDRESS =
  /^(?:[0-9a-f]{2}([:-])(?:[0-9a-f]{2}\1){4}[0-9a-f]{2}|[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}|[0-9a-f]{12})$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID =
  /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|0{8}-0{4}-0{4}-0{4}-0{12}|f{8}-f{4}-f{4}-f{4}-f{12})$/i;
const MONGODB_ID = /^[0-9a-f]{24}$/i;
const JWT = /^[\w-]+\.[\w-]+\.[\w-]*$/;
const BASE64 = /^(?!$)(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
// https://semver.org/#is-there-a-suggested-regular-expression-regex-to-check-a-semver-string
const SEMVER =
  /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/;
const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const HTML_TAG =
  /^(?:<([a-z][a-z0-9-]*)(?:\s[^<>]*)?>[\s\S]*<\/\1>|<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>)$/i;
const YOUTUBE_URL =
  /^(?:https?:\/\/)?(?:(?:www|m|music)\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|v\/|shorts\/|live\/)|youtube-nocookie\.com\/embed\/|youtu\.be\/)[\w-]{11}(?:[?&#]\S*)?$/i;
const MARKDOWN_IMAGE =
  /^!\[[^\]]*\]\(\s*https?:\/\/[^\s)]+\.(?:png|jpe?g|gif|webp|avif|svg)(?:\?[^\s)]*)?(?:\s+"[^"]*")?\s*\)$/i;
const IMAGE_FILE = /\.(?:jpe?g|png|gif|webp|avif|bmp)$/i;
const HASHTAG = /^#(?=[\p{N}_]*[\p{L}\p{M}])[\p{L}\p{M}\p{N}_]+$/u;

const NAME = /^[\p{L}\p{M}]+(?:(?:[ '’-]|\. ?)[\p{L}\p{M}]+)*\.?$/u;
const USERNAME = /^(?![_.])(?!.*[_.]{2})[\w.]*[a-z0-9]$/i;
const USERNAME_RULES: Record<'basic' | 'min-length' | 'dash-dot', RegExp> = {
  basic: /^\w+$/,
  'min-length': /^\w{6,}$/,
  'dash-dot': /^[a-zA-Z0-9.-]+$/,
};
const PASSWORD_RULES = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/];
const ALPHABETIC = /^[a-zA-Z]+$/;
const ALPHANUMERIC = /^[a-zA-Z0-9]+$/;
const NUMERIC = /^\d+$/;
const DECIMAL = /^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/;
const BLANK = /^\s*$/;

const DATE_FORMATS: Record<DateFormat, RegExp> = {
  ddmmyy: /^(?<d>\d{2})-(?<m>\d{2})-(?<y>\d{4})$/,
  mmddyy: /^(?<m>\d{2})-(?<d>\d{2})-(?<y>\d{4})$/,
  yymmdd: /^(?<y>\d{4})-(?<m>\d{2})-(?<d>\d{2})$/,
  iso: /^(?<y>\d{4})-(?<m>\d{2})-(?<d>\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$/i,
};
const TIME_FORMATS: Record<TimeFormat, RegExp> = {
  hhmm: /^(?:[01]\d|2[0-3]):[0-5]\d$/,
  hhmmss: /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/,
};

const TEN_DIGITS = /^\d{10}$/;
const E164_PHONE = /^\+[1-9]\d{1,14}$/;
const INDIAN_PHONE = /^(?:\+91[\s-]?|0)?[6-9]\d{9}$/;
const US_PHONE = /^(?:\+?1[\s.-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[\s.-]?[2-9]\d{2}[\s.-]?\d{4}$/;

const SEPARATORS = /[\s-]/g;
const CARD_NUMBER = /^\d{12,19}$/;
const CARD_TYPES: Record<CardType, RegExp> = {
  visa: /^4\d{12}(?:\d{3}|\d{6})?$/,
  mastercard: /^(?:5[1-5]\d{2}|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)\d{12}$/,
  amex: /^3[47]\d{13}$/,
  discover: /^6(?:011|5\d{2}|4[4-9]\d)\d{12}(?:\d{3})?$/,
};
const CARD_EXPIRY = /^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/;
const CURRENCY = /^-?\$?(?:\d{1,3}(?:,\d{3})*|\d+)(?:\.\d{2})?$/;
const ETHEREUM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const ISBN10 = /^\d{9}[\dX]$/;
const ISBN13 = /^97[89]\d{10}$/;
const SSN = /^(?!000|666|9)\d{3}([- ]?)(?!00)\d{2}\1(?!0000)\d{4}$/;
const US_ZIP_CODE = /^\d{5}(?:-\d{4})?$/;
const LATITUDE = /^[-+]?(?:90(?:\.0+)?|[1-8]?\d(?:\.\d+)?)$/;
const LONGITUDE = /^[-+]?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/;

const PAN = /^[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]$/;
const AADHAAR = /^[2-9]\d{3}([\s-]?)\d{4}\1\d{4}$/;
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const INDIAN_PINCODE = /^[1-9]\d{2}\s?\d{3}$/;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function matches(regex: RegExp, value: unknown): boolean {
  return typeof value === 'string' && regex.test(value);
}

function stripSeparators(value: unknown): string {
  return typeof value === 'string' ? value.replace(SEPARATORS, '') : '';
}

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2;
    sum += digit;
  }
  return sum % 10 === 0;
}

/** Parses `value` in `format` and returns it as a comparable `yyyymmdd` number, or `null` if it is not a real date. */
function parseDate(value: string, format: DateFormat): number | null {
  const groups = typeof value === 'string' ? DATE_FORMATS[format].exec(value)?.groups : undefined;
  if (!groups) return null;
  const year = Number(groups.y);
  const month = Number(groups.m);
  const day = Number(groups.d);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth
    ? year * 10000 + month * 100 + day
    : null;
}

// ─── Internet ────────────────────────────────────────────────────────────────

/** @example validateEmail('john.doe@example.com') // true */
export function validateEmail(email: string): boolean {
  return matches(EMAIL, email);
}

/**
 * Absolute `http`, `https` or `ftp` URL with a domain, IPv4 address or `localhost` host.
 * @example validateURL('https://example.com/path?q=1') // true
 */
export function validateURL(url: string): boolean {
  return matches(URL_PATTERN, url);
}

/**
 * Like {@link validateURL}, but the protocol is optional.
 * @example validateLink('example.com/docs') // true
 */
export function validateLink(link: string): boolean {
  return matches(LINK, link);
}

/** @example validateDomainName('sub.example.co.uk') // true */
export function validateDomainName(domainName: string): boolean {
  return matches(DOMAIN, domainName);
}

/** Dotted-decimal IPv4 without leading zeros. @example validateIPv4Address('192.168.1.1') // true */
export function validateIPv4Address(address: string): boolean {
  return matches(IPV4, address);
}

/** Full, compressed (`::`) and IPv4-embedded IPv6. @example validateIPv6Address('fe80::1') // true */
export function validateIPv6Address(address: string): boolean {
  return matches(IPV6, address);
}

/** IPv4 or IPv6. @example validateIP('::1') // true */
export function validateIP(address: string): boolean {
  return matches(IPV4, address) || matches(IPV6, address);
}

/**
 * `01:23:45:67:89:ab`, `01-23-45-67-89-ab`, `0123.4567.89ab` or `0123456789ab`.
 * @example validateMACAddress('01:23:45:67:89:AB') // true
 */
export function validateMACAddress(macAddress: string): boolean {
  return matches(MAC_ADDRESS, macAddress);
}

/** Lowercase, hyphen-separated URL slug. @example validateSlug('hello-world-2') // true */
export function validateSlug(slug: string): boolean {
  return matches(SLUG, slug);
}

/**
 * RFC 9562 UUID (versions 1–8, plus the nil and max UUIDs). Pass `version` to require a specific one.
 * @example validateUUID('123e4567-e89b-42d3-a456-426614174000', 4) // true
 */
export function validateUUID(uuid: string, version?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8): boolean {
  return matches(UUID, uuid) && (version === undefined || uuid[14] === String(version));
}

/** @example validateMongodbId('507f1f77bcf86cd799439011') // true */
export function validateMongodbId(id: string): boolean {
  return matches(MONGODB_ID, id);
}

/** Checks the `header.payload.signature` shape only; it does not verify the signature. */
export function validateJWT(token: string): boolean {
  return matches(JWT, token);
}

/** Padded, standard-alphabet Base64. @example validateBase64('aGVsbG8=') // true */
export function validateBase64(value: string): boolean {
  return matches(BASE64, value);
}

/** Semantic Versioning 2.0.0. @example validateSemver('1.2.3-beta.1+build.5') // true */
export function validateSemver(version: string): boolean {
  return matches(SEMVER, version);
}

/** `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. @example validateHexadecimalColor('#1e90ff') // true */
export function validateHexadecimalColor(color: string): boolean {
  return matches(HEX_COLOR, color);
}

/**
 * A complete element (`<p>text</p>`), a self-closing tag (`<br />`) or a single opening/closing tag (`<div class="x">`).
 * @example validateHtmlTag('<div>Hello</div>') // true
 */
export function validateHtmlTag(htmlTag: string): boolean {
  return matches(HTML_TAG, htmlTag);
}

/** Watch, short, embed, live and `youtu.be` links. @example validateYouTubeURL('https://youtu.be/dQw4w9WgXcQ') // true */
export function validateYouTubeURL(url: string): boolean {
  return matches(YOUTUBE_URL, url);
}

/** @example validateMarkdownImageURL('![logo](https://example.com/logo.png)') // true */
export function validateMarkdownImageURL(markdown: string): boolean {
  return matches(MARKDOWN_IMAGE, markdown);
}

/**
 * Checks the file extension only (jpg, jpeg, png, gif, webp, avif, bmp, plus any `imageExtensions`), not the file contents.
 * @example validateImageFile('photo.HEIC', ['heic']) // true
 */
export function validateImageFile(filename: string, imageExtensions: string[] = []): boolean {
  if (matches(IMAGE_FILE, filename)) return true;
  if (typeof filename !== 'string') return false;
  const dot = filename.lastIndexOf('.');
  const extension = filename.slice(dot + 1).toLowerCase();
  return (
    dot !== -1 && imageExtensions.some(ext => ext.replace(/^\./, '').toLowerCase() === extension)
  );
}

/** Unicode letters, digits and `_`, with at least one letter. @example validateHashTag('#100DaysOfCode') // true */
export function validateHashTag(hashtag: string): boolean {
  return matches(HASHTAG, hashtag);
}

// ─── Text, names and passwords ───────────────────────────────────────────────

/**
 * Person name in any script; words may be joined by a space, `'`, `’`, `-` or `.`.
 * @example validateName("Renée O'Brien-Smith") // true
 */
export function validateName(name: string): boolean {
  return matches(NAME, name);
}

/**
 * Letters, digits, `.` and `_`; cannot start or end with `.`/`_` or repeat them.
 * @example validateUserName('john.doe_99') // true
 */
export function validateUserName(username: string, min = 6, max = 32): boolean {
  return matches(USERNAME, username) && username.length >= min && username.length <= max;
}

/**
 * `basic`: letters, digits, `_`. `min-length`: same, at least 6 characters. `dash-dot`: letters, digits, `-`, `.`.
 * @example validateUserNameStrength('john_doe', 'min-length') // true
 */
export function validateUserNameStrength(
  username: string,
  strength: 'basic' | 'min-length' | 'dash-dot' = 'basic',
): boolean {
  return matches(USERNAME_RULES[strength], username);
}

function passwordClasses(password: string): number {
  return PASSWORD_RULES.filter(rule => matches(rule, password)).length;
}

/**
 * At least `minLength` characters with a lowercase letter, an uppercase letter, a digit and a symbol.
 * @example validatePassword('Str0ng!pass') // true
 */
export function validatePassword(password: string, minLength = 8): boolean {
  return passwordClasses(password) === PASSWORD_RULES.length && password.length >= minLength;
}

/**
 * `strong`: 12+ characters with lowercase, uppercase, digit and symbol.
 * `medium`: 8+ characters with at least three of those. `weak`: anything else.
 * @example validatePasswordStrength('Str0ng!Passw0rd') // 'strong'
 */
export function validatePasswordStrength(password: string): PasswordStrength {
  const classes = passwordClasses(password);
  if (classes === 4 && password.length >= 12) return 'strong';
  if (classes >= 3 && password.length >= 8) return 'medium';
  return 'weak';
}

/** ASCII letters only. */
export function validateAlphabetic(value: string): boolean {
  return matches(ALPHABETIC, value);
}

/** ASCII letters and digits only. */
export function validateAlphaNumeric(value: string): boolean {
  return matches(ALPHANUMERIC, value);
}

/** Digits only (a non-negative integer). @example validateNumeric('0042') // true */
export function validateNumeric(value: string | number): boolean {
  return matches(NUMERIC, typeof value === 'number' ? String(value) : value);
}

/** Optionally signed integer or decimal. @example validateDecimal('-12.50') // true */
export function validateDecimal(value: string): boolean {
  return matches(DECIMAL, value);
}

/** `true` for an empty or whitespace-only string. */
export function validateEmptyString(value: string): boolean {
  return matches(BLANK, value);
}

/** `true` for `null`, `undefined`, `''` or `NaN`. */
export function validateIsEmpty(value: unknown): boolean {
  return value === null || value === undefined || value === '' || Number.isNaN(value);
}

// ─── Date and time ───────────────────────────────────────────────────────────

/**
 * Real calendar date (leap years included) in one of these formats:
 * `ddmmyy` DD-MM-YYYY · `mmddyy` MM-DD-YYYY · `yymmdd` YYYY-MM-DD · `iso` YYYY-MM-DDTHH:mm:ss[.sss][Z|±HH:mm]
 * @example validateDate('29-02-2024') // true
 */
export function validateDate(date: string, format: DateFormat = 'ddmmyy'): boolean {
  return parseDate(date, format) !== null;
}

/**
 * Real calendar date that is not in the future. Same formats as {@link validateDate}.
 * @example validateDob('15-08-1990') // true
 */
export function validateDob(dob: string, format: DateFormat = 'ddmmyy'): boolean {
  const date = parseDate(dob, format);
  const now = new Date();
  return (
    date !== null && date <= now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate()
  );
}

/** 24-hour `HH:mm` or `HH:mm:ss`. @example validateTime('23:59:59') // true */
export function validateTime(time: string, format: TimeFormat = 'hhmmss'): boolean {
  return matches(TIME_FORMATS[format], time);
}

// ─── Phone numbers ───────────────────────────────────────────────────────────

/** Matches `phoneRegex`, by default exactly 10 digits. */
export function validatePhoneNumber(phoneNumber: string, phoneRegex: RegExp = TEN_DIGITS): boolean {
  return matches(phoneRegex, phoneNumber);
}

/**
 * Starts with `countryCode` and the rest matches `regex`.
 * @example validatePhoneNumberWithCountryCode('+447911123456', '+44') // true
 */
export function validatePhoneNumberWithCountryCode(
  phoneNumber: string,
  countryCode = '+91',
  regex: RegExp = TEN_DIGITS,
): boolean {
  return (
    typeof phoneNumber === 'string' &&
    phoneNumber.startsWith(countryCode) &&
    regex.test(phoneNumber.slice(countryCode.length))
  );
}

/** International E.164 format. @example validateE164PhoneNumber('+14155552671') // true */
export function validateE164PhoneNumber(phoneNumber: string): boolean {
  return matches(E164_PHONE, phoneNumber);
}

/**
 * Indian mobile number with an optional `+91` or `0` prefix.
 * @example validateIndianPhoneNumber('+91 9876543210') // true
 */
export function validateIndianPhoneNumber(phoneNumber: string): boolean {
  return matches(INDIAN_PHONE, phoneNumber);
}

/**
 * NANP number with an optional `+1`; area code may be in parentheses; separators: space, `-`, `.`.
 * @example validateUsPhoneNumber('(212) 555-0123') // true
 */
export function validateUsPhoneNumber(phoneNumber: string): boolean {
  return matches(US_PHONE, phoneNumber);
}

// ─── Finance and identifiers ─────────────────────────────────────────────────

/**
 * 12–19 digit card number passing the Luhn check. Spaces and dashes are ignored.
 * @example validateCreditCardNumber('4111 1111 1111 1111') // true
 */
export function validateCreditCardNumber(cardNumber: string): boolean {
  const digits = stripSeparators(cardNumber);
  return CARD_NUMBER.test(digits) && luhn(digits);
}

/**
 * Card number of the given network that passes the Luhn check. Spaces and dashes are ignored.
 * @example validateCreditCard('3782 822463 10005', 'amex') // true
 */
export function validateCreditCard(cardNumber: string, type: CardType = 'visa'): boolean {
  const digits = stripSeparators(cardNumber);
  return CARD_TYPES[type].test(digits) && luhn(digits);
}

/**
 * `MM/YY` or `MM/YYYY` that has not expired yet (a card is valid through the end of its month).
 * @example validateCreditCardExpiration('12/2030') // true
 */
export function validateCreditCardExpiration(expiration: string): boolean {
  const match = typeof expiration === 'string' ? CARD_EXPIRY.exec(expiration) : null;
  if (!match) return false;
  const month = Number(match[1]);
  const year = Number(match[2].length === 2 ? `20${match[2]}` : match[2]);
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

/** US dollar amount with optional `$`, thousands separators and cents. @example validateCurrency('$1,234.56') // true */
export function validateCurrency(amount: string): boolean {
  return matches(CURRENCY, amount);
}

/** `0x`-prefixed 40-hex-digit address (EIP-55 checksum casing is not verified). */
export function validateEthereumAddress(address: string): boolean {
  return matches(ETHEREUM_ADDRESS, address);
}

/** ISBN-10 with a valid check digit. Spaces and dashes are ignored. @example validateISBN10('0-306-40615-2') // true */
export function validateISBN10(isbn: string): boolean {
  const chars = stripSeparators(isbn).toUpperCase();
  if (!ISBN10.test(chars)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += (chars[i] === 'X' ? 10 : Number(chars[i])) * (10 - i);
  return sum % 11 === 0;
}

/** ISBN-13 with a valid check digit. Spaces and dashes are ignored. @example validateISBN13('978-0-306-40615-7') // true */
export function validateISBN13(isbn: string): boolean {
  const digits = stripSeparators(isbn);
  if (!ISBN13.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 13; i++) sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
  return sum % 10 === 0;
}

/**
 * US Social Security Number, `123-45-6789`, `123 45 6789` or `123456789`. Rejects never-issued ranges.
 * @example validateSSN('123-45-6789') // true
 */
export function validateSSN(ssn: string): boolean {
  return matches(SSN, ssn);
}

/** `12345` or `12345-6789`. */
export function validateUSZipCode(zipCode: string): boolean {
  return matches(US_ZIP_CODE, zipCode);
}

/** -90 to 90. @example validateLatitude('-33.8688') // true */
export function validateLatitude(latitude: string | number): boolean {
  return typeof latitude === 'number' ? Math.abs(latitude) <= 90 : matches(LATITUDE, latitude);
}

/** -180 to 180. @example validateLongitude(151.2093) // true */
export function validateLongitude(longitude: string | number): boolean {
  return typeof longitude === 'number' ? Math.abs(longitude) <= 180 : matches(LONGITUDE, longitude);
}

// ─── India ───────────────────────────────────────────────────────────────────

/** Permanent Account Number. @example validatePAN('ABCPE1234F') // true */
export function validatePAN(pan: string): boolean {
  return matches(PAN, pan);
}

const VERHOEFF_D = [
  '0123456789',
  '1234067895',
  '2340178956',
  '3401289567',
  '4012395678',
  '5987604321',
  '6598710432',
  '7659821043',
  '8765932104',
  '9876543210',
];
const VERHOEFF_P = [
  '0123456789',
  '1576283094',
  '5803796142',
  '8916043527',
  '9453126870',
  '4286573901',
  '2793806415',
  '7046913258',
];

/**
 * 12-digit Aadhaar number with a valid Verhoeff check digit; may be grouped as `1234 5678 9012`.
 * @example validateAadhaar('2345 6789 0124') // true
 */
export function validateAadhaar(aadhaar: string): boolean {
  if (!matches(AADHAAR, aadhaar)) return false;
  const digits = stripSeparators(aadhaar);
  let check = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = Number(digits[digits.length - 1 - i]);
    check = Number(VERHOEFF_D[check][Number(VERHOEFF_P[i % 8][digit])]);
  }
  return check === 0;
}

const BASE36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** 15-character GST Identification Number with a valid check character. @example validateGSTIN('27AAPFU0939F1ZV') // true */
export function validateGSTIN(gstin: string): boolean {
  if (!matches(GSTIN, gstin)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = BASE36.indexOf(gstin[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return BASE36[(36 - (sum % 36)) % 36] === gstin[14];
}

/** Bank branch IFSC code. @example validateIFSC('SBIN0001234') // true */
export function validateIFSC(ifsc: string): boolean {
  return matches(IFSC, ifsc);
}

/** 6-digit postal PIN code, optionally written `110 001`. @example validateIndianPincode('110001') // true */
export function validateIndianPincode(pincode: string): boolean {
  return matches(INDIAN_PINCODE, pincode);
}

// ─── Raw patterns ────────────────────────────────────────────────────────────

/**
 * The regular expressions behind the validators that need no extra logic, for use with
 * schema libraries (`z.string().regex(patterns.email)`) or your own checks. None use the `g` flag.
 */
export const patterns = Object.freeze({
  email: EMAIL,
  url: URL_PATTERN,
  link: LINK,
  domain: DOMAIN,
  ipv4: IPV4,
  ipv6: IPV6,
  macAddress: MAC_ADDRESS,
  slug: SLUG,
  uuid: UUID,
  mongodbId: MONGODB_ID,
  jwt: JWT,
  base64: BASE64,
  semver: SEMVER,
  hexColor: HEX_COLOR,
  htmlTag: HTML_TAG,
  youtubeUrl: YOUTUBE_URL,
  markdownImage: MARKDOWN_IMAGE,
  imageFile: IMAGE_FILE,
  hashtag: HASHTAG,
  name: NAME,
  username: USERNAME,
  alphabetic: ALPHABETIC,
  alphanumeric: ALPHANUMERIC,
  numeric: NUMERIC,
  decimal: DECIMAL,
  time: TIME_FORMATS.hhmm,
  timeWithSeconds: TIME_FORMATS.hhmmss,
  e164PhoneNumber: E164_PHONE,
  indianPhoneNumber: INDIAN_PHONE,
  usPhoneNumber: US_PHONE,
  currency: CURRENCY,
  ethereumAddress: ETHEREUM_ADDRESS,
  ssn: SSN,
  usZipCode: US_ZIP_CODE,
  latitude: LATITUDE,
  longitude: LONGITUDE,
  pan: PAN,
  ifsc: IFSC,
  indianPincode: INDIAN_PINCODE,
});

// ─── Deprecated (kept for 1.x compatibility; will be removed in 3.0) ─────────

/** @deprecated Use {@link validateIPv6Address}. */
export const validateIp6Address = validateIPv6Address;
/** @deprecated Use {@link validateDecimal}. */
export const validateDecimalNumberic = validateDecimal;
/** @deprecated Use {@link validateEthereumAddress}. */
export const validateAddress = validateEthereumAddress;
/** @deprecated Use {@link validateName}. */
export const validateOnlyStringName = validateName;
/** @deprecated Use {@link validatePassword}, which takes the same `minLength` argument. */
export const validateStrongPasswordMinLength = validatePassword;
/** @deprecated Use {@link validateUSZipCode}. */
export const validateZIPCode = validateUSZipCode;
/** @deprecated Use {@link validateHtmlTag}, which now also accepts single tags. */
export const validateHTMLTag = validateHtmlTag;
/** @deprecated Use `validateTime(time, 'hhmm')`. */
export function validate24TimeFormat(time: string): boolean {
  return validateTime(time, 'hhmm');
}
