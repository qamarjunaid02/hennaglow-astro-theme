// mahrosh-redeploy — Cloudflare Worker (alag service, theme repo ka hissa nahi).
// POST -> GitHub par khaali commit (main branch) -> Cloudflare Workers Builds
// khud redeploy kar deta hai. Admin panel product/review save karne ke baad
// isay call karta hai, taake tabdeeli site par khud aa jaye.
//
// Setup (Cloudflare dashboard -> Workers & Pages -> Create Worker):
//   - Name: mahrosh-redeploy (ya koi aur naam)
//   - Code: ye file paste karein, Deploy karein
//   - Settings -> Variables -> Add variable:
//       GITHUB_TOKEN (Secret) = GitHub fine-grained PAT, sirf is repo par
//       Contents: Read and write. Token kabhi code mein na likhein.
//   - Worker ka URL (https://mahrosh-redeploy.<subdomain>.workers.dev)
//     theme/config/site.json mein redeployWorkerUrl mein daalein, phir deploy karein.
//
// Hifazat: POST-only hai aur 60 second ka cooldown hai — koi URL dhoondh kar
// bhi baar-baar deploy trigger nahi kar sakta. Deploy khud be-zarar hai: sirf
// site dobara build hoti hai, Firestore ke current data se. Agar build fail
// ho to live site pehle wali hi rehti hai.

const REPO = 'qamarjunaid02/hennaglow-astro-theme';
const BRANCH = 'main';
const COOLDOWN_SECONDS = 60;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

async function gh(path, token, method = 'GET', body) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'mahrosh-redeploy-worker',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`GitHub ${method} ${path} -> ${res.status}: ${data.message || 'failed'}`);
  }
  return data;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== 'POST') {
      return json({ ok: false, error: 'POST only' }, 405);
    }
    const token = env.GITHUB_TOKEN;
    if (!token) {
      return json({ ok: false, error: 'GITHUB_TOKEN secret missing' }, 500);
    }
    try {
      // 1. Current HEAD.
      const ref = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`, token);
      const headSha = ref.object.sha;
      // 2. Head commit (tree + time) — cooldown check.
      const head = await gh(`/repos/${REPO}/git/commits/${headSha}`, token);
      const last = Date.parse(head.committer.date);
      if (!Number.isNaN(last) && Date.now() - last < COOLDOWN_SECONDS * 1000) {
        return json({ ok: true, deployed: false, reason: 'cooldown', lastCommit: headSha.slice(0, 7) });
      }
      // 3. Empty commit (same tree, parent = HEAD).
      const commit = await gh(`/repos/${REPO}/git/commits`, token, 'POST', {
        message: 'Redeploy: admin change (auto)',
        tree: head.tree.sha,
        parents: [headSha],
      });
      // 4. Move main to the new commit — Workers Builds deploys.
      await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, token, 'PATCH', {
        sha: commit.sha,
        force: false,
      });
      return json({ ok: true, deployed: true, commit: commit.sha.slice(0, 7) });
    } catch (err) {
      return json({ ok: false, error: err.message || 'failed' }, 502);
    }
  },
};
