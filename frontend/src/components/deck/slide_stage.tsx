import { Icon, type IconName } from '@/components/common/icon';
import { format_text } from '@/shared/utils/format_text';
import type { Tone } from '@/types/api';
import { FORM_OPTIONS, type DraftSlide } from './deck_types';

type View = Omit<DraftSlide, 'key' | 'id'>;

type Props = { slide: View; slide_key: string; index: number; total: number; category: string; tone: Tone; direction?: 1 | -1; large?: boolean };

const SECTIONS: Array<{ key: keyof View; label: string; icon: IconName; kind?: 'warn' }> = [
  { key: 'purpose', label: 'Used For', icon: 'info' },
  { key: 'dosage', label: 'How To Take', icon: 'clock' },
  { key: 'side_effects', label: 'Side Effects', icon: 'alert' },
  { key: 'warnings', label: 'Warnings', icon: 'ban', kind: 'warn' },
  { key: 'storage', label: 'Storage', icon: 'inbox' },
];

export const form_label = (form: string) => FORM_OPTIONS.find((option) => option.value === form)?.label ?? 'Other';

export function SlideStage({ slide, slide_key, index, total, category, tone, direction = 1, large = false }: Props) {
  const meta = [slide.generic_name, slide.strength].filter(Boolean).join(' · ');
  return (
    <article key={slide_key} className={`slide${large ? ' slide_large' : ''}`} data-tone={tone} data-direction={direction} aria-label={`Slide ${index + 1} of ${total}: ${slide.name}`}>
      <header className="slide_top">
        <span className="slide_category">{format_text(category)}</span>
        <span className="slide_count">{String(index + 1).padStart(2, '0')}<small> / {String(total).padStart(2, '0')}</small></span>
      </header>
      <div className="slide_title">
        <h2 className="slide_name">{slide.name}</h2>
        <p className="slide_meta">
          <span className="slide_form">{form_label(slide.form)}</span>
          {meta ? <span>{meta}</span> : null}
        </p>
      </div>
      <div className="slide_grid">
        {SECTIONS.map((section) => {
          const value = slide[section.key] as string | null;
          return (
            <section key={section.key} className="slide_block" data-kind={section.kind} data-empty={!value}>
              <h3><Icon name={section.icon} />{format_text(section.label)}</h3>
              <p>{value || 'Not provided.'}</p>
            </section>
          );
        })}
      </div>
    </article>
  );
}
