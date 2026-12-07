import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { isIPv4, isIPv6 } from 'node:net';
import * as regexx from 'regexx';
import {
  patterns,
  validate24TimeFormat,
  validateAadhaar,
  validateAlphabetic,
  validateAlphaNumeric,
  validateBase64,
  validateCreditCard,
  validateCreditCardExpiration,
  validateCreditCardNumber,
  validateCurrency,
  validateDate,
  validateDecimal,
  validateDob,
  validateDomainName,
  validateE164PhoneNumber,
  validateEmail,
  validateEmptyString,
  validateEthereumAddress,
  validateGSTIN,
  validateHashTag,
  validateHexadecimalColor,
  validateHtmlTag,
  validateIFSC,
  validateImageFile,
  validateIndianPhoneNumber,
  validateIndianPincode,
  validateIP,
  validateIPv4Address,
  validateIPv6Address,
  validateISBN10,
  validateISBN13,
  validateIsEmpty,
  validateJWT,
  validateLatitude,
  validateLink,
  validateLongitude,
  validateMACAddress,
  validateMarkdownImageURL,
  validateMongodbId,
  validateName,
  validateNumeric,
  validatePAN,
  validatePassword,
  validatePasswordStrength,
  validatePhoneNumber,
  validatePhoneNumberWithCountryCode,
  validateSemver,
  validateSlug,
  validateSSN,
  validateTime,
  validateURL,
  validateUSZipCode,
  validateUsPhoneNumber,
  validateUserName,
  validateUserNameStrength,
  validateUUID,
  validateYouTubeURL,
  type PasswordStrength,
} from 'regexx';

function check(fn: (value: string) => boolean, valid: string[], invalid: string[]): void {
  for (const value of valid)
    assert.equal(fn(value), true, `expected valid: ${JSON.stringify(value)}`);
  for (const value of invalid)
    assert.equal(fn(value), false, `expected invalid: ${JSON.stringify(value)}`);
}

const pad = (n: number) => String(n).padStart(2, '0');
const ddmmyyyy = (date: Date) =>
  `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;

describe('internet', () => {
  test('validateEmail', () => {
    check(
      validateEmail,
      [
        'test@example.com',
        'John.Doe+tag@Example.co.uk',
        "o'reilly@mail.example.org",
        'a_b-c@sub.domain.io',
        'user@xn--80ak6aa92e.com',
      ],
      [
        'invalid-email',
        'junk foo@bar.com junk',
        'foo@bar',
        '.foo@bar.com',
        'foo..bar@bar.com',
        'foo@-bar.com',
        'foo@bar..com',
        'foo@bar.c',
        `${'a'.repeat(65)}@example.com`,
        'foo bar@example.com',
        '',
      ],
    );
  });

  test('validateURL', () => {
    check(
      validateURL,
      [
        'https://www.example.com',
        'http://localhost:3000/path?q=1#top',
        'ftp://192.168.0.1/file.txt',
        'https://user:pass@example.com:8080/a/b',
        'https://xn--80ak6aa92e.com',
      ],
      [
        'invalid-url',
        'example.com',
        'http://a b c',
        'https://',
        'http://-bad.com',
        'http://999.1.1.1',
        'mailto:x@y.com',
        'https://example.com/ space',
      ],
    );
  });

  test('validateLink', () => {
    check(
      validateLink,
      ['https://example.com', 'example.com/docs?x=1', 'www.example.org', 'localhost:8080'],
      ['invalid-link', 'a b.com', 'hello', 'http://', '.com'],
    );
  });

  test('validateDomainName', () => {
    check(
      validateDomainName,
      ['example.com', 'sub.example.co.uk', 'my-site.io', 'xn--80ak6aa92e.com'],
      [
        '-bad..com',
        'example',
        'exa_mple.com',
        '-example.com',
        'example-.com',
        'example.c',
        `${'a'.repeat(64)}.com`,
      ],
    );
  });

  test('validateIPv4Address', () => {
    check(
      validateIPv4Address,
      ['192.168.1.1', '0.0.0.0', '255.255.255.255', '10.0.0.10'],
      ['999.999.999.999', '01.002.3.4', '1.2.3', '1.2.3.4.5', '256.1.1.1', ' 1.2.3.4'],
    );
  });

  test('validateIPv6Address', () => {
    check(
      validateIPv6Address,
      [
        '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
        '::1',
        '::',
        'fe80::1',
        '2001:db8::8a2e:370:7334',
        '::ffff:192.168.1.1',
        '64:ff9b::192.0.2.33',
        'FE80::ABCD',
      ],
      [
        'invalid-ip6',
        '2001:db8::85a3::7334',
        '12345::',
        '1:2:3:4:5:6:7:8:9',
        ':1',
        'gggg::1',
        '::ffff:999.1.1.1',
      ],
    );
  });

  test('IPv4 and IPv6 agree with node:net', () => {
    const samples = [
      '0.0.0.0',
      '256.0.0.1',
      '01.1.1.1',
      '1.1.1',
      '1.1.1.1.',
      '::ffff:01.2.3.4',
      '1:::2',
      '1:',
      ':1:2',
      'fe80::1::',
    ];
    // Every position and length of "::" compression, with and without an embedded IPv4 tail.
    const hex = ['1', '22', '333', '4444', 'a', 'bb', 'ccc', 'dddd'];
    for (let start = 0; start <= 8; start++) {
      for (let len = 0; start + len <= 8; len++) {
        const head = hex.slice(0, start).join(':');
        samples.push(`${head}::${hex.slice(start + len).join(':')}`);
        if (start + len <= 6)
          samples.push(`${head}::${[...hex.slice(start + len, 6), '10.0.0.1'].join(':')}`);
      }
    }
    samples.push(hex.join(':'), `${hex.slice(0, 6).join(':')}:10.0.0.1`);
    for (const sample of samples) {
      assert.equal(validateIPv4Address(sample), isIPv4(sample), `IPv4 ${sample}`);
      assert.equal(validateIPv6Address(sample), isIPv6(sample), `IPv6 ${sample}`);
    }
  });

  test('validateIP', () => {
    check(
      validateIP,
      ['192.168.1.1', '2001:0db8:85a3:0000:0000:8a2e:0370:7334', '::1'],
      ['invalid-ip', '1.2.3.256', '::g'],
    );
  });

  test('validateMACAddress', () => {
    check(
      validateMACAddress,
      ['01:23:45:67:89:AB', '01-23-45-67-89-ab', '0123.4567.89ab', '0123456789AB'],
      ['01:23-45.67:89AB', '01:23:45:67:89', '01:23:45:67:89:AG', '0123.4567.89a'],
    );
  });

  test('validateSlug', () => {
    check(
      validateSlug,
      ['hello-world', 'post-123', 'a'],
      ['Hello-World', 'hello--world', '-hello', 'hello-', 'hello_world', ''],
    );
  });

  test('validateUUID', () => {
    check(
      validateUUID,
      [
        '123e4567-e89b-42d3-a456-426614174000',
        'c232ab00-9414-11ec-b3c8-9f6bdeced846',
        '01890a5d-ac96-774b-bcce-b302099a8057',
        '00000000-0000-0000-0000-000000000000',
        'FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF',
      ],
      [
        '123e4567-e89b-02d3-a456-426614174000',
        '123e4567-e89b-42d3-c456-426614174000',
        '123e4567e89b42d3a456426614174000',
        'not-a-uuid',
      ],
    );
    assert.equal(validateUUID('123e4567-e89b-42d3-a456-426614174000', 4), true);
    assert.equal(validateUUID('01890a5d-ac96-774b-bcce-b302099a8057', 7), true);
    assert.equal(validateUUID('123e4567-e89b-42d3-a456-426614174000', 7), false);
    assert.equal(validateUUID('00000000-0000-0000-0000-000000000000', 4), false);
  });

  test('validateMongodbId', () => {
    check(
      validateMongodbId,
      ['507f1f77bcf86cd799439011', '507F1F77BCF86CD799439011'],
      ['invalid-id', '507f1f77bcf86cd79943901', '507f1f77bcf86cd79943901z'],
    );
  });

  test('validateJWT', () => {
    check(
      validateJWT,
      [
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
        'eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIn0.',
      ],
      ['abc.def', 'a.b.c.d', 'abc.d+f.ghi', ''],
    );
  });

  test('validateBase64', () => {
    check(
      validateBase64,
      ['aGVsbG8=', 'aGVsbG8gd29ybGQ=', 'YQ==', 'YWJj'],
      ['', 'aGVsbG8', 'aGVsbG8===', 'a', 'aGVs bG8=', 'aGVsbG8-'],
    );
  });

  test('validateSemver', () => {
    check(
      validateSemver,
      ['1.0.0', '0.1.2', '1.2.3-alpha.1', '1.0.0-rc.1+build.123', '10.20.30'],
      ['1.0', '01.0.0', '1.0.0-', 'v1.0.0', '1.0.0-01', '1.0.0+'],
    );
  });

  test('validateHexadecimalColor', () => {
    check(
      validateHexadecimalColor,
      ['#fff', '#FFFA', '#1e90ff', '#1e90ff80'],
      ['invalid', 'fff', '#ff', '#fffff', '#ggg', '#1e90ff8'],
    );
  });

  test('validateHtmlTag', () => {
    check(
      validateHtmlTag,
      [
        '<div>Content</div>',
        '<p class="lead">Hi <b>there</b></p>',
        '<br/>',
        '<img src="a.png" />',
        "<div class='container'>",
        '</div>',
        '<custom-el></custom-el>',
      ],
      ['invalid', '<div>garbage', '<div>Content</span>', '<1div>', '<>', 'text <b>bold</b>'],
    );
  });

  test('validateYouTubeURL', () => {
    check(
      validateYouTubeURL,
      [
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
        'https://youtu.be/dQw4w9WgXcQ?t=42',
        'youtube.com/shorts/dQw4w9WgXcQ',
        'https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=10s',
        'https://www.youtube.com/embed/dQw4w9WgXcQ',
        'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
      ],
      [
        'https://www.youtube.com/watch?v=abc123',
        'youtu.be/abcdefghijkXYZ',
        'https://vimeo.com/123456789',
        'https://youtube.com/',
      ],
    );
  });

  test('validateMarkdownImageURL', () => {
    check(
      validateMarkdownImageURL,
      [
        '![alt text](https://example.com/image.jpg)',
        '![](http://cdn.example.com/a/b.PNG?w=200)',
        '![logo](https://example.com/logo.svg "Logo")',
      ],
      [
        'https://example.com/image.jpg',
        '![alt](https://example.com/file.pdf)',
        '![alt](ftp://example.com/a.png)',
        'x ![a](https://e.com/a.png)',
      ],
    );
  });

  test('validateImageFile', () => {
    check(
      validateImageFile,
      ['image.jpg', 'photo.JPEG', 'a.b.webp', 'pic.avif'],
      ['file.txt', 'notanimagejpg', 'image.jpg.exe', 'png'],
    );
    assert.equal(validateImageFile('photo.HEIC', ['heic']), true);
    assert.equal(validateImageFile('photo.heic', ['.HEIC']), true);
    assert.equal(validateImageFile('heic', ['heic']), false);
  });

  test('validateHashTag', () => {
    check(
      validateHashTag,
      ['#Hashtag', '#100DaysOfCode', '#snake_case', '#हिंदी', '#café'],
      ['invalid', 'not a #hashtag', '#', '#123', '#with space', '#hash-tag'],
    );
  });
});

describe('text, names and passwords', () => {
  test('validateName', () => {
    check(
      validateName,
      [
        'John Doe',
        "O'Brien",
        'Jean-Luc Picard',
        'J. R. R. Tolkien',
        'Renée',
        'José María',
        'Martin Luther King Jr.',
        'अमित शर्मा',
      ],
      ['John123', '   ', '', 'John  Doe', ' John', 'John ', 'John_Doe', '-John'],
    );
  });

  test('validateUserName', () => {
    check(
      validateUserName,
      ['username00', 'john.doe', 'john_doe_99', 'JohnDoe'],
      ['user', '_john99', 'john99_', 'john..doe', 'john._doe', 'john doe', 'a'.repeat(33)],
    );
    assert.equal(validateUserName('abc', 3, 5), true);
    assert.equal(validateUserName('abcdef', 3, 5), false);
  });

  test('validateUserNameStrength', () => {
    assert.equal(validateUserNameStrength('username'), true);
    assert.equal(validateUserNameStrength('invalid-username', 'min-length'), false);
    assert.equal(validateUserNameStrength('abcde', 'min-length'), false);
    assert.equal(validateUserNameStrength('abcdef', 'min-length'), true);
    assert.equal(validateUserNameStrength('john.doe-1', 'dash-dot'), true);
    assert.equal(validateUserNameStrength('john_doe', 'dash-dot'), false);
  });

  test('validatePassword', () => {
    check(
      validatePassword,
      ['StrongP@ss1', 'Abcdefg1,', 'Pass_word1', 'Pass word1'],
      ['weakpass', 'Sh0rt!', 'alllowercase1!', 'ALLUPPERCASE1!', 'NoDigits!!', 'NoSymbols123'],
    );
    assert.equal(validatePassword('StrongP@ss1', 12), false);
    assert.equal(validatePassword('Str0ng!Passw0rd', 12), true);
  });

  test('validatePasswordStrength', () => {
    const cases: [string, PasswordStrength][] = [
      ['Str0ng!Passw0rd', 'strong'],
      ['StrongP@ss1', 'medium'],
      ['Password1', 'medium'],
      ['Abcdefghijk!', 'medium'],
      ['PASSWORD', 'weak'],
      ['weakpass', 'weak'],
      ['Sh0rt!', 'weak'],
      ['', 'weak'],
    ];
    for (const [password, expected] of cases)
      assert.equal(validatePasswordStrength(password), expected, password);
  });

  test('validateAlphabetic / validateAlphaNumeric', () => {
    check(validateAlphabetic, ['abc', 'ABC'], ['123', 'abc1', '', 'ab c']);
    check(validateAlphaNumeric, ['abc123', 'ABC'], ['!@#$', 'abc 123', '']);
  });

  test('validateNumeric', () => {
    check(validateNumeric, ['123', '0042'], ['12a', '', ' 1', '-1', '1.5']);
    assert.equal(validateNumeric(123), true);
    for (const value of [NaN, -1, 1.5, Infinity])
      assert.equal(validateNumeric(value), false, String(value));
  });

  test('validateDecimal', () => {
    check(
      validateDecimal,
      ['123.45', '-12.5', '+3', '.5', '0'],
      ['invalid', '1.', '1.2.3', '-', '', '1,000'],
    );
  });

  test('validateEmptyString / validateIsEmpty', () => {
    check(validateEmptyString, ['', '   ', '\t\n'], ['a', ' a ']);
    for (const value of [null, undefined, '', NaN])
      assert.equal(validateIsEmpty(value), true, String(value));
    for (const value of [0, ' ', false, []])
      assert.equal(validateIsEmpty(value), false, String(value));
  });
});

describe('date and time', () => {
  test('validateDate', () => {
    check(
      validateDate,
      ['01-01-2020', '29-02-2024', '31-12-1999'],
      ['invalid', '99-99-9999', '31-02-2000', '29-02-2023', '00-01-2020', '1-1-2020', '01/01/2020'],
    );
    assert.equal(validateDate('12-31-2020', 'mmddyy'), true);
    assert.equal(validateDate('31-12-2020', 'mmddyy'), false);
    check(
      d => validateDate(d, 'yymmdd'),
      ['2024-02-29', '2000-02-29'],
      ['2023-02-29', '1900-02-29', '2024-04-31'],
    );
    check(
      d => validateDate(d, 'iso'),
      [
        new Date().toISOString(),
        '2024-01-15T10:30:00Z',
        '2024-01-15T10:30:00+05:30',
        '2024-01-15T10:30:00.123-08:00',
        '2024-01-15T10:30:00',
      ],
      [
        '2024-01-15',
        '2024-13-15T10:30:00Z',
        '2024-01-15T24:00:00Z',
        '2024-02-30T10:00:00Z',
        '2024-01-15 10:30:00',
      ],
    );
  });

  test('validateDob', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    check(
      validateDob,
      ['01-01-2000', ddmmyyyy(new Date())],
      ['32-01-2000', '31-02-2000', ddmmyyyy(tomorrow), `01-01-${new Date().getFullYear() + 1}`],
    );
    assert.equal(validateDob('2000-01-31', 'yymmdd'), true);
  });

  test('validateTime', () => {
    check(
      validateTime,
      ['12:00:00', '00:00:00', '23:59:59'],
      ['invalid', '99:99:99', '24:00:00', '12:60:00', '12:00'],
    );
    check(t => validateTime(t, 'hhmm'), ['23:59', '00:00'], ['7:30', '12:00:00', '24:00']);
    check(validate24TimeFormat, ['15:30'], ['25:00']);
  });
});

describe('phone numbers', () => {
  test('validatePhoneNumber', () => {
    check(validatePhoneNumber, ['9876543210'], ['invalid-phone', '987654321', '98765432101']);
    assert.equal(validatePhoneNumber('555-1234', /^\d{3}-\d{4}$/), true);
  });

  test('validatePhoneNumberWithCountryCode', () => {
    assert.equal(validatePhoneNumberWithCountryCode('+919876543210', '+91'), true);
    assert.equal(validatePhoneNumberWithCountryCode('+447911123456', '+44'), true);
    assert.equal(validatePhoneNumberWithCountryCode('9876543210', '+91'), false);
    assert.equal(validatePhoneNumberWithCountryCode('12+919876543210', '+91'), false);
    assert.equal(validatePhoneNumberWithCountryCode('+91987654321', '+91'), false);
  });

  test('validateE164PhoneNumber', () => {
    check(
      validateE164PhoneNumber,
      ['+14155552671', '+919876543210', '+442071838750'],
      ['14155552671', '+0123456', '+1 415 555 2671', '+1234567890123456'],
    );
  });

  test('validateIndianPhoneNumber', () => {
    check(
      validateIndianPhoneNumber,
      [
        '+919876543210',
        '+91 9876543210',
        '+91-9876543210',
        '9876543210',
        '09876543210',
        '6123456789',
      ],
      ['+911234567890', '5876543210', '98765 43210', '+9198765432101', '919876543210'],
    );
  });

  test('validateUsPhoneNumber', () => {
    check(
      validateUsPhoneNumber,
      [
        '(212)456-7890',
        '(212) 555-0123',
        '212-555-0123',
        '212.555.0123',
        '2125550123',
        '+1 212 555 0123',
        '1-212-555-0123',
      ],
      ['invalid-phone', '(123)456-7890', '212-055-0123', '212-555-012', '(212 555-0123'],
    );
  });
});

describe('finance and identifiers', () => {
  test('validateCreditCardNumber', () => {
    check(
      validateCreditCardNumber,
      [
        '4111111111111111',
        '4111-1111-1111-1111',
        '4111 1111 1111 1111',
        '378282246310005',
        '6011000990139424',
        '4222222222222',
      ],
      ['invalid', '4111111111111112', '1234', '41111111111111111111', ''],
    );
  });

  test('validateCreditCard', () => {
    check(
      validateCreditCard,
      ['4111111111111111', '4111-1111-1111-1111', '4012888888881881', '4222222222222'],
      ['4111111111111112', 'invalid', '5555555555554444'],
    );
    check(
      n => validateCreditCard(n, 'mastercard'),
      ['5555555555554444', '2223003122003222'],
      ['4111111111111111', '5555555555554445'],
    );
    check(
      n => validateCreditCard(n, 'amex'),
      ['378282246310005', '3782 822463 10005', '371449635398431'],
      ['4111111111111111'],
    );
    check(
      n => validateCreditCard(n, 'discover'),
      ['6011111111111117', '6011000990139424'],
      ['4111111111111111'],
    );
  });

  test('validateCreditCardExpiration', () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = pad(now.getMonth() + 1);
    const lastMonth = new Date(year, now.getMonth() - 1, 1);
    check(
      validateCreditCardExpiration,
      [`${month}/${year}`, `${month}/${String(year).slice(2)}`, `01/${year + 1}`, `12/${year + 5}`],
      [
        `${pad(lastMonth.getMonth() + 1)}/${lastMonth.getFullYear()}`,
        `12/${year - 1}`,
        '13/2099',
        '00/99',
        '12-2099',
        '1/2099',
        'invalid',
      ],
    );
  });

  test('validateCurrency', () => {
    check(
      validateCurrency,
      ['$1,234.56', '1234.56', '$0.99', '1,000', '-$5.00', '$1,000,000'],
      ['$1,23.45', '1.5', '$', 'abc', '$1,2345', '12,34'],
    );
  });

  test('validateEthereumAddress', () => {
    check(
      validateEthereumAddress,
      ['0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed'],
      [
        'invalid-address',
        '0x123',
        '5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
        '0xZZAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
      ],
    );
  });

  test('validateISBN10 / validateISBN13', () => {
    check(
      validateISBN10,
      ['0306406152', '0-306-40615-2', '080442957X', '080442957x'],
      ['0306406153', '030640615', 'X306406152', 'invalid'],
    );
    check(
      validateISBN13,
      ['9780306406157', '978-0-306-40615-7', '9791234567896'],
      ['9780306406158', '9780000000000', '1234567890123', 'invalid'],
    );
  });

  test('validateSSN', () => {
    check(
      validateSSN,
      ['123-45-6789', '123 45 6789', '123456789'],
      [
        'invalid',
        '000-12-3456',
        '666-12-3456',
        '900-12-3456',
        '123-00-6789',
        '123-45-0000',
        '123-456789',
        '123-45 6789',
      ],
    );
  });

  test('validateUSZipCode', () => {
    check(
      validateUSZipCode,
      ['12345', '12345-6789'],
      ['abc12345', '12345-6789xyz', '1234', '123456', '12345-678'],
    );
  });

  test('validateLatitude / validateLongitude', () => {
    check(
      validateLatitude,
      ['-33.8688', '90', '-90.000', '0', '+45.5'],
      ['90.1', '-91', '091', 'abc', ''],
    );
    check(
      validateLongitude,
      ['151.2093', '-180', '180.0', '0', '99.99'],
      ['180.1', '-181', '200', 'abc'],
    );
    assert.equal(validateLatitude(-90), true);
    assert.equal(validateLatitude(90.0001), false);
    assert.equal(validateLatitude(NaN), false);
    assert.equal(validateLongitude(179.999), true);
    assert.equal(validateLongitude(Infinity), false);
  });
});

describe('india', () => {
  test('validatePAN', () => {
    check(
      validatePAN,
      ['ABCPE1234F', 'AAACB1234C'],
      ['ABCDE1234F', 'abcpe1234f', 'ABCP1234F', 'ABCPE12345'],
    );
  });

  test('validateAadhaar', () => {
    check(
      validateAadhaar,
      ['234567890124', '2345 6789 0124', '2345-6789-0124', '999999999999'],
      ['234567890123', '123456789012', '2345 67890124', '23456789012', 'abcd efgh ijkl'],
    );
  });

  test('validateGSTIN', () => {
    check(
      validateGSTIN,
      ['27AAPFU0939F1ZV', '29AAGCB7383J1Z4'],
      ['27AAPFU0939F1ZW', '07AAACI1681G1ZN', '27aapfu0939f1zv', '27AAPFU0939F1Z'],
    );
  });

  test('validateIFSC', () => {
    check(
      validateIFSC,
      ['SBIN0001234', 'HDFC0ABCD12'],
      ['SBIN1001234', 'SBI0001234', 'sbin0001234', 'SBIN00012345'],
    );
  });

  test('validateIndianPincode', () => {
    check(validateIndianPincode, ['110001', '560 034'], ['011001', '11001', '1100011', '110-001']);
  });
});

describe('library-wide guarantees', () => {
  test('validators return false for non-string input instead of throwing', () => {
    for (const [name, fn] of Object.entries(regexx)) {
      if (typeof fn !== 'function' || name === 'validateIsEmpty') continue;
      for (const input of [null, undefined, {}, ['a']]) {
        const expected = name === 'validatePasswordStrength' ? 'weak' : false;
        assert.equal(
          (fn as (value: unknown) => unknown)(input),
          expected,
          `${name}(${JSON.stringify(input)})`,
        );
      }
    }
  });

  test('deprecated aliases point at their replacements', () => {
    assert.equal(regexx.validateIp6Address, regexx.validateIPv6Address);
    assert.equal(regexx.validateDecimalNumberic, regexx.validateDecimal);
    assert.equal(regexx.validateAddress, regexx.validateEthereumAddress);
    assert.equal(regexx.validateOnlyStringName, regexx.validateName);
    assert.equal(regexx.validateStrongPasswordMinLength, regexx.validatePassword);
    assert.equal(regexx.validateZIPCode, regexx.validateUSZipCode);
    assert.equal(regexx.validateHTMLTag, regexx.validateHtmlTag);
  });

  test('patterns are frozen and stateless', () => {
    assert.ok(Object.isFrozen(patterns));
    for (const [name, regex] of Object.entries(patterns)) {
      assert.ok(regex instanceof RegExp, name);
      assert.ok(!regex.global && !regex.sticky, `${name} must not use the g or y flag`);
    }
  });

  test('patterns run in linear time on adversarial input (no ReDoS)', () => {
    const n = 20_000;
    const inputs = [
      'a'.repeat(n) + '!',
      '1'.repeat(n) + '!',
      ' '.repeat(n) + '!',
      'a.'.repeat(n) + '!',
      'a-'.repeat(n) + '!',
      '<a' + ' '.repeat(n),
      '<a>' + 'x'.repeat(n),
      'http://' + 'a'.repeat(n) + '!',
      'a@' + 'a.'.repeat(n) + '!',
      '#' + '1'.repeat(n) + '!',
      '::' + 'f:'.repeat(n),
      '1.0.0-' + '0'.repeat(n) + '!',
      '![](http://' + '.'.repeat(n),
    ];
    for (const [name, regex] of Object.entries(patterns)) {
      for (const input of inputs) {
        const start = performance.now();
        regex.test(input);
        const elapsed = performance.now() - start;
        assert.ok(
          elapsed < 100,
          `${name} took ${elapsed.toFixed(1)}ms on ${JSON.stringify(input.slice(0, 12))}…`,
        );
      }
    }
  });
});
