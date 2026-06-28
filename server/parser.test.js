import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTransaction } from './parser.js'
import { attachExpectedSavings } from './rewards.js'
import { reduceMetrics } from './reducer.js'

test('parser detects food merchant and debit amount', () => {
  const transaction = parseTransaction('Rs. 250 paid to Zomato via UPI. Cashback eligible.', 0)

  assert.equal(transaction.direction, 'debit')
  assert.equal(transaction.amount, 250)
  assert.equal(transaction.category, 'Food & Dining')
  assert.match(transaction.description, /Paid Rs\. 250 to Zomato/)
})

test('parser detects salary credit', () => {
  const transaction = parseTransaction('A/c credited with INR 58000 from Private Company Ltd salary payroll.', 0)

  assert.equal(transaction.direction, 'credit')
  assert.equal(transaction.amount, 58000)
  assert.equal(transaction.category, 'Salary')
})

test('rewards only attach to outbound reward transactions', () => {
  const debit = attachExpectedSavings(parseTransaction('Rs. 800 paid to Uber. reward points eligible.', 0))
  const credit = attachExpectedSavings(parseTransaction('Rs. 800 received from Uber refund.', 1))

  assert.ok(debit.expectedSavings)
  assert.equal(credit.expectedSavings, null)
})

test('reducer separates incoming, outgoing, categories, and savings', () => {
  const transactions = [
    attachExpectedSavings(parseTransaction('Rs. 100 paid to Swiggy. Cashback.', 0)),
    attachExpectedSavings(parseTransaction('Rs. 500 received from Private Company Ltd salary.', 1)),
  ]
  const metrics = reduceMetrics(transactions)

  assert.equal(metrics.totalSpent, 100)
  assert.equal(metrics.totalReceived, 500)
  assert.equal(metrics.categoryTotals['Food & Dining'], 100)
  assert.equal(metrics.expectedSavingsTotal, 5)
})
