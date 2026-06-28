import { parseTransaction } from './parser.js'
import { attachExpectedSavings } from './rewards.js'

export const rawAlerts = [
  'UPI Alert: Rs. 250 paid to Zomato via HDFC Bank UPI on 28-Jun. Cashback eligible. Ref 9912.',
  'A/c credited with INR 58,000 from Private Company Ltd salary payroll. UPI Ref 8821.',
  'Rs. 820 debited from account and paid to Uber India for ride using UPI. Reward points eligible.',
  'You received Rs. 1,200 from Rahul Sharma via UPI on 27-Jun. Transaction successful.',
  'UPI payment of Rs. 640 sent to Swiggy Instamart. Cashback offer applied. Ref 7712.',
  'Rs. 3,450 debited at IRCTC Railway Booking using UPI. Booking confirmed.',
  'INR 1,999 paid to Amazon Retail through UPI. Transaction id 4421.',
  'Salary credited Rs. 12,000 from Startup Internship Employer for June stipend.',
  'Rs. 160 paid to Blue Tokai Cafe from your savings account. UPI successful.',
]

let transactions = rawAlerts
  .map((alert, index) =>
    parseTransaction(alert, index, new Date(Date.now() - index * 1000 * 30)),
  )
  .map(attachExpectedSavings)
  .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

export function getTransactions() {
  return transactions
}

export function updateTransactionCategory(id, category) {
  let updated = null

  transactions = transactions.map((transaction) => {
    if (transaction.id !== id) return transaction
    updated = { ...transaction, category }
    return updated
  })

  return updated
}

export function addTransaction(rawMessage) {
  const transaction = attachExpectedSavings(
    parseTransaction(rawMessage, transactions.length),
  )
  transactions = [transaction, ...transactions]
  return transaction
}
