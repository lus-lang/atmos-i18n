# i18n

Translates messages with the ICU MessageFormat syntax and formats numbers, currencies, and dates for a locale, with plural rules and locale data from CLDR.

```lus nocheck
local i18n = require("https://atmosp.here/2.0/i18n.lus")

local t = i18n.new({
    default = "en",
    catalogs = {
        en = { cart = "{n, plural, =0 {Your cart is empty} one {# item} other {# items}}" },
        fr = { cart = "{n, plural, =0 {Votre panier est vide} one {# article} other {# articles}}" },
    },
})
print(t:format("fr-CA", "cart", { n = 3 }))            --> 3 articles
print(t:number("de", 1234.5))                          --> 1.234,5
print(t:currency("ja", 1234.5, "JPY"))                 --> ￥1,235
print(t:date("es", time.now(), "long"))                --> 2 de julio de 2026
```

The package requires Lus 2.0. It needs `fs:read` when `load` reads a catalog file. It calls no `pledge` of its own, so the program that loads it keeps control of its permissions.

The reference is in the doc comments of `i18n.lus`. Run `lus doc i18n.lus` to print it.
