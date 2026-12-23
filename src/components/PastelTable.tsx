import type { TableData } from '../types/grammar'

interface PastelTableProps {
  table: TableData
  caption?: string
  accentHex?: string
}

export function PastelTable({ table, caption, accentHex = '#EB86A8' }: PastelTableProps) {
  return (
    <div className="glass-card overflow-hidden rounded-3xl">
      {(caption || table.title) && (
        <div
          className="flex items-center justify-between gap-2 border-b border-[var(--border-pastel)] px-5 py-3.5"
          style={{
            background: `linear-gradient(90deg, ${accentHex}18, rgba(181,168,230,0.12))`,
          }}
        >
          <h3 className="text-sm font-bold text-primary sm:text-base">
            {caption ?? table.title}
          </h3>
          <span className="rounded-full bg-[var(--surface-card-strong)] px-2.5 py-0.5 text-[11px] font-medium text-secondary">
            {table.rows.length} dòng đối chiếu
          </span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[var(--border-pastel)] bg-[var(--surface-subtle)]">
              {table.headers.map((head, i) => (
                <th
                  key={i}
                  className="px-4 py-3 font-bold text-primary whitespace-nowrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-soft)]">
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="transition-colors hover:bg-[#EB86A8]/[0.06]"
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 align-top leading-relaxed ${
                      cIdx === 0
                        ? 'font-kr font-semibold text-primary'
                        : 'font-kr text-secondary'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
