// Resolve the public channel link only. Media is fetched directly from Pluto.
const id = '662a69daa0a74e00087a1c72';
const source = 'https://jmp2.uk/plu-' + id + '.m3u8';
const headers = {
  'Cache-Control': 'private, no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff'
};

export async function onRequest({ request }) {
  const site = new URL(request.url);
  const origin = request.headers.get('Origin');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (request.method !== 'GET' || site.search || (origin && origin !== site.origin) ||
      (fetchSite && fetchSite !== 'same-origin')) {
    return new Response(null, { status: 403, headers });
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const upstream = await fetch(source, {
      redirect: 'manual', signal: controller.signal, cache: 'no-store'
    });
    const location = upstream.headers.get('Location');
    if (upstream.status >= 300 && upstream.status < 400 && location) {
      const url = new URL(location);
      if (url.origin === 'https://ipv4.pluto.tv' && !url.username && !url.password &&
          url.pathname === '/api/tn/video/playout/v2/stitch/hls/channel/' + id + '/master.m3u8' &&
          url.searchParams.get('jwt')) {
        return Response.json({ url: url.href }, { headers });
      }
    }
  } catch {
    // Never include the session URL or upstream error in logs or responses.
  } finally {
    clearTimeout(timeout);
  }
  return new Response(null, { status: 502, headers });
}
