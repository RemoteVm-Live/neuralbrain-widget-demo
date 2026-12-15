# NeuralBrain Widget Demo

Standalone animated demonstration of the **NeuralBrain support widget**. This repository is intentionally separate from the WordPress plugin.

## Scope

- Shows only the support widget UI. It does not simulate a WooCommerce storefront.
- Recreates the widget's visible structure and styling from the production source, with demo-only static content.
- Uses GSAP Timeline (CDN) and vanilla JavaScript for the scripted conversation.
- No WordPress runtime, AJAX, nonce, API key, provider request, database, or real customer data.
- Product card is illustrative placeholder content, not a live product result.
- Includes manual open/close, message input, replay, pause/resume, responsive layout, RTL, and reduced-motion handling.

## Source of truth

Production repository: https://github.com/RemoteVm-Live/neuralbrain

Source files inspected:
- `templates/chat/chat-widget.php`
- `assets/css/widget.css`
- `assets/js/widget.js` (reviewed for runtime coupling; deliberately not loaded by this demo)

Source revision: `7f7194c5fc1aa2c6559a2204c30dfa94a74bb999` (2026-12-11).

The standalone markup and CSS are a presentation-only adaptation of the production widget. Keep the original plugin untouched. When the production widget UI changes, review and sync only the relevant markup/styles/assets here.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static HTTP server. GSAP is loaded from jsDelivr; the demo otherwise has no build step.

## Deploy

This is a static site and can be deployed with GitHub Pages or Cloudflare Pages. For Cloudflare Pages, use the repository root as the output directory; no build command is required.

## Structure

- `index.html` — isolated widget markup and demo shell
- `assets/css/demo.css` — widget styling and responsive demo layout
- `assets/js/demo.js` — deterministic demo sequence and controls
- `assets/images/` — local demo brand/avatar SVGs
