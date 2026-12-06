'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Banner } from '@/components/common/banner';
import { Button } from '@/components/common/button';
import { EmptyState } from '@/components/common/empty_state';
import { ErrorState } from '@/components/common/error_state';
import { IconButton } from '@/components/common/icon_button';
import { Skeleton } from '@/components/common/skeleton';
import { LinkedList } from '@/lib/linked_list';
import { api, ApiRequestError } from '@/services/api';
import { use_async } from '@/shared/hooks/use_async';
import { use_auth } from '@/state/auth_context';
import { use_confirm } from '@/state/confirm_context';
import { use_toast } from '@/state/toast_context';
import type { CategoryDetail, CategorySummary } from '@/types/api';
import { CategoryDialog } from './category_dialog';
import { CategorySidebar } from './category_sidebar';
import { ChainView } from './chain_view';
import { empty_draft, MAX_SLIDES, same_slide, to_draft, to_payload, type DraftSlide } from './deck_types';
import { HomeHero, type Overview } from './home_hero';
import { Presenter } from './presenter';
import { SlideDialog } from './slide_dialog';
import { SlideStage } from './slide_stage';

export function Workspace() {
  const { user } = use_auth();
  const is_admin = user?.role === 'admin';
  const confirm = use_confirm();
  const toast = use_toast();

  const [search, set_search] = useState('');
  const categories = use_async((signal) => api.get<CategorySummary[]>('/categories', { search }, signal), [search]);
  const [overview, set_overview] = useState<Overview>(null);
  const [category_id, set_category_id] = useState<number | null>(null);
  const [draft, set_draft] = useState<DraftSlide[] | null>(null);
  const [active_key, set_active_key] = useState<string | null>(null);
  const [direction, set_direction] = useState<1 | -1>(1);
  const [dialog, set_dialog] = useState<{ slide: DraftSlide } | null>(null);
  const [category_dialog, set_category_dialog] = useState<{ category: CategorySummary | null } | null>(null);
  const [presenting, set_presenting] = useState(false);
  const [saving, set_saving] = useState(false);
  const [conflict, set_conflict] = useState(false);
  const [save_error, set_save_error] = useState<string | null>(null);

  const detail = use_async((signal) => (category_id === null ? Promise.resolve(null) : api.get<CategoryDetail>(`/categories/${category_id}`, undefined, signal)), [category_id]);
  const deck = detail.data && detail.data.id === category_id ? detail.data : null;

  const server_items = useMemo(() => (deck ? deck.slides.map(to_draft) : []), [deck]);
  const items = draft ?? server_items;
  const dirty = draft !== null && (draft.length !== server_items.length || draft.some((slide, index) => slide.key !== server_items[index].key || !same_slide(slide, server_items[index])));

  useEffect(() => {
    if (search || !categories.data) return;
    set_overview({ categories: categories.data.length, slides: categories.data.reduce((sum, category) => sum + category.slide_count, 0) });
  }, [categories.data]);

  useEffect(() => {
    const list = categories.data;
    if (!list) return;
    if (!list.length) {
      if (!search) set_category_id(null);
      return;
    }
    if (category_id === null || (!search && !list.some((category) => category.id === category_id))) set_category_id(list[0].id);
  }, [categories.data, category_id, search]);

  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  useEffect(() => {
    if (!items.length) {
      if (active_key !== null) set_active_key(null);
      return;
    }
    if (!items.some((slide) => slide.key === active_key)) set_active_key(items[0].key);
  }, [items, active_key]);

  const summary = categories.data?.find((category) => category.id === category_id) ?? (deck ?? null);
  const tone = deck?.tone ?? summary?.tone ?? 'teal';
  const index = Math.max(0, items.findIndex((slide) => slide.key === active_key));
  const current = items[index] ?? null;

  const state_of = useCallback((slide: DraftSlide) => {
    if (slide.id === null) return 'new' as const;
    const original = server_items.find((item) => item.key === slide.key);
    return original && !same_slide(original, slide) ? ('edited' as const) : null;
  }, [server_items]);

  const select_index = (next: number) => {
    const target = items[Math.max(0, Math.min(items.length - 1, next))];
    if (!target || target.key === active_key) return;
    set_direction(next > index ? 1 : -1);
    set_active_key(target.key);
  };

  const reset_draft = () => {
    set_draft(null);
    set_conflict(false);
    set_save_error(null);
  };

  const leave_ok = async () => {
    if (!dirty) return true;
    return confirm({ title: 'Discard Unsaved Changes', message: 'You have changes that are not saved. Discard them and continue?', confirm_label: 'Discard', tone: 'danger' });
  };

  const choose_category = async (id: number) => {
    if (id === category_id) return;
    if (!(await leave_ok())) return;
    reset_draft();
    set_presenting(false);
    set_category_id(id);
  };

  const mutate = (change: (list: LinkedList<DraftSlide>) => string | null) => {
    const list = LinkedList.from(items);
    const next_key = change(list);
    set_draft(list.to_array());
    set_save_error(null);
    if (next_key) set_active_key(next_key);
  };

  const open_add = () => {
    if (items.length >= MAX_SLIDES) {
      toast.error(`A presentation can hold ${MAX_SLIDES} slides at most.`);
      return;
    }
    set_dialog({ slide: empty_draft() });
  };

  const apply_slide = (slide: DraftSlide) => {
    const is_edit = items.some((item) => item.key === slide.key);
    mutate((list) => {
      if (is_edit) {
        const node = list.find((item) => item.key === slide.key);
        if (node) node.value = slide;
      } else {
        const after = list.find((item) => item.key === active_key);
        list.insert_after(after, slide);
        set_direction(1);
      }
      return slide.key;
    });
    set_dialog(null);
  };

  const remove_current = async () => {
    if (!current) return;
    const ok = await confirm({ title: 'Delete Slide', message: `Remove ${current.name || 'this slide'} from the chain? The neighbors will link to each other. Nothing is final until you save.`, confirm_label: 'Delete Slide', tone: 'danger' });
    if (!ok) return;
    mutate((list) => {
      const node = list.find((item) => item.key === current.key);
      if (!node) return null;
      const fallback = node.next ?? node.prev;
      list.remove(node);
      return fallback ? fallback.value.key : null;
    });
  };

  const move_current = (step: -1 | 1) => {
    if (!current) return;
    mutate((list) => {
      const node = list.find((item) => item.key === current.key);
      if (node) list.move(node, step);
      return current.key;
    });
  };

  const save = async () => {
    if (!deck || !draft) return;
    set_saving(true);
    set_save_error(null);
    try {
      const saved = await api.put<CategoryDetail>(`/categories/${deck.id}/slides`, { revision: deck.revision, slides: draft.map(to_payload) });
      const keep = draft[index]?.key;
      const position = Math.min(index, Math.max(0, saved.slides.length - 1));
      reset_draft();
      detail.set_data(saved);
      categories.reload();
      set_active_key(keep && saved.slides.some((slide) => `s${slide.id}` === keep) ? keep : saved.slides[position] ? `s${saved.slides[position].id}` : null);
      toast.success('Presentation saved.');
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'stale_revision') set_conflict(true);
      else set_save_error(error instanceof Error ? error.message : 'Could not save the presentation.');
    } finally {
      set_saving(false);
    }
  };

  const reload_latest = () => {
    reset_draft();
    detail.reload();
    categories.reload();
  };

  const remove_category = async (category: CategorySummary) => {
    const ok = await confirm({ title: 'Delete Category', message: `Delete ${category.name} and all ${category.slide_count} of its slides? This cannot be undone.`, confirm_label: 'Delete Category', tone: 'danger' });
    if (!ok) return;
    try {
      await api.del(`/categories/${category.id}`);
      toast.success('Category deleted.');
      if (category.id === category_id) {
        reset_draft();
        set_category_id(null);
      }
      categories.set_data((categories.data ?? []).filter((item) => item.id !== category.id));
      categories.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete the category.');
    }
  };

  const edit_category = async (category: CategorySummary) => {
    if (!(await leave_ok())) return;
    set_category_dialog({ category });
  };

  const on_stage_key = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, select')) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      select_index(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      select_index(index - 1);
    }
  };

  const total = items.length;
  const has_categories = Boolean(categories.data?.length);

  return (
    <>
      {user ? <HomeHero name={user.display_name} role={user.role} overview={overview} /> : null}
      <div className="workspace">
        <CategorySidebar
          state={categories}
          active_id={category_id}
          is_admin={is_admin}
          search={search}
          on_search={set_search}
          on_select={choose_category}
          on_add={async () => { if (await leave_ok()) set_category_dialog({ category: null }); }}
          on_edit={edit_category}
          on_delete={async (category) => { if (category.id === category_id && !(await leave_ok())) return; remove_category(category); }}
        />
        <section className="ppt" aria-label="Presentation" data-tone={tone}>
          {categories.status === 'success' && !has_categories ? (
            <EmptyState icon="list" title={search ? 'No Matching Categories' : 'No Categories Yet'} body={search ? 'Try a different search.' : is_admin ? 'Create the first category to start building a presentation.' : 'An admin has not added any medicines yet.'} action={is_admin && !search ? <Button variant="primary" icon="plus" onClick={() => set_category_dialog({ category: null })}>Add Category</Button> : undefined} />
          ) : null}
          {category_id !== null && !deck && detail.status === 'error' ? <ErrorState error={detail.error} on_retry={detail.reload} /> : null}
          {(category_id === null && !has_categories && categories.status !== 'success') || (category_id !== null && !deck && detail.status !== 'error') ? (
            <div className="ppt_skeleton"><Skeleton height="min(24rem, 60vw)" radius="var(--radius_lg)" /><Skeleton height="5rem" /></div>
          ) : null}
          {deck ? (
            <>
              <div className="ppt_head">
                <div className="ppt_title">
                  <h2>{deck.name}</h2>
                  <p>{deck.description || `${total} ${total === 1 ? 'slide' : 'slides'} in this chain.`}</p>
                </div>
                <Button variant="primary" icon="play" short_label="Present" disabled={!total} onClick={() => set_presenting(true)}>Present Slides</Button>
              </div>
              {conflict ? <Banner tone="warning" action={<Button variant="text" icon="refresh" onClick={reload_latest}>Reload Latest</Button>}>Someone else saved this presentation first. Reload it to see their changes, then redo yours.</Banner> : null}
              {save_error ? <Banner tone="error">{save_error}</Banner> : null}
              <div className="ppt_frame" tabIndex={0} onKeyDown={on_stage_key} aria-label="Slide viewer. Use the left and right arrow keys to move between slides.">
                {current ? (
                  <SlideStage slide={current} slide_key={current.key} index={index} total={total} category={deck.name} tone={tone} direction={direction} />
                ) : (
                  <div className="ppt_blank">
                    <EmptyState icon="inbox" title="This Chain Is Empty" body={is_admin ? 'Use Add to create the first slide.' : 'No slides have been added yet.'} />
                  </div>
                )}
                {total > 1 ? (
                  <>
                    <IconButton className="ppt_nav ppt_nav_prev" icon="chevron_left" label="Previous Slide" disabled={index === 0} onClick={() => select_index(index - 1)} />
                    <IconButton className="ppt_nav ppt_nav_next" icon="chevron_right" label="Next Slide" disabled={index === total - 1} onClick={() => select_index(index + 1)} />
                  </>
                ) : null}
              </div>
              {total ? <p className="ppt_hint"><kbd>←</kbd><kbd>→</kbd><span>Move between slides</span></p> : null}
              <ChainView items={items} active_key={active_key} state_of={state_of} on_select={(key) => { const next = items.findIndex((slide) => slide.key === key); set_direction(next > index ? 1 : -1); set_active_key(key); }} label={`${deck.name} linked slides`} />
              {is_admin ? (
                <div className="deck_toolbar" role="toolbar" aria-label="Edit presentation">
                  <div className="deck_toolbar_main">
                    <Button icon="edit" disabled={!current || saving} onClick={() => current && set_dialog({ slide: current })}>Edit</Button>
                    <Button icon="plus" disabled={saving} onClick={open_add}>Add</Button>
                    <Button variant="primary" icon="check" loading={saving} disabled={!dirty} disabled_reason="Nothing to save yet" onClick={save}>Save</Button>
                    <Button variant="danger" icon="trash" short_label="Del" disabled={!current || saving} onClick={remove_current}>Delete</Button>
                  </div>
                  <div className="deck_toolbar_side">
                    <IconButton icon="chevron_left" label="Move Slide Earlier" disabled={!current || index === 0 || saving} onClick={() => move_current(-1)} />
                    <IconButton icon="chevron_right" label="Move Slide Later" disabled={!current || index === total - 1 || saving} onClick={() => move_current(1)} />
                    {dirty ? <Button variant="text" icon="refresh" disabled={saving} onClick={reset_draft}>Discard</Button> : null}
                    <span className="deck_status" data-dirty={dirty} role="status">{dirty ? 'Unsaved Changes' : 'All Changes Saved'}</span>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      </div>
      <SlideDialog open={dialog !== null} slide={dialog?.slide ?? null} on_close={() => set_dialog(null)} on_submit={apply_slide} />
      <CategoryDialog
        open={category_dialog !== null}
        category={category_dialog?.category ?? null}
        on_close={() => set_category_dialog(null)}
        on_saved={(id, created) => {
          set_category_dialog(null);
          toast.success(created ? 'Category created.' : 'Category updated.');
          reset_draft();
          set_search('');
          categories.reload();
          detail.reload();
          if (id) set_category_id(id);
        }}
      />
      {presenting && deck && total ? <Presenter items={items} index={index} on_index={(next) => set_active_key(items[next]?.key ?? null)} on_close={() => set_presenting(false)} category={deck.name} tone={tone} /> : null}
    </>
  );
}
