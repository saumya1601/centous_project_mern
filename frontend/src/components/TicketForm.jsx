import { useState } from 'react'
import { request } from '../api'

const inputClass = 'mt-1 w-full rounded border border-slate-400 px-3 py-2 font-normal'

function TicketForm({ onCreated }) {
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const ticket = Object.fromEntries(new FormData(form))
    const { length } = ticket.title.trim()

    if (length < 5 || length > 100) {
      setErrors({ title: 'Title must be 5 to 100 characters' })
      return
    }

    setSaving(true)
    setErrors({})
    try {
      await request('', { method: 'POST', body: JSON.stringify(ticket) })
      form.reset()
      onCreated()
    } catch (err) {
      setErrors({ message: err.message, ...err.fields })
    }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded border border-slate-300 bg-white p-5">
      <h2 className="text-lg font-semibold">New ticket</h2>

      <div>
        <label className="font-medium">
          Title
          <input name="title" className={inputClass} />
        </label>
        {errors.title && <p role="alert" className="mt-1 text-red-700">{errors.title}</p>}
      </div>

      <div>
        <label className="font-medium">
          Description
          <textarea name="description" rows="3" className={inputClass} />
        </label>
        {errors.description && <p role="alert" className="mt-1 text-red-700">{errors.description}</p>}
      </div>

      <div>
        <label className="font-medium">
          Priority
          <select name="priority" defaultValue="medium" className={inputClass}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        {errors.priority && <p role="alert" className="mt-1 text-red-700">{errors.priority}</p>}
      </div>

      {errors.message && <p role="alert" className="text-red-700">{errors.message}</p>}

      <button
        disabled={saving}
        className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
      >
        {saving ? 'Creating...' : 'Create ticket'}
      </button>
    </form>
  )
}

export default TicketForm
