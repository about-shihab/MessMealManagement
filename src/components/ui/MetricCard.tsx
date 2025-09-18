import clsx from "clsx";

interface MetricCardProps {
  label: string;
  value: string;
  hint?: string;
  accent?: "cyan" | "violet" | "emerald" | "amber";
}

const accentMap: Record<NonNullable<MetricCardProps["accent"]>, string> = {
  cyan: "from-cyan-400/80 to-sky-500/90",
  violet: "from-violet-500/80 to-fuchsia-500/90",
  emerald: "from-emerald-400/80 to-teal-500/90",
  amber: "from-amber-400/80 to-orange-500/90",
};

export const MetricCard = ({ label, value, hint, accent = "cyan" }: MetricCardProps) => {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/10 bg-white/80 p-6 shadow-inner shadow-slate-900/5 backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-950/40">
      <div
        className={clsx(
          "absolute inset-0 -z-10 bg-gradient-to-br opacity-80 blur-2xl",
          accentMap[accent],
        )}
      />
      <div className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
        {label}
      </div>
      <div className="mt-4 text-4xl font-semibold text-slate-900 drop-shadow-sm dark:text-white">
        {value}
      </div>
      {hint && <p className="mt-3 text-sm text-slate-600 dark:text-slate-200/80">{hint}</p>}
    </div>
  );
};