// looksLikeJob decides whether a page on an unlisted site is one job post. It lives in the popup (a browser script),
// so the test reads its source and runs just that part.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../extension/popup.js', import.meta.url), 'utf8');
const start = src.indexOf('const JOB_CUES');
const end = src.indexOf('// Reads the page (all frames)');
const ctx = {};
vm.runInNewContext(`${src.slice(start, end)}; this.looksLikeJob = looksLikeJob;`, ctx);
const looksLikeJob = ctx.looksLikeJob;

const posting = `Senior Product Manager. About the role: you will own the roadmap. Responsibilities: lead discovery, write specs, work with engineering. Requirements: 5+ years of experience in product, strong SQL, stakeholder skills. Full-time, hybrid in Gurugram. Salary: competitive. ${'More detail about the team and the product. '.repeat(15)} Apply now.`;
const blog = `How to prepare for interviews. ${'A long article about preparing your resume and practising answers with a friend. '.repeat(12)}`;
const shop = `Add to cart. ${'Free delivery on all orders above 499 rupees with easy returns. '.repeat(15)}`;

test('a page that reads like a job description is a job', () => assert.equal(looksLikeJob({ text: posting }, 'https://careers.example.com/openings/123'), true));
test('the same text is a job even without a jobs-looking address', () => assert.equal(looksLikeJob({ text: posting }, 'https://example.com/x/9'), true));
test('structured data or selected text settles it', () => { assert.equal(looksLikeJob({ text: 'short', isJobPosting: true }), true); assert.equal(looksLikeJob({ text: 'short', selection: true }), true); });
test('an article, a shop page and a short page are not jobs', () => {
  assert.equal(looksLikeJob({ text: blog }, 'https://blog.example.com/careers-advice'), false);
  assert.equal(looksLikeJob({ text: shop }, 'https://shop.example.com/'), false);
  assert.equal(looksLikeJob({ text: 'Responsibilities requirements skills' }, ''), false);
  assert.equal(looksLikeJob(null), false);
});
