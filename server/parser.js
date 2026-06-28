import { CATEGORIES, CATEGORY_KEYWORDS } from './types.js'

const amountPattern =
  /(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?)|([0-9,]+(?:\.[0-9]{1,2})?)\s*(?:rs\.?|inr|₹)/i

const debitWords = ['debited', 'paid', 'sent', 'spent', 'purchase', 'transferred to']
const creditWords = ['credited', 'received', 'deposited', 'refund', 'salary']

export function parseAmount(rawMessage) {
  const match = rawMessage.match(amountPattern)
  if (!match) return 0
  const value = match[1] ?? match[2]
  return Number(value.replace(/,/g, ''))
}

export function detectDirection(rawMessage) {
  const text = rawMessage.toLowerCase()
  const debitScore = debitWords.some((word) => text.includes(word))
  const creditScore = creditWords.some((word) => text.includes(word))

  if (creditScore && !debitScore) return 'credit'
  return 'debit'
}

export function detectParty(rawMessage, direction) {
  const patterns =
    direction === 'credit'
      ? [/from\s+([A-Za-z0-9 &.'-]+)/i, /by\s+([A-Za-z0-9 &.'-]+)/i]
      : [/to\s+([A-Za-z0-9 &.'-]+)/i, /at\s+([A-Za-z0-9 &.'-]+)/i, /for\s+([A-Za-z0-9 &.'-]+)/i]

  for (const pattern of patterns) {
    const match = rawMessage.match(pattern)
    if (match?.[1]) {
      return match[1]
        .replace(
          /\s+(on|via|using|upi|ref|txn|transaction|a\/c|account|cashback|reward|through|from|for).*$/i,
          '',
        )
        .replace(/[.]+$/g, '')
        .trim()
    }
  }

  return direction === 'credit' ? 'Unknown sender' : 'Unknown merchant'
}

export function categorizeTransaction(rawMessage) {
  const text = rawMessage.toLowerCase()

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return category
    }
  }

  return 'Miscellaneous'
}

export function buildDescription(direction, amount, party) {
  const formatted = amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  })

  return direction === 'credit'
    ? `Received Rs. ${formatted} from ${party}`
    : `Paid Rs. ${formatted} to ${party}`
}

export function parseTransaction(rawMessage, index, timestamp = new Date()) {
  const direction = detectDirection(rawMessage)
  const amount = parseAmount(rawMessage)
  const party = detectParty(rawMessage, direction)
  const category = categorizeTransaction(rawMessage)

  return {
    id: `txn-${String(index + 1).padStart(3, '0')}`,
    rawMessage,
    direction,
    amount,
    signedAmount: direction === 'credit' ? amount : -amount,
    party,
    category: CATEGORIES.includes(category) ? category : 'Miscellaneous',
    description: buildDescription(direction, amount, party),
    timestamp: timestamp.toISOString(),
  }
}
