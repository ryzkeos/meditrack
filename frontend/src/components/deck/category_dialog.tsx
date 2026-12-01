'use client';

import { useEffect } from 'react';
import { Banner } from '@/components/common/banner';
import { Button } from '@/components/common/button';
import { Modal } from '@/components/common/modal';
import { TextArea, TextField } from '@/components/common/text_field';
import { api } from '@/services/api';
import { use_form } from '@/shared/hooks/use_form';
import { format_text } from '@/shared/utils/format_text';
import type { CategorySummary, Tone } from '@/types/api';
import { TONE_OPTIONS } from './deck_types';

type Props = { open: boolean; category: CategorySummary | null; on_close: () => void; on_saved: (id: number, created: boolean) => void };

export function CategoryDialog({ open, category, on_close, on_saved }: Props) {
  const { values, set, set_values, errors, set_errors, submit, submitting, form_error, set_form_error } = use_form<Record<string, string>>({ name: '', description: '', tone: 'teal' });

  useEffect(() => {
    if (!open) return;
    set_values({ name: category?.name ?? '', description: category?.description ?? '', tone: category?.tone ?? 'teal' });
    set_errors({});
    set_form_error(null);
  }, [open, category, set_values, set_errors, set_form_error]);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    submit(async (current) => {
      const body = { name: current.name.trim(), description: current.description.trim() || null, tone: current.tone };
      const result = category ? await api.put<{ id: number }>(`/categories/${category.id}`, body) : await api.post<{ id: number }>('/categories', body);
      on_saved(result?.id ?? category?.id ?? 0, !category);
    }, values);
  };

  return (
    <Modal open={open} title={category ? 'Edit Category' : 'Add Category'} on_close={on_close} size="md" footer={<><Button onClick={on_close}>Cancel</Button><Button variant="primary" type="submit" form="category_form" loading={submitting}>{category ? 'Save Category' : 'Create Category'}</Button></>}>
      <form id="category_form" onSubmit={save} noValidate>
        {form_error ? <Banner tone="error">{form_error}</Banner> : null}
        <TextField label="Category Name" required value={values.name} on_change={(v) => set('name', v)} error={errors.name} maxLength={60} />
        <TextArea label="Description" value={values.description} on_change={(v) => set('description', v)} error={errors.description} maxLength={200} rows={2} />
        <fieldset className="tone_picker">
          <legend>Color</legend>
          <div className="tone_picker_list">
            {TONE_OPTIONS.map((option) => (
              <button key={option.value} type="button" className="tone_swatch" data-tone={option.value as Tone} aria-pressed={values.tone === option.value} aria-label={format_text(option.label)} title={format_text(option.label)} onClick={() => set('tone', option.value)} />
            ))}
          </div>
          {errors.tone ? <p className="field_error" role="alert">{errors.tone}</p> : null}
        </fieldset>
      </form>
    </Modal>
  );
}
