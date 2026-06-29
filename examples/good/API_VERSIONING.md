# API Version Header Policy

Our API versioning policy supports URL versioning (`/v1`, `/v2`) and header-based API version negotiation with `API-Version` or `Accept-Version`. Media type versioning is also accepted with `Accept: application/vnd.acme+json; version=2026-06-29`.

## Version format and defaults

Versions are date-based calendar versions such as `2026-06-29`. If the version header is omitted, the default API version is the account pinned version, not always latest version. Clients should pin a version.

## Request example

```bash
curl https://api.example.com/customers \
  -H 'API-Version: 2026-06-29' \
  -H 'Accept: application/vnd.acme+json; version=2026-06-29'
```

## Response headers

Responses include `API-Version`, `Vary: API-Version, Accept`, `Deprecation`, and `Sunset` when a version is deprecated. CDN/proxy cache keys must include the version header.

## Compatibility and migration

Breaking changes require a major version or new date-based version. Backward compatible changes are allowed. Deprecated versions get a grace period, changelog, release notes, upgrade guide, and migration guide before removal date / sunset date.

## Errors and OpenAPI

Unsupported versions return HTTP 406 Not Acceptable with `ERR_UNSUPPORTED_VERSION`; invalid versions return 400. OpenAPI schema documents version headers as parameters and response headers. Contract tests and compatibility test fixtures verify version negotiation.
