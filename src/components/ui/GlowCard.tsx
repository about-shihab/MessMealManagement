import clsx from "clsx";

interface GlowCardProps {
  title?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  subtle?: boolean;
}

export const GlowCard = ({
  title,
  actions,
  className,
  children,
  subtle,
}: GlowCardProps) => {
  return (
    <div
      className={clsx(
        "relative rounded-3xl border border-slate-200/20 bg-white/70 p-6 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.65)] backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-900/60",
        subtle
          ? "before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-gradient-to-br before:from-slate-200/40 before:via-transparent before:to-slate-900/30"
          : "before:absolute before:-inset-[1px] before:-z-10 before:rounded-[inherit] before:bg-gradient-to-br before:from-cyan-400/60 before:via-indigo-500/30 before:to-purple-600/70 before:opacity-70 before:blur-lg",
        className,
      )}
    >
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          {title && (
            <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h3>
          )}
          {actions}
        </div>
      )}
      <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">{children}</div>
    </div>
  );
};