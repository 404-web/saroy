import clsx from 'clsx';

// columns: [{ key, header, render?(row), className?, align? }]
export default function Table({ columns, rows, rowKey = 'id', onRowClick, rowClassName, empty, caption }) {
  return (
    <div className="overflow-x-auto rounded-card border border-saroy-line">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-saroy-wood/60 text-xs uppercase tracking-wider text-saroy-muted">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={clsx('whitespace-nowrap px-4 py-3 font-semibold', c.align === 'right' && 'text-right', c.className)}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-saroy-muted">{empty ?? "Ma'lumot yo'q"}</td></tr>
          ) : rows.map((row, i) => (
            <tr
              key={row[rowKey] ?? i}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(row); } : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              className={clsx('border-t border-saroy-line/70 transition', onRowClick && 'cursor-pointer hover:bg-white/[.03] focus-visible:bg-white/[.05]', rowClassName?.(row))}
            >
              {columns.map((c) => (
                <td key={c.key} className={clsx('px-4 py-3 align-middle', c.align === 'right' && 'text-right tabular', c.className)}>{c.render ? c.render(row) : row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
