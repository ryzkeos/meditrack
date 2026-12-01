import { all, get, insert_row, run, tx, update_row } from '../db';
import { ApiError, conflict, invalid, not_found } from '../errors';
import { created, route } from '../http';
import { deck_ids, deck_link, deck_unlink } from '../deck';
import { like } from '../util';
import { parse, to_id, type Spec } from '../validate';

export const TONES = ['teal', 'blue', 'violet', 'rose', 'amber', 'green', 'slate'];
export const FORMS = ['tablet', 'capsule', 'syrup', 'injection', 'cream', 'drops', 'inhaler', 'sachet', 'other'];
const MAX_SLIDES = 60;

const category_specs: Spec[] = [
  { key: 'name', label: 'Category Name', type: 'text', required: true, min: 2, max: 60 },
  { key: 'description', label: 'Description', type: 'text', max: 200 },
  { key: 'tone', label: 'Color', type: 'enum', required: true, values: TONES },
];

const slide_specs: Spec[] = [
  { key: 'name', label: 'Medicine Name', type: 'text', required: true, max: 80 },
  { key: 'generic_name', label: 'Generic Name', type: 'text', max: 80 },
  { key: 'form', label: 'Form', type: 'enum', required: true, values: FORMS },
  { key: 'strength', label: 'Strength', type: 'text', max: 60 },
  { key: 'purpose', label: 'Used For', type: 'text', max: 400 },
  { key: 'dosage', label: 'How To Take', type: 'text', max: 400 },
  { key: 'side_effects', label: 'Side Effects', type: 'text', max: 400 },
  { key: 'warnings', label: 'Warnings', type: 'text', max: 400 },
  { key: 'storage', label: 'Storage', type: 'text', max: 200 },
];

const summary = (row: Record<string, any>) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  tone: row.tone,
  slide_count: Number(row.slide_count ?? 0),
  revision: row.revision,
  updated_at: row.updated_at,
});

const SUMMARY_SQL = `SELECT c.*, (SELECT COUNT(*) FROM slides s WHERE s.category_id = c.id) AS slide_count FROM categories c`;

const detail = (id: number) => {
  const category = get(`${SUMMARY_SQL} WHERE c.id = ?`, id);
  if (!category) throw not_found('That category does not exist.');
  const rows = new Map(all('SELECT * FROM slides WHERE category_id = ?', id).map((row) => [row.id as number, row]));
  const slides = deck_ids(id).flatMap((slide_id, index) => {
    const { category_id, created_at, ...row } = rows.get(slide_id)!;
    return [{ ...row, position: index + 1 }];
  });
  return { ...summary(category), head_id: category.head_id, tail_id: category.tail_id, slides };
};

route('GET', '/api/categories', 'any', (ctx) => {
  const search = ctx.query.get('search')?.trim();
  const rows = search
    ? all(`${SUMMARY_SQL} WHERE c.name LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM slides s WHERE s.category_id = c.id AND (s.name LIKE ? ESCAPE '\\' OR s.generic_name LIKE ? ESCAPE '\\')) ORDER BY c.name`, like(search), like(search), like(search))
    : all(`${SUMMARY_SQL} ORDER BY c.name`);
  return rows.map(summary);
});

route('GET', '/api/categories/:id', 'any', (ctx) => detail(to_id(ctx.params.id, 'category_id')));

route('POST', '/api/categories', ['admin'], (ctx) => {
  const data = parse(ctx.body, category_specs);
  if (get('SELECT 1 FROM categories WHERE name = ?', data.name)) throw conflict('That category already exists.', { name: 'That category already exists.' });
  const id = insert_row('categories', data);
  return created(detail(id));
});

route('PUT', '/api/categories/:id', ['admin'], (ctx) => {
  const id = to_id(ctx.params.id, 'category_id');
  if (!get('SELECT 1 FROM categories WHERE id = ?', id)) throw not_found('That category does not exist.');
  const data = parse(ctx.body, category_specs, true);
  if (data.name && get('SELECT 1 FROM categories WHERE name = ? AND id <> ?', data.name, id)) {
    throw conflict('That category already exists.', { name: 'That category already exists.' });
  }
  update_row('categories', id, data);
  return detail(id);
});

route('DELETE', '/api/categories/:id', ['admin'], (ctx) => {
  const id = to_id(ctx.params.id, 'category_id');
  if (!get('SELECT 1 FROM categories WHERE id = ?', id)) throw not_found('That category does not exist.');
  run('DELETE FROM categories WHERE id = ?', id);
});

route('PUT', '/api/categories/:id/slides', ['admin'], (ctx) => {
  const id = to_id(ctx.params.id, 'category_id');
  const category = get('SELECT revision FROM categories WHERE id = ?', id);
  if (!category) throw not_found('That category does not exist.');
  if (!Array.isArray(ctx.body.slides)) throw invalid('Send the slides as a list.', { slides: 'Send the slides as a list.' });
  if (ctx.body.slides.length > MAX_SLIDES) throw invalid(`A presentation can hold ${MAX_SLIDES} slides at most.`, { slides: `A presentation can hold ${MAX_SLIDES} slides at most.` });
  if (ctx.body.revision !== category.revision) {
    throw new ApiError(409, 'stale_revision', 'Someone else saved this presentation first. Reload it to see their changes.');
  }

  const existing = new Set(deck_ids(id));
  const seen = new Set<number>();
  const items = ctx.body.slides.map((raw: any, index: number) => {
    if (raw === null || typeof raw !== 'object') throw invalid(`Slide ${index + 1} is not valid.`);
    let slide_id: number | null = null;
    if (raw.id !== undefined && raw.id !== null) {
      const candidate: number = typeof raw.id === 'number' ? raw.id : NaN;
      if (!existing.has(candidate) || seen.has(candidate)) throw invalid(`Slide ${index + 1} does not belong to this category.`);
      seen.add(candidate);
      slide_id = candidate;
    }
    let data: Record<string, any>;
    try {
      data = parse(raw, slide_specs);
    } catch (error) {
      if (error instanceof ApiError && error.fields) throw invalid(`Slide ${index + 1}: ${Object.values(error.fields)[0]}`, { slide: String(index) });
      throw error;
    }
    return { slide_id, data };
  });

  tx(() => {
    for (const slide_id of existing) if (!seen.has(slide_id)) {
      deck_unlink(slide_id);
      run('DELETE FROM slides WHERE id = ?', slide_id);
    }
    const order: number[] = [];
    for (const { slide_id, data } of items) {
      if (slide_id !== null) {
        update_row('slides', slide_id, data);
        order.push(slide_id);
      } else order.push(insert_row('slides', { ...data, category_id: id }));
    }
    deck_link(id, order);
    run('UPDATE categories SET revision = revision + 1 WHERE id = ?', id);
    update_row('categories', id, {});
  });
  return detail(id);
});
