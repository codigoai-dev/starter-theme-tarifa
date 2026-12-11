# Tarifa — Free Beach-style CSS theme & UI kit

A free beach-style CSS theme & UI kit in HTML, CSS and JavaScript. Sea-glass colors, warm sand surfaces and flowing script headings. Light and dark modes are included.

[Free beach-style CSS theme & UI kit: live preview and components](https://codigoai.dev/library/themes/tarifa).

Related: [Coffee theme](https://github.com/codigoai-dev/starter-theme-coffee) · [Cotton Candy theme](https://github.com/codigoai-dev/starter-theme-cotton-candy) · [Glass theme](https://github.com/codigoai-dev/starter-theme-glass) · [All website themes](https://codigoai.dev/library/themes).

## Installation

Copy the theme’s CSS and JavaScript files into your project. Load the stylesheet in the document head and load the script with `defer`:

```html
<!doctype html>
<html lang="en" data-theme="light" data-ca-theme="light">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your page title</title>
    <link rel="stylesheet" href="tarifa.css">
    <script src="tarifa.js" defer></script>
  </head>
  <body>
    <!-- Add your content using the supplied HTML examples. -->
  </body>
</html>
```

Replace the example paths and filenames with those supplied in your theme package. No framework or build step is required for the supplied static examples.

## Using components

Use the included HTML reference to find the elements and components you need. Copy the relevant snippet and replace its sample content with your own.

- Native elements receive the theme’s base styling automatically.
- Preserve a component’s required nesting, classes, and attributes for its visual variants and interactions.
- Keep IDs unique and update their related references, including labels, tab panels, modal targets, and popover targets.
- Preserve accessibility attributes, descriptive control labels, and keyboard behavior.
- Include the theme JavaScript when using interactive components. Load it after the markup is available, as shown above. Components inserted dynamically require initialization support from your application.

The supplied styling and matching markup reproduce the component design. Available space, surrounding styles, installed fonts, and native browser controls can cause small visual differences.

## Light and dark modes

Set `data-theme` on `<html>` to `light` or `dark`. For compatibility with the supplied styles, keep `data-ca-theme` set to the same value.

Your application can switch these attributes and set the document’s `color-scheme` accordingly. A theme-switching control shown in the reference preview is a demonstration convenience; include your own control in your application when needed.

## Customization and layout

Use the theme’s existing CSS custom properties (`--ca-*`) to adjust supported colors, surfaces, borders, and typography. Keep application-specific layout rules in a separate stylesheet loaded after the theme.

The HTML snippets are component references, not a required page layout. Compose semantic page structures around your content, with meaningful headings, navigation, labels, and landmarks. When using an agent to build a page, supply the theme files and reference snippets and ask it to preserve their component structure and accessibility requirements.

Preview files arrange the reference showcase and demonstrate interactions. They are not required for the reusable theme components. Application routing, form submission, backend services, and content remain your responsibility; sample forms do not provide a production submission backend.

## Browser support and verification

Use a current browser with support for native HTML dialogs and popovers. Before publishing your implementation, check its responsive layout, light and dark modes, keyboard navigation, focus states, and reduced-motion behavior.

## Copyright

Copyright © 2026 Aileen Suarez / CodigoAi.

This theme is free to download, use, and customize for your projects. No purchase or paid subscription is required.

Copyright remains with Aileen Suarez / CodigoAi. Free use does not transfer ownership of the original theme.

CodigoAi: https://codigoai.dev

## Accordions and FAQs

Use `.accordion[data-accordion]` to group related native `<details>` items. Each item begins with a `<summary>` that labels its disclosure, followed by `.accordion-body`. The body can contain paragraphs, headings, lists, figures, images, links, tables, or form controls; it is not restricted to one element. Keep interactive controls inside the body rather than inside the summary. Use heading levels appropriate to the surrounding page.

For an FAQ, place the same accordion inside a `<section aria-labelledby="...">` with a visible heading and unique matching ID. Each summary contains a question; its body contains the answer. This adds meaningful section structure without a separate styling system or unnecessary ARIA overrides on native disclosures. The generic and FAQ examples operate independently. FAQ structured data is a separate publishing decision and is not automatically generated by the theme.

The layout image in the reference is a preview asset. Replace it with your own image and appropriate alternative text when copying that example.

## Preview and downloads

Open `tarifa.html` for the complete component reference, or `thumbnail.html` for the Library artboard. Keep `preview/` beside these HTML files so their relative assets work. Only the theme CSS and JavaScript are needed in your application.

- Live page: https://codigoai.dev/library/themes/tarifa
- Source: https://github.com/codigoai-dev/starter-theme-tarifa
- Download: https://github.com/codigoai-dev/starter-theme-tarifa/archive/refs/heads/main.zip

The main-branch ZIP follows the latest published source. Tagged releases, when available, provide pinned versions. This repository is published from CodigoAi's source repository; changes should be made there to keep previews and downloads in sync.

## License and attribution

MIT licensed; see `LICENSE`. Retain the Bootstrap and Bootswatch notices in `THIRD-PARTY-NOTICES.md` when redistributing adapted source. There is no framework runtime, AI service, build step or paid API required. Tarifa's optional Google Fonts stylesheet makes a font request; otherwise components run locally.

### Navigation dropdowns

Put `data-nav-toggle`, `aria-expanded="false"` and `aria-controls` on the parent link itself, followed by its child `ul` (with the matching ID and `hidden`). Include an aria-hidden SVG chevron inside the link. Hover or keyboard focus reveals children; clicking a linked parent follows its URL. Arrow Down enters the child links and Escape closes the dropdown. In compact/hamburger layouts, tapping a parent label toggles its children instead of following the parent URL; child links navigate normally. Labels without a destination may use a button containing the label and chevron. Older adjacent-button snippets are normalized for compatibility. No menu roles are used for ordinary navigation links.

Horizontal dropdown panels center on their parent label where viewport space permits; nested flyouts retain side positioning. Nested labels separate their text and chevron across the row. Compact navigation toggles children inline.

For nested parents in compact navigation, tapping the text (or pressing Enter) follows the parent URL; tapping the remaining row/chevron area toggles its children. The chevron remains decorative rather than a separate button.

## Typography

The supplied stylesheet optionally imports Nunito and Dancing Script from Google Fonts. Loading these fonts makes external font requests; configure the host CSP accordingly. System fallback fonts remain available offline. No font binaries are bundled.
