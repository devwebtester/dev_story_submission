// Thin wrapper around Shopify's REST Admin API.
// Uses Node's built-in fetch (Node 18+).
//
// Dev Dashboard apps don't get a static "shpat_..." token from the UI.
// Instead we use the Client Credentials Grant flow — exchange
// CLIENT_ID + CLIENT_SECRET for a short-lived (~24h) access token, and
// refresh it automatically when it's close to expiring.
// https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/client-credentials-grant

let cachedToken = null;
let tokenExpiresAt = 0; // epoch ms

function getShopDomain() {
  const { SHOP } = process.env;
  if (!SHOP) throw new Error('Missing SHOP in environment variables.');
  return SHOP.replace(/\/+$/, ''); // strip any trailing slash
}

async function getAccessToken() {
  const { CLIENT_ID, CLIENT_SECRET } = process.env;
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Missing CLIENT_ID or CLIENT_SECRET in environment variables.');
  }

  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const shop = getShopDomain();

  const res = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
    }).toString(),
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    data = { raw: text };
  }

  if (!res.ok || !data.access_token) {
    const err = new Error(`Failed to obtain Shopify access token (${res.status})`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  cachedToken = data.access_token;
  const expiresInMs = (data.expires_in ? data.expires_in : 3600) * 1000;
  tokenExpiresAt = Date.now() + expiresInMs;

  return cachedToken;
}

async function shopifyRequest(path, options = {}) {
  const { API_VERSION } = process.env;
  if (!API_VERSION) {
    throw new Error('Missing API_VERSION in environment variables.');
  }

  const shop = getShopDomain();
  const accessToken = await getAccessToken();
  const url = `https://${shop}/admin/api/${API_VERSION}${path}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    data = { raw: text };
  }

  if (!res.ok) {
    const err = new Error(`Shopify API responded with ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

module.exports = { shopifyRequest };
