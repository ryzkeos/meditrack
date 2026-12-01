import type { MedForm, Slide, Tone } from '@/types/api';

export const FORM_OPTIONS: Array<{ value: MedForm; label: string }> = [
  { value: 'tablet', label: 'Tablet' },
  { value: 'capsule', label: 'Capsule' },
  { value: 'syrup', label: 'Syrup' },
  { value: 'injection', label: 'Injection' },
  { value: 'cream', label: 'Cream' },
  { value: 'drops', label: 'Drops' },
  { value: 'inhaler', label: 'Inhaler' },
  { value: 'sachet', label: 'Sachet' },
  { value: 'other', label: 'Other' },
];

export const TONE_OPTIONS: Array<{ value: Tone; label: string }> = [
  { value: 'teal', label: 'Teal' },
  { value: 'blue', label: 'Blue' },
  { value: 'violet', label: 'Violet' },
  { value: 'rose', label: 'Rose' },
  { value: 'amber', label: 'Amber' },
  { value: 'green', label: 'Green' },
  { value: 'slate', label: 'Slate' },
];

export const MAX_SLIDES = 60;

export type DraftSlide = Omit<Slide, 'id' | 'prev_id' | 'next_id' | 'position'> & { key: string; id: number | null };

let counter = 0;
export const new_key = () => `k${Date.now().toString(36)}${(counter += 1)}`;

export const to_draft = (slide: Slide): DraftSlide => ({
  key: `s${slide.id}`,
  id: slide.id,
  name: slide.name,
  generic_name: slide.generic_name,
  form: slide.form,
  strength: slide.strength,
  purpose: slide.purpose,
  dosage: slide.dosage,
  side_effects: slide.side_effects,
  warnings: slide.warnings,
  storage: slide.storage,
});

export const empty_draft = (): DraftSlide => ({ key: new_key(), id: null, name: '', generic_name: null, form: 'tablet', strength: null, purpose: null, dosage: null, side_effects: null, warnings: null, storage: null });

export const to_payload = (slide: DraftSlide) => ({
  id: slide.id,
  name: slide.name,
  generic_name: slide.generic_name,
  form: slide.form,
  strength: slide.strength,
  purpose: slide.purpose,
  dosage: slide.dosage,
  side_effects: slide.side_effects,
  warnings: slide.warnings,
  storage: slide.storage,
});

export const same_slide = (a: DraftSlide, b: DraftSlide) => JSON.stringify(to_payload(a)) === JSON.stringify(to_payload(b));
