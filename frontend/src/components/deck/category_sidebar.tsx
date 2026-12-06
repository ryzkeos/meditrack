'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { IconButton } from '@/components/common/icon_button';
import { Skeleton } from '@/components/common/skeleton';
import { ErrorState } from '@/components/common/error_state';
import { TextField } from '@/components/common/text_field';
import { format_text } from '@/shared/utils/format_text';
import type { AsyncState } from '@/shared/hooks/use_async';
import type { CategorySummary } from '@/types/api';

type Props = {
  state: AsyncState<CategorySummary[]>;
  active_id: number | null;
  is_admin: boolean;
  search: string;
  on_search: (value: string) => void;
  on_select: (id: number) => void;
  on_add: () => void;
  on_edit: (category: CategorySummary) => void;
  on_delete: (category: CategorySummary) => void;
};

export function CategorySidebar({ state, active_id, is_admin, search, on_search, on_select, on_add, on_edit, on_delete }: Props) {
  const [text, set_text] = useState(search);
  useEffect(() => {
    const timer = window.setTimeout(() => on_search(text.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [text, on_search]);

  const list = state.data;
  return (
    <aside className="sidebar" aria-label="Categories">
      <div className="sidebar_head">
        <h2>Categories</h2>
        {is_admin ? <Button variant="text" icon="plus" short_label="Add" onClick={on_add}>Add Category</Button> : null}
      </div>
      <TextField label="Search" type="search" plain value={text} on_change={set_text} adorn={<span className="field_icon"><Icon name="search" /></span>} autoComplete="off" />
      {state.status === 'error' && !list ? <ErrorState error={state.error} on_retry={state.reload} /> : null}
      {!list && state.status !== 'error' ? (
        <div className="sidebar_skeleton"><Skeleton height="3rem" /><Skeleton height="3rem" /><Skeleton height="3rem" /><Skeleton height="3rem" /></div>
      ) : null}
      {list && list.length === 0 ? <p className="sidebar_empty">{search ? 'No Categories Match Your Search.' : 'No Categories Yet.'}</p> : null}
      {list && list.length ? (
        <ul className="category_list" data-refreshing={state.status === 'loading'}>
          {list.map((category) => {
            const active = category.id === active_id;
            return (
              <li key={category.id} className="category_item" data-tone={category.tone} data-active={active}>
                <button type="button" className="category_button" aria-current={active ? 'true' : undefined} onClick={() => on_select(category.id)}>
                  <span className="category_dot" aria-hidden="true" />
                  <span className="category_name">{format_text(category.name)}</span>
                  <span className="category_count" aria-label={`${category.slide_count} slides`}>{category.slide_count}</span>
                </button>
                {is_admin && active ? (
                  <span className="category_actions">
                    <IconButton icon="edit" label={`Edit ${category.name}`} onClick={() => on_edit(category)} />
                    <IconButton icon="trash" label={`Delete ${category.name}`} tone="danger" onClick={() => on_delete(category)} />
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </aside>
  );
}
