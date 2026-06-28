import { useEffect, useMemo, useState } from 'react'
import { fetchDashboard, parseTransaction, updateTransactionCategory } from './api'
import './App.css'
import type { Category, DashboardPayload, Transaction } from './types'

const emptyDashboard: DashboardPayload = {
  transactions: [],
  categories: ['Food & Dining', 'Travel', 'Salary', 'Miscellaneous'],
  metrics: {
    totalSpent: 0,
    totalReceived: 0,
    netFlow: 0,
    expectedSavingsTotal: 0,
    transactionCount: 0,
    categoryTotals: {
      'Food & Dining': 0,
      Travel: 0,
      Salary: 0,
      Miscellaneous: 0,
    },
  },
}

const sampleIncoming =
  'UPI Alert: Rs. 420 paid to Zomato Gold via UPI. Cashback unlocked on partner card.'

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  })}`
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value))
}

function SummaryTile({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'positive' | 'negative'
}) {
  return (
    <article className="summary-tile">
      <span>{label}</span>
      <strong className={tone ? `metric-${tone}` : undefined}>{value}</strong>
    </article>
  )
}

function AnalyticsBlocks({ dashboard }: { dashboard: DashboardPayload }) {
  const maxCategorySpend = Math.max(
    1,
    ...dashboard.categories.map(
      (category) => dashboard.metrics.categoryTotals[category] ?? 0,
    ),
  )

  return (
    <section className="analytics-block" aria-label="Categorized spending">
      {dashboard.categories.map((category) => {
        const total = dashboard.metrics.categoryTotals[category] ?? 0
        const width = Math.round((total / maxCategorySpend) * 100)

        return (
          <article className="category-progress" key={category}>
            <div className="category-progress__header">
              <span>{category}</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill progress-fill--${category
                  .toLowerCase()
                  .replaceAll(' & ', '-')
                  .replaceAll(' ', '-')}`}
                style={{ width: `${width}%` }}
              />
            </div>
          </article>
        )
      })}
    </section>
  )
}

function TransactionCard({
  transaction,
  categories,
  onCategoryChange,
}: {
  transaction: Transaction
  categories: Category[]
  onCategoryChange: (id: string, category: Category) => void
}) {
  return (
    <article className={`transaction-card transaction-card--${transaction.direction}`}>
      <div className="timeline-dot" aria-hidden="true" />
      <div className="transaction-card__main">
        <div className="transaction-card__topline">
          <div>
            <h3>{transaction.description}</h3>
            <time>{formatDate(transaction.timestamp)}</time>
          </div>
          <strong className={`amount amount--${transaction.direction}`}>
            {transaction.direction === 'credit' ? '+' : '-'}
            {formatCurrency(transaction.amount)}
          </strong>
        </div>

        <p className="raw-message">{transaction.rawMessage}</p>

        {transaction.expectedSavings ? (
          <div className="expected-savings">
            <span>{transaction.expectedSavings.label}</span>
            <strong>+{formatCurrency(transaction.expectedSavings.amount)}</strong>
            <small>{transaction.expectedSavings.points} projected reward points</small>
          </div>
        ) : null}

        <label className="category-selector">
          <span>Category</span>
          <select
            value={transaction.category}
            onChange={(event) =>
              onCategoryChange(transaction.id, event.target.value as Category)
            }
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  )
}

function App() {
  const [dashboard, setDashboard] = useState<DashboardPayload>(emptyDashboard)
  const [rawMessage, setRawMessage] = useState(sampleIncoming)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboard()
      .then(setDashboard)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load dashboard'),
      )
      .finally(() => setIsLoading(false))
  }, [])

  const timeline = useMemo(
    () =>
      [...dashboard.transactions].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      ),
    [dashboard.transactions],
  )

  async function handleCategoryChange(id: string, category: Category) {
    setError(null)
    try {
      setDashboard(await updateTransactionCategory(id, category))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update category')
    }
  }

  async function handleParseTransaction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!rawMessage.trim()) return

    setError(null)
    try {
      setDashboard(await parseTransaction(rawMessage.trim()))
      setRawMessage('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse transaction')
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Automated UPI money manager</p>
          <h1>Bank Transaction Summary</h1>
          <p className="hero-copy">
            Parsed banking alerts, category totals, and reward projections in one
            statement-style dashboard.
          </p>
        </div>

        <div className="summary-grid" aria-label="Account summary">
          <SummaryTile
            label="Total Spent"
            value={formatCurrency(dashboard.metrics.totalSpent)}
            tone="negative"
          />
          <SummaryTile
            label="Total Received"
            value={formatCurrency(dashboard.metrics.totalReceived)}
            tone="positive"
          />
          <SummaryTile
            label="Net Flow"
            value={formatCurrency(dashboard.metrics.netFlow)}
            tone={dashboard.metrics.netFlow >= 0 ? 'positive' : 'negative'}
          />
          <SummaryTile
            label="Expected Savings"
            value={formatCurrency(dashboard.metrics.expectedSavingsTotal)}
            tone="positive"
          />
        </div>
      </section>

      <AnalyticsBlocks dashboard={dashboard} />

      <section className="workbench">
        <form className="parser-panel" onSubmit={handleParseTransaction}>
          <div>
            <p className="eyebrow">Incoming transaction event</p>
            <h2>Parse a raw bank alert</h2>
          </div>
          <textarea
            value={rawMessage}
            onChange={(event) => setRawMessage(event.target.value)}
            rows={4}
            placeholder="Paste an SMS or UPI alert here"
          />
          <button type="submit">Parse transaction</button>
        </form>

        <div className="stream-panel">
          <div className="stream-header">
            <div>
              <p className="eyebrow">Transaction stream</p>
              <h2>{dashboard.metrics.transactionCount} parsed alerts</h2>
            </div>
            {isLoading ? <span className="status-pill">Loading</span> : null}
            {error ? <span className="status-pill status-pill--error">{error}</span> : null}
          </div>

          <div className="transaction-stream">
            {timeline.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                categories={dashboard.categories}
                onCategoryChange={handleCategoryChange}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
