# NeuralBrain Widget Demo

A transparent, standalone animated showcase of the NeuralBrain support widget, intended for embedding in the NeuralBrain marketing site.

## Four automated scenarios

1. Product recommendation — `recommend-products` and a laptop product card.
2. Product stock — `search-products` followed by `get-product-stock`.
3. Order tracking — `get-user-orders` followed by `get-order-tracking`.
4. Product comparison — `compare-products`.

All tool calls, arguments, products, stock quantities, orders, tracking details, prices, and comparison values are fictional demo data. No WordPress runtime, AJAX, API key, provider request, database, or real customer data is used. The order-tracking scene represents an authorized signed-in user for demonstration only.

## Laptop image

Upload the laptop image to:

`assets/images/products/laptop.webp`

The image is displayed with `object-fit: contain` and fixed intrinsic dimensions. If it has not been uploaded yet or fails to load, the card displays a small NeuralBrain fallback mark without breaking the layout.

## Performance and responsive behavior

- One shared widget and one small vanilla JavaScript controller power all four scenes.
- GSAP and its CDN request have been removed; transitions use CSS and native timers.
- Scenarios are rendered sequentially in the same widget rather than loading four independent widgets.
- The animation pauses and resets while the document is hidden, then resumes when visible.
- Reduced-motion preferences are respected.
- Mobile widget height is increased while remaining constrained by the available viewport; the message area scrolls internally.
- The demo remains passive: controls are disabled and cannot be clicked or typed into.
- The document background remains transparent and contains no simulated storefront or site chrome.

## Integration

Recommended iframe dimensions: about 420px wide × 760px high on desktop. On mobile, set width to 100% and provide enough iframe height for the taller widget.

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

## Files

- `index.html` — widget-only markup.
- `assets/css/demo.css` — transparent canvas, widget styling, scenario traces, and responsive sizing.
- `assets/js/demo.js` — four-scene autoplay controller and simulated tool-call flow.
- `assets/images/` — local logo, assistant avatar, and the user-supplied laptop image.

Production plugin source is not modified by this demo.
