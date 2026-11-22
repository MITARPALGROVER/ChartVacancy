// api/_proxy.js - Serverless IRCTC Proxy with Akamai Session Cookie Management
let cachedCookieHeader = null;
let cookieExpiryTime = 0;

async function getOrRefreshCookies(force = false) {
  const now = Date.now();
  if (!force && cachedCookieHeader && now < cookieExpiryTime) {
    return cachedCookieHeader;
  }

  try {
    const pageRes = await fetch('https://www.irctc.co.in/online-charts/', {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'sec-ch-ua': '"Chromium";v="130", "Google Chrome";v="130", "Not?A_Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"'
      }
    });

    const rawCookies = pageRes.headers.getSetCookie
      ? pageRes.headers.getSetCookie()
      : [pageRes.headers.get('set-cookie')];

    if (rawCookies && rawCookies.length > 0) {
      cachedCookieHeader = rawCookies
        .filter(Boolean)
        .map(c => c.split(';')[0].trim())
        .join('; ');
      // Cache cookies for 15 minutes
      cookieExpiryTime = now + 15 * 60 * 1000;
    }
  } catch (err) {
    console.warn('[Proxy] Failed to refresh IRCTC session cookies:', err.message);
  }

  return cachedCookieHeader;
}

module.exports = async function handleProxy(endpoint, req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const targetUrl = `https://www.irctc.co.in/online-charts/api/${endpoint}`;

  let payload = '';
  if (typeof req.body === 'string') {
    payload = req.body;
  } else if (Buffer.isBuffer(req.body)) {
    payload = req.body.toString('utf8');
  } else if (req.body && typeof req.body === 'object') {
    payload = JSON.stringify(req.body);
  } else {
    payload = '{}';
  }

  const baseHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/plain, */*',
    'Origin': 'https://www.irctc.co.in',
    'Referer': 'https://www.irctc.co.in/online-charts/',
    'sec-ch-ua': '"Chromium";v="130", "Google Chrome";v="130", "Not?A_Brand";v="99"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'Accept-Language': 'en-US,en;q=0.9'
  };

  const maxRetries = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const cookies = await getOrRefreshCookies(attempt > 1);
    const headers = { ...baseHeaders };
    if (cookies) {
      headers['Cookie'] = cookies;
    }

    const timeoutMs = attempt === 1 ? 8000 : 12000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const upstreamRes = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: payload,
        signal: controller.signal
      });

      clearTimeout(timer);

      const status = upstreamRes.status;
      const text = await upstreamRes.text();

      // If 403 Forbidden (Akamai blocked or cookie expired), invalidate and retry once
      if (status === 403 && attempt < maxRetries) {
        cachedCookieHeader = null;
        await new Promise(r => setTimeout(r, 400));
        continue;
      }

      // Attempt to parse response as JSON
      try {
        const json = JSON.parse(text);
        return res.status(status).setHeader('Content-Type', 'application/json').json(json);
      } catch (parseErr) {
        if (attempt < maxRetries) {
          await new Promise(r => setTimeout(r, 500));
          continue;
        }
        return res.status(status >= 400 ? status : 502).json({
          error: 'IRCTC returned an unexpected response. Please try again.',
          status: status
        });
      }
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 600));
        continue;
      }
    }
  }

  return res.status(502).json({
    error: 'IRCTC server is busy or timed out. Please retry.',
    details: lastError ? lastError.message : 'Unknown error'
  });
};
