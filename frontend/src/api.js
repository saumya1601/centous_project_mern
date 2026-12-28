const API_URL = 'http://localhost:5000/api/tickets'

export async function request(path = '', options) {
  const res = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const body = await res.json()
  if (!res.ok) throw body.error
  return body
}
