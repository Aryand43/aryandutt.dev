export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  /** Optional small label above the title. Most pages do not need one. */
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="pt-16 pb-10 sm:pt-20">
      {eyebrow ? <p className="label animate-fade mb-5">{eyebrow}</p> : null}
      {/* The padding keeps descenders inside the clipping mask. */}
      <h1 className="max-w-3xl overflow-hidden pb-[0.14em] text-balance text-display font-medium">
        <span className="animate-unmask block">{title}</span>
      </h1>
      {description ? (
        <p
          className="animate-rise mt-3 max-w-2xl text-pretty text-lead text-ink-muted"
          style={{ animationDelay: "160ms" }}
        >
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-8">{children}</div> : null}
    </header>
  );
}
