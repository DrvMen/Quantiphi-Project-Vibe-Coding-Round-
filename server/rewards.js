import { REWARD_KEYWORDS } from './types.js'

export function detectExpectedSavings(transaction) {
  if (transaction.direction !== 'debit') return null

  const text = transaction.rawMessage.toLowerCase()
  const matchedKeyword = REWARD_KEYWORDS.find((keyword) => text.includes(keyword))
  if (!matchedKeyword) return null

  const rewardRate = matchedKeyword === 'cashback' ? 0.05 : 0.03
  const amount = Math.max(1, Math.round(transaction.amount * rewardRate))

  return {
    label: 'Expected Savings',
    amount,
    points: amount * 4,
    reason:
      matchedKeyword === 'cashback'
        ? 'Cashback keyword detected in outbound transaction'
        : 'Known reward partner detected',
  }
}

export function attachExpectedSavings(transaction) {
  return {
    ...transaction,
    expectedSavings: detectExpectedSavings(transaction),
  }
}
