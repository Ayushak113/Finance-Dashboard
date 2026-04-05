export type TransactionKind = 'income' | 'expense'

export type UserRole = 'viewer' | 'admin'

export interface Transaction {
  id: string
  date: string
  amount: number
  category: string
  type: TransactionKind
  description: string
}

export type TypeFilter = 'all' | TransactionKind

export interface TransactionFilters {
  type: TypeFilter
  category: string
  search: string
}

export type SortField = 'date' | 'amount'
export type SortDir = 'asc' | 'desc'

export interface SortState {
  field: SortField
  dir: SortDir
}

export type ThemeMode = 'light' | 'dark' | 'system'
