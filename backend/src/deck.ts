import { all, get, run } from './db';

export const deck_ids = (category_id: number): number[] => {
  const head = get('SELECT head_id FROM categories WHERE id = ?', category_id)?.head_id ?? null;
  const ids: number[] = [];
  const seen = new Set<number>();
  let current: number | null = head;
  while (current !== null && !seen.has(current)) {
    seen.add(current);
    ids.push(current);
    current = get('SELECT next_id FROM slides WHERE id = ?', current)?.next_id ?? null;
  }
  return ids;
};

export const deck_unlink = (slide_id: number) => {
  const node = get('SELECT category_id, prev_id, next_id FROM slides WHERE id = ?', slide_id);
  if (!node) return;
  if (node.prev_id !== null) run('UPDATE slides SET next_id = ? WHERE id = ?', node.next_id, node.prev_id);
  else run('UPDATE categories SET head_id = ? WHERE id = ?', node.next_id, node.category_id);
  if (node.next_id !== null) run('UPDATE slides SET prev_id = ? WHERE id = ?', node.prev_id, node.next_id);
  else run('UPDATE categories SET tail_id = ? WHERE id = ?', node.prev_id, node.category_id);
  run('UPDATE slides SET prev_id = NULL, next_id = NULL WHERE id = ?', slide_id);
};

export const deck_insert_after = (category_id: number, slide_id: number, after_id: number | null) => {
  if (after_id === null) {
    const head = get('SELECT head_id FROM categories WHERE id = ?', category_id)?.head_id ?? null;
    run('UPDATE slides SET prev_id = NULL, next_id = ? WHERE id = ?', head, slide_id);
    if (head !== null) run('UPDATE slides SET prev_id = ? WHERE id = ?', slide_id, head);
    else run('UPDATE categories SET tail_id = ? WHERE id = ?', slide_id, category_id);
    run('UPDATE categories SET head_id = ? WHERE id = ?', slide_id, category_id);
    return;
  }
  const next = get('SELECT next_id FROM slides WHERE id = ?', after_id)?.next_id ?? null;
  run('UPDATE slides SET prev_id = ?, next_id = ? WHERE id = ?', after_id, next, slide_id);
  run('UPDATE slides SET next_id = ? WHERE id = ?', slide_id, after_id);
  if (next !== null) run('UPDATE slides SET prev_id = ? WHERE id = ?', slide_id, next);
  else run('UPDATE categories SET tail_id = ? WHERE id = ?', slide_id, category_id);
};

export const deck_link = (category_id: number, ids: number[]) => {
  ids.forEach((id, index) => {
    run('UPDATE slides SET prev_id = ?, next_id = ? WHERE id = ?', ids[index - 1] ?? null, ids[index + 1] ?? null, id);
  });
  run('UPDATE categories SET head_id = ?, tail_id = ? WHERE id = ?', ids[0] ?? null, ids[ids.length - 1] ?? null, category_id);
};

export const deck_verify = (category_id: number): boolean => {
  const forward = deck_ids(category_id);
  const total = Number(get('SELECT COUNT(*) AS n FROM slides WHERE category_id = ?', category_id)?.n ?? 0);
  if (forward.length !== total) return false;
  const tail = get('SELECT tail_id FROM categories WHERE id = ?', category_id)?.tail_id ?? null;
  if ((forward[forward.length - 1] ?? null) !== tail) return false;
  const backward: number[] = [];
  let current: number | null = tail;
  const seen = new Set<number>();
  while (current !== null && !seen.has(current)) {
    seen.add(current);
    backward.push(current);
    current = get('SELECT prev_id FROM slides WHERE id = ?', current)?.prev_id ?? null;
  }
  return backward.length === forward.length && backward.reverse().every((id, index) => id === forward[index]);
};

export const ensure_decks = () => {
  for (const category of all('SELECT id FROM categories')) {
    if (deck_verify(category.id)) continue;
    const ids = all('SELECT id FROM slides WHERE category_id = ? ORDER BY id', category.id).map((row) => row.id as number);
    deck_link(category.id, ids);
  }
};
