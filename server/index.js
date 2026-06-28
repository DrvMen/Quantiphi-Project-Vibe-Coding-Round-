import http from 'node:http'
import { addTransaction, getTransactions, updateTransactionCategory } from './data.js'
import { reduceMetrics } from './reducer.js'
import { CATEGORIES } from './types.js'

const PORT = Number(process.env.PORT ?? 4000)

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  response.end(JSON.stringify(body))
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
    })
    request.on('end', () => {
      if (!body) {
        resolve({})
        return
      }

      try {
        resolve(JSON.parse(body))
      } catch (error) {
        reject(error)
      }
    })
  })
}

function buildDashboardPayload() {
  const transactions = getTransactions()
  return {
    transactions,
    metrics: reduceMetrics(transactions),
    categories: CATEGORIES,
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host}`)

  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {})
    return
  }

  try {
    if (request.method === 'GET' && url.pathname === '/api/transactions') {
      sendJson(response, 200, buildDashboardPayload())
      return
    }

    if (request.method === 'POST' && url.pathname === '/api/transactions/parse') {
      const body = await readJson(request)
      if (!body.rawMessage || typeof body.rawMessage !== 'string') {
        sendJson(response, 400, { error: 'rawMessage is required' })
        return
      }

      addTransaction(body.rawMessage)
      sendJson(response, 201, buildDashboardPayload())
      return
    }

    const categoryMatch = url.pathname.match(/^\/api\/transactions\/([^/]+)\/category$/)
    if (request.method === 'PATCH' && categoryMatch) {
      const body = await readJson(request)
      if (!CATEGORIES.includes(body.category)) {
        sendJson(response, 400, { error: 'Invalid category' })
        return
      }

      const updated = updateTransactionCategory(categoryMatch[1], body.category)
      if (!updated) {
        sendJson(response, 404, { error: 'Transaction not found' })
        return
      }

      sendJson(response, 200, buildDashboardPayload())
      return
    }

    sendJson(response, 404, { error: 'Route not found' })
  } catch (error) {
    sendJson(response, 500, {
      error: error instanceof Error ? error.message : 'Unexpected server error',
    })
  }
})

server.listen(PORT, () => {
  console.log(`UPI money manager API running at http://localhost:${PORT}`)
})
