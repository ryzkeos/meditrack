'use client';

import { useEffect, useState } from 'react';
import { Icon, type IconName } from '@/components/common/icon';
import { Skeleton } from '@/components/common/skeleton';
import { Tag } from '@/components/common/tag';
import { ROLE_LABELS } from '@/shared/utils/role';
import type { Role } from '@/types/api';

export type Overview = { categories: number; slides: number } | null;

type Props = { name: string; role: Role; overview: Overview };

const greeting_for = (hour: number) => (hour >= 5 && hour < 12 ? 'Good Morning' : hour >= 12 && hour < 18 ? 'Good Afternoon' : 'Good Evening');

export function HomeHero({ name, role, overview }: Props) {
  const [greeting, set_greeting] = useState('Welcome Back');
  useEffect(() => {
    set_greeting(greeting_for(new Date().getHours()));
  }, []);

  const first_name = name.trim().split(/\s+/)[0] ?? '';
  const is_admin = role === 'admin';
  const tiles: Array<{ icon: IconName; label: string; value: string | null; note: string }> = [
    { icon: 'layers', label: 'Categories', value: overview ? String(overview.categories) : null, note: 'Medicine groups' },
    { icon: 'pill', label: 'Slides', value: overview ? String(overview.slides) : null, note: 'Linked medicine slides' },
    { icon: is_admin ? 'shield' : 'eye', label: 'Access', value: ROLE_LABELS[role], note: is_admin ? 'Edit and reorder slides' : 'Browse and present' },
  ];

  return (
    <section className="home_hero" aria-labelledby="home_title">
      <div className="home_hero_text">
        <p className="home_eyebrow">
          <Icon name="activity" />
          {first_name ? `${greeting}, ${first_name}` : greeting}
        </p>
        <h1 id="home_title" className="home_title">Medication Presentation</h1>
        <p className="home_lede">Browse medicines category by category, one linked slide at a time, then present any category full screen.</p>
        <div className="home_hero_tags">
          <Tag tone={is_admin ? 'accent' : 'neutral'} icon={is_admin ? 'shield' : 'eye'}>{is_admin ? 'Admin: Full Access' : 'Viewer: View Only'}</Tag>
        </div>
      </div>
      <ul className="home_stats plain_list" aria-label="Overview">
        {tiles.map((tile) => (
          <li key={tile.label} className="stat_tile">
            <span className="stat_icon"><Icon name={tile.icon} /></span>
            <span className="stat_label">{tile.label}</span>
            <span className="stat_value">{tile.value ?? <Skeleton width="3rem" height="1.75rem" />}</span>
            <span className="stat_note">{tile.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
