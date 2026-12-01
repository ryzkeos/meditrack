export const avatar_url = (file: string | null) => (file ? `/api/files/avatars/${file}` : null);

export const like = (value: string | null) => `%${(value ?? '').replace(/[%_\\]/g, (char) => `\\${char}`)}%`;
