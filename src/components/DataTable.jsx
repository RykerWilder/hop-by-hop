export default function DataTable({ title, columns, rows, empty, highlight = [] }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <h3 className="mb-2 font-display text-base font-bold">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12px] sm:text-[13px]">
          <thead>
            <tr className="border-b border-line-strong text-muted">
              {columns.map((c) => (
                <th key={c} className="py-1 pr-3 font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="py-2 text-muted">
                  {empty}
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr key={i} className={`border-b border-line last:border-0 ${highlight.includes(i) ? 'bg-accent-soft font-bold' : ''}`}>
                {row.map((cell, j) => (
                  <td key={j} className="px-1 py-1.5 font-mono first:pl-1">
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
