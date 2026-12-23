import 'dotenv/config';
import dotenv from 'dotenv';
import http from 'node:http';
import { URL } from 'node:url';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import healthHandler from '../api/health';
import siteHandler from '../api/site';
import authHandler from '../api/auth';
import ppdbHandler from '../api/ppdb';
import messagesHandler from '../api/messages';
import analyticsHandler from '../api/analytics';

dotenv.config({ path: '.env.local', override: true });

const PORT = Number(process.env.LOCAL_API_PORT ?? 4189);

const ROUTES: Record<string, (req: VercelRequest, res: VercelResponse) => unknown> = {
  '/api/health': healthHandler,
  '/api/site': siteHandler,
  '/api/auth': authHandler,
  '/api/ppdb': ppdbHandler,
  '/api/messages': messagesHandler,
  '/api/analytics': analyticsHandler,
};

function readRawBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? '127.0.0.1'}`);
    const handler = ROUTES[url.pathname];
    if (!handler) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: `Endpoint tidak ditemukan: ${url.pathname}` }));
      return;
    }

    const query: Record<string, string | string[]> = {};
    url.searchParams.forEach((v, k) => {
      if (k in query) {
        query[k] = Array.isArray(query[k]) ? [...query[k], v] : [String(query[k]), v];
      } else {
        query[k] = v;
      }
    });

    const rawBody =
      req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH'
        ? await readRawBody(req)
        : '';

    let parsedBody: unknown = undefined;
    if (rawBody) {
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        parsedBody = rawBody;
      }
    }

    const vReq = Object.assign(req, {
      query,
      body: parsedBody,
      cookies: {},
    }) as unknown as VercelRequest;

    const vRes = res as unknown as VercelResponse;
    vRes.status = (code: number) => {
      res.statusCode = code;
      return vRes;
    };
    vRes.json = (payload: unknown) => {
      if (!res.getHeader('Content-Type')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(payload));
      return vRes;
    };
    vRes.send = (payload: unknown) => {
      if (typeof payload === 'object' && payload !== null && !Buffer.isBuffer(payload)) {
        return vRes.json(payload);
      }
      res.end(payload as string | Buffer);
      return vRes;
    };

    await handler(vReq, vRes);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Internal server error',
      })
    );
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Local Neon API server listening on http://127.0.0.1:${PORT}`);
});
