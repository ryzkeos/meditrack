'use client';

import { useEffect } from 'react';
import { Button } from '@/components/common/button';
import { Banner } from '@/components/common/banner';
import { FormGrid } from '@/components/common/form_layout';
import { SelectField } from '@/components/common/select_field';
import { TextArea, TextField } from '@/components/common/text_field';
import { Modal } from '@/components/common/modal';
import { use_form } from '@/shared/hooks/use_form';
import { FORM_OPTIONS, type DraftSlide } from './deck_types';

type Props = { open: boolean; slide: DraftSlide | null; on_close: () => void; on_submit: (slide: DraftSlide) => void };

const text = (value: string | null) => value ?? '';

export function SlideDialog({ open, slide, on_close, on_submit }: Props) {
  const { values, set, set_values, errors, set_errors, form_error, set_form_error } = use_form<Record<string, string>>({
    name: '', generic_name: '', form: 'tablet', strength: '', purpose: '', dosage: '', side_effects: '', warnings: '', storage: '',
  });

  useEffect(() => {
    if (!open || !slide) return;
    set_values({
      name: slide.name, generic_name: text(slide.generic_name), form: slide.form, strength: text(slide.strength), purpose: text(slide.purpose),
      dosage: text(slide.dosage), side_effects: text(slide.side_effects), warnings: text(slide.warnings), storage: text(slide.storage),
    });
    set_errors({});
    set_form_error(null);
  }, [open, slide, set_values, set_errors, set_form_error]);

  if (!slide) return null;
  const is_new = slide.id === null && !slide.name;

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    const name = values.name.trim();
    if (!name) found.name = 'Enter the medicine name.';
    else if (name.length > 80) found.name = 'Use 80 characters or fewer.';
    const limits: Array<[string, number]> = [['generic_name', 80], ['strength', 60], ['purpose', 400], ['dosage', 400], ['side_effects', 400], ['warnings', 400], ['storage', 200]];
    for (const [key, max] of limits) if (values[key].trim().length > max) found[key] = `Use ${max} characters or fewer.`;
    if (Object.keys(found).length) {
      set_errors(found);
      return;
    }
    const optional = (key: string) => values[key].trim() || null;
    on_submit({
      ...slide, name, form: values.form as DraftSlide['form'], generic_name: optional('generic_name'), strength: optional('strength'), purpose: optional('purpose'),
      dosage: optional('dosage'), side_effects: optional('side_effects'), warnings: optional('warnings'), storage: optional('storage'),
    });
  };

  return (
    <Modal open={open} title={is_new ? 'Add Slide' : 'Edit Slide'} on_close={on_close} size="lg" footer={<><Button onClick={on_close}>Cancel</Button><Button variant="primary" icon="check" type="submit" form="slide_form">{is_new ? 'Add To Chain' : 'Apply Changes'}</Button></>}>
      <form id="slide_form" onSubmit={save} noValidate>
        {form_error ? <Banner tone="error">{form_error}</Banner> : null}
        <FormGrid>
          <TextField label="Medicine Name" required value={values.name} on_change={(v) => set('name', v)} error={errors.name} maxLength={80} />
          <TextField label="Generic Name" value={values.generic_name} on_change={(v) => set('generic_name', v)} error={errors.generic_name} maxLength={80} />
          <SelectField label="Form" required value={values.form} on_change={(v) => set('form', v)} options={FORM_OPTIONS} error={errors.form} />
          <TextField label="Strength" value={values.strength} on_change={(v) => set('strength', v)} error={errors.strength} maxLength={60} />
        </FormGrid>
        <TextArea label="Used For" value={values.purpose} on_change={(v) => set('purpose', v)} error={errors.purpose} maxLength={400} />
        <TextArea label="How To Take" value={values.dosage} on_change={(v) => set('dosage', v)} error={errors.dosage} maxLength={400} />
        <TextArea label="Side Effects" value={values.side_effects} on_change={(v) => set('side_effects', v)} error={errors.side_effects} maxLength={400} />
        <TextArea label="Warnings" value={values.warnings} on_change={(v) => set('warnings', v)} error={errors.warnings} maxLength={400} />
        <TextField label="Storage" value={values.storage} on_change={(v) => set('storage', v)} error={errors.storage} maxLength={200} />
      </form>
    </Modal>
  );
}
