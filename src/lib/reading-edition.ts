import { load } from 'cheerio';
import { withWesternHtmlDigits } from './display-html';

/** Presentation only, after the server sanitizer. No synthetic source headings. */
export function prepareReadingEdition(sanitizedHtml: string) {
  const $ = load(withWesternHtmlDigits(sanitizedHtml), {}, false);
  const headings: {id: string; text: string; level: 2|3}[] = [];
  $('h2,h3').each((_, node) => {
    const element = $(node);
    if (element.closest('table,figure,blockquote').length) return;
    const text = element.text().replace(/\s+/g, ' ').trim();
    if (!text) return;
    const id = 'sas-reading-heading-' + (headings.length + 1);
    element.attr('id', id);
    headings.push({id, text, level: element.is('h3') ? 3 : 2});
  });
  $('table').each((_, table) => {
    if ($(table).parents('table').length) return;
    $(table).wrap('<div class="edition-table-scroll" tabindex="0" role="region" aria-label="جدول — يمكن التمرير أفقيًا"></div>');
  });
  return {html: $.html(), headings};
}
