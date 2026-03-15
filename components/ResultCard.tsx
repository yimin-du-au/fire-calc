interface ResultCardProps {
  label: string;
  value: string;
  subtitle?: string;
}

export default function ResultCard({ label, value, subtitle }: ResultCardProps) {
  return (
    <div className="rounded-xl border border-border bg-muted/50 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  );
}
