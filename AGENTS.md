# Repository Guidelines

## Project Structure

- `server.js` serves the browser UI, mounts the Express API under `/api`, and serves printable invoices at `/orders/:id/invoice`.
- `routes/` contains the product, order, customer, and report handlers. Keep request handling there and put reusable business logic in `lib/`.
- `public/` contains the HTML, browser JavaScript, and CSS. The browser loads these files directly.
- `config.js` defines shop settings, GST slabs, and coupons. `data/db.json` is the tracked JSON database, read and rewritten by `lib/store.js`.

## Local Development

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set `PORT` to use another port. There is no build step.
- `npm test` runs a placeholder that exits with status 1. The repository has no automated test suite or coverage requirement.

## Coding Style

Follow the surrounding code. JavaScript uses two-space indentation, single quotes, statement semicolons, and camelCase names such as `computeTotals`. Server modules use CommonJS (`require` and `exports`). Keep server and browser code in their existing directories. No formatter or linter is configured.

## Verification

Use a disposable copy of the repository for manual tests that write orders or settlements. Review the resulting changes to `data/db.json` there and keep test transactions and customer information out of commits.

For checkout changes, verify the cart preview, saved order, printable invoice, and GST reconciliation report. Exercise mixed GST slabs, a capped coupon, and a Khata order when relevant. Checkout uses `lib/pricing.js`, while the invoice recalculates in `lib/invoice.js`. Record any observed differences and whether the change affects them.

## Commits and Pull Requests

Follow the history’s short, lowercase, descriptive subjects, such as `express routes for products and orders`. In the pull request, summarize the behavior change, link the issue when available, and list the checks you ran. Include screenshots for visible UI or invoice changes and call out any changes that affect stored orders, stock, or Khata balances.
