import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

let cachedHash: string | null = null;
const buildTimeIso = new Date().toISOString();

export function getCommitHash(): string {
  if (cachedHash !== null) return cachedHash;

  const envSha = process.env.GITHUB_SHA?.trim();
  if (envSha && envSha.length >= 7) {
    cachedHash = envSha.slice(0, 7);
    return cachedHash;
  }

  try {
    const out = execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    cachedHash = out || 'dev';
  } catch {
    cachedHash = 'dev';
  }

  return cachedHash;
}

export function getBuildTimeIso(): string {
  return buildTimeIso;
}

export function formatLocalizedDateTime(iso: string, locale: 'zh-CN' | 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export interface FileUpdatedInfo {
  iso: string;
  hash: string;
}

const fileDateCache = new Map<string, FileUpdatedInfo>();

export function getFileUpdatedInfo(filePath: string | undefined): FileUpdatedInfo {
  const fallbackHash = getCommitHash();
  if (!filePath) return { iso: buildTimeIso, hash: fallbackHash };
  const key = filePath.replace(/\\/g, '/');
  const cached = fileDateCache.get(key);
  if (cached) return cached;

  try {
    const out = execFileSync(
      'git',
      ['log', '--follow', '--numstat', '--format=COMMIT:%cI|%h', '--', key],
      {
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    ).trim();
    if (out) {
      let currentIso = '';
      let currentHash = '';
      let hasContentChange = false;
      let firstInfo: FileUpdatedInfo | null = null;
      let contentInfo: FileUpdatedInfo | null = null;

      const commitReady = () => {
        if (!currentIso) return;
        const info: FileUpdatedInfo = {
          iso: currentIso,
          hash: currentHash || fallbackHash,
        };
        if (!firstInfo) firstInfo = info;
        if (hasContentChange && !contentInfo) contentInfo = info;
      };

      for (const line of out.split(/\r?\n/)) {
        if (line.startsWith('COMMIT:')) {
          commitReady();
          if (contentInfo) break;
          const [gitIso, gitHash] = line.slice('COMMIT:'.length).split('|');
          currentIso = (gitIso ?? '').trim();
          currentHash = (gitHash ?? '').trim();
          hasContentChange = false;
          continue;
        }
        const stat = line.match(/^(\d+|-)\t(\d+|-)\t/);
        if (stat) {
          if (stat[1] === '-' || stat[2] === '-' || Number(stat[1]) > 0 || Number(stat[2]) > 0) {
            hasContentChange = true;
          }
        }
      }
      commitReady();

      const chosen = contentInfo ?? firstInfo;
      if (chosen) {
        fileDateCache.set(key, chosen);
        return chosen;
      }
    }
  } catch {
    // Fall back to filesystem mtime + repo HEAD hash below
  }

  try {
    const abs = path.resolve(key);
    const stat = fs.statSync(abs);
    const info = { iso: stat.mtime.toISOString(), hash: fallbackHash };
    fileDateCache.set(key, info);
    return info;
  } catch {
    return { iso: buildTimeIso, hash: fallbackHash };
  }
}
