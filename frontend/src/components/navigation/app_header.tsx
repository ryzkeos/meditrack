'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '@/components/common/icon';
import { Logo } from '@/components/common/logo';
import { APP_NAME } from '@/config/env';
import { ProfileMenu } from './profile_menu';
import { ThemeToggle } from './theme_toggle';

const LINKS: Array<{ href: string; label: string; icon: IconName }> = [
  { href: '/', label: 'Home', icon: 'layers' },
  { href: '/profile', label: 'Profile', icon: 'user' },
];

const is_current = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

export function AppHeader() {
  const pathname = usePathname();
  return (
    <header className="app_header">
      <div className="app_header_inner">
        <Link href="/" className="brand" aria-label={`${APP_NAME} home`}>
          <Logo className="brand_icon" />
          <span className="brand_text">
            <span className="brand_name">{APP_NAME}</span>
            <span className="brand_tag">Medication Presentation</span>
          </span>
        </Link>
        <nav className="header_nav" aria-label="Primary">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="header_link" aria-current={is_current(pathname, link.href) ? 'page' : undefined}>
              <Icon name={link.icon} />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="app_header_side">
          <ThemeToggle />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
