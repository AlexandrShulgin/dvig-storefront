export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = 'dvig.chenneldps.workers.dev';
    url.port = '';
    return new Response(null, {
      status: 307,
      headers: { location: url.href, 'cache-control': 'no-store' },
    });
  },
};
