# Native preview fixtures

These static, modified excerpts are distributed with StarPort under the
[GNU AGPL v3](../../../../LICENSE). The separate icon code and font retain
their own licenses below. No runtime JavaScript from either application is
bundled.

* [Luker, 15a9c93e](https://github.com/funnycups/Luker/tree/15a9c93ed4eb6b6f4b8e0e8c63743503853a1b80/public)
  (Luker and SillyTavern contributors): public/index.html, locales/zh-cn.json,
  style.css and the named CSS fragments in luker.css.txt; css/themes/lens.css.
* [TauriTavern v2.5.1](https://github.com/Darkatse/TauriTavern/tree/v2.5.1/src)
  (TauriTavern and SillyTavern contributors): src/index.html, locales/zh-cn.json,
  style.css and the named CSS fragments in trt.css.txt.
* Font Awesome Free 6.5.2 / 6.7.2, © 2024 Fonticons, Inc. [License](FA-LICENSE.txt):
  CSS code MIT; solid icon webfont SIL OFL 1.1. Reduced to the glyphs used
  by these fixtures, renamed StarPort Symbols. extraSymbols.css.txt adds
  thirteen media and decoration symbols from the same TauriTavern 2.5.1 solid
  font, renamed StarPort Symbols Extras. No installed fonts are read.

Each .html.txt is a non-executable fragment, not an application page.
Only the toolbar, left chat-completion controls, right character list,
message template and composer branches are retained. Examples replace all
dynamic records. The CSS is loaded as text, with imports/resources removed,
and used inside the sandbox only. Synthetic names, messages, values and
illustrated portraits are not sourced from a user account. Keep the source
attributions and recheck offline rendering if updating upstream versions.
