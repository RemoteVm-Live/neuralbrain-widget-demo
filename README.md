# NeuralBrain Widget Demo

Transparent, standalone animated showcase of the **NeuralBrain support widget**, intended to be embedded inside the NeuralBrain WordPress marketing site.

## Important: widget only

- The page contains no simulated website, storefront, page header, hero, navigation, or decorative background.
- The document canvas is transparent. Only the widget itself is rendered.
- The widget is centered in the available embed area; it is not pinned to a fictional website viewport corner.
- The widget opens automatically and plays a scripted conversation animation.
- Visitors can still open/close the widget and type a local demo message.
- The animation uses sample text and an illustrative product card; no real product data is fetched.

## Integration

Recommended iframe dimensions: about 420px wide × 760px high on desktop. Set the iframe width to 100% on smaller screens and keep a suitable height for the opened chat window.

Example:

```html
<iframe
  src="https://RemoteVm-Live.github.io/neuralbrain-widget-demo/"
  title="دموی ویجت پشتیبانی NeuralBrain"
  loading="lazy"
  style="display:block;width:100%;max-width:420px;height:760px;margin:0 auto;border:0;background:transparent;overflow:hidden"
  allow="clipboard-write"
></iframe>
```

The published URL depends on GitHub Pages being enabled for this repository. Alternatively deploy the repository root to Cloudflare Pages with no build command.

## Technical scope

- No WordPress runtime, AJAX, nonce, API key, provider request, database, or real customer data.
- GSAP Timeline is loaded from jsDelivr; the rest is vanilla HTML/CSS/JavaScript.
- RTL and Vazirmatn typography.
- Responsive widget sizing and reduced-motion support.
- No modifications to the production NeuralBrain plugin.

## Production source

Repository: https://github.com/RemoteVm-Live/neuralbrain

Relevant source files reviewed:
- `templates/chat/chat-widget.php`
- `assets/css/widget.css`
- `assets/js/widget.js` (reviewed for runtime coupling; not loaded by this static demo)

Production revision used for the initial visual reference: `7f7194c5fc1aa2c6559a2204c30dfa94a74bb999`.

## Files

- `index.html` — widget-only markup
- `assets/css/demo.css` — transparent embed canvas and widget styling
- `assets/js/demo.js` — autoplay animation and local interactions
- `assets/images/` — local logo and assistant avatar assets
