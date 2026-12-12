import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'

export interface Column<T> {
  header: string
  render: (row: T) => ReactNode
  align?: 'left' | 'right' | 'center'
  className?: string
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  emptyTitle = 'No records yet',
  emptyMessage,
}: {
  columns: Column<T>[]
  rows: T[]
  getRowKey: (row: T) => string | number
  emptyTitle?: string
  emptyMessage?: string
}) {
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
            {columns.map((column, index) => (
              <th
                key={index}
                className={`whitespace-nowrap px-4 py-3 font-medium ${
                  column.align === 'right'
                    ? 'text-right'
                    : column.align === 'center'
                      ? 'text-center'
                      : ''
                }`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              className="border-b border-line/70 last:border-0 hover:bg-canvas/60"
            >
              {columns.map((column, index) => (
                <td
                  key={index}
                  className={`px-4 py-3 align-middle ${
                    column.align === 'right'
                      ? 'text-right'
                      : column.align === 'center'
                        ? 'text-center'
                        : ''
                  } ${column.className ?? ''}`}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
