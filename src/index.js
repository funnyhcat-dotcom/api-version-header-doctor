import fs from 'node:fs';
import path from 'node:path';

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage']);

function read(file) { try { return fs.readFileSync(file, 'utf8'); } catch { return ''; } }
function rel(root, file) { return path.relative(root, file).replaceAll(path.sep, '/'); }
function has(text, regex) { return regex.test(text); }

export function walkFiles(root, limit = 2500) {
  const out = [];
  const stack = [root];
  while (stack.length && out.length < limit) {
    const current = stack.pop();
    let entries = [];
    try { entries = fs.readdirSync(current, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORE_DIRS.has(entry.name)) stack.push(full);
      } else if (entry.isFile()) out.push(full);
    }
  }
  return out;
}

export function extractVersionHeaders(text) {
  const headers = [];
  const patterns = [
    /\b(Accept-Version|API-Version|X-API-Version|X-Version|Stripe-Version|Version|Sunset|Deprecation)\b/g,
    /\bAccept:\s*application\/[^;]+;\s*version=([0-9A-Za-z_.-]+)/g
  ];
  for (const pattern of patterns) for (const m of String(text).matchAll(pattern)) headers.push(m[0]);
  return [...new Set(headers)].sort();
}

export function auditApiVersionHeaders(rootDir, options = {}) {
  const profile = options.profile || 'basic';
  const root = path.resolve(rootDir || '.');
  const errors = [];
  const warnings = [];
  const notes = [];
  if (!fs.existsSync(root)) return { ok: false, profile, grade: 'F', score: 0, files: [], headers: [], errors: ['Target directory does not exist.'], warnings, notes };

  const files = walkFiles(root).filter(f => /\.(md|mdx|txt|json|ya?ml|js|ts|tsx|py|go|rb|java|kt)$/i.test(f));
  const docs = files.filter(f => /(api|version|header|deprecat|sunset|docs?)/i.test(rel(root, f)) || /\b(API-Version|Accept-Version|Sunset|Deprecation|version negotiation)\b/i.test(read(f)));
  const corpus = docs.map(read).join('\n');
  const sourceText = docs.filter(f => !/\.(md|mdx|txt)$/i.test(f)).map(read).join('\n');
  const headers = extractVersionHeaders(corpus);

  if (docs.length === 0) errors.push('No API version/header documentation or source evidence found.');
  if (!has(corpus, /\b(versioning|API version|version negotiation|version header|media type version|URL version|v\d+)\b/i)) errors.push('Missing API versioning policy.');
  if (!has(corpus, /\b(Accept-Version|API-Version|X-API-Version|X-Version|Stripe-Version|Accept:.*version=|header)\b/i)) errors.push('Missing version header or media-type versioning documentation.');
  if (!has(corpus, /\b(default version|default API version|latest version|pinned version|if omitted|no header)\b/i)) warnings.push('Missing default version behavior.');
  if (!has(corpus, /\b(Sunset|Deprecation|deprecated|deprecation|sunset date|removal date|end of life|EOL)\b/i)) warnings.push('Missing Sunset/Deprecation header or deprecation timeline guidance.');
  if (!has(corpus, /\b(backward compatible|compatibility|breaking change|major version|grace period|migration)\b/i)) warnings.push('Missing compatibility / migration policy.');
  if (!has(corpus, /\b(example|curl|request|response|sample|header:)\b/i)) errors.push('Missing request/response examples for version negotiation.');
  if (!has(corpus, /\b(400|406|415|422|invalid version|unsupported version|not acceptable)\b/i)) warnings.push('Missing invalid/unsupported version error behavior.');
  if (!has(corpus, /\b(cache|Vary|CDN|proxy|Vary:.*Version|Vary:.*Accept)\b/i)) warnings.push('Missing cache/Vary guidance for version headers.');
  if (!has(corpus, /\b(OpenAPI|swagger|schema|servers|parameters|headers)\b/i)) warnings.push('Missing OpenAPI/schema representation guidance.');
  if (/todo|tbd|fixme|placeholder|coming soon|\?\?\?/i.test(corpus)) warnings.push('Version header docs contain placeholder text.');
  if (/\b(secret|token|api[_-]?key|password)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{8,}/i.test(corpus)) errors.push('Secret-like value appears in version docs/source.');

  if (profile === 'strict') {
    if (!has(corpus, /\b(date-based|calendar|semver|semantic|v1|v2|202\d-\d\d-\d\d)\b/i)) warnings.push('Strict profile expects version format guidance.');
    if (!has(corpus, /\b(changelog|release notes|upgrade guide|migration guide)\b/i)) warnings.push('Strict profile expects changelog or upgrade guide linkage.');
    if (!has(sourceText, /\b(req\.headers|request\.headers|headers\[|getHeader|Header\(|Accept-Version|API-Version|Sunset|Deprecation)\b/i)) warnings.push('Strict profile expects source evidence for reading/writing version headers.');
    if (!has(corpus, /\b(test|contract test|compatibility test|fixture)\b/i)) warnings.push('Strict profile expects tests or fixtures for version negotiation.');
  }

  const score = Math.max(0, Math.min(100, 100 - errors.length * 20 - warnings.length * 6));
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  return { ok: errors.length === 0 && (!options.failOnWarning || warnings.length === 0), profile, grade, score, files: docs.map(f => rel(root, f)), headers, errors, warnings, notes };
}

export function formatReport(report, format = 'text') {
  if (format === 'json') return JSON.stringify(report, null, 2);
  if (format === 'markdown') return [
    '# API Version Header Doctor Report', '',
    `**Grade:** ${report.grade} (${report.score}/100)`,
    `**Files:** ${report.files.join(', ') || 'None'}`,
    `**Headers:** ${report.headers.join(', ') || 'None'}`, '',
    '## Errors', ...(report.errors.length ? report.errors : ['None']).map(x => `- ${x}`), '',
    '## Warnings', ...(report.warnings.length ? report.warnings : ['None']).map(x => `- ${x}`), '',
    '## Notes', ...(report.notes.length ? report.notes : ['None']).map(x => `- ${x}`)
  ].join('\n');
  return [
    `API Version Header Doctor: ${report.errors.length ? 'needs work' : 'ok'}`,
    `Profile: ${report.profile}`,
    `Grade: ${report.grade}`,
    `Score: ${report.score}/100`,
    `Files: ${report.files.join(', ') || 'None'}`,
    `Headers: ${report.headers.join(', ') || 'None'}`,
    `Errors: ${report.errors.length}`,
    ...report.errors.map(x => `  ✖ ${x}`),
    `Warnings: ${report.warnings.length}`,
    ...report.warnings.map(x => `  ⚠ ${x}`),
    ...report.notes.map(x => `  ℹ ${x}`)
  ].join('\n');
}
