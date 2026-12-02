# Buk Remittance — Website and CRM design package

A responsive React/Vite frontend for the Buk Remittance marketing website and customer workspace. Public Sans, the existing navy/blue theme, glass icons, and reduced-motion support are included.

## Run locally

Requires Node.js 20+.

1. Open this folder in a terminal.
2. Run `npm ci`.
3. Run `npm run dev` and open the printed local URL.
4. For a production build, run `npm run build`.
5. Preview the production build with `npm run preview`.

Deploy the contents of `dist` to static hosting with an SPA fallback to `index.html`. The source uses browser routes; opening an HTML file directly from disk is not supported.

## Routes and review flow

- `/` — website; all product, solution, developer and company pages are linked in navigation.
- `/login` — any validly formatted email and a nonempty sample password enter the workspace.
- `/register` → `/verify-email` → `/account-setup` → `/crm/select-account` → `/crm/dashboard`.
- Registration requires a sample password of at least 12 characters. Any six-digit number passes the verification design. No verification-email preview button is shown.
- Business and Individual setup are available, with 249 country/territory options and 40 business activities.
- `/crm/dashboard` also opens directly for design review.
- Accounts: USD and USDT only. No Wallet or Exchange page/menu.
- The standalone Payments page and navigation item are removed. `/crm/payments` redirects to Transfer out. Dashboard and beneficiary shortcuts use Transfer out; payment apps and payment history remain.
- Beneficiaries: add, edit, filter, remove, and use in a payment.
- Transfer in/out: enter details → review → create a local request.
- Payment history: filter, export CSV, open details, cancel or simulate completion, download a JSON record.
- Completed transfer-in/out simulations change the corresponding preview account balance. Cross-asset receiving amounts and fees are not invented or quoted.
- Cards: one default BUK everyday preview card, Generate card flow, choose/default switching, masked fictional suffixes, freeze/unfreeze, spending limits and online/in-store/international usage preferences. Removing a default assigns the next remaining card as default. No real card number, CVV, issuer or payment-network connection is created.
- Payment apps: store setup, app configuration, checkout preview and a gateway payment history record.
- Integrations: API client references, webhook configuration, local test state and configuration export.
- Settings: profile, security visual states, document-step verification, team invitation previews, API access and notification preferences.
- Search, notifications, support draft, profile selection and logout are available.

## Frontend-only behaviour

There is no backend, live authentication, email delivery, real payment execution, banking instruction issuance, card processing, API credential provisioning or document upload. Use fictional data. UI state is held only in React memory; refreshing, logging out, or leaving the workspace resets preview data. Passwords are never persisted. Uploaded verification files are not read or sent; only their names appear in the preview.

Security/passkey and account verification controls show design states only. They do not change real security. Store-platform entries represent setup options, not installed integrations. The website's business claims and legal text remain from the supplied site; company details and live service terms require the company's review before commercial launch.

The marketing site's existing contact action remains its email-based enquiry flow. Footer CTAs link to contact, login and registration. No CRM form sends a message.

## Included

- `src`, `public`, `index.html`, Vite configuration and package lock.
- `dist` — compiled static production site.
- `email-templates` — earlier brand email-template source, for future integration only.
- `CRM-INTEGRATION.md` — frontend scope and future connection notes.

Fonts use Google Fonts, so an internet connection is needed for Public Sans; a sans-serif fallback is provided.
