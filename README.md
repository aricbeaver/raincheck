# Raincheck website

The product site for Raincheck, physical wiper control for Tesla (Model 3 first; Y, S and X planned). It's plain HTML, CSS and JavaScript, with no build step, published with GitHub Pages. Checkout happens on Big Cartel.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site: one scrolling page |
| `assets/css/style.css` | Styles. Light and dark themes follow the visitor's system setting. |
| `assets/js/main.js` | Store links, prices and the Formspree endpoint (the `SETTINGS` block at the top), plus the sign-up form and mobile menu |
| `assets/img/favicon.svg` | Logo and browser-tab icon |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are |

## When pre-orders open

Edit the `SETTINGS` block at the top of `assets/js/main.js`:

- `store.basic` and `store.advanced`: the Big Cartel product links. Once set, the buttons change from "Pre-orders opening soon" to "Pre-order" and go to Big Cartel.
- `price.basic` and `price.advanced`: shown on the version cards.
- `formspree`: the endpoint of your Formspree form, used by the "Get notified" sign-up form. See below.

## Sign-up form (Formspree)

1. Sign up at https://formspree.io and create a new form, e.g. "Raincheck notify".
2. Copy the form's endpoint (it looks like `https://formspree.io/f/abcdwxyz`) into `formspree` in `assets/js/main.js`.
3. In the form's settings on Formspree:
   - Turn **reCAPTCHA off**. The site sends the form in the background, which doesn't work with reCAPTCHA. Spam is filtered by the hidden `_gotcha` field and Formspree's own filtering.
   - Under allowed domains, add `raincheckwipers.com` so only your site can post to the form.
4. Sign-ups arrive by email and are listed in the Formspree dashboard, where you can export them as CSV when pre-orders open.

Each sign-up includes the email, Tesla model, year and which version they're interested in. The free plan has a monthly submission limit; check Formspree's current plans.

## Visitor and click tracking (GoatCounter)

1. Sign up at https://www.goatcounter.com and pick a site code (this site uses `aricbeaver`, dashboard at `https://aricbeaver.goatcounter.com`).
2. Put that code in `goatcounter` in the `SETTINGS` block of `assets/js/main.js`. Empty means no tracking at all.
3. In GoatCounter's settings, consider ignoring your own visits (Settings → "Ignore IPs", or open `https://aricbeaver.goatcounter.com/ignore` once in each of your browsers).

GoatCounter uses no cookies, so no consent banner is needed. It doesn't count visits from `localhost` or a page opened as a file, so local previews don't pollute the numbers.

What gets counted:

| In the dashboard | Means |
|---|---|
| `/` and other pages | Page views, with referrer, country, browser and screen size |
| `nav/…`, `hero/…` | Menu and hero button clicks |
| `pre-order/basic`, `pre-order/advanced` | Pre-order button clicks (the key "intent" numbers) |
| `diagram/…` | Stock / With Raincheck tab clicks |
| `why/see-the-video`, `video/dry-corner-play` | Video link clicks and first play |
| `faq/…` | Which FAQ questions people open |
| `install/tell-us-your-car` | Compatibility link clicks |
| `outbound/<site>` | Clicks on links that leave the site (e.g. Big Cartel) |
| `signup`, `signup/model/…`, `signup/version/…` | Successful sign-ups, and which car and version (never the email) |

To track another button or link, add `data-track="section/name"` to it in `index.html`.

## Browser caching

GitHub Pages lets browsers keep `style.css` and `main.js` for 10 minutes, so after a change some visitors would still run the old files. `index.html` links them with a version number (currently `style.css?v=3`, `main.js?v=3`). **Whenever you change the CSS or JavaScript, bump that number in both links** so browsers fetch the new files right away.

## Preview locally

```
cd ~/Documents/raincheck
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

Commit and push to `main`. Then, once, in the GitHub repo go to **Settings → Pages**: set Source to **Deploy from a branch**, branch `main`, folder **/ (root)**. The site appears at https://aricbeaver.github.io/raincheck/ within a minute or two of each push.
