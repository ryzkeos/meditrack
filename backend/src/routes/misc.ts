import { route } from '../http';

route('GET', '/api/health', 'public', () => ({ status: 'ok' }));
