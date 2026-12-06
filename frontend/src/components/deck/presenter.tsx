'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '@/components/common/icon_button';
import type { Tone } from '@/types/api';
import type { DraftSlide } from './deck_types';
import { SlideStage } from './slide_stage';

type Props = { items: DraftSlide[]; index: number; on_index: (index: number) => void; on_close: () => void; category: string; tone: Tone };

const AUTOPLAY_MS = 8000;

export function Presenter({ items, index, on_index, on_close, category, tone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [playing, set_playing] = useState(false);
  const [direction, set_direction] = useState<1 | -1>(1);
  const [full, set_full] = useState(false);
  const last = items.length - 1;

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(last, next));
    if (clamped === index) return;
    set_direction(clamped > index ? 1 : -1);
    on_index(clamped);
  };

  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    root.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      trigger?.focus?.();
    };
  }, []);

  useEffect(() => {
    const sync = () => set_full(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  const toggle_full = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void root.current?.requestFullscreen().catch(() => {});
  };

  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      set_playing(false);
      return;
    }
    const timer = window.setTimeout(() => {
      set_direction(1);
      on_index(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, last, on_index]);

  const on_key_down = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      on_close();
    } else if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      go(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      go(last);
    } else if (event.key === 'Tab' && root.current) {
      const focusable = Array.from(root.current.querySelectorAll<HTMLElement>('button:not(:disabled)'));
      if (!focusable.length) return;
      const first = focusable[0];
      const end = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === root.current)) {
        event.preventDefault();
        end.focus();
      } else if (!event.shiftKey && document.activeElement === end) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const slide = items[index];
  if (!slide || typeof document === 'undefined') return null;

  return createPortal(
    <div ref={root} className="presenter" data-tone={tone} role="dialog" aria-modal="true" aria-label={`Presenting ${category}`} tabIndex={-1} onKeyDown={on_key_down}>
      <div className="presenter_bar" aria-hidden="true"><span style={{ width: `${((index + 1) / items.length) * 100}%` }} /></div>
      <div className="presenter_stage">
        <SlideStage slide={slide} slide_key={slide.key} index={index} total={items.length} category={category} tone={tone} direction={direction} large />
      </div>
      <div className="presenter_controls">
        <span className="presenter_hint" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> Navigate <kbd>Esc</kbd> Exit</span>
        <IconButton icon="skip_prev" label="First Slide" disabled={index === 0} onClick={() => go(0)} />
        <IconButton icon="chevron_left" label="Previous Slide" disabled={index === 0} onClick={() => go(index - 1)} />
        <IconButton icon={playing ? 'pause' : 'play'} label={playing ? 'Pause Autoplay' : 'Start Autoplay'} aria-pressed={playing} onClick={() => set_playing((value) => !value)} />
        <IconButton icon="chevron_right" label="Next Slide" disabled={index === last} onClick={() => go(index + 1)} />
        <IconButton icon="skip_next" label="Last Slide" disabled={index === last} onClick={() => go(last)} />
        <IconButton icon={full ? 'minimize' : 'maximize'} label={full ? 'Exit Full Screen' : 'Enter Full Screen'} aria-pressed={full} onClick={toggle_full} />
        <IconButton icon="x" label="Exit Presentation" onClick={on_close} />
      </div>
    </div>,
    document.body,
  );
}
