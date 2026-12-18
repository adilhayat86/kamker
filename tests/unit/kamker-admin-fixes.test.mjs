import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWorkerRate } from '../../src/lib/worker-profile-limits.ts';
import { looksLikeJobSeeker } from '../../src/lib/job-seeker-detection.ts';
import { toTemplateParameterText } from '../../src/lib/whatsapp-text.ts';

test('worker rate accepts hourly, daily and monthly pay and stores hourly', () => {
  assert.equal(parseWorkerRate('500', 'hour'), 500);
  assert.equal(parseWorkerRate('3000', 'day'), 375);
  assert.equal(parseWorkerRate('40000', 'month'), 192);
  assert.equal(parseWorkerRate('25,000', 'month'), 120);
  assert.equal(parseWorkerRate('Rs 1,500/-', 'hour'), 1500);
  assert.equal(parseWorkerRate('PKR 800', 'hour'), 800);
  assert.equal(parseWorkerRate('۵۰۰', 'hour'), 500);
  assert.equal(parseWorkerRate('٣٠٠٠', 'day'), 375);
  assert.equal(parseWorkerRate('500', 'unknown-unit'), 500);
});

test('worker rate rejects unreadable or out-of-range amounts', () => {
  for (const [value, unit] of [['', 'hour'], ['abc', 'hour'], ['10', 'hour'], ['20000', 'hour'], ['3000', 'month'], ['-500', 'hour']]) {
    assert.equal(parseWorkerRate(value, unit), null, `${value} ${unit}`);
  }
});

test('job seeker messages are spotted, real hiring requests are not', () => {
  for (const text of [
    'I need this job because I want to support my family and become independent .',
    'Looking for a job as content writer',
    'mujhe naukri chahiye',
    'Job chahiye online',
    'I am interested in this job, please hire me',
    'مجھے کام چاہیے',
  ]) assert.equal(looksLikeJobSeeker(text), true, text);
  for (const text of [
    'Need a maid today for house cleaning.',
    'Need an online tutor for my son, class 8 maths',
    'Looking for a plumber in Lahore for a bathroom job',
    'Need someone for data entry work for 2 weeks',
  ]) assert.equal(looksLikeJobSeeker(text), false, text);
});

test('WhatsApp template text is flattened to one line Meta accepts', () => {
  const out = toTemplateParameterText('New requirement:\nService: Tutors\n\tCity:    Sialkot\r\n');
  assert.equal(out, 'New requirement: | Service: Tutors | City: Sialkot');
  assert.ok(!/[\n\t]| {5,}/.test(out));
  assert.equal(toTemplateParameterText('x'.repeat(1500)).length, 1000);
});
