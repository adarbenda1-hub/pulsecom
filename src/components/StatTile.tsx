export default function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white/[0.05] p-5">
      <span className="text-sm text-white/60">{label}</span>
      <span className="text-4xl font-extrabold">{value}</span>
      {hint && <span className="text-sm text-white/50">{hint}</span>}
    </div>
  )
}
