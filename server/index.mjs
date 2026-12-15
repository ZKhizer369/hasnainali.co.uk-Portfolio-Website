import { createPortfolioServer } from './app.mjs';

// Hosting loaders may import this entry rather than execute it as process.argv[1].
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be 1–65535.');
const local = process.env.PORTFOLIO_LOCAL === '1';
const server = await createPortfolioServer({ local });
server.listen(port, local ? '127.0.0.1' : '0.0.0.0', () => console.log(`Portfolio Node server listening on port ${port}.`));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
  server.close();
  const timer = setTimeout(() => server.closeAllConnections(), 5_000);
  timer.unref();
});
