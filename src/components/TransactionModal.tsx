import { X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { selectCategories, useFinanceStore } from '../store/financeStore'
import type { Transaction, TransactionKind } from '../types'

const PRESET_CATEGORIES = [
  'Salary',
  'Freelance',
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Other',
]

function defaultFormState(initial: Transaction | null) {
  if (initial) {
    return {
      date: initial.date,
      amount: String(initial.amount),
      category: initial.category,
      type: initial.type,
      description: initial.description,
    }
  }
  const today = new Date().toISOString().slice(0, 10)
  return {
    date: today,
    amount: '',
    category: 'Food',
    type: 'expense' as TransactionKind,
    description: '',
  }
}

interface Props {
  onClose: () => void
  initial: Transaction | null
}

export function TransactionModal({ onClose, initial }: Props) {
  const addTransaction = useFinanceStore((s) => s.addTransaction)
  const updateTransaction = useFinanceStore((s) => s.updateTransaction)
  const storeCategories = useFinanceStore(useShallow((s) => selectCategories(s)))

  const titleId = useId()

  const [date, setDate] = useState(() => defaultFormState(initial).date)
  const [amount, setAmount] = useState(() => defaultFormState(initial).amount)
  const [category, setCategory] = useState(() => defaultFormState(initial).category)
  const [type, setType] = useState<TransactionKind>(
    () => defaultFormState(initial).type,
  )
  const [description, setDescription] = useState(
    () => defaultFormState(initial).description,
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const mergedCategories = Array.from(
    new Set([...PRESET_CATEGORIES, ...storeCategories]),
  ).sort((a, b) => a.localeCompare(b))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = Number(amount)
    if (!date || !description.trim() || !Number.isFinite(n) || n <= 0) return

    const payload = {
      date,
      amount: Math.round(n * 100) / 100,
      category: category.trim() || 'Other',
      type,
      description: description.trim(),
    }

    if (initial) updateTransaction(initial.id, payload)
    else addTransaction(payload)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            {initial ? 'Edit transaction' : 'New transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tx-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="tx-amt" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Amount (₹)
              </label>
              <input
                id="tx-amt"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label htmlFor="tx-type" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Type
            </label>
            <select
              id="tx-type"
              value={type}
              onChange={(e) => setType(e.target.value as TransactionKind)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-cat" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Category
            </label>
            <input
              id="tx-cat"
              list="category-suggestions"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
            <datalist id="category-suggestions">
              {mergedCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="tx-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Description
            </label>
            <input
              id="tx-desc"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              placeholder="What was this for?"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {initial ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
