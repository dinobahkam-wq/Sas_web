import { NavigationLink as Link } from '@/components/navigation-link';
import { EditorialIcon, type EditorialIconName } from './editorial-icon';
import { sectionArtwork, sectionArtworkSize, type SectionArtworkKey } from '@/lib/section-artwork';

type SectionHeaderProps = {
  id: string;
  icon: EditorialIconName;
  title: string;
  subtitle?: string;
  moreHref?: string;
  moreLabel?: string;
  accent?: 'teal' | 'gold';
  as?: 'h1' | 'h2';
  artwork?: SectionArtworkKey;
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
  artwork,
}: SectionHeaderProps) {
  const Heading = as;
  return (
    <div className={`section-header${accent === 'gold' ? ' accent-gold' : ''}${artwork ? ' section-header--illustrated' : ''}`}>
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
      {artwork && (
        <img className="section-header-art" data-section-art={artwork}
          src={sectionArtwork[artwork]} alt="" aria-hidden="true"
          width={sectionArtworkSize.width} height={sectionArtworkSize.height}
          loading="lazy" decoding="async"/>
      )}
    </div>
  );
}
