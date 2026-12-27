import { execFileSync } from 'node:child_process';

export interface Contributor {
  name: string;
  githubHandle?: string;
  avatarUrl?: string;
  profileUrl?: string;
  fromCrowdin?: boolean;
}

interface GithubIdentity {
  login: string;
  displayName?: string;
  avatarUrl: string;
  profileUrl: string;
}

interface CrowdinUser {
  id: number;
  username: string;
  fullName?: string;
  avatarUrl?: string;
}

const GITHUB_REPO = process.env.GITHUB_REPOSITORY || 'ZCT-Studio/erbium-wiki';

let githubIndexPromise: Promise<{
  bySha: Map<string, GithubIdentity>;
  byEmail: Map<string, GithubIdentity>;
}> | null = null;

let crowdinContributorsPromise: Promise<Map<string, Contributor[]>> | null = null;

function buildGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'erbium-web-builder',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function isBotCommit(name: string, email: string, handle?: string): boolean {
  const n = name.toLowerCase();
  const e = email.toLowerCase();
  const h = (handle ?? '').toLowerCase();
  return (
    h === 'crowdin-bot' ||
    h === 'crowdin[bot]' ||
    n === 'crowdin' ||
    n === 'crowdin bot' ||
    n.endsWith('[bot]') ||
    e.includes('crowdin.com') ||
    e.includes('[bot]@users.noreply.github.com')
  );
}

async function fetchGithubDisplayNames(
  logins: Set<string>,
  headers: Record<string, string>,
): Promise<Map<string, string>> {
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

/**
 * Normalize a wiki file path to its numeric/structural key so Crowdin source files
 * (`wiki/zh-cn/01-基础使用/01-兼容性说明.md`) match translated files (`wiki/en-us/01-.../01-....md`)
 * regardless of whether folder/file names were translated.
 */
function normalizeWikiFileMatchKey(filePath: string): { locale: string; numericKey: string; relPath: string } | null {
  const norm = filePath.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
  const m = norm.match(/^wiki\/([^/]+)\/(.+)$/i);
  if (!m) return null;
  const locale = m[1].toLowerCase();
  const relPath = m[2];
  const segments = relPath.split('/').filter(Boolean);
  const keyParts = segments.map((seg, idx) => {
    const isLast = idx === segments.length - 1;
    const clean = isLast ? seg.replace(/\.(md|mdx)$/i, '') : seg;
    if (isLast && (/^index$/i.test(clean) || clean === '')) return 'index';
    const num = clean.match(/^(\d+)-/);
    return num ? `#${Number.parseInt(num[1], 10)}` : clean.toLowerCase();
  });
  return { locale, numericKey: keyParts.join('/'), relPath: relPath.toLowerCase() };
}

const CROWDIN_LANG_TO_LOCALE: Record<string, string> = {
  en: 'en-us',
  'en-us': 'en-us',
  'zh-tw': 'zh-tw',
  ja: 'ja-jp',
  ko: 'ko-kr',
};

async function crowdinFetchJson<T>(url: string, token: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'User-Agent': 'erbium-wiki-builder',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function resolveCrowdinUserToContributor(user: CrowdinUser): Contributor | null {
  const username = user.username?.trim();
  if (!username) return null;
  if (isBotCommit(user.fullName ?? username, '', username)) return null;

  return {
    name: user.fullName?.trim() || username,
    avatarUrl: user.avatarUrl?.trim() || undefined,
    profileUrl: `https://crowdin.com/profile/${encodeURIComponent(username)}`,
    fromCrowdin: true,
  };
}

/**
 * Loads per-file Crowdin translators once per build.
 * Map key: `${locale}::${numericKey}` (e.g. `en-us::#1/#1` or `en-us::#2/index`).
 */
async function loadCrowdinFileContributors(): Promise<Map<string, Contributor[]>> {
  if (crowdinContributorsPromise) return crowdinContributorsPromise;

  crowdinContributorsPromise = (async () => {
    const result = new Map<string, Contributor[]>();
    const token = process.env.CROWDIN_TOKEN?.trim();
    const projectId = process.env.CROWDIN_PROJECT_ID?.trim();
    if (!token || !projectId) return result;

    const baseApi = `https://api.crowdin.com/api/v2/projects/${encodeURIComponent(projectId)}`;

    try {
      // 1. Project info (targetLanguageIds) + files + strings in parallel
      const [projectRes, filesRes, stringsRes] = await Promise.all([
        crowdinFetchJson<{ data?: { targetLanguageIds?: string[] } }>(baseApi, token),
        crowdinFetchJson<{ data?: Array<{ data?: { id: number; path?: string; name?: string } }> }>(
          `${baseApi}/files?limit=500`,
          token,
        ),
        crowdinFetchJson<{ data?: Array<{ data?: { id: number; fileId: number } }> }>(
          `${baseApi}/strings?limit=500`,
          token,
        ),
      ]);

      const targetLangs = projectRes?.data?.targetLanguageIds ?? [];
      if (targetLangs.length === 0) return result;

      // Map fileId -> numericKey
      const fileIdToNumericKey = new Map<number, string>();
      for (const item of filesRes?.data ?? []) {
        const f = item.data;
        if (!f?.id) continue;
        const rawPath = (f.path || f.name || '').replace(/^\/+/, '');
        const fullPath = rawPath.startsWith('wiki/') ? rawPath : `wiki/zh-cn/${rawPath}`;
        const parsed = normalizeWikiFileMatchKey(fullPath);
        if (parsed) fileIdToNumericKey.set(f.id, parsed.numericKey);
      }

      // Map stringId -> fileId
      const stringIdToFileId = new Map<number, number>();
      for (const item of stringsRes?.data ?? []) {
        const s = item.data;
        if (s?.id && s?.fileId) stringIdToFileId.set(s.id, s.fileId);
      }

      // 2. For each target language, fetch translations and collect unique translators per file
      await Promise.all(
        targetLangs.map(async (langId) => {
          const locale = CROWDIN_LANG_TO_LOCALE[langId.toLowerCase()] ?? langId.toLowerCase();
          const usersByFileKey = new Map<string, Map<number, CrowdinUser>>();

          for (let offset = 0; offset < 2000; offset += 500) {
            const trRes = await crowdinFetchJson<{
              data?: Array<{
                data?: {
                  stringId?: number;
                  user?: CrowdinUser;
                };
              }>;
            }>(`${baseApi}/languages/${encodeURIComponent(langId)}/translations?limit=500&offset=${offset}`, token);

            const rows = trRes?.data ?? [];
            if (rows.length === 0) break;

            for (const row of rows) {
              const tr = row.data;
              if (!tr?.stringId || !tr.user?.id) continue;
              const fileId = stringIdToFileId.get(tr.stringId);
              if (!fileId) continue;
              const numericKey = fileIdToNumericKey.get(fileId);
              if (!numericKey) continue;
              const mapKey = `${locale}::${numericKey}`;
              let userMap = usersByFileKey.get(mapKey);
              if (!userMap) {
                userMap = new Map<number, CrowdinUser>();
                usersByFileKey.set(mapKey, userMap);
              }
              if (!userMap.has(tr.user.id)) userMap.set(tr.user.id, tr.user);
            }

            if (rows.length < 500) break;
          }

          for (const [mapKey, userMap] of usersByFileKey) {
            const list = Array.from(userMap.values())
              .map((u) => resolveCrowdinUserToContributor(u))
              .filter((c): c is Contributor => c !== null);
            if (list.length > 0) result.set(mapKey, list);
          }
        }),
      );
    } catch {
      // Crowdin API unavailable: degrade gracefully to Git contributors only
    }

    return result;
  })();

  return crowdinContributorsPromise;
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

  const seen = new Map<string, Contributor>();

  try {
    const output = execFileSync(
      'git',
      ['log', '--follow', '--numstat', '--format=COMMIT:%H|%aN|%aE', '--', key],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();

    if (output) {
      const { bySha, byEmail } = await loadGithubCommitIndex();

      let currentSha = '';
      let currentName = '';
      let currentEmail = '';
      let hasContentChange = false;

      const flush = () => {
        if (!currentName || !hasContentChange) return;
        const emailLower = currentEmail.toLowerCase();
        const gh = bySha.get(currentSha) ?? (emailLower ? byEmail.get(emailLower) : undefined);
        const handle = gh?.login ?? parseGithubHandleFallback(currentEmail, currentName);
        if (isBotCommit(currentName, currentEmail, handle)) return;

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
    }
  } catch {
    // Ignore git error; Crowdin translators may still be attached below
  }

  // Merge Crowdin translators for non-default locales (Tier 1 GitHub UID dedup + Tier 3 Crowdin profile)
  try {
    const parsed = normalizeWikiFileMatchKey(key);
    if (parsed && parsed.locale !== 'zh-cn') {
      const crowdinMap = await loadCrowdinFileContributors();
      const crowdinList = crowdinMap.get(`${parsed.locale}::${parsed.numericKey}`) ?? [];
      for (const translator of crowdinList) {
        const dedupeKey = (
          translator.githubHandle
            ? `gh:${translator.githubHandle}`
            : translator.profileUrl || `crowdin:${translator.name}`
        ).toLowerCase();
        const existing = seen.get(dedupeKey);
        if (existing) {
          existing.fromCrowdin = true;
        } else {
          seen.set(dedupeKey, translator);
        }
      }
    }
  } catch {
    // Graceful degradation
  }

  const result = Array.from(seen.values());
  cache.set(key, result);
  return result;
}
