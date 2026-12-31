export function editorialExperienceEnabled(mode = process.env.SAS_WEB_DESIGN) {
  return mode !== 'legacy' && mode !== 'journal-v1';
}
export type IndexMode = 'research'|'analysis'|'opinion'|'news'|'visual'|'list'|'search';
export function indexMode(path: string, ids: readonly number[] = [], textOnly = false): IndexMode {
  if (path === '/search') return 'search';
  if (textOnly || ids.length === 1 && ids[0] === 11) return 'opinion';
  if (path === '/reports' || ids.length && ids.every(id => [10,15].includes(id))) return 'research';
  if (path === '/political-analysis' || ids.length === 1 && ids[0] === 14) return 'analysis';
  if (path === '/news' || ids.length && ids.every(id => [4,5,6,7,8,13].includes(id))) return 'news';
  if (['/media','/infographic'].includes(path) || ids.length && ids.every(id => [3,12,22,23,24,25].includes(id))) return 'visual';
  return 'list';
}
export function indexPlacements<T>(items: readonly T[], mode: IndexMode, page: number) {
  return items.map((item, i) => ({item, feature: page === 1 && i === 0 && (mode === 'research' || mode === 'analysis')}));
}
