# 416 Auto Inc. Website

High converting static landing page for **416 Auto Inc.** (`416auto.com`) in Scarborough, ON.

**Primary action:** Book appointment  
**Offer:** Hunter 3D alignment, Ontario Safety Inspection Centre (SSC), and certified auto repair at 824 Danforth Rd.

## Stack

- HTML5 + `css/site.css` (design tokens) + vanilla `js/main.js`
- Manrope (single typeface)
- Phosphor icons (CDN)
- No build step

## Local preview

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Structure

```
index.html       Landing page
privacy.html     Privacy policy
terms.html       Terms of use
404.html         Branded not found page
css/site.css     Tokens, layout, motion
js/main.js       Nav, tabs, reveals, form
assets/images/   Hero, Hunter, OG cover
robots.txt
sitemap.xml
```

## Before go live

1. Replace Formspree `YOUR_FORM_ID` (or Web3Forms access key).
2. Confirm business hours in `#location` and JSON-LD.
3. Replace `{{testimonial_*}}` placeholders with real Google reviews.
4. Swap workshop photos under `assets/images/` if desired.
5. Point `416auto.com` DNS at your host (A/CNAME or Hostinger nameservers that actually serve the zone).
