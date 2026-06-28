import { CATEGORIES } from './types.js'

export function reduceMetrics(transactions) {
  const categoryTotals = Object.fromEntries(CATEGORIES.map((category) => [category, 0]))

  let totalSpent = 0
  let totalReceived = 0
  let expectedSavingsTotal = 0

  for (const transaction of transactions) {
    if (transaction.direction === 'credit') {
      totalReceived += transaction.amount
    } else {
      totalSpent += transaction.amount
      categoryTotals[transaction.category] =
        (categoryTotals[transaction.category] ?? 0) + transaction.amount
    }

    if (transaction.expectedSavings) {
      expectedSavingsTotal += transaction.expectedSavings.amount
    }
  }

  return {
    totalSpent,
    totalReceived,
    netFlow: totalReceived - totalSpent,
    expectedSavingsTotal,
    transactionCount: transactions.length,
    categoryTotals,
  }
}
