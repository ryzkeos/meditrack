import { format_text } from '@/shared/utils/format_text';
import type { DraftSlide } from './deck_types';

type Props = { items: DraftSlide[]; active_key: string | null; state_of: (slide: DraftSlide) => 'new' | 'edited' | null; on_select: (key: string) => void; label: string };

export function ChainView({ items, active_key, state_of, on_select, label }: Props) {
  if (!items.length) return <p className="chain_empty">The Chain Is Empty. Head And Tail Both Point To Null.</p>;
  return (
    <div className="chain_wrap">
      <div className="chain_head">
        <h3>Linked Chain</h3>
        <span>{`${items.length} ${items.length === 1 ? 'node' : 'nodes'}`}</span>
      </div>
      <ol className="chain" aria-label={label}>
        {items.map((slide, index) => {
          const state = state_of(slide);
          const active = slide.key === active_key;
          return (
            <li key={slide.key} className="chain_item">
              {index > 0 ? <span className="chain_link" aria-hidden="true" /> : null}
              <button type="button" className="chain_node" data-active={active} data-state={state ?? undefined} aria-current={active ? 'true' : undefined} onClick={() => on_select(slide.key)}>
                <span className="chain_index">{index + 1}</span>
                <span className="chain_name">{slide.name || 'Untitled'}</span>
                <span className="chain_pointers">
                  {index === 0 ? <em>Head</em> : null}
                  {index === items.length - 1 ? <em>Tail</em> : null}
                  {state ? <em data-flag={state}>{format_text(state)}</em> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
