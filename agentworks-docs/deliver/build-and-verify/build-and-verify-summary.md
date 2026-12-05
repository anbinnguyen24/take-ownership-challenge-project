# Build and verify

1. `npm install` (runs `uv sync`).
2. `npm test`: Vitest (frontend/tests), pytest (backend/tests, shipping and stock), Playwright (e2e/order.spec.ts, installed Chrome, own database and ports 8100/5273).
3. `npm run dev`: app on http://localhost:5173, API on port 8000.
4. `npm run seed`: reset to sample data.

Result: all tests pass. Pixel Sky UI checklist: fonts and palette from brand, no gradients, 4 clouds + 1 on empty states (max 5), one ghost per page (header ghost hidden when a page has its own), numbers beside every battery bar, motion only under no-preference, no network except Google Fonts.
