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
      <h1 className="animate-rise max-w-3xl text-balance text-display font-medium">
        {title}
      </h1>
      {description ? (
        <p
          className="animate-rise mt-5 max-w-2xl text-pretty text-lead text-ink-muted"
          style={{ animationDelay: "60ms" }}
        >
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-8">{children}</div> : null}
    </header>
  );
}
