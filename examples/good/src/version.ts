export function readApiVersion(req) {
  const version = req.headers['api-version'] || req.headers['accept-version'] || '2026-06-29';
  return version;
}
export function writeDeprecationHeaders(res) {
  res.setHeader('API-Version', '2026-06-29');
  res.setHeader('Vary', 'API-Version, Accept');
  res.setHeader('Deprecation', 'true');
  res.setHeader('Sunset', 'Tue, 31 Dec 2026 23:59:59 GMT');
}
