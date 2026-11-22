# i18n

`i18n` translates messages with the ICU MessageFormat syntax and formats numbers, currencies, and dates for a locale, with plural rules and locale data from CLDR.

The following example translates the item count of a shopping cart and formats a price and a date for several locales.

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
print(t:date("es", time.instant(1782998100), "long"))  --> 2 de julio de 2026
```

The package requires Lus 2.0 and declares the permission `fs:read`, which only the `load` method of a translator uses to read a catalog file. It never calls `pledge`, so the program that loads it keeps control of its permissions.

The reference is in the doc comments of `i18n.lus`, which `lus doc i18n.lus` prints.
