import type { ReactNode } from 'react'

interface Column<T> {
  header: string
  render: (row: T) => ReactNode
}

interface TableProps<T> {
  columns: Column<T>[]
  rows: T[]
  getRowKey: (row: T) => string
}

export function Table<T>({ columns, rows, getRowKey }: TableProps<T>) {
  return (
    <div className="w-full overflow-x-auto">
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-gaci-border bg-gaci-background/70 text-left text-gaci-muted">
          {columns.map((column) => (
            <th key={column.header} className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)} className="border-b border-gaci-border/70 transition-colors last:border-b-0 hover:bg-gaci-background/45">
            {columns.map((column) => (
              <td key={column.header} className="px-4 py-3.5 text-brand-black">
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
