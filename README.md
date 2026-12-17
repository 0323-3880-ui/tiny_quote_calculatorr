# Tiny Quote Calculator

This repository will contain a small quote calculator where a salesperson selects products and quantities, sees a running total, saves quotes, and views saved quote history.

## Implementation plan

The project will be built one function at a time. After each stage, the related tests will pass before moving on, and each stage will have a small, focused git commit.

### 1. Pricing functions

File: `src/pricing.ts`

- Implement `calculateLine(unitPriceCents, quantity)`.
- Use integer cents only.
- Add named constants for the quantity threshold and discount rate.
- Apply the discount per qualifying line, not across the whole quote.
- Round the discount once per line to the nearest cent.
- Implement `calculateQuote(lines)` for quote-level subtotal, discount, and grand total.

Tests in `src/pricing.test.ts` will cover zero quantity, 99, 100, and 101 units, mixed qualifying lines, invalid quantities, and rounding cases.

### 2. Product catalog

File: `src/catalog.ts`

- Add five or six hardcoded products.
- Give every product a stable ID, name, and unit price in cents.
- Keep catalog data separate from pricing logic.

### 3. Storage functions

File: `src/storage.ts`

- Implement `loadQuotes()` using localStorage.
- Implement `saveQuote(quote)` with newest-first ordering.
- Handle missing storage, corrupt JSON, and malformed quote records without crashing.
- Keep the storage API small so it can later be replaced by an API client.

Tests in `src/storage.test.ts` will cover save, load, ordering, and corrupt data using an in-memory storage double.

### 4. Quantity validation

File: `src/main.ts` or a small validation module

- Accept non-negative whole numbers only.
- Treat blank inputs as zero or clearly flag them.
- Flag negatives, decimals, non-numeric values, `NaN`, and unsafe integers.
- Prevent saving when the quote is empty or contains invalid input.

### 5. Quote calculation UI

Files: `src/main.ts`, `src/styles.css`

- Render labelled, keyboard-usable quantity inputs.
- Recalculate the quote as quantities change.
- Show product, quantity, unit price, discount, and line total.
- Show subtotal, total discount, and grand total.
- Keep the UI simple and readable rather than over-engineered.

### 6. Save and view workflow

- Create quote snapshots with an ID, timestamp, line items, prices, and totals.
- Save snapshots through the storage module.
- Render saved quotes newest first.
- Add an accessible way to view one saved quote.
- Preserve the original price snapshot when the catalog changes later.

### 7. Documentation and verification

- Add setup instructions for `npm install`, `npm run dev`, `npm test`, and `npm run build`.
- Document assumptions such as USD currency, per-line discounts, the `>= 100` threshold, and rounding.
- Add the requested "What I would do next" and "Where AI helped" sections.
- Run the complete test suite and production build.
- Review keyboard access, labels, contrast, and localStorage failure handling.

## Planned commit order

1. `Add pricing rules and tests`
2. `Add product catalog`
3. `Add local quote storage and tests`
4. `Add quantity validation`
5. `Build quote calculator UI`
6. `Add saved quote history and viewing`
7. `Document decisions and verify build`

## Technology choices

- Vite + TypeScript
- Plain DOM APIs
- Vitest
- localStorage, isolated behind `src/storage.ts`

## Run the app

Install dependencies, start the Vite development server, and open the local URL it prints:

```bash
npm install
npm run dev
```

Run the tests with:

```bash
npm test
```

Create a production build with:

```bash
npm run build
```

## Key decisions and assumptions

- The app uses plain DOM APIs rather than a UI framework to keep the exercise small.
- The discount applies per product line when quantity is greater than or equal to 100. It does not apply to the whole order.
- All money is stored as integer cents and displayed in USD.
- A qualifying line's discount is rounded once per line to the nearest cent using standard `Math.round` behavior.
- Blank quantities are treated as zero. Negative values, decimals, non-numeric values, and unsafe integers are rejected.
- Products with zero quantity are valid inputs but are omitted from the quote line display.
- Saved quotes include an ID, ISO timestamp, product and price snapshots, line calculations, and totals.
- Saved quotes are stored newest first in localStorage. Missing, corrupt, or malformed data is treated as an empty history.

## User flow after running the app

```mermaid
flowchart TD
  A[Run the app] --> B[Choose products and enter quantities]
  B --> C{Are all quantities valid?}
  C -- No --> D[Fix the highlighted inputs]
  D --> B
  C -- Yes --> E[Review line totals and discounts]
  E --> F{Is at least one product selected?}
  F -- No --> B
  F -- Yes --> G[Save the quote]
  G --> H[Quote is stored in localStorage]
  H --> I[View the saved quote later]
```

1. Run the development server and open the local URL.
2. Select products by entering quantities. Blank quantities count as zero.
3. Review the running subtotal, per-line discounts, and grand total.
4. Fix any invalid quantity before saving.
5. Save the quote once at least one product has a valid quantity.
6. Refreshing the page keeps saved quotes in the same browser, and the **View** button displays a saved snapshot.

## What I would do next

For the next version, I would add a backend and authentication for shared, durable quotes; make the catalog editable; add customer or quote-name fields; add edit/delete actions and PDF export; support configurable currency and tax; and add end-to-end browser tests.

## AI tools used

- Claude Code for planning.
- Codex for AI assistance during implementation.

## Submission notes

This README includes how to run the project, the user flow after launch, future improvements, and where AI tools helped.

