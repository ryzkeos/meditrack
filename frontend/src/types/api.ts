export type Paged<T> = { data: T[]; meta: { page: number; page_size: number; total: number } };

export type Role = 'admin' | 'user';

export type AuthUser = {
  id: number;
  email: string;
  display_name: string;
  role: Role;
  phone: string | null;
  bio: string | null;
  avatar_url: string | null;
  last_login_at: string | null;
  created_at: string;
};

export type Tone = 'teal' | 'blue' | 'violet' | 'rose' | 'amber' | 'green' | 'slate';

export type MedForm = 'tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'drops' | 'inhaler' | 'sachet' | 'other';

export type CategorySummary = {
  id: number;
  name: string;
  description: string | null;
  tone: Tone;
  slide_count: number;
  revision: number;
  updated_at: string;
};

export type Slide = {
  id: number;
  name: string;
  generic_name: string | null;
  form: MedForm;
  strength: string | null;
  purpose: string | null;
  dosage: string | null;
  side_effects: string | null;
  warnings: string | null;
  storage: string | null;
  prev_id?: number | null;
  next_id?: number | null;
  position?: number;
};

export type CategoryDetail = CategorySummary & { head_id: number | null; tail_id: number | null; slides: Slide[] };
