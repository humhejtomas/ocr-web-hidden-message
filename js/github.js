// Ukládání souborů do repozitáře přes GitHub Contents API.
//
// Token (fine-grained personal access token, jen pro tento repozitář,
// právo Contents: Read and write) se ukládá POUZE do localStorage prohlížeče
// admina. Nikdy není v kódu ani v repozitáři a nikam jinam se neposílá než
// na api.github.com.

import { REPO } from './config.js?v=20261229';

const API = 'https://api.github.com';
const TOKEN_KEY = 'skryte-vzkazy-github-token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token.trim());
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function explain(status, action) {
  if (status === 401) return 'Token je neplatný nebo vypršel. Vložte nový.';
  if (status === 403) return `Token nemá právo ${action}. Zkontrolujte, že má u tohoto repozitáře „Contents: Read and write“.`;
  if (status === 404) return 'Repozitář nebyl nalezen – token k němu nemá přístup.';
  if (status === 409 || status === 422) return 'Soubor se mezitím na GitHubu změnil. Zkuste uložit znovu.';
  return `GitHub odpověděl chybou ${status}.`;
}

async function gh(path, { method = 'GET', body, action = 'číst repozitář' } = {}) {
  const token = getToken();
  if (!token) throw new GitHubError('Nejdřív vložte GitHub token.', 0);
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new GitHubError('Nepodařilo se spojit s GitHubem. Jste online?', 0);
  }
  return res;
}

const repoPath = `/repos/${REPO.owner}/${REPO.name}`;

/** Ověří, že token funguje a vidí repozitář. */
export async function checkAccess() {
  const res = await gh(repoPath);
  if (!res.ok) throw new GitHubError(explain(res.status, 'číst repozitář'), res.status);
  return true;
}

/** SHA existujícího souboru (potřeba pro přepsání), nebo null když neexistuje. */
export async function getFileSha(path) {
  const res = await gh(`${repoPath}/contents/${path}?ref=${encodeURIComponent(REPO.branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError(explain(res.status, 'číst repozitář'), res.status);
  return (await res.json()).sha;
}

/** Aktuální obsah textového souboru přímo z repozitáře (bez zpoždění GitHub Pages), nebo null. */
export async function getFileText(path) {
  const res = await gh(`${repoPath}/contents/${path}?ref=${encodeURIComponent(REPO.branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError(explain(res.status, 'číst repozitář'), res.status);
  const { content } = await res.json();
  const bytes = Uint8Array.from(atob(content.replace(/\s/g, '')), c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Vytvoří nebo přepíše soubor. contentBase64 = obsah v base64. */
export async function putFile(path, contentBase64, message) {
  const sha = await getFileSha(path);
  const res = await gh(`${repoPath}/contents/${path}`, {
    method: 'PUT',
    action: 'zapisovat do repozitáře',
    body: { message, content: contentBase64, branch: REPO.branch, ...(sha ? { sha } : {}) },
  });
  if (!res.ok) throw new GitHubError(explain(res.status, 'zapisovat do repozitáře'), res.status);
  return res.json();
}

/** Seznam souborů ve složce repozitáře ([{ name, path, sha, type }]), prázdný když složka neexistuje. */
export async function listDir(path) {
  const res = await gh(`${repoPath}/contents/${path}?ref=${encodeURIComponent(REPO.branch)}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new GitHubError(explain(res.status, 'číst repozitář'), res.status);
  const items = await res.json();
  return Array.isArray(items) ? items : [];
}

/**
 * Smaže soubor. Aktuální sha si zjistí těsně před smazáním.
 * Vrací false, když soubor už neexistuje.
 */
export async function deleteFile(path, message) {
  const sha = await getFileSha(path);
  if (!sha) return false;
  const res = await gh(`${repoPath}/contents/${path}`, {
    method: 'DELETE',
    action: 'mazat v repozitáři',
    body: { message, sha, branch: REPO.branch },
  });
  if (!res.ok) throw new GitHubError(explain(res.status, 'mazat v repozitáři'), res.status);
  return true;
}

/** Bajty → base64 (po kouscích, aby to zvládlo i větší obrázek). */
export function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

/** Text (UTF-8) → base64. */
export function textToBase64(text) {
  return bytesToBase64(new TextEncoder().encode(text));
}
