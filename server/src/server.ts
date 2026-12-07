import app from './app';
import { env } from './config/env';
import { warnIfSmtpMissing } from './services/mailer';

warnIfSmtpMissing();

const server = app.listen(env.PORT, () => {
  console.log(`🚀 Server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
});

server.on('error', (error) => {
  console.error('❌ Server failed to start:', error);
  process.exit(1);
});
