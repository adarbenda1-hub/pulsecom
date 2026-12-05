export default function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface p-5">
      <span className="text-sm text-muted">{label}</span>
      <span className="font-num text-4xl font-extrabold">{value}</span>
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </div>
  )
}
