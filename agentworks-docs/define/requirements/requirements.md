# Requirements (Lean)

Source of truth: `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`.

## Intent
Greenfield web shop for Take Ownership: a customer store and an owner admin, one unit of work.

## Scope: required
- Store: home grid (photo, name, price, grade badge, battery %), search, category and grade filters, "Sold out".
- Product page, cart (header count of all units, quantity, remove, subtotal/shipping/total), checkout (4 required fields), confirmation with order code and total.
- Admin: products table with add/edit, orders table newest first.
- Rules: shipping free from 500.000 VND subtotal else 30.000; stock checks; order lowers stock; new order status New.

## Scope: extras (after the required part)
Sort by price/battery, persistent cart, phone/email validation, delete product with confirm, order status change (Cancelled restocks), order lookup by phone, admin overview.

## Non-functional
- Stack: React + Vite + TS, FastAPI + uv, SQLite via SQLAlchemy Core (no raw SQL).
- Money = integer VND, formatted only in the frontend.
- Backend is the source of truth for price, stock, totals.
- Commands: `npm install`, `npm run dev`, `npm run seed`, `npm test`.
- Tests: Vitest, pytest (shipping, stock), Playwright e2e in Chrome.

## Out of scope
Sign-in, payment, discounts, image upload, email, dark mode, mobile layout, deployment.
