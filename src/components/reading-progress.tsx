/** Static article markup; measured by the existing header's client hook. */
export function ReadingProgress({ articleId }: { articleId: number }) {
  return <div className="sas-reading-progress" data-reading-article={articleId} role="progressbar"
    aria-label="التقدم في قراءة المادة" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
    <span aria-hidden="true"/>
  </div>;
}
