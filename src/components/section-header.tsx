import Link from 'next/link';
import { EditorialIcon, type EditorialIconName } from './editorial-icon';

type SectionHeaderProps = {
  id: string;
  icon: EditorialIconName;
  title: string;
  subtitle?: string;
  moreHref?: string;
  moreLabel?: string;
  accent?: 'teal' | 'gold';
  as?: 'h1' | 'h2';
};

export function SectionHeader({
  id,
  icon,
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
      <div className="section-title-group" data-sas-reveal="heading">
        <Heading id={id} className="section-heading-text">
          <EditorialIcon name={icon}/><span>{title}</span>
        </Heading>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {moreHref && (
        <Link className="section-more" href={moreHref}>
          {moreLabel}<EditorialIcon name="more"/>
        </Link>
      )}
    </div>
  );
}
