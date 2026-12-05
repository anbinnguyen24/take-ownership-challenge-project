# Execution Plan (Lean, one unit of work)

Skipped: User Stories, Non-Functional Requirements, Infrastructure Design (stack fixed in `docs/TECH_STACK.md`).

- [x] Workspace Scan (greenfield)
- [x] Requirements Analysis (lean)
- [x] Delivery Planning
- [ ] Implementation, in this order:
  - [ ] 1. Skeleton: root `package.json`, `pyproject.toml`, backend app, Vite app, four npm commands
  - [ ] 2. Backend: db, seed, rules (shipping, stock), routes, pytest
  - [ ] 3. Store: home, product, cart, checkout, confirmation
  - [ ] 4. Admin: products, orders
  - [ ] 5. Extras: sort, persistent cart, validation, delete, status change, lookup, overview
  - [ ] 6. Vitest and Playwright e2e
- [ ] Build and Verify: `npm test`, check success criteria
- [ ] `SUBMISSION.md`, push

## Data model
- products(id, name, category, grade, battery, price, stock, description, image)
- orders(id, code, name, phone, email, address, subtotal, shipping_fee, total, status, created_at)
- order_lines(id, order_id, product_id, product_name, quantity, unit_price)

## API
`GET/POST /api/products`, `GET/PUT/DELETE /api/products/{id}`, `GET /api/images`, `POST /api/quote`,
`POST/GET /api/orders`, `GET /api/orders/{code}`, `PATCH /api/orders/{code}/status`,
`GET /api/orders/lookup?phone=`, `GET /api/admin/overview`.
