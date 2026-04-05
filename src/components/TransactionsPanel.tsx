import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import {
  selectCategories,
  selectFilteredSortedTransactions,
  useFinanceStore,
} from '../store/financeStore'
import type { SortField, Transaction, TransactionKind } from '../types'
import { formatCurrency, formatDate } from '../utils/format'
import { TransactionModal } from './TransactionModal'

export function TransactionsPanel() {
  const role = useFinanceStore((s) => s.role)
  const filters = useFinanceStore((s) => s.filters)
  const setFilters = useFinanceStore((s) => s.setFilters)
  const resetFilters = useFinanceStore((s) => s.resetFilters)
  const sort = useFinanceStore((s) => s.sort)
  const setSort = useFinanceStore((s) => s.setSort)
  const categories = useFinanceStore(useShallow((s) => selectCategories(s)))

  const rows = useFinanceStore(
    useShallow((s) => selectFilteredSortedTransactions(s)),
  )

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [modalNonce, setModalNonce] = useState(0)

  const toggleSort = (field: SortField) => {
    setSort({
      field,
      dir: sort.field === field && sort.dir === 'desc' ? 'asc' : 'desc',
    })
  }

  const sortIndicator = (field: SortField) =>
    sort.field === field ? (sort.dir === 'desc' ? '↓' : '↑') : ''

  const isAdmin = role === 'admin'

  const emptyAll = useFinanceStore((s) => s.transactions.length === 0)

  const filterSummary = useMemo(() => {
    const bits: string[] = []
    if (filters.type !== 'all') bits.push(filters.type)
    if (filters.category !== 'all') bits.push(filters.category)
    if (filters.search.trim()) bits.push(`“${filters.search.trim()}”`)
    return bits.length ? bits.join(' · ') : null
  }, [filters])

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/80 dark:bg-slate-900/80">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Transactions
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {emptyAll
              ? 'No rows yet.'
              : `${rows.length} shown${filterSummary ? ` · ${filterSummary}` : ''}`}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setEditing(null)
              setModalNonce((n) => n + 1)
              setModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add transaction
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 p-5 lg:flex-row lg:flex-wrap lg:items-end">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            placeholder="Search description, category, amount…"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-100"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="filter-type">
            Type
          </label>
          <select
            id="filter-type"
            value={filters.type}
            onChange={(e) =>
              setFilters({ type: e.target.value as typeof filters.type })
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <label className="sr-only" htmlFor="filter-cat">
            Category
          </label>
          <select
            id="filter-cat"
            value={filters.category}
            onChange={(e) => setFilters({ category: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Clear filters
          </button>
        </div>
      </div>

      <div className="overflow-x-auto px-2 pb-2 sm:px-4">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                  onClick={() => toggleSort('date')}
                >
                  Date {sortIndicator('date')}
                </button>
              </th>
              <th className="px-3 py-3 font-medium">Description</th>
              <th className="px-3 py-3 font-medium">Category</th>
              <th className="px-3 py-3 font-medium">Type</th>
              <th className="px-3 py-3 text-right font-medium">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                  onClick={() => toggleSort('amount')}
                >
                  Amount {sortIndicator('amount')}
                </button>
              </th>
              {isAdmin && <th className="px-3 py-3 text-right font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={isAdmin ? 6 : 5}
                  className="px-3 py-16 text-center text-slate-500 dark:text-slate-400"
                >
                  {emptyAll ? (
                    <div className="mx-auto max-w-sm">
                      <p className="font-medium text-slate-700 dark:text-slate-200">
                        No transactions to display
                      </p>
                      <p className="mt-1 text-sm">
                        Switch to <strong>Admin</strong> to add entries, or use{' '}
                        <strong>Reset demo</strong> in the header to load sample data.
                      </p>
                    </div>
                  ) : (
                    <p>No rows match your filters. Try clearing filters or adjusting search.</p>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((t) => (
                <tr
                  key={t.id}
                  className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                >
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                    {formatDate(t.date)}
                  </td>
                  <td className="max-w-[200px] truncate px-3 py-3 text-slate-900 dark:text-slate-100">
                    {t.description}
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {t.category}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <TypeBadge type={t.type} />
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-medium tabular-nums ${
                      t.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '−'}
                    {formatCurrency(t.amount)}
                  </td>
                  {isAdmin && (
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(t)
                          setModalNonce((n) => n + 1)
                          setModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden />
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <TransactionModal
          key={editing?.id ?? `new-${modalNonce}`}
          onClose={() => {
            setModalOpen(false)
            setEditing(null)
          }}
          initial={editing}
        />
      )}
    </section>
  )
}

function TypeBadge({ type }: { type: TransactionKind }) {
  const isIn = type === 'income'
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isIn
          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
      }`}
    >
      {isIn ? 'Income' : 'Expense'}
    </span>
  )
}
