import { Logo } from '@/components/common/logo';
import { APP_NAME, APP_VERSION } from '@/config/env';

export function AppFooter() {
  return (
    <footer className="app_footer">
      <div className="app_footer_inner">
        <span className="app_footer_brand">
          <Logo className="app_footer_logo" />
          {APP_NAME}
        </span>
        <span>A medication presentation system.</span>
        <span className="app_footer_version">{`v${APP_VERSION}`}</span>
      </div>
    </footer>
  );
}
