# Demo

```bash
node bin/api-version-header-doctor.js examples/good --profile strict
node bin/api-version-header-doctor.js examples/bad --fail-on-error
node bin/api-version-header-doctor.js examples/good --format markdown
```

Use it before publishing API docs to catch missing version headers, defaults, Sunset/Deprecation guidance, cache Vary notes, and unsupported-version behavior.
