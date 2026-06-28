export type Category = 'Food & Dining' | 'Travel' | 'Salary' | 'Miscellaneous'

export type Direction = 'debit' | 'credit'

export type ExpectedSavings = {
  label: string
  amount: number
  points: number
  reason: string
}

export type Transaction = {
  id: string
  rawMessage: string
  direction: Direction
  amount: number
  signedAmount: number
  party: string
  category: Category
  description: string
  timestamp: string
  expectedSavings: ExpectedSavings | null
}

export type Metrics = {
  totalSpent: number
  totalReceived: number
  netFlow: number
  expectedSavingsTotal: number
  transactionCount: number
  categoryTotals: Record<Category, number>
}

export type DashboardPayload = {
  transactions: Transaction[]
  metrics: Metrics
  categories: Category[]
}
