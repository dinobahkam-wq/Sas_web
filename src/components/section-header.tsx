import Link from 'next/link';

type SectionHeaderProps = {
  id: string;
  title: string;
  subtitle?: string;
  moreHref?: string;
  moreLabel?: string;
  accent?: 'teal' | 'gold';
  as?: 'h1' | 'h2';
};

export function SectionHeader({
  id,
  title,
  subtitle,
  moreHref,
  moreLabel = 'المزيد',
  accent = 'teal',
  as = 'h2',
}: SectionHeaderProps) {
  const Heading = as;
  return (
    <div className={`section-header${accent === 'gold' ? ' accent-gold' : ''}`}>
      <div className="section-title-group">
        <Heading id={id} className="section-heading-text">
          {title}
        </Heading>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {moreHref && (
        <Link className="section-more" href={moreHref}>
          {moreLabel}
        </Link>
      )}
    </div>
  );
}
