import { useEffect, useRef, useState } from 'react'
import { request } from './api'
import TicketForm from './components/TicketForm'

const STATUS_LABEL = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved' }
const NEXT_STATUS = { open: 'in_progress', in_progress: 'resolved', resolved: 'open' }
const ACTION_LABEL = { open: 'Start', in_progress: 'Resolve', resolved: 'Reopen' }


function App() {
  const [query, setQuery] = useState({ status: '', q: '', page: 1 })
  const [result, setResult] = useState({ data: [] })
  const [actionError, setActionError] = useState('')
  const timer = useRef()

  const loading = result.query !== query

  useEffect(() => {
    let ignore = false
    const params = new URLSearchParams({ ...query, limit: 5 })

    request(`?${params}`)
      .then((res) => {
        if (!ignore) setResult({ ...res, query })
      })
      .catch((err) => {
        if (!ignore) setResult({ data: [], error: err.message, query })
      })

    return () => {
      ignore = true
    }
  }, [query])

  const handleSearch = (e) => {
    const q = e.target.value.trim()
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setQuery((old) => ({ ...old, q, page: 1 })), 400)
  }

  const updateTicket = (id, changes) =>
    setResult((old) => ({
      ...old,
      data: old.data.map((t) => (t._id === id ? { ...t, ...changes } : t)),
    }))

  const changeStatus = async (ticket) => {
    const status = NEXT_STATUS[ticket.status]
    setActionError('')
    updateTicket(ticket._id, { status, saving: true })
    try {
      await request(`/${ticket._id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
      updateTicket(ticket._id, { status, saving: false })
    } catch (err) {
      updateTicket(ticket._id, { status: ticket.status, saving: false })
      setActionError(`Could not update "${ticket.title}": ${err.message}`)
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 text-slate-900">
      <h1 className="text-2xl font-bold">Support tickets</h1>

      <TicketForm onCreated={() => setQuery((old) => ({ ...old, page: 1 }))} />

      <div className="flex flex-wrap gap-4">
        <label className="flex-1 font-medium">
          Search by title
          <input
            type="search"
            onChange={handleSearch}
            className="mt-1 w-full rounded border border-slate-400 bg-white px-3 py-2 font-normal"
          />
        </label>
        <label className="font-medium">
          Status
          <select
            value={query.status}
            onChange={(e) => setQuery({ ...query, status: e.target.value, page: 1 })}
            className="mt-1 block rounded border border-slate-400 bg-white px-3 py-2 font-normal"
          >
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
      </div>

      {actionError && <p role="alert" className="text-red-700">{actionError}</p>}

      {loading && <p role="status">Loading tickets...</p>}

      {!loading && result.error && (
        <div role="alert" className="space-y-2">
          <p className="text-red-700">Could not load tickets: {result.error}</p>
          <button onClick={() => setQuery({ ...query })} className="rounded border border-slate-400 bg-white px-3 py-1 hover:bg-slate-100 disabled:opacity-50">Try again</button>
        </div>
      )}

      {!loading && !result.error && result.data.length === 0 && <p>No tickets found.</p>}

      {!loading && result.data.length > 0 && (
        <>
          <div className="overflow-x-auto rounded border border-slate-300 bg-white">
            <table className="w-full text-left">
              <thead className="bg-slate-100">
                <tr>
                  <th className="min-w-48 p-3">Title</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Created</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((ticket) => (
                  <tr key={ticket._id} className="border-t border-slate-200">
                    <td className="p-3 wrap-anywhere">{ticket.title}</td>
                    <td className="p-3 capitalize">{ticket.priority}</td>
                    <td className="p-3 whitespace-nowrap">{STATUS_LABEL[ticket.status]}</td>
                    <td className="p-3 whitespace-nowrap">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => changeStatus(ticket)}
                        disabled={ticket.saving}
                        className="rounded border border-slate-400 bg-white px-3 py-1 hover:bg-slate-100 disabled:opacity-50"
                      >
                        {ACTION_LABEL[ticket.status]}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setQuery({ ...query, page: query.page - 1 })}
              disabled={query.page === 1}
              className="rounded border border-slate-400 bg-white px-3 py-1 hover:bg-slate-100 disabled:opacity-50"
            >
              Previous
            </button>
            <span>Page {result.page} of {result.totalPages}</span>
            <button
              onClick={() => setQuery({ ...query, page: query.page + 1 })}
              disabled={query.page >= result.totalPages}
              className="rounded border border-slate-400 bg-white px-3 py-1 hover:bg-slate-100 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  )
}

export default App
