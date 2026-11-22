# AGENTS.md

This repository, `lus-lang/atmos-i18n`, is the `i18n` package of the atmosphere registry. Programs load it with `require("https://atmosp.here/2.0/i18n.lus")`.

## Scope

Translates messages with the ICU MessageFormat syntax and formats numbers, currencies, and dates for a locale, with plural rules and locale data from CLDR. The public API is every function that `i18n.lus` returns in its module table. A change to that API needs a new entry in `CHANGELOG.md` and a version change in the header.

## Layout

- `i18n.lus` is the whole package. Its header doc comment carries the package metadata and the declared permissions.
- `tests/*_test.lus` are the tests. They load the package from the parent directory through `TEST_DIR`.
- `tests/cldr.lus` holds the outputs of ICU that the tests compare with: numbers, currencies, dates, and plural categories for every bundled locale.
- `tools/locales.js` prints the locale tables of `i18n.lus` from the CLDR data that ships with Node, and `tools/fixture.js` prints `tests/cldr.lus`. Run both after a CLDR release, with a Node whose `process.versions.cldr` is the new version.

The tests load `humanize` from a checkout of `lus-lang/atmos-humanize` next to this repository, so clone it into the same parent directory first.

## Commands

```sh
lus test tests          # run the tests
lus check i18n.lus     # lint, including the package codes
lus doc i18n.lus       # print the reference
```

## Rules

- Every public function has a doc comment that states each result and each error, following `spec/design/style.md` of the Lus repository.
- The package never calls `pledge`. A new permission is declared in the header and in the README.
- Prose has no dashes and no semicolons, and never names the Roblox Lua dialect.
- Every bug fix comes with a test that fails without it.
