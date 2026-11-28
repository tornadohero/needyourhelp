/**
 * `pnpm dev:up` — start the local stack after a reboot, idempotently.
 *
 * Checks, in order:
 *   1. PostgreSQL is accepting connections on 5432 (with the project's own
 *      client, so a wrong DATABASE_URL fails here rather than in the API);
 *   2. port 3000 (API) and 3001 (admin) — a service that is already listening
 *      is left alone, so running this twice changes nothing;
 *   3. the API build exists — `dist/main.js` is checked before launching;
 *   4. each service is probed until ready (or a clear error is printed).
 *
 * No secrets are read or printed: the script uses `DATABASE_URL` only to
 * connect, and the .env stays where it is.
 */
import { spawn } from 'node:child_process';
import { existsSync, openSync } from 'node:fs';
import { createConnection } from 'node:net';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const API_DIR = path.join(ROOT, 'apps', 'api');
const ADMIN_DIR = path.join(ROOT, 'apps', 'admin');
const API_PORT = 3000;
const ADMIN_PORT = 3001;
const PROBE_TIMEOUT_MS = 45_000;

function portOpen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ host: '127.0.0.1', port });
    socket.setTimeout(1_000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function probeHttp(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2_000) });
    return response.ok;
  } catch {
    return false;
  }
}

async function waitFor(url: string, label: string): Promise<boolean> {
  const deadline = Date.now() + PROBE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await probeHttp(url)) {
      console.info(`  ✓ ${label} 已就绪`);
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
  return false;
}

/** A background process that survives this script exiting. */
function launch(cwd: string, command: string, args: string[], logFile: string): void {
  const out = openSync(logFile, 'a');
  const child = spawn(command, args, {
    cwd,
    detached: true,
    stdio: ['ignore', out, out],
    env: process.env,
  });
  child.unref();
}

async function checkDatabase(): Promise<boolean> {
  if (!(await portOpen(5432))) {
    console.error(
      '  ✗ PostgreSQL 未在 5432 端口运行。请先启动本机数据库（brew services start postgresql@16）',
    );
    return false;
  }

  // A TCP port is not enough: ask the project's own client to connect.
  try {
    const { PrismaClient } = await import('@prisma/client');
    const client = new PrismaClient();
    try {
      await client.$queryRaw`SELECT 1`;
      console.info('  ✓ PostgreSQL 可连接');
      return true;
    } finally {
      await client.$disconnect();
    }
  } catch (error) {
    console.error(
      `  ✗ 数据库端口通但连接失败：${error instanceof Error ? error.message : String(error)}`,
    );
    return false;
  }
}

async function main(): Promise<void> {
  console.info('[dev:up] 检查依赖…');
  if (!(await checkDatabase())) {
    process.exitCode = 1;
    return;
  }

  const apiUp = await portOpen(API_PORT);
  const adminUp = await portOpen(ADMIN_PORT);

  if (apiUp) {
    console.info('  · API 3000 已在运行，跳过');
  } else {
    if (!existsSync(path.join(API_DIR, 'dist', 'main.js'))) {
      console.error('  ✗ apps/api/dist/main.js 不存在。请先执行 pnpm --filter @mentor/api build');
      process.exitCode = 1;
      return;
    }
    console.info('  · 启动 API (3000)…');
    launch(API_DIR, 'node', ['dist/main.js'], '/tmp/mentor-api.log');
  }

  if (adminUp) {
    console.info('  · 管理台 3001 已在运行，跳过');
  } else {
    // `next start` needs a production build; `next dev` works from a fresh
    // checkout, which is what a local boot actually needs.
    console.info('  · 启动管理台 (3001, next dev)…');
    launch(ADMIN_DIR, 'npx', ['next', 'dev', '-p', String(ADMIN_PORT)], '/tmp/mentor-admin.log');
  }

  console.info('[dev:up] 等待探活…');
  const apiReady =
    apiUp || (await waitFor('http://127.0.0.1:3000/api/v1/health/ready', 'API 3000'));
  const adminReady = adminUp || (await waitFor('http://localhost:3001/login', '管理台 3001'));

  if (!apiReady || !adminReady) {
    console.error('[dev:up] 启动失败。日志：/tmp/mentor-api.log  /tmp/mentor-admin.log');
    process.exitCode = 1;
    return;
  }

  console.info('[dev:up] 完成。小程序点「编译」即可；管理台 http://localhost:3001/login');
  console.info('  日志：/tmp/mentor-api.log  /tmp/mentor-admin.log');
}

void main();
