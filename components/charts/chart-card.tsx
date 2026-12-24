// Card frame for a chart, with the same numbers as a table for anyone who can't read the chart.
export function ChartCard({
  title,
  description,
  table,
  children,
}: {
  title: string
  description?: string
  table: { columns: [string, string]; rows: [string, string][] }
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col rounded-3xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-5 flex flex-1 flex-col justify-center">{children}</div>
      <details className="group mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-muted-foreground hover:text-foreground">
          View as table
        </summary>
        <table className="mt-3 w-full text-left">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-1.5 font-semibold">{table.columns[0]}</th>
              <th className="py-1.5 text-right font-semibold">
                {table.columns[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map(([a, b]) => (
              <tr key={a} className="border-b border-border/60 last:border-0">
                <td className="py-1.5">{a}</td>
                <td className="py-1.5 text-right tabular-nums">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
