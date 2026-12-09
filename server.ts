import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = 'zunedbhai20@gmail.com';
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB max per uploaded icon/screenshot
const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

interface FirebaseConfigFile {
  projectId: string;
}

function loadFirebaseProjectId(): string {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  const parsed = JSON.parse(raw) as FirebaseConfigFile;
  if (!parsed.projectId || parsed.projectId === 'remixed-project-id') {
    throw new Error('Firebase projectId is missing or unconfigured.');
  }
  return parsed.projectId;
}

const projectId = loadFirebaseProjectId();
const firebaseAdminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId });
const adminAuth = getAuth(firebaseAdminApp);

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function detectImageExtension(buffer: Buffer): '.png' | '.jpg' | '.webp' | null {
  if (buffer.length < 12) {
    return null;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }

  return null;
}

async function requireVerifiedAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({ error: 'Authentication token is missing.' });
      return;
    }

    const decoded = await adminAuth.verifyIdToken(idToken);
    if (decoded.email !== ADMIN_EMAIL || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Admin privileges required.' });
      return;
    }

    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
}

async function startServer(): Promise<void> {
  ensureUploadDir();

  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded app icons and screenshots
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      maxAge: '7d',
      fallthrough: true,
    })
  );

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Authenticated Admin Image Upload Endpoint (Icon & Screenshots)
  app.post('/api/upload', requireVerifiedAdmin, (req: Request, res: Response) => {
    try {
      const body = req.body as {
        kind?: unknown;
        dataBase64?: unknown;
      };

      const kind = body.kind === 'icon' || body.kind === 'screenshot' ? body.kind : null;
      if (!kind) {
        res.status(400).json({ error: 'Upload kind must be "icon" or "screenshot".' });
        return;
      }

      if (typeof body.dataBase64 !== 'string' || !body.dataBase64.trim()) {
        res.status(400).json({ error: 'Image payload is required.' });
        return;
      }

      // Strip optional data URI prefix safely before base64 decoding
      const base64Part = body.dataBase64.includes(',')
        ? body.dataBase64.split(',').slice(1).join(',')
        : body.dataBase64;

      if (!/^[A-Za-z0-9+/=\s]+$/.test(base64Part)) {
        res.status(400).json({ error: 'Invalid base64 image encoding.' });
        return;
      }

      const buffer = Buffer.from(base64Part, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
        res.status(400).json({ error: 'Image must be under 3 MB.' });
        return;
      }

      const ext = detectImageExtension(buffer);
      if (!ext) {
        res
          .status(400)
          .json({ error: 'Unsupported image format. Upload PNG, JPG, or WebP.' });
        return;
      }

      const safeFilename = `${kind}-${crypto.randomUUID()}${ext}`;
      const resolvedTarget = path.resolve(UPLOAD_DIR, safeFilename);
      if (!resolvedTarget.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid storage path.' });
        return;
      }

      fs.writeFileSync(resolvedTarget, buffer);
      res.status(201).json({ url: `/uploads/${safeFilename}` });
    } catch {
      res.status(500).json({ error: 'Failed to save uploaded image.' });
    }
  });

  // Authenticated cleanup for removed uploaded images
  app.delete('/api/upload', requireVerifiedAdmin, (req: Request, res: Response) => {
    try {
      const body = req.body as { url?: unknown };
      if (typeof body.url !== 'string' || !body.url.startsWith('/uploads/')) {
        res.status(400).json({ error: 'Invalid upload URL.' });
        return;
      }

      const filename = path.basename(body.url);
      if (!/^(icon|screenshot)-[a-f0-9-]+\.(png|jpg|webp)$/.test(filename)) {
        res.status(400).json({ error: 'Invalid upload filename.' });
        return;
      }

      const resolvedTarget = path.resolve(UPLOAD_DIR, filename);
      if (!resolvedTarget.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }

      if (fs.existsSync(resolvedTarget)) {
        fs.unlinkSync(resolvedTarget);
      }

      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete uploaded image.' });
    }
  });

  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start';

  let viteMounted = false;
  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      viteMounted = true;
    } catch {
      viteMounted = false;
    }
  }

  if (!viteMounted) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zuned Bhai Apps server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
