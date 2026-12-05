# Submission

**Team members:** fill in every member's name here before submitting.

## Open the app

```
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 8000. Admin is at http://localhost:5173/admin/products. There is no sign-in.

`npm run seed` resets the data. `npm test` runs Vitest, pytest and the Playwright test.

## Built

Required: home grid with search, category and grade filters, product page, cart with count in the header, checkout with four required fields, confirmation with order code and total, admin products (add, edit), admin orders (newest first).

Extras:
- Sort by price or battery.
- The cart survives a browser refresh (localStorage).
- Checkout and the API refuse an invalid phone number or email.
- Delete a product in admin, with a confirmation first.
- Change an order's status in admin. Cancelled puts the items back in stock. A cancelled order cannot be reopened.
- Order lookup by phone number ("My orders").
- Admin overview: revenue (not cancelled, shipping included), number of orders, devices with stock of 3 or fewer.
- Own feature: Pixel Sky UI (pixel clouds, a small ghost, a 10-segment battery bar that always shows the number), built on the brand in `docs/BRAND.md`.

## Not finished

- Product names and descriptions can be edited, but there is no image upload (by design). A new product can use any photo in `seed/images/` or none.
- No sign-in for admin.
- Fonts load from Google Fonts. Offline, the browser falls back to system fonts.

## Notes

- Money is an integer in VND and is formatted only in the frontend. The backend computes prices, shipping and totals.
- Shipping and stock rules are in `backend/app/rules.py`, with tests in `backend/tests/`.
- Categories in the seed file are mapped to Laptop, Phone, Tablet and Accessory when loaded.
- The e2e test and pytest use their own temporary databases.

## Business upgrades (round 2)

- Order status flow in one backend rule: New to Shipping to Completed, cancel until completed. Cancel returns stock once. pytest in backend/tests/test_status.py.
- Admin orders: filter by status with counts, search by code, name or phone, order details (customer, items, shipping).
- Admin products: search and category filter, Low and Sold out tags. Overview lists the low-stock devices.
- Cart: plus and minus stepper, free-shipping progress in pixel steps, sold-out lines block checkout. Checkout shows an order summary.
- Product page: low-stock note, related devices. Home: category chips, result count, clear filters, skeleton loading.
- Confirmation and My orders show pixel progress steps.
