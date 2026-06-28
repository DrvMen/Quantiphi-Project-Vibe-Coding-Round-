import type { Category, DashboardPayload } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'

export async function fetchDashboard(): Promise<DashboardPayload> {
  const response = await fetch(`${API_BASE_URL}/api/transactions`)
  if (!response.ok) throw new Error('Unable to load transactions')
  return response.json()
}

export async function updateTransactionCategory(
  id: string,
  category: Category,
): Promise<DashboardPayload> {
  const response = await fetch(`${API_BASE_URL}/api/transactions/${id}/category`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category }),
  })

  if (!response.ok) throw new Error('Unable to update category')
  return response.json()
}

export async function parseTransaction(rawMessage: string): Promise<DashboardPayload> {
  const response = await fetch(`${API_BASE_URL}/api/transactions/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rawMessage }),
  })

  if (!response.ok) throw new Error('Unable to parse transaction')
  return response.json()
}
