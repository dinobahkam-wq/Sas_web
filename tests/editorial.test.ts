import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryLabelFor, editorialProducts, summaryForCard } from '../src/lib/editorial-products';
test('section labels match a category actually assigned to the article', () => {
  assert.equal(categoryLabelFor([14,10],[10,15]),'تقارير ودراسات');
  assert.equal(categoryLabelFor([4,10],[10,15]),'تقارير ودراسات');
  assert.equal(categoryLabelFor([16],[14,16]),'قراءات اقتصادية');
  assert.equal(categoryLabelFor([5],[10,15]),'أخبار محلية');
  assert.equal(categoryLabelFor([99]),null);
  assert.equal(categoryLabelFor([14,10]),'تحليلات سياسية');
});
test('future empty products stay disabled', () => {
  for (const key of ['daily-briefing','visual-knowledge','expert-commentary','policy-dossier'] as const) {
    assert.equal(editorialProducts[key].active,false);
  }
});
test('card summaries preserve short excerpts and truncate at a word boundary', () => {
  assert.equal(summaryForCard('عنوان قصير',30),'عنوان قصير');
  const excerpt='هذه مقدمة طويلة لقراءة بحثية منشورة في ساس';
  const shortened=summaryForCard(excerpt,21);
  assert.ok(shortened.endsWith('…'));
  assert.ok(shortened.length<=21);
  assert.ok(excerpt.startsWith(shortened.slice(0,-1)+' '));
});
