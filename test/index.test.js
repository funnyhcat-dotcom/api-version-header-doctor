import test from 'node:test';
import assert from 'node:assert/strict';
import { auditApiVersionHeaders, extractVersionHeaders, formatReport, walkFiles } from '../src/index.js';

test('extracts version headers', () => {
  const headers = extractVersionHeaders('API-Version Accept-Version Sunset Deprecation Accept: application/json; version=2026-06-29');
  assert.ok(headers.includes('API-Version'));
  assert.ok(headers.includes('Sunset'));
});

test('walks files', () => {
  const files = walkFiles('examples/good');
  assert.ok(files.some(f => f.endsWith('API_VERSIONING.md')));
});

test('passes strict good docs', () => {
  const report = auditApiVersionHeaders('examples/good', { profile: 'strict', failOnWarning: true });
  assert.equal(report.ok, true);
  assert.equal(report.grade, 'A');
  assert.ok(report.headers.includes('API-Version'));
});

test('fails bad docs', () => {
  const report = auditApiVersionHeaders('examples/bad', { profile: 'basic' });
  assert.equal(report.ok, false);
  assert.match(report.errors.join('\n'), /version header/);
  assert.match(report.errors.join('\n'), /examples/);
});

test('formats reports', () => {
  const report = auditApiVersionHeaders('examples/good');
  assert.doesNotThrow(() => JSON.parse(formatReport(report, 'json')));
  assert.match(formatReport(report, 'markdown'), /API Version Header Doctor Report/);
});
