# 416 Auto Inc. Website

Static marketing site for **416 Auto Inc.** (`416auto.com`) — certified automotive repair and Hunter 3D wheel alignment at 824 Danforth Rd, Scarborough, ON.

## Stack

- HTML5 (semantic, accessible)
- Tailwind CSS via CDN + `css/site.css`
- Vanilla JavaScript (`js/main.js`)

No build step required. Deploy the repo root to Hostinger, Vercel, Netlify, or any static host.

## Local preview

```bash
# Python
python3 -m http.server 4173

# or Node
npx --yes serve -l 4173
```

Open `http://localhost:4173`.

## Project structure

```
index.html              Landing page (all sections)
css/site.css            Brand styles, hero, mobile bar
js/main.js              Nav, service tabs, form, reveals
assets/images/          Hero, Hunter spotlight, OG cover
robots.txt
sitemap.xml
```

## Before go-live checklist

1. **Appointment form** — replace `YOUR_FORM_ID` in the form `action` with a Formspree endpoint, or switch to Web3Forms and set `access_key`.
2. **Business hours** — confirm Mon–Sat hours in `#location` and the JSON-LD block.
3. **Google Reviews** — swap placeholder quotes for real reviews; point the CTA at your Google Business Profile write-review URL / Place ID.
4. **Photos** — replace `assets/images/hero-workshop.jpg` and `hunter-alignment.jpg` with your workshop photography (comments mark swap points in HTML).
5. **Domain** — point `416auto.com` at the static host; canonical / OG URLs already use `https://416auto.com`.

## Contact (NAP)

- **Name:** 416 Auto Inc.
- **Address:** 824 Danforth Rd, Scarborough, ON M1K 1H5
- **Phone / Text:** (416) 839-2684 · `tel:+14168392684` · `sms:+14168392684`
