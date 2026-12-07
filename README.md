# regexx

Typed, zero-dependency validators and regular expressions for everyday formats: email, URL, IP, phone numbers, credit cards, UUIDs, dates, passwords, Indian IDs (PAN, Aadhaar, GSTIN, IFSC) and more.

[![npm](https://img.shields.io/npm/v/regexx)](https://www.npmjs.com/package/regexx)
[![license](https://img.shields.io/npm/l/regexx)](LICENSE)
![types](https://img.shields.io/npm/types/regexx)

- **Strict:** every pattern is anchored, dates are checked against the real calendar, and card numbers, ISBNs, Aadhaar and GSTIN are checksum-verified.
- **Safe:** no catastrophic backtracking (ReDoS), and non-string input returns `false` instead of throwing or matching the text `"null"`.
- **Small:** no dependencies. Works in Node.js 16+, browsers and bundlers, with both `import` and `require`.
- **Typed:** ships TypeScript declarations with an example for every function.

## Install

```bash
npm install regexx
# or: pnpm add regexx · yarn add regexx · bun add regexx
```

## Usage

```ts
import { validateEmail, validatePasswordStrength, validateDate, patterns } from 'regexx';
// CommonJS: const { validateEmail } = require('regexx');

validateEmail('jane@example.com'); // true
validateDate('29-02-2023'); // false, 2023 is not a leap year
validatePasswordStrength('Str0ng!Passw0rd'); // 'strong'
patterns.uuid.test('123e4567-e89b-42d3-a456-426614174000'); // true
```

## API

Every function returns a `boolean`, except `validatePasswordStrength`.

### Internet

| Function                                        | Accepts                                                                                                                    |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `validateEmail(email)`                          | `user@example.com`; local part up to 64 characters, 254 in total                                                           |
| `validateURL(url)`                              | `http`, `https` or `ftp` URL with a domain, IPv4 or `localhost` host; optional credentials, port, path, query and fragment |
| `validateLink(link)`                            | Same as `validateURL`, but the protocol is optional: `example.com/docs`                                                    |
| `validateDomainName(domain)`                    | `sub.example.co.uk`, including punycode (`xn--`) TLDs                                                                      |
| `validateIPv4Address(ip)`                       | `192.168.1.1` (no leading zeros)                                                                                           |
| `validateIPv6Address(ip)`                       | Full, compressed (`fe80::1`) and IPv4-embedded (`::ffff:192.0.2.1`)                                                        |
| `validateIP(ip)`                                | IPv4 or IPv6                                                                                                               |
| `validateMACAddress(mac)`                       | `01:23:45:67:89:ab`, `01-23-45-67-89-ab`, `0123.4567.89ab`, `0123456789ab`                                                 |
| `validateSlug(slug)`                            | `hello-world-2`                                                                                                            |
| `validateUUID(uuid, version?)`                  | RFC 9562 versions 1–8 plus the nil and max UUIDs; pass `version` to require one                                            |
| `validateMongodbId(id)`                         | 24 hex characters                                                                                                          |
| `validateJWT(token)`                            | `header.payload.signature` shape (the signature is not verified)                                                           |
| `validateBase64(value)`                         | Padded, standard-alphabet Base64                                                                                           |
| `validateSemver(version)`                       | `1.2.3-beta.1+build.5`                                                                                                     |
| `validateHexadecimalColor(color)`               | `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`                                                                                    |
| `validateHtmlTag(tag)`                          | `<p>text</p>`, `<br />`, `<div class="x">`, `</div>`                                                                       |
| `validateYouTubeURL(url)`                       | Watch, Shorts, embed, live and `youtu.be` links                                                                            |
| `validateMarkdownImageURL(markdown)`            | `![alt](https://example.com/a.png "title")`                                                                                |
| `validateImageFile(filename, extraExtensions?)` | Extension is jpg, jpeg, png, gif, webp, avif, bmp or one you pass, e.g. `['heic']`. Checks the name only, not the contents |
| `validateHashTag(hashtag)`                      | `#100DaysOfCode`, `#हिंदी`; needs at least one letter                                                                      |

### Text, names and passwords

| Function                                             | Accepts                                                                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `validateName(name)`                                 | Any script; words joined by a space, `'`, `-` or `.`: `Renée O'Brien-Smith`, `J. R. R. Tolkien`                   |
| `validateUserName(username, min = 6, max = 32)`      | Letters, digits, `.` and `_`; cannot start or end with `.`/`_` or repeat them                                     |
| `validateUserNameStrength(username, rule = 'basic')` | `'basic'`: letters, digits, `_`. `'min-length'`: the same, 6+ characters. `'dash-dot'`: letters, digits, `-`, `.` |
| `validatePassword(password, minLength = 8)`          | A lowercase letter, an uppercase letter, a digit and a symbol                                                     |
| `validatePasswordStrength(password)`                 | Returns `'strong'` (12+ characters, all four kinds), `'medium'` (8+ characters, three kinds) or `'weak'`          |
| `validateAlphabetic(value)`                          | ASCII letters only                                                                                                |
| `validateAlphaNumeric(value)`                        | ASCII letters and digits only                                                                                     |
| `validateNumeric(value)`                             | Digits only; takes a string or a number                                                                           |
| `validateDecimal(value)`                             | `42`, `-12.5`, `+3`, `.5`                                                                                         |
| `validateEmptyString(value)`                         | `''` or whitespace only                                                                                           |
| `validateIsEmpty(value)`                             | `null`, `undefined`, `''` or `NaN`                                                                                |

### Date and time

| Function                                | Accepts                                                     |
| --------------------------------------- | ----------------------------------------------------------- |
| `validateDate(date, format = 'ddmmyy')` | A real calendar date in one of the formats below            |
| `validateDob(dob, format = 'ddmmyy')`   | A real calendar date that is not in the future              |
| `validateTime(time, format = 'hhmmss')` | 24-hour time: `'hhmm'` (`23:59`) or `'hhmmss'` (`23:59:59`) |

| `format`   | Example                                                                         |
| ---------- | ------------------------------------------------------------------------------- |
| `'ddmmyy'` | `31-12-2024`                                                                    |
| `'mmddyy'` | `12-31-2024`                                                                    |
| `'yymmdd'` | `2024-12-31`                                                                    |
| `'iso'`    | `2024-12-31T23:59:59`, with optional `.sss` fraction and `Z` or `±HH:mm` offset |

The format names use `yy`, but the year must always have four digits.

### Phone numbers

| Function                                                                      | Accepts                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `validatePhoneNumber(phone, regex = /^\d{10}$/)`                              | Your pattern; 10 digits by default                                          |
| `validatePhoneNumberWithCountryCode(phone, code = '+91', regex = /^\d{10}$/)` | Starts with `code` and the rest matches `regex`: `('+447911123456', '+44')` |
| `validateE164PhoneNumber(phone)`                                              | `+14155552671`                                                              |
| `validateIndianPhoneNumber(phone)`                                            | `9876543210`, `+91 9876543210`, `+91-9876543210`, `09876543210`             |
| `validateUsPhoneNumber(phone)`                                                | `(212) 555-0123`, `212.555.0123`, `+1 212 555 0123`                         |

### Finance and identifiers

| Function                                    | Accepts                                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `validateCreditCardNumber(number)`          | 12–19 digits passing the Luhn check; spaces and dashes are ignored                        |
| `validateCreditCard(number, type = 'visa')` | `'visa'`, `'mastercard'` (including 2-series), `'amex'` or `'discover'`; Luhn-checked     |
| `validateCreditCardExpiration(expiry)`      | `MM/YY` or `MM/YYYY` that has not expired                                                 |
| `validateCurrency(amount)`                  | `$1,234.56`, `1234.56`, `-$5.00`                                                          |
| `validateEthereumAddress(address)`          | `0x` followed by 40 hex characters (EIP-55 casing is not checked)                         |
| `validateISBN10(isbn)`                      | `0-306-40615-2`, `080442957X`; check digit verified                                       |
| `validateISBN13(isbn)`                      | `978-0-306-40615-7`; check digit verified                                                 |
| `validateSSN(ssn)`                          | `123-45-6789`, `123 45 6789`, `123456789`; rejects ranges never issued (000, 666, 9xx, …) |
| `validateUSZipCode(zip)`                    | `12345` or `12345-6789`                                                                   |
| `validateLatitude(value)`                   | -90 to 90, as a string or a number                                                        |
| `validateLongitude(value)`                  | -180 to 180, as a string or a number                                                      |

### India

| Function                         | Accepts                                                           |
| -------------------------------- | ----------------------------------------------------------------- |
| `validatePAN(pan)`               | `ABCPE1234F`                                                      |
| `validateAadhaar(aadhaar)`       | `234567890124` or `2345 6789 0124`; Verhoeff check digit verified |
| `validateGSTIN(gstin)`           | `27AAPFU0939F1ZV`; check character verified                       |
| `validateIFSC(ifsc)`             | `SBIN0001234`                                                     |
| `validateIndianPincode(pincode)` | `110001` or `110 001`                                             |

## Raw patterns

`patterns` exposes the regular expressions behind every validator that needs no extra logic, so you can reuse them in schema libraries or your own checks. None use the `g` flag, so they are safe to share.

```ts
import { z } from 'zod';
import { patterns } from 'regexx';

const User = z.object({
  id: z.string().regex(patterns.uuid),
  email: z.string().regex(patterns.email),
});
```

Available keys: `email`, `url`, `link`, `domain`, `ipv4`, `ipv6`, `macAddress`, `slug`, `uuid`, `mongodbId`, `jwt`, `base64`, `semver`, `hexColor`, `htmlTag`, `youtubeUrl`, `markdownImage`, `imageFile`, `hashtag`, `name`, `username`, `alphabetic`, `alphanumeric`, `numeric`, `decimal`, `time`, `timeWithSeconds`, `e164PhoneNumber`, `indianPhoneNumber`, `usPhoneNumber`, `currency`, `ethereumAddress`, `ssn`, `usZipCode`, `latitude`, `longitude`, `pan`, `ifsc`, `indianPincode`.

Validators that need a checksum or a calendar (credit cards, ISBN, Aadhaar, GSTIN, dates) are available only as functions.

## Upgrading from 1.x

Most code keeps working. Check these changes:

- **Stricter validation.** Inputs that passed only because of a bug now return `false`. For example, `validateEmail('junk a@b.com junk')`, `validateDate('31-02-2024')`, `validateTime('99:99:99')`, `validateIPv4Address('01.1.1.1')` and Luhn-invalid card numbers.
- **`validatePasswordStrength`** returns `'weak' | 'medium' | 'strong'` instead of `'password is …'` strings.
- **`validateCreditCardExpiration`** rejects expired dates and also accepts `MM/YY`.
- **`validateDob`** rejects impossible and future dates.
- **`validateUsPhoneNumber`** requires a real area code (first digit 2–9) and now accepts spaces and a `+1` prefix.
- **`validateIndianPhoneNumber`** no longer requires `+91`, but the number must start with 6–9.
- **`validateHtmlTag`** also accepts a single tag such as `<div>`, which is what `validateHTMLTag` used to check.
- **Deep imports** such as `regexx/lib/index.js` are blocked by the `exports` map; import from `regexx`.

These names still work but are deprecated and will be removed in 3.0:

| 1.x                               | 2.x                          |
| --------------------------------- | ---------------------------- |
| `validateIp6Address`              | `validateIPv6Address`        |
| `validateDecimalNumberic`         | `validateDecimal`            |
| `validateAddress`                 | `validateEthereumAddress`    |
| `validateOnlyStringName`          | `validateName`               |
| `validateStrongPasswordMinLength` | `validatePassword`           |
| `validateZIPCode`                 | `validateUSZipCode`          |
| `validateHTMLTag`                 | `validateHtmlTag`            |
| `validate24TimeFormat(time)`      | `validateTime(time, 'hhmm')` |

## Development

Requires Node.js 22.18 or later; the test runner loads the TypeScript tests natively. Formatting uses [Bun](https://bun.com), configured in `bunfig.toml`.

```bash
bun install
bun run build          # compile src/ to lib/
bun run dev            # rebuild lib/ on every change
bun run typecheck      # type-check src/ without emitting
bun run test           # build, type-check the tests, run them with node --test
bun run test:bun       # build, then run the same tests with bun test
bun run format         # format every file with bun fmt
bun run format:check   # fail if any file is not formatted
```

npm, pnpm and yarn work too (`npm test`, `npm run build`, …); only the `format` scripts need Bun.

## License

[MIT](LICENSE) © Shippu Sharma

[![LinkedIn](https://img.shields.io/badge/LinkedIn-%230077B5.svg?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/shippu-sharma)
[![GitHub](https://img.shields.io/badge/GitHub-%23404d59.svg?logo=github&logoColor=white)](https://github.com/shippusharma)
