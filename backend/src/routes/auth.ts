import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config';
import { get, insert_row, now_iso, run, update_row } from '../db';
import { ApiError, conflict, invalid, not_found } from '../errors';
import { Reply, route } from '../http';
import { clear_cookie, clear_login_failures, create_session, current_token, destroy_session, destroy_user_sessions, hash_password, record_login_failure, session_cookie, throttle_login, verify_password } from '../auth';
import { avatar_url } from '../util';
import { check_password, parse, type Spec } from '../validate';

const me = (user_id: number) => {
  const { avatar_path, password_hash, ...user } = get('SELECT * FROM users WHERE id = ?', user_id)!;
  return { ...user, avatar_url: avatar_url(avatar_path) };
};

const profile_specs: Spec[] = [
  { key: 'display_name', label: 'Name', type: 'text', required: true, max: 100, min: 2 },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'phone', label: 'Phone', type: 'phone' },
  { key: 'bio', label: 'About', type: 'text', max: 280 },
];

const collect = (build: () => unknown, errors: Record<string, string>) => {
  try {
    return build();
  } catch (error) {
    if (error instanceof ApiError && error.fields) Object.assign(errors, error.fields);
    else throw error;
  }
};

route('POST', '/api/auth/register', 'public', (ctx) => {
  const errors: Record<string, string> = {};
  const data = (collect(() => parse(ctx.body, [profile_specs[0], profile_specs[1], profile_specs[2]]), errors) ?? {}) as Record<string, any>;
  collect(() => check_password(ctx.body.password), errors);
  if (ctx.body.password !== ctx.body.confirm_password) errors.confirm_password = 'Passwords do not match.';
  if (Object.keys(errors).length) throw invalid('Check the highlighted fields.', errors);
  if (get('SELECT 1 FROM users WHERE email = ?', data.email)) throw conflict('That email is already registered.', { email: 'That email is already registered.' });
  const id = insert_row('users', { ...data, password_hash: hash_password(ctx.body.password), role: 'user' });
  const session = create_session(id, ctx.req.headers['user-agent']);
  run('UPDATE users SET last_login_at = ? WHERE id = ?', now_iso(), id);
  return new Reply(201, me(id), undefined, { 'Set-Cookie': session_cookie(session.token, session.max_age, ctx.secure) });
});

route('POST', '/api/auth/login', 'public', (ctx) => {
  const email = typeof ctx.body.email === 'string' ? ctx.body.email.trim().toLowerCase() : '';
  const password = typeof ctx.body.password === 'string' ? ctx.body.password : '';
  const fields: Record<string, string> = {};
  if (!email) fields.email = 'Email is required.';
  if (!password) fields.password = 'Password is required.';
  if (Object.keys(fields).length) throw invalid('Check the highlighted fields.', fields);
  const key = `${ctx.req.socket.remoteAddress}|${email}`;
  throttle_login(key);
  const user = get('SELECT id, password_hash, is_active FROM users WHERE email = ?', email);
  const ok = user ? verify_password(password, user.password_hash) : verify_password(password, 'scrypt$00$00');
  if (!user || !ok) {
    record_login_failure(key);
    throw new ApiError(401, 'invalid_credentials', 'Email or password is incorrect.');
  }
  if (!user.is_active) throw new ApiError(403, 'account_disabled', 'This account is disabled.');
  clear_login_failures(key);
  const session = create_session(user.id, ctx.req.headers['user-agent']);
  run('UPDATE users SET last_login_at = ? WHERE id = ?', now_iso(), user.id);
  return new Reply(200, me(user.id), undefined, { 'Set-Cookie': session_cookie(session.token, session.max_age, ctx.secure) });
});

route('POST', '/api/auth/logout', 'public', (ctx) => {
  const token = current_token(ctx);
  if (token) destroy_session(token);
  return new Reply(200, { ok: true }, undefined, { 'Set-Cookie': clear_cookie(ctx.secure) });
});

route('GET', '/api/auth/me', 'any', (ctx) => me(ctx.user!.id));

route('PUT', '/api/auth/me', 'any', (ctx) => {
  const data = parse(ctx.body, profile_specs, true);
  if (data.email && get('SELECT 1 FROM users WHERE email = ? AND id <> ?', data.email, ctx.user!.id)) {
    throw conflict('That email is already registered.', { email: 'That email is already registered.' });
  }
  update_row('users', ctx.user!.id, data);
  return me(ctx.user!.id);
});

route('POST', '/api/auth/password', 'any', (ctx) => {
  const user = get('SELECT password_hash FROM users WHERE id = ?', ctx.user!.id)!;
  if (typeof ctx.body.current_password !== 'string' || !verify_password(ctx.body.current_password, user.password_hash)) {
    throw invalid('Check the highlighted fields.', { current_password: 'Current Password is incorrect.' });
  }
  const next = check_password(ctx.body.new_password, 'new_password');
  update_row('users', ctx.user!.id, { password_hash: hash_password(next) });
  destroy_user_sessions(ctx.user!.id, current_token(ctx));
  return { ok: true };
});

const IMAGE_TYPES: Record<string, { ext: string; magic: number[] }> = {
  'image/jpeg': { ext: 'jpg', magic: [0xff, 0xd8, 0xff] },
  'image/png': { ext: 'png', magic: [0x89, 0x50, 0x4e, 0x47] },
  'image/webp': { ext: 'webp', magic: [0x52, 0x49, 0x46, 0x46] },
};

const avatar_dir = () => path.join(config.upload_dir, 'avatars');

route(
  'POST',
  '/api/auth/avatar',
  'any',
  (ctx) => {
    const type = String(ctx.req.headers['content-type'] ?? '').split(';')[0].trim();
    const spec = IMAGE_TYPES[type];
    const body = ctx.raw ?? Buffer.alloc(0);
    if (!spec) throw invalid('Use a JPEG, PNG or WebP image.', { photo: 'Use a JPEG, PNG or WebP image.' });
    if (!body.length || body.length > 2 * 1024 * 1024) throw invalid('Image must be 2 MB or smaller.', { photo: 'Image must be 2 MB or smaller.' });
    if (!spec.magic.every((byte, index) => body[index] === byte)) throw invalid('The file is not a valid image.', { photo: 'The file is not a valid image.' });
    const id = ctx.user!.id;
    const file = `${id}-${crypto.randomBytes(6).toString('hex')}.${spec.ext}`;
    fs.writeFileSync(path.join(avatar_dir(), file), body);
    const current = get('SELECT avatar_path FROM users WHERE id = ?', id)?.avatar_path;
    if (current) fs.rmSync(path.join(avatar_dir(), current), { force: true });
    update_row('users', id, { avatar_path: file });
    return { avatar_url: avatar_url(file) };
  },
  true,
);

route('DELETE', '/api/auth/avatar', 'any', (ctx) => {
  const id = ctx.user!.id;
  const current = get('SELECT avatar_path FROM users WHERE id = ?', id)?.avatar_path;
  if (current) fs.rmSync(path.join(avatar_dir(), current), { force: true });
  update_row('users', id, { avatar_path: null });
  return { avatar_url: null };
});

route('GET', '/api/files/avatars/:file', 'any', (ctx) => {
  const file = ctx.params.file;
  if (!/^[0-9]+-[a-f0-9]{12}\.(jpg|png|webp)$/.test(file)) throw not_found();
  const full = path.join(avatar_dir(), file);
  if (!fs.existsSync(full)) throw not_found();
  const ext = file.split('.').pop()!;
  const body = fs.readFileSync(full);
  ctx.res.statusCode = 200;
  ctx.res.setHeader('Content-Type', ext === 'jpg' ? 'image/jpeg' : `image/${ext}`);
  ctx.res.setHeader('Cache-Control', 'private, max-age=3600');
  ctx.res.setHeader('Content-Length', body.length);
  ctx.res.end(body);
});

