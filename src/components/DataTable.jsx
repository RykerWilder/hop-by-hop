import Window from './Window.jsx'

// A table that fills up as the steps go by, drawn as a "details" list view.
export default function DataTable({ title, columns, rows, empty, highlight = [] }) {
  return (
    <Window title={title} titleAs="h3" icon="logs" bodyClassName="p-1.5">
      <div className="field overflow-x-auto p-0.5">
        <table className="w-full text-left text-[12px] sm:text-[13px]">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} className="lv-head px-2 py-1 font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-2 py-2 font-ui text-muted">
                  {empty}
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr key={i} className={highlight.includes(i) ? 'bg-select font-bold text-select-ink' : ''}>
                {row.map((cell, j) => (
                  <td key={j} className="px-2 py-1.5 font-mono">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Window>
  )
}
