export function onRequest({ env, request }) {
  return env.STOREFRONT.fetch(request);
}
