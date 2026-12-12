export function onRequestGet({ env, request }) {
  return env.CATALOG_API.fetch(request);
}
