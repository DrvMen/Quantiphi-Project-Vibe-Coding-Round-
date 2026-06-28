# UPI Money Manager

A full-stack bank transaction dashboard that parses raw UPI/bank alert messages, auto-categorizes transactions, calculates cumulative spending metrics, and highlights expected cashback or reward savings.

## Features

- Chronological transaction stream with parsed banking alert cards
- Keyword-based transaction categorization
- Category selector dropdown for manual correction
- Visual spending progress blocks for:
  - Food & Dining
  - Travel
  - Salary
  - Miscellaneous
- Cumulative metrics for total spent, total received, net flow, and expected savings
- Cashback/reward detection for outbound transactions
- Green `Expected Savings` sub-metric row under eligible transaction cards
- Raw alert parser input for testing new UPI/SMS transaction messages

## Tech Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js HTTP server
- Styling: CSS
- Data storage: In-memory demo data

## Project Structure

```txt
.
├── server/
│   ├── data.js
│   ├── index.js
│   ├── parser.js
│   ├── parser.test.js
│   ├── reducer.js
│   ├── rewards.js
│   └── types.js
├── src/
│   ├── api.ts
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── package.json
└── vite.config.ts
```

## Getting Started

Install dependencies:

```bash
npm install
```

Start the backend API:

```bash
npm run dev:server
```

Start the frontend in a second terminal:

```bash
npm run dev:client
```

Open the app:

```txt
http://127.0.0.1:5173/
```

The backend API runs at:

```txt
http://localhost:4000/api/transactions
```

## Available Scripts

```bash
npm run dev:server   # Start backend API on port 4000
npm run dev:client   # Start Vite frontend on port 5173
npm run build        # Type-check and build frontend
npm run test:server  # Run backend parser/reducer/reward tests
npm run lint         # Run oxlint
```

## API Routes

### `GET /api/transactions`

Returns all parsed transactions, available categories, and dashboard metrics.

### `PATCH /api/transactions/:id/category`

Updates the category for a transaction.

Request body:

```json
{
  "category": "Travel"
}
```

### `POST /api/transactions/parse`

Parses a new raw transaction alert and adds it to the stream.

Request body:

```json
{
  "rawMessage": "UPI Alert: Rs. 420 paid to Zomato Gold via UPI. Cashback unlocked on partner card."
}
```

## Parser Rules

The backend uses simple string matching to assign categories:

- `Zomato`, `Swiggy`, `restaurant`, `cafe` -> Food & Dining
- `Uber`, `Ola`, `IRCTC`, `metro`, `flight` -> Travel
- `salary`, `payroll`, `company ltd` -> Salary
- All unmatched messages -> Miscellaneous

Outbound transactions containing `Cashback`, `reward`, `points`, or known reward partners receive an `Expected Savings` row.

## Verification

Run:

```bash
npm run test:server
npm run build
```

Both commands should pass before submission.
