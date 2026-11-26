# Changelog

## 1.0.0

**Release date:** TBD

Version 1.0.0 is the first release of `i18n`, which translates messages written in the ICU MessageFormat syntax and formats numbers, currencies, and dates with the plural rules and the locale data of CLDR.

- Added `i18n.new`, `i18n.message`, `i18n.plural`, `i18n.number`, `i18n.currency`, `i18n.percent`, `i18n.date`, and `i18n.iserror`.
  - `i18n.new`: Returns a translator that holds the catalogs of an application and looks a key up in a locale, its parents, and the default locale.
  - `i18n.message`: Formats one message written in the ICU MessageFormat syntax.
  - `i18n.plural`: Returns the plural category of a number in a locale.
  - `i18n.number`: Formats a number with the symbols of a locale.
  - `i18n.currency`: Formats an amount of money with the symbol and the decimals of its currency.
  - `i18n.percent`: Formats a ratio as a percentage.
  - `i18n.date`: Formats a date, a time, or both with the names and the order of a locale.
  - `i18n.iserror`: Returns true if a value is an error object that the package raised.
