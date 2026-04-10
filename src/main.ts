import { createApp } from './app.js';

function getPort(): number {
  const rawPort = process.env['PORT'] ?? '3000';
  const parsedPort = Number(rawPort);

  if (!Number.isInteger(parsedPort) || parsedPort <= 0) {
    return 3000;
  }

  return parsedPort;
}

function bootstrap(): void {
  const app = createApp();
  const port = getPort();

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Application running on 0.0.0.0:${String(port)}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`Received ${signal}, shutting down gracefully...`);

    server.close((error) => {
      if (error) {
        console.error('Graceful shutdown failed:', error);
        process.exit(1);
      }

      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();
