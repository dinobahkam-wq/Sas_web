import { NavigationLink as Link } from '@/components/navigation-link';
import { categoryLabelFor, editorialProducts, summaryForCard } from '@/lib/editorial-products';
import { opinionByline } from '@/lib/editorial-byline';
import { formatDate, westernDigits } from '@/lib/format';
import type { planHomePortal, PortalKey } from '@/lib/home-portal';
import type { Article } from '@/lib/wordpress/normalize';
import { EditorialImage } from './editorial-image';
import { EditorialIcon, type EditorialIconName } from './editorial-icon';

const sectionIcons: Record<PortalKey, EditorialIconName> = {
  'study-report': 'research',
  'political-analysis': 'politics',
  'economic-reading': 'economy',
  opinion: 'opinion',
  'international-press': 'globe',
  news: 'news',
};

type PortalPlan = ReturnType<typeof planHomePortal>;
type Placement = 'feature' | 'selected' | 'report' | 'analysis' | 'opinion' | 'brief';

/** The presentation is deliberately independent of the legacy card system.
 * All editorial content, URLs, media policy and attribution remain from SAS. */
function JournalArticle({ article, product, placement }: { article: Article; product: PortalKey; placement: Placement }) {
  const category = categoryLabelFor(article.categoryIds, editorialProducts[product].categoryIds);
  const byline = product === 'opinion' ? opinionByline(article) : null;
  const date = formatDate(article.publishedAt);
  const image = product === 'opinion' ? null : article.image;
  const excerpt = byline?.excerpt ?? article.excerpt;
  const showExcerpt = placement === 'feature' || placement === 'report' || placement === 'analysis' || placement === 'opinion';
  const summary = showExcerpt && excerpt ? westernDigits(summaryForCard(excerpt, placement === 'feature' ? 210 : 145)) : null;
  const splitSummary = placement === 'feature' || placement === 'analysis';
  return (
    <article className={`journal-article journal-article--${placement}${image ? ' has-media' : ''}${splitSummary && summary ? ' has-summary' : ''}`} data-sas-reveal="card">
      <div className="journal-article-copy">
        {(category || date) && <div className="journal-meta">
          {category && <span className="journal-category">{westernDigits(category)}</span>}
          {date && <time dateTime={article.publishedAt || undefined}><bdi>{date}</bdi></time>}
        </div>}
        <h3 className="journal-title"><Link href={article.path}>{westernDigits(article.title)}</Link></h3>
        {byline && <p className="journal-byline"><bdi>{byline.name}</bdi></p>}
        {!splitSummary && summary && <p className="journal-excerpt">{summary}</p>}
      </div>
      {splitSummary && summary && <p className={`journal-excerpt journal-${placement}-summary`}>{summary}</p>}
      {image && <Link className="journal-media" href={article.path} tabIndex={-1} aria-hidden="true">
        <EditorialImage image={image} articleId={article.id} eager={placement === 'feature'}/>
      </Link>}
    </article>
  );
}

function JournalHeading({id, title, icon}: {id: string; title: string; icon?: EditorialIconName}) {
  return <header className="journal-heading" data-sas-reveal="heading"><h2 id={id}>{icon && <EditorialIcon name={icon}/>}<span>{title}</span></h2></header>;
}

function JournalSection({section}: {section: PortalPlan['sections'][number]}) {
  if (!section.items.length) return null;
  const {key, spec, id, items} = section;
  return (
    <section className={`journal-section journal-section--${key}`} aria-labelledby={id}>
      <JournalHeading id={id} title={spec.title} icon={sectionIcons[key]}/>
      <div className="journal-list" data-item-count={items.length}>
        {items.map((article, index) => <JournalArticle key={article.id} article={article} product={key}
          placement={key === 'study-report' && index === 0 ? 'report' : key === 'political-analysis' && index === 0 ? 'analysis' : key === 'opinion' ? 'opinion' : 'brief'}/>)}
      </div>
    </section>
  );
}

/** One DOM order for all readers: selected work, studies, analysis, opinion,
 * economic and international desks, then news. No CSS reordering of articles. */
export function JournalDesk({plan}: {plan: PortalPlan}) {
  const {spotlight, sections} = plan;
  const [lead, ...support] = spotlight;
  const section = (key: PortalKey) => sections.find(item => item.key === key)!;
  const has = (key: PortalKey) => section(key).items.length > 0;
  const reporting = (['economic-reading', 'international-press'] as const).filter(has);
  return <div className="journal-desk">
    {lead && <section className="journal-front" aria-labelledby="home-spotlight">
      <h2 id="home-spotlight" className="sr-only">مختارات ساس</h2>
      <div className={`journal-front-grid${support.length ? ' with-support' : ''}`}>
        <JournalArticle article={lead.article} product={lead.key} placement="feature"/>
        {support.length > 0 && <div className="journal-selection">
          {support.map(({article, key}) => <JournalArticle key={article.id} article={article} product={key} placement="selected"/>)}
        </div>}
      </div>
    </section>}
    {(has('study-report') || has('political-analysis')) && <div className="journal-knowledge">
      <JournalSection section={section('study-report')}/>
      <JournalSection section={section('political-analysis')}/>
    </div>}
    {(has('opinion') || reporting.length > 0) && <div className="journal-perspectives">
      <JournalSection section={section('opinion')}/>
      {reporting.length > 0 && <div className="journal-market-world" data-columns={reporting.length}>
        {reporting.map(key => <JournalSection key={key} section={section(key)}/>)}
      </div>}
    </div>}
    <JournalSection section={section('news')}/>
  </div>;
}
