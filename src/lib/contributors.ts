import { execFileSync } from 'node:child_process';

export interface Contributor {
  name: string;
  githubHandle?: string;
  avatarUrl?: string;
  profileUrl?: string;
}

interface GithubIdentity {
  login: string;
  displayName?: string;
  avatarUrl: string;
  profileUrl: string;
}

const GITHUB_REPO = process.env.GITHUB_REPOSITORY || 'ZCT-Studio/erbium-wiki';

let githubIndexPromise: Promise<{
  bySha: Map<string, GithubIdentity>;
  byEmail: Map<string, GithubIdentity>;
}> | null = null;

function buildGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'erbium-web-builder',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function fetchGithubDisplayNames(logins: Set<string>, headers: Record<string, string>): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  await Promise.all(
    Array.from(logins).map(async (login) => {
      try {
        const res = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
          headers,
          signal: AbortSignal.timeout(4000),
        });
        if (!res.ok) return;
        const user = (await res.json()) as { name?: string | null };
        const displayName = user.name?.trim();
        if (displayName) names.set(login, displayName);
      } catch {
        // Ignore individual profile fetch failure; falls back to login
      }
    }),
  );
  return names;
}

async function loadGithubCommitIndex(): Promise<{
  bySha: Map<string, GithubIdentity>;
  byEmail: Map<string, GithubIdentity>;
}> {
  if (githubIndexPromise) return githubIndexPromise;

  githubIndexPromise = (async () => {
    const bySha = new Map<string, GithubIdentity>();
    const byEmail = new Map<string, GithubIdentity>();
    const headers = buildGithubHeaders();
    const identitiesByLogin = new Map<string, GithubIdentity>();

    try {
      for (let page = 1; page <= 3; page++) {
        const res = await fetch(
          `https://api.github.com/repos/${GITHUB_REPO}/commits?per_page=100&page=${page}`,
          { headers, signal: AbortSignal.timeout(4000) },
        );
        if (!res.ok) break;
        const items = (await res.json()) as Array<{
          sha?: string;
          author?: { login?: string; avatar_url?: string; html_url?: string } | null;
          commit?: { author?: { email?: string } | null } | null;
        }>;
        if (!Array.isArray(items) || items.length === 0) break;

        for (const item of items) {
          const login = item.author?.login?.trim();
          if (!login) continue;
          let identity = identitiesByLogin.get(login);
          if (!identity) {
            identity = {
              login,
              avatarUrl: item.author?.avatar_url
                ? `${item.author.avatar_url}${item.author.avatar_url.includes('?') ? '&' : '?'}s=64`
                : `https://github.com/${encodeURIComponent(login)}.png?size=64`,
              profileUrl: item.author?.html_url || `https://github.com/${encodeURIComponent(login)}`,
            };
            identitiesByLogin.set(login, identity);
          }
          if (item.sha) bySha.set(item.sha, identity);
          const email = item.commit?.author?.email?.trim().toLowerCase();
          if (email && !byEmail.has(email)) byEmail.set(email, identity);
        }

        if (items.length < 100) break;
      }

      if (identitiesByLogin.size > 0) {
        const displayNames = await fetchGithubDisplayNames(new Set(identitiesByLogin.keys()), headers);
        for (const [login, displayName] of displayNames) {
          const identity = identitiesByLogin.get(login);
          if (identity) identity.displayName = displayName;
        }
      }
    } catch {
      // Offline or rate-limited: fall back gracefully to local git metadata
    }

    return { bySha, byEmail };
  })();

  return githubIndexPromise;
}

function parseGithubHandleFallback(email: string, name: string): string | undefined {
  const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i);
  if (noreply) return noreply[1];
  if (/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(name)) {
    return name;
  }
  return undefined;
}

const cache = new Map<string, Contributor[]>();

export async function getFileContributors(filePath: string | undefined): Promise<Contributor[]> {
  if (!filePath) return [];
  const key = filePath.replace(/\\/g, '/');
  const cached = cache.get(key);
  if (cached) return cached;

  try {
    const output = execFileSync(
      'git',
      ['log', '--follow', '--numstat', '--format=COMMIT:%H|%aN|%aE', '--', key],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();

    if (!output) {
      cache.set(key, []);
      return [];
    }

    const { bySha, byEmail } = await loadGithubCommitIndex();

    const seen = new Map<string, Contributor>();
    let currentSha = '';
    let currentName = '';
    let currentEmail = '';
    let hasContentChange = false;

    const flush = () => {
      if (!currentName || !hasContentChange) return;
      const emailLower = currentEmail.toLowerCase();
      const gh = bySha.get(currentSha) ?? (emailLower ? byEmail.get(emailLower) : undefined);
      const handle = gh?.login ?? parseGithubHandleFallback(currentEmail, currentName);
      const dedupeKey = (handle ? `gh:${handle}` : emailLower || currentName).toLowerCase();
      if (seen.has(dedupeKey)) return;

      // Priority: GitHub Display Name -> GitHub Login -> Local git author name
      const displayName = gh?.displayName || gh?.login || currentName;

      seen.set(dedupeKey, {
        name: displayName,
        githubHandle: handle,
        avatarUrl: gh?.avatarUrl ?? (handle ? `https://github.com/${encodeURIComponent(handle)}.png?size=64` : undefined),
        profileUrl: gh?.profileUrl ?? (handle ? `https://github.com/${encodeURIComponent(handle)}` : undefined),
      });
    };

    for (const line of output.split(/\r?\n/)) {
      if (line.startsWith('COMMIT:')) {
        flush();
        const [rawSha, rawName, rawEmail] = line.slice('COMMIT:'.length).split('|');
        currentSha = (rawSha ?? '').trim();
        currentName = (rawName ?? '').trim();
        currentEmail = (rawEmail ?? '').trim();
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
    flush();

    const result = Array.from(seen.values());
    cache.set(key, result);
    return result;
  } catch {
    cache.set(key, []);
    return [];
  }
}
