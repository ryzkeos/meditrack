import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from './config';

fs.mkdirSync(path.dirname(config.db_path), { recursive: true });
fs.mkdirSync(path.join(config.upload_dir, 'avatars'), { recursive: true });

const raw = new DatabaseSync(config.db_path);
raw.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

export type Row = Record<string, any>;

const name_pattern = /^[a-z_]+$/;

const bind = (params: unknown[]) =>
  params.map((value) => (value === undefined ? null : typeof value === 'boolean' ? (value ? 1 : 0) : value)) as any[];

const normalize = (row: any): Row => {
  const out: Row = { ...row };
  for (const key of Object.keys(out)) {
    if (key.startsWith('is_') && out[key] !== null) out[key] = Boolean(out[key]);
  }
  return out;
};

export const all = (sql: string, ...params: unknown[]): Row[] =>
  raw.prepare(sql).all(...bind(params)).map(normalize);

export const get = (sql: string, ...params: unknown[]): Row | undefined => {
  const row = raw.prepare(sql).get(...bind(params));
  return row ? normalize(row) : undefined;
};

export const run = (sql: string, ...params: unknown[]) => {
  const result = raw.prepare(sql).run(...bind(params));
  return { changes: Number(result.changes), id: Number(result.lastInsertRowid) };
};

export const tx = <T>(fn: () => T): T => {
  raw.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    raw.exec('COMMIT');
    return result;
  } catch (error) {
    raw.exec('ROLLBACK');
    throw error;
  }
};

export const now_iso = () => new Date().toISOString();

export const insert_row = (table: string, data: Row): number => {
  const keys = Object.keys(data);
  if (!name_pattern.test(table) || keys.some((key) => !name_pattern.test(key))) throw new Error('bad column name');
  const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`;
  return run(sql, ...keys.map((key) => data[key])).id;
};

export const update_row = (table: string, id: number, data: Row) => {
  const keys = Object.keys(data);
  if (!keys.length) {
    run(`UPDATE ${table} SET updated_at = ? WHERE id = ?`, now_iso(), id);
    return;
  }
  if (!name_pattern.test(table) || keys.some((key) => !name_pattern.test(key))) throw new Error('bad column name');
  const sets = keys.map((key) => `${key} = ?`).concat('updated_at = ?').join(', ');
  run(`UPDATE ${table} SET ${sets} WHERE id = ?`, ...keys.map((key) => data[key]), now_iso(), id);
};

const stamp = `DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;

raw.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','user')),
  phone TEXT,
  bio TEXT,
  avatar_path TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL ${stamp},
  updated_at TEXT NOT NULL ${stamp}
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_agent TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL ${stamp}
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  description TEXT,
  tone TEXT NOT NULL DEFAULT 'teal',
  head_id INTEGER,
  tail_id INTEGER,
  revision INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL ${stamp},
  updated_at TEXT NOT NULL ${stamp}
);

CREATE TABLE IF NOT EXISTS slides (
  id INTEGER PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  generic_name TEXT,
  form TEXT NOT NULL DEFAULT 'tablet',
  strength TEXT,
  purpose TEXT,
  dosage TEXT,
  side_effects TEXT,
  warnings TEXT,
  storage TEXT,
  prev_id INTEGER,
  next_id INTEGER,
  created_at TEXT NOT NULL ${stamp},
  updated_at TEXT NOT NULL ${stamp}
);
CREATE INDEX IF NOT EXISTS idx_slides_category ON slides(category_id);
`);
