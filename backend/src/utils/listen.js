function startListening(app, { preferredPort, maxAttempts = 10 } = {}) {
  const basePort = Number(preferredPort) || 5000;

  function tryListen(port, attempt) {
    const server = app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend running on http://localhost:${port}`);
    });

    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE' && attempt < maxAttempts) {
        // eslint-disable-next-line no-console
        console.warn(`Port ${port} is in use. Trying ${port + 1}…`);
        tryListen(port + 1, attempt + 1);
        return;
      }

      // eslint-disable-next-line no-console
      console.error('Failed to start server:', err);
      process.exit(1);
    });

    return server;
  }

  return tryListen(basePort, 1);
}

module.exports = { startListening };
