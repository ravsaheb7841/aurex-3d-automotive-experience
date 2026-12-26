import { useId, type ReactNode } from 'react';

interface SectionHeadingProps {
  label: string;
  title: string;
  description?: ReactNode;
  align?: 'left' | 'center';
  /** Defaults to h2. Use 3 inside an already-headed section. */
  level?: 2 | 3;
  id?: string;
  className?: string;
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export default function SectionHeading({
  label,
  title,
  description,
  align = 'left',
  level = 2,
  id,
  className,
}: SectionHeadingProps) {
  const autoId = useId();
  const headingId = id ?? autoId;
  const centered = align === 'center';
  const HeadingTag = level === 3 ? 'h3' : 'h2';

  return (
    <header className={cx(centered && 'text-center', className)}>
      <div className={cx(centered && 'flex flex-col items-center')}>
        <span className="section-label">{label}</span>
        <span className="section-rule" aria-hidden="true" />
      </div>

      <HeadingTag
        id={headingId}
        className={cx(
          'mt-8 font-display font-light uppercase leading-[1.05] tracking-[0.04em] text-silver text-balance',
          level === 3
            ? 'text-3xl md:text-4xl lg:text-5xl'
            : 'text-4xl md:text-5xl lg:text-6xl',
        )}
      >
        {title}
      </HeadingTag>

      {description ? (
        <p
          className={cx(
            'mt-6 max-w-xl text-[15px] leading-relaxed text-graphite-300 text-pretty',
            centered && 'mx-auto',
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}