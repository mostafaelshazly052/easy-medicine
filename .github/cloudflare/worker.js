/* Easy Medicine API worker.
   One Worker, two jobs:
     - fetch: a tiny Gemini proxy for the site's Ask box. The key never reaches the browser.
     - scheduled: dispatches the sync workflow every ten minutes, because GitHub's own
       `schedule:` trigger has never fired for this repo. */

const MODEL = 'gemini-flash-lite-latest';

function cors(env) {
  return {
    'access-control-allow-origin': env.ALLOW_ORIGIN || 'https://mostafaelshazly052.github.io',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400'
  };
}

function out(obj, status, env) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, cors(env))
  });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
    if (request.method !== 'POST') return out({ error: 'POST only' }, 405, env);

    let body;
    try { body = await request.json(); } catch (e) { return out({ error: 'bad json' }, 400, env); }

    const prompt = String((body && body.prompt) || '').slice(0, 6000);
    if (!prompt.trim()) return out({ error: 'empty prompt' }, 400, env);

    const upstream = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(env.MODEL || MODEL) + ':generateContent';

    const r = await fetch(upstream, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });

    const text = await r.text();
    if (!r.ok) return out({ error: 'upstream', status: r.status, detail: text.slice(0, 400) }, 502, env);

    let answer = '';
    try {
      const j = JSON.parse(text);
      const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      answer = parts.map(function (p) { return p.text || ''; }).join('').trim();
    } catch (e) {
      return out({ error: 'unreadable upstream' }, 502, env);
    }
    return out({ answer: answer }, 200, env);
  },

  async scheduled(event, env, ctx) {
    const repo = env.REPO || 'mostafaelshazly052/easy-medicine';
    const r = await fetch('https://api.github.com/repos/' + repo + '/actions/workflows/sync.yml/dispatches', {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + env.GH_TOKEN,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'user-agent': 'easy-medicine-cron'
      },
      body: JSON.stringify({ ref: 'main' })
    });
    console.log('sync dispatch', r.status, await r.text());
  }
};
