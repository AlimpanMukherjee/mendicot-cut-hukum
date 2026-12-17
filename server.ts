import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RoomError, RoomManager } from './server/roomManager';
import type { PlayerId } from './src/types/game';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(roomManager = new RoomManager()) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/rooms', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerName } = req.body as { playerName?: string };
      const result = roomManager.createRoom(playerName ?? '');
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/:code/join', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerName } = req.body as { playerName?: string };
      const result = roomManager.joinRoom(req.params.code, playerName ?? '');
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/:code/seat', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerToken, targetPlayerId } = req.body as {
        playerToken?: string;
        targetPlayerId?: PlayerId;
      };
      const snapshot = roomManager.switchSeat(
        req.params.code,
        playerToken ?? '',
        targetPlayerId as PlayerId
      );
      res.json({ snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/:code/start', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerToken } = req.body as { playerToken?: string };
      const snapshot = roomManager.startGame(req.params.code, playerToken ?? '');
      res.json({ snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/:code/new-game', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerToken } = req.body as { playerToken?: string };
      const snapshot = roomManager.startNewDeal(req.params.code, playerToken ?? '');
      res.json({ snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/:code/play', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerToken, cardId } = req.body as {
        playerToken?: string;
        cardId?: string;
      };
      const snapshot = roomManager.playCard(
        req.params.code,
        playerToken ?? '',
        cardId ?? ''
      );
      res.json({ snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/rooms/:code/leave', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playerToken } = req.body as { playerToken?: string };
      roomManager.leaveRoom(req.params.code, playerToken ?? '');
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/rooms/:code/state', (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = String(req.query.token ?? '');
      const snapshot = roomManager.getClientSnapshot(req.params.code, token);
      res.json({ snapshot });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/rooms/:code/events', (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = String(req.query.token ?? '');
      const unsubscribe = roomManager.subscribeClient(req.params.code, token, res);
      req.on('close', () => {
        unsubscribe();
      });
    } catch (err) {
      next(err);
    }
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof RoomError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Internal server error.';
    res.status(500).json({ error: message });
  });

  return app;
}

async function startServer() {
  const roomManager = new RoomManager();
  const app = createApp(roomManager);
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  setInterval(() => {
    roomManager.pruneExpiredRooms();
  }, 15 * 60 * 1000).unref();

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Mendicot server listening on http://localhost:${port}`);
  });
}

const isMainEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainEntry) {
  startServer().catch((err) => {
    console.error('Failed to start Mendicot server:', err);
    process.exit(1);
  });
}

