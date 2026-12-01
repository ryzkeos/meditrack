import { get, insert_row } from './db';
import { config } from './config';
import { hash_password } from './auth';

export const seed = () => {
  if (get('SELECT 1 FROM users WHERE role = ? LIMIT 1', 'admin')) return;
  if (!config.admin_email || !config.admin_password) {
    console.warn('no admin exists. set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env and restart.');
    return;
  }
  insert_row('users', { email: config.admin_email.toLowerCase(), password_hash: hash_password(config.admin_password), display_name: config.admin_name, role: 'admin' });
  console.log(`admin account created for ${config.admin_email}`);
};
