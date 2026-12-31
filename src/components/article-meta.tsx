import { formatDate, westernDigits } from '@/lib/format';
import { EditorialIcon } from './editorial-icon';

export function DatePill({publishedAt}:{publishedAt:string|null}){
  const date=formatDate(publishedAt);
  return date ? <time className="date-pill" dateTime={publishedAt||undefined}><EditorialIcon name="calendar"/><bdi>{date}</bdi></time> : null;
}

export function CategoryPill({category}:{category:string|null}){
  return category ? <span className="category-pill">{westernDigits(category)}</span> : null;
}
