# AGENTS.md

`lus-lang/atmos-i18n` is the repository of the `i18n` package of the atmosphere registry. Programs load the package with `require("https://atmosp.here/2.0/i18n.lus")`.

## Scope

`i18n` translates messages with the ICU MessageFormat syntax and formats numbers, currencies, and dates for a locale, with plural rules and locale data from CLDR. The public API is every function that `i18n.lus` returns in its module table. A change to that API needs a new entry in `CHANGELOG.md` and a version change in the header.

## Layout

- `i18n.lus` is the main module. Its header doc comment contains the package metadata and the declared permissions.
- `i18n/locales.lus` holds the number symbols and the calendar names and patterns of every bundled locale. The main module loads it with `require("i18n.locales")`.
- `tests/*_test.lus` are the tests. They load `i18n.lus` from the parent of `TEST_DIR`, the directory that holds the test file.
- `tests/cldr.lus` holds the outputs of ICU that the tests compare with: numbers, currencies, dates, and plural categories for every bundled locale.
- `tools/locales.js` prints `i18n/locales.lus` from the CLDR data that ships with Node. Run `lus fmt --strict --write i18n/locales.lus` on its output. `tools/fixture.js` prints `tests/cldr.lus`. After a CLDR release, run both with a Node whose `process.versions.cldr` is the new version.

The tests load `humanize` from a checkout of `lus-lang/atmos-humanize` next to this repository, so clone it into the same parent directory first.

## Commands

Run these commands from the root of the repository.

```sh
lus test tests          # run the tests
lus check i18n.lus      # lint, including the package codes
lus doc i18n.lus        # print the reference
```

## Rules

- Every public function has a doc comment that states each result and each error, following `spec/design/style.md` of the Lus repository.
- The package never calls `pledge`. A new permission is declared in the header.
- Prose follows the `lus-writing` skill, which `lus agents init` installs and https://lus.dev/agents/skills/lus-writing/SKILL.md serves. In particular, prose has no dashes or semicolons and never names the Roblox Lua dialect.
- Every bug fix comes with a test that fails without it.
