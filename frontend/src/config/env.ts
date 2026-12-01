export const APP_NAME = 'MediTrack';
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '') || '/api';
export const API_ORIGIN = API_URL.startsWith('http') ? new URL(API_URL).origin : '';
