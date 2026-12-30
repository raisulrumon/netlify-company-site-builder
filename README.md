# Netlify Company Site Builder

Create SEO-ready company websites from just a **Company Name**, **Address**, and **Phone Number**, inject custom `<meta>` tags directly into the HTML `<head>`, and deploy/host multiple sites across custom domains on Netlify.

## Features
- **Instant Company Website Generator**: Generates a clean, responsive static `index.html` with clickable `tel:` phone CTA and `LocalBusiness` JSON-LD schema.
- **HTML `<head>` Meta Tag Injector**:
  - Built-in fields for `<title>`, `description`, `keywords`, `robots`, `google-site-verification`, and `facebook-domain-verification`.
  - Dynamic custom meta rows (`name`, `property`, `http-equiv`).
  - Raw `<meta ...>` input box — paste any meta tags and submit to place them straight inside `<head>`.
- **Multi-Site & Multi-Domain Netlify Deployment**:
  - Uses the official Netlify REST API v1 File Digest Deploy flow.
  - Create unlimited Netlify sites, update existing sites, attach custom domains, and view DNS setup instructions (`A` / `CNAME`).
  - 1-click `Download index.html` option for manual Netlify Drop uploads.

## Run Locally
```bash
npm start
```
Then open `http://127.0.0.1:3456` in your browser.

## Run Tests
```bash
npm test
```
