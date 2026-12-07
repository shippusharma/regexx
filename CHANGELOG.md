# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/).

# regexx :: 2.0.0 (2026-12-07)

### Breaking

- `validatePasswordStrength` returns `'weak' | 'medium' | 'strong'`; uppercase-only and other passwords are no longer reported as "invalid".
- Validation is stricter across the board (see fixes below); inputs that only passed because of a bug now return `false`.
- `validateCreditCardExpiration` rejects expired dates; `validateDob` rejects impossible and future dates.
- `validateUsPhoneNumber` requires a valid NANP area code; `validateIndianPhoneNumber` requires a 6–9 first digit (the `+91` prefix is now optional).
- Added an `exports` map, so deep imports such as `regexx/lib/index.js` no longer resolve.

### Fixed

- ReDoS: `validateHtmlTag` backtracked exponentially; matching time doubled with each extra character (`'<a'` plus 26 spaces took 0.3 s, 36 spaces would take about 5 minutes).
- Unanchored patterns accepted surrounding junk: `validateEmail`, `validateURL`, `validateLink`, `validateHashTag`, `validateYouTubeURL`, `validateMarkdownImageURL`, `validateHTMLTag`, `validateZIPCode`.
- `validateEmail` rejected uppercase addresses.
- `validateIp6Address` rejected compressed (`::1`) and IPv4-embedded addresses; `validateIPv4Address` accepted leading zeros.
- `validateDate`, `validateDob` and `validateTime` accepted impossible values (`31-02-2000`, `99:99:99`); `validateDate(…, 'iso')` rejected `Date#toISOString()` output.
- `validateCreditCard` skipped the Luhn check and rejected spaced or dashed numbers; `validateCreditCardNumber` rejected 15-digit Amex and other non-16-digit cards.
- `validateImageFile` accepted names like `notanimagejpg` and did not escape custom extensions.
- `validatePhoneNumberWithCountryCode` accepted the country code anywhere in the string.
- `validateStrongPasswordMinLength` rejected `_`; `validatePassword` rejected common symbols such as `,`, `<` and spaces.
- `validateSSN`, `validateDomainName`, `validateMACAddress`, `validateCurrency`, `validateISBN13` (now checksum-verified) and `validateOnlyStringName` accepted invalid input or rejected valid input.
- Validators no longer coerce `null`/`undefined` to the strings `"null"`/`"undefined"` (`validateAlphabetic(null)` was `true`).

### Added

- `validateUUID`, `validateSlug`, `validateJWT`, `validateBase64`, `validateSemver`, `validateE164PhoneNumber`, `validateISBN10`, `validateLatitude`, `validateLongitude`.
- India: `validatePAN`, `validateAadhaar` (Verhoeff), `validateGSTIN` (check character), `validateIFSC`, `validateIndianPincode`.
- `validateCreditCard` supports `'discover'` and Mastercard 2-series; `validateDate` supports `'mmddyy'`; `validateDob` takes a format.
- `patterns`: the raw regular expressions, for schema libraries and custom checks.
- Exported types `DateFormat`, `TimeFormat`, `CardType`, `PasswordStrength`.

### Renamed (old names kept as deprecated aliases)

- `validateIp6Address` → `validateIPv6Address`, `validateDecimalNumberic` → `validateDecimal`, `validateAddress` → `validateEthereumAddress`, `validateOnlyStringName` → `validateName`, `validateStrongPasswordMinLength` → `validatePassword`, `validateZIPCode` → `validateUSZipCode`, `validateHTMLTag` → `validateHtmlTag`, `validate24TimeFormat` → `validateTime(time, 'hhmm')`.

### Tooling and docs

- TypeScript 7; tests run on the built package with Node's built-in test runner. Removed Jest, ts-jest, ts-node and nodemon.
- Type declarations are generated from the source; the hand-written, out-of-date `index.d.ts` was removed.
- README rewritten with a complete API reference and an upgrade guide from 1.x.
- Renamed `LICENCE` to `LICENSE` and updated the copyright years to 2023-2026.

# regexx :: 1.1.2 (2024-11-22)

### Added

- `validateIP` (IPv4 or IPv6), `validateMACAddress`, `validateCurrency`, `validateUSZipCode`, `validateHTMLTag` and `validateOnlyStringName`.
- Jest test suite for the existing validators.
- `CODE_OF_CONDUCT.md`.

### Fixed

- `validateStrongPasswordMinLength` lost the backslashes in its generated pattern (`\d` became a literal `d`), so it rejected almost every password.

### Changed

- `package.json`: structured `author` field, `engines.node` simplified to `>=16`, TypeScript 5.6.
- The licence copyright line now includes a year (2024).

# regexx :: 1.0.2 (2024-02-25)

### Added

- `validateEmptyString` and `validateIsEmpty`.
- TypeScript type declarations.

### Changed

- **Breaking:** `validateUserName(value, min, max)` takes `min` and `max` as arguments instead of an options object `{ min, max }`.
- `validatePassword` and `validatePasswordStrength` accept more special characters (`=`, `?`, `{`, `}`, `/`, `~` and others).

# regexx :: 1.0.1 (2023-12-23)

First published release: 37 validators, compiled to CommonJS in `lib/` with type declarations.

- Internet: `validateEmail`, `validateURL`, `validateLink`, `validateDomainName`, `validateIPv4Address`, `validateIp6Address`, `validateHexadecimalColor`, `validateHtmlTag`, `validateHashTag`, `validateYouTubeURL`, `validateMarkdownImageURL`, `validateImageFile`, `validateMongodbId`.
- Accounts: `validatePassword`, `validatePasswordStrength`, `validateStrongPasswordMinLength`, `validateUserName`, `validateUserNameStrength`.
- Phone numbers: `validatePhoneNumber`, `validatePhoneNumberWithCountryCode`, `validateIndianPhoneNumber`, `validateUsPhoneNumber`.
- Date and time: `validateDate`, `validateDob`, `validateTime`, `validate24TimeFormat`.
- Finance and IDs: `validateCreditCard`, `validateCreditCardNumber`, `validateCreditCardExpiration`, `validateAddress` (Ethereum), `validateSSN`, `validateZIPCode`, `validateISBN13`.
- Text: `validateAlphabetic`, `validateAlphaNumeric`, `validateNumeric`, `validateDecimalNumberic`.
