/**
 * Puts the latest figures into the page before it is sent, so that nobody waits for Google.
 * Every 5 minutes it copies the figures from the Google Sheet into Cloudflare's storage.
 * The page still checks the sheet itself once open. If anything here fails, the plain page is sent.
 */
const KEY = 'figures';
const SLOT = 'const START = null;';

const page = env => env.ASSETS.fetch('https://page/');

async function copyFigures(env) {
  const url = (await (await page(env)).text()).match(/SCRIPT_URL: '(https:[^']+)'/)?.[1]; // set in index.html only
  if (!url) return;
  const d = await (await fetch(url, { signal: AbortSignal.timeout(20000) })).json();
  if (!(d.goal > 0) || !Array.isArray(d.donations)) throw new Error('unexpected figures');
  const figures = JSON.stringify({ goal: Number(d.goal), donations: d.donations.map(Number).filter(v => v > 0) });
  if (figures !== await env.FIGURES.get(KEY)) await env.FIGURES.put(KEY, figures);
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname !== '/' || !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);
    const [res, figures] = await Promise.all([page(env), env.FIGURES.get(KEY).catch(() => null)]);
    if (!figures) ctx.waitUntil(copyFigures(env).catch(e => console.error(e))); // very first visit after setup
    // link previews need full addresses, whichever domain the site is on
    const html = (await res.text()).replace(/(<meta property="og:(?:url|image)" content=")\//g, `$1${new URL(request.url).origin}/`);
    const headers = new Headers(res.headers);
    headers.delete('etag'); // the figures change even when the file does not
    headers.set('cache-control', 'no-cache');
    return new Response(figures ? html.replace(SLOT, () => `const START = ${figures};`) : html, { status: res.status, headers });
  },
  async scheduled(event, env) { await copyFigures(env); }
};
