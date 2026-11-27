import type { ProjectFile } from '../data/orbitProject';

export interface GitHubUser {
  login: string;
  avatar_url: string;
  html_url: string;
}

export interface PublishResult {
  repoUrl: string;
  actionsUrl: string;
  commitSha: string;
  filesUploaded: number;
}

const API_BASE = 'https://api.github.com';

async function ghFetch<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `GitHub API error (${res.status})`;
    try {
      const data = await res.json();
      if (data?.message) {
        message = data.message;
      }
    } catch {
      // Ignore JSON parse errors on error payloads
    }
    if (res.status === 404 && message.includes('workflow')) {
      message =
        'Your GitHub token is missing the "workflow" scope required to upload .github/workflows/build.yml. Create a token with "repo" and "workflow" permissions.';
    }
    if (res.status === 403 && message.toLowerCase().includes('workflow')) {
      message =
        'Permission denied for .github/workflows/build.yml. Make sure your GitHub token includes the "workflow" scope (or Workflows: Read and write for fine-grained tokens).';
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return res.json() as Promise<T>;
}

export async function verifyGitHubToken(token: string): Promise<GitHubUser> {
  return ghFetch<GitHubUser>('/user', token);
}

export async function publishProjectToGitHub(params: {
  token: string;
  repoName: string;
  isPrivate: boolean;
  commitMessage: string;
  files: ProjectFile[];
  onProgress: (step: string, current: number, total: number) => void;
}): Promise<PublishResult> {
  const { token, repoName, isPrivate, commitMessage, files, onProgress } = params;
  const totalSteps = files.length + 4;
  let stepCount = 0;

  onProgress('Authenticating with GitHub account...', ++stepCount, totalSteps);
  const user = await verifyGitHubToken(token);
  const owner = user.login;
  const cleanRepo = repoName.trim().replace(/[^a-zA-Z0-9._-]/g, '-');
  if (!cleanRepo) {
    throw new Error('Please enter a valid repository name.');
  }

  let defaultBranch = 'main';
  let repoExists = false;
  let isEmptyRepo = false;

  onProgress(`Checking repository ${owner}/${cleanRepo}...`, ++stepCount, totalSteps);
  try {
    const repo = await ghFetch<{ default_branch: string; html_url: string }>(
      `/repos/${owner}/${cleanRepo}`,
      token
    );
    repoExists = true;
    defaultBranch = repo.default_branch || 'main';
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status !== 404) {
      throw err;
    }
  }

  if (!repoExists) {
    onProgress(`Creating repository ${owner}/${cleanRepo}...`, stepCount, totalSteps);
    const created = await ghFetch<{ default_branch: string }>('/user/repos', token, {
      method: 'POST',
      body: JSON.stringify({
        name: cleanRepo,
        description: 'Orbit বাংলা কিবোর্ড (Android IME) with GitHub Actions APK builder',
        private: isPrivate,
        auto_init: true,
      }),
    });
    defaultBranch = created.default_branch || 'main';
    // Brief wait so GitHub finishes initializing the initial commit ref
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }

  let parentSha: string | null = null;
  try {
    const refData = await ghFetch<{ object: { sha: string } }>(
      `/repos/${owner}/${cleanRepo}/git/ref/heads/${defaultBranch}`,
      token
    );
    parentSha = refData.object.sha;
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status === 404 || status === 409) {
      isEmptyRepo = true;
    } else {
      throw err;
    }
  }

  if (isEmptyRepo) {
    const readme = files.find((f) => f.path === 'README.md') || files[0];
    const encoded = btoa(unescape(encodeURIComponent(readme.content)));
    const initRes = await ghFetch<{ commit: { sha: string } }>(
      `/repos/${owner}/${cleanRepo}/contents/${readme.path}`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({
          message: 'Initialize repository',
          content: encoded,
          branch: defaultBranch,
        }),
      }
    );
    parentSha = initRes.commit.sha;
  }

  const treeEntries: Array<{ path: string; mode: string; type: string; sha: string }> = [];

  for (const file of files) {
    onProgress(`Uploading ${file.path}`, ++stepCount, totalSteps);
    const blob = await ghFetch<{ sha: string }>(`/repos/${owner}/${cleanRepo}/git/blobs`, token, {
      method: 'POST',
      body: JSON.stringify({
        content: file.content,
        encoding: 'utf-8',
      }),
    });
    treeEntries.push({
      path: file.path,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  onProgress('Creating Git tree and commit...', ++stepCount, totalSteps);
  const tree = await ghFetch<{ sha: string }>(`/repos/${owner}/${cleanRepo}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      tree: treeEntries,
    }),
  });

  const commit = await ghFetch<{ sha: string }>(`/repos/${owner}/${cleanRepo}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({
      message: commitMessage.trim() || 'Upload Orbit Keyboard Android project with APK build workflow',
      tree: tree.sha,
      parents: parentSha ? [parentSha] : [],
    }),
  });

  onProgress(`Updating branch ${defaultBranch}...`, ++stepCount, totalSteps);
  await ghFetch(`/repos/${owner}/${cleanRepo}/git/refs/heads/${defaultBranch}`, token, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: commit.sha,
      force: true,
    }),
  });

  return {
    repoUrl: `https://github.com/${owner}/${cleanRepo}`,
    actionsUrl: `https://github.com/${owner}/${cleanRepo}/actions`,
    commitSha: commit.sha,
    filesUploaded: files.length,
  };
}
