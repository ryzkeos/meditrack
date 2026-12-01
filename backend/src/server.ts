import { config } from './config';
import './db';
import { create_server, set_user_resolver } from './http';
import { purge_expired_sessions, resolve_user } from './auth';
import { seed } from './seed';
import { ensure_decks } from './deck';
import './routes/auth';
import './routes/categories';
import './routes/misc';

set_user_resolver(resolve_user);
seed();
ensure_decks();
purge_expired_sessions();
setInterval(purge_expired_sessions, 3600000).unref();

create_server().listen(config.port, config.host, () => {
  console.log(`api listening on http://${config.host}:${config.port}`);
});
