interface SectionHeadingProps {
  label: string;
  caption?: string;
  actions?: React.ReactNode;
}

export const SectionHeading = ({ label, caption, actions }: SectionHeadingProps) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{label}</h2>
      {caption && <p className="text-sm text-slate-500 dark:text-slate-300">{caption}</p>}
    </div>
    {actions}
  </div>
);