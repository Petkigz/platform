import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  AGREED_EVENT, DISMISSED_KEY, OPENING_KEY,
  changedSince, noticeHref, parseNoticeAnswer, readDismissed, readOpening, stillToTell, storeDismissed, storeOpening,
  withoutSlug, SIGNUP_KEPT_MS, readSignupAgreement, storeSignupAgreement, neverAsked, notOnItsWay,
} from './policy-notice.ts';

const SRC = new URL('../', import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, SRC), 'utf8');

const row = (slug: string, versionNumber: number, acceptedAt: string | null) => ({
  slug, title: `The ${slug}`, versionNumber, effectiveAt: '2026-11-24', acceptedAt,
});
const agreed = (slug: string, versionNumber: number) => ({
  slug, title: `The ${slug}`, versionNumber, acceptedAt: '2026-10-29T08:00:00+00:00',
});

test('changed is a document agreed to before whose version in force is not agreed to', () => {
  const standing = {
    acceptanceRequired: [
      row('terms', 2, null), // agreed to version 1: changed
      row('privacy', 1, '2026-10-29T08:00:00+00:00'), // agreed to what is in force: nothing to tell
      row('teaching', 1, null), // never agreed to any version: waiting, not changed
    ],
    outstanding: 2,
    history: [agreed('terms', 1), agreed('privacy', 1)],
  };
  assert.deepEqual(changedSince(standing), [
    { slug: 'terms', title: 'The terms', version: 2, effectiveAt: '2026-11-24' },
  ]);
  // A new account owes every document and has been told of no change.
  assert.deepEqual(changedSince({ acceptanceRequired: [row('terms', 1, null), row('privacy', 1, null)], outstanding: 2, history: [] }), []);
  // Nothing owed.
  assert.deepEqual(changedSince({ acceptanceRequired: [], outstanding: 0, history: [] }), []);
});

test('an answer that is not a standing is not read as "nothing changed"', () => {
  for (const reply of [null, undefined, 'ok', 4, [], {}, { acceptanceRequired: [] }, { history: [] }, { acceptanceRequired: {}, history: [] }]) {
    assert.equal(changedSince(reply), null, JSON.stringify(reply));
  }
  // A row that is not one is left out; the rest is still said.
  const odd = {
    acceptanceRequired: [null, 'terms', { slug: '../x', versionNumber: 2, acceptedAt: null }, { slug: 'terms', versionNumber: '2', acceptedAt: null }, row('privacy', 3, null)],
    history: [null, { slug: 7 }, agreed('privacy', 2), agreed('terms', 1)],
  };
  assert.deepEqual(changedSince(odd)?.map((doc) => `${doc.slug}:${doc.version}`), ['privacy:3']);
  // No title is the slug; no day is null.
  assert.deepEqual(
    changedSince({ acceptanceRequired: [{ slug: 'terms', versionNumber: 2, acceptedAt: null }], history: [agreed('terms', 1)] }),
    [{ slug: 'terms', title: 'terms', version: 2, effectiveAt: null }],
  );
});

test('what the route answered is believed whole or not at all', () => {
  assert.deepEqual(parseNoticeAnswer({ signedIn: true, changed: [{ slug: 'terms', version: 2 }] }), [{ slug: 'terms', version: 2 }]);
  assert.deepEqual(parseNoticeAnswer({ signedIn: true, changed: [] }), []);
  // More than was asked for is dropped: the notice keeps a slug and a number.
  assert.deepEqual(parseNoticeAnswer({ signedIn: true, changed: [{ slug: 'terms', version: 2, title: 'Terms' }] }), [{ slug: 'terms', version: 2 }]);
  for (const reply of [
    null, [], 'ok', {}, { signedIn: false }, { signedIn: false, changed: [] }, { signedIn: 'true', changed: [] },
    { signedIn: true }, { signedIn: true, changed: 'none' }, { signedIn: true, changed: null },
    { signedIn: true, changed: [{ slug: 'Terms', version: 2 }] }, { signedIn: true, changed: [{ slug: 'terms', version: 0 }] },
    { signedIn: true, changed: [{ slug: 'terms', version: 2 }, null] }, { ok: false, reason: 'unconfirmed' },
  ]) {
    assert.equal(parseNoticeAnswer(reply), null, JSON.stringify(reply));
  }
});

test('an opening’s answer is kept and read back, and anything else means ask', () => {
  const items = [{ slug: 'terms', version: 2 }, { slug: 'privacy', version: 5 }];
  assert.deepEqual(readOpening(storeOpening(items)), items);
  // Asked, and nothing had changed: kept as that, so it is not asked again.
  assert.deepEqual(readOpening(storeOpening([])), []);
  for (const stored of [null, undefined, '', 'yes', '{', '{}', 'null', '[{"slug":"terms"}]', '[{"slug":"terms","version":"2"}]']) {
    assert.equal(readOpening(stored), null, String(stored));
  }
});

test('putting the notice away is for those versions, on this device', () => {
  const items = [{ slug: 'terms', version: 2 }, { slug: 'privacy', version: 5 }];
  const stored = storeDismissed([], items);
  assert.deepEqual(readDismissed(stored), ['terms:2', 'privacy:5']);
  assert.deepEqual(stillToTell(items, readDismissed(stored)), []);
  // The next change to the same document is told again.
  assert.deepEqual(stillToTell([{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 5 }], readDismissed(stored)), [{ slug: 'terms', version: 3 }]);
  // Put away twice is kept once, and the list does not grow without end.
  assert.deepEqual(readDismissed(storeDismissed(readDismissed(stored), items)), ['terms:2', 'privacy:5']);
  const many = Array.from({ length: 80 }, (_, at) => ({ slug: 'terms', version: at + 1 }));
  const kept = readDismissed(storeDismissed([], many));
  assert.equal(kept.length, 60);
  assert.equal(kept.at(-1), 'terms:80');
  for (const bad of [null, '', '{', '{}', '"terms:2"', 'null']) assert.deepEqual(readDismissed(bad), [], String(bad));
  assert.deepEqual(readDismissed('["terms:2", 4, null]'), ['terms:2']);
});

test('agreeing takes that document out, and the link goes to the one document or to the list', () => {
  const items = [{ slug: 'terms', version: 2 }, { slug: 'privacy', version: 5 }];
  assert.deepEqual(withoutSlug(items, 'terms'), [{ slug: 'privacy', version: 5 }]);
  assert.deepEqual(withoutSlug(items, 'teaching'), items);
  assert.equal(noticeHref([{ slug: 'terms', version: 2 }]), '/policies/terms');
  assert.equal(noticeHref(items), '/notifications');
  assert.notEqual(OPENING_KEY, DISMISSED_KEY);
  assert.match(AGREED_EVENT, /^ayahspring:/u);
});

test('the notice asks once an opening, only about somebody signed in, and draws nothing until there is something to tell', () => {
  const notice = read('app/_shared/policy-notice.tsx');
  // Who is signed in is the masthead's one question, shared.
  assert.match(notice, /const session = await sessionOnce\(\);\s+if \(generation !== openingGeneration\) return null;\s+if \(!session\.signedIn\) \{\s+\/\/[^\n]+\n\s+write\('session', OPENING_KEY, null\);\s+return null;/u);
  // Once for each page loaded, however many times the notice is mounted.
  assert.match(notice, /opening \?\?= \(async \(\) => \{/u);
  assert.equal(notice.split("fetch('/api/policies'").length - 1, 1);
  assert.doesNotMatch(notice, /fetch\('\/api\/session'/u);
  // An answer already kept for this opening is used, and nothing is asked.
  const kept = notice.indexOf("readOpening(read('session', OPENING_KEY))");
  const asks = notice.indexOf("fetch('/api/policies'");
  assert.ok(kept > 0 && asks > kept, 'the kept answer is looked for before the route is asked');
  // Only a whole answer is kept; a failed read is asked again on the next page.
  assert.match(notice, /if \(answer === null \|\| generation !== openingGeneration\) return null;\s+write\('session', OPENING_KEY, storeOpening\(answer\)\);/u);
  // A client-side login invalidates the signed-out opening without a full reload.
  assert.match(notice, /addEventListener\(SESSION_REFRESH_EVENT, refresh\)/u);
  assert.match(notice, /openingOnce\(refresh\)/u);
  // No timer and nothing that listens for the page being looked at again.
  assert.doesNotMatch(notice, /setInterval|setTimeout|visibilitychange|addEventListener\('focus'/u);
  assert.match(notice, /if \(items\.length === 0\) return null;/u);
  // The announcement is a native modal, and both reading and Escape can close it.
  assert.match(notice, /<dialog[\s\S]*aria-labelledby="policy-notice-title"/u);
  assert.match(notice, /dialog\.showModal\(\)/u);
  assert.match(notice, /onCancel=\{\(event\) => \{\s+event\.preventDefault\(\);\s+dismiss\(\);/u);
  assert.match(notice, /data-policy-notice-open onClick=\{closeForReading\}/u);
  assert.match(notice, /const dismiss = \(\) => \{\s+write\('local', DISMISSED_KEY/u);
  // Hiding or reading the notice acknowledges it only; it never writes agreement.
  assert.doesNotMatch(notice, /method: 'POST'|supabase/u);

  const once = read('app/_shared/session-once.ts');
  assert.equal(once.split("fetch('/api/session'").length - 1, 1);
  assert.match(once, /asked \?\?=/u);
  assert.match(once, /asked = null;[\s\S]*dispatchEvent\(new Event\(SESSION_REFRESH_EVENT\)\)/u);
  const masthead = read('app/_shared/masthead-actions.tsx');
  assert.doesNotMatch(masthead, /fetch\(/u);
  assert.match(masthead, /sessionOnce\(\)/u);
  assert.match(masthead, /addEventListener\(SESSION_REFRESH_EVENT, update\)/u);
  const signIn = read('app/(auth)/sign-in/sign-in-form.tsx');
  assert.equal(signIn.split('void refreshSessionOnce()').length - 1, 2, 'password and phone logins refresh the shared session');

  // The layout stays as it was for everyone: it reads no account.
  const layout = read('app/layout.tsx');
  assert.doesNotMatch(layout, /supabase|getUser|my_policy_standing/u);
  assert.match(layout, /<\/main>\s+\{\/\*[^*]+\*\/\}\s+<PolicyNotice/u);
  assert.match(layout, /const policyShown = languageShownFor\(code, 'policy'\);/u);

  // The button tells the notice when an agreement was recorded, and only then.
  const button = read('app/policies/[slug]/accept-policy.tsx');
  assert.match(button, /setTold\([^\n]+\n(?:\s+\/\/[^\n]*\n)+\s+window\.dispatchEvent\(new CustomEvent\(AGREED_EVENT, \{ detail: slug \}\)\);/u);

  // The notifications page lists them from the same reading.
  const page = read('app/notifications/page.tsx');
  assert.match(page, /supabase\.rpc\('my_policy_standing'\)/u);
  assert.match(page, /changedSince\(standingReply\.data\)/u);
  assert.match(page, /data-changed-policy=\{doc\.slug\}/u);
});

test('what was ticked at sign-up is kept for an hour, whole or not at all', () => {
  const now = Date.UTC(2026, 10, 26, 12, 0, 0);
  const items = [{ slug: 'terms', version: 1 }, { slug: 'privacy', version: 2 }];
  const kept = storeSignupAgreement(items, now);
  assert.deepEqual(readSignupAgreement(kept, now), items);
  assert.deepEqual(readSignupAgreement(kept, now + SIGNUP_KEPT_MS), items);
  // Past the hour it is nobody's agreement: a tick left on a shared computer.
  assert.equal(readSignupAgreement(kept, now + SIGNUP_KEPT_MS + 1), null);
  // A time that has not happened yet is not believed.
  assert.equal(readSignupAgreement(kept, now - 1), null);
  // Only the slug and the version are kept, whatever else was passed.
  const more = storeSignupAgreement([{ slug: 'terms', version: 1, title: 'Terms of use' } as never], now);
  assert.deepEqual(JSON.parse(more).items, [{ slug: 'terms', version: 1 }]);
  for (const bad of [
    null, '', 'not json', '[]', 'null', '{}',
    JSON.stringify({ at: now }),
    JSON.stringify({ at: now, items: [] }),
    JSON.stringify({ at: String(now), items }),
    JSON.stringify({ at: now, items: [{ slug: 'terms' }] }),
    JSON.stringify({ at: now, items: [{ slug: '../admin', version: 1 }] }),
    JSON.stringify({ at: now, items: [{ slug: 'terms', version: 0 }] }),
    JSON.stringify({ at: now, items: [items[0], null] }),
    JSON.stringify({ at: now, items: Array.from({ length: 11 }, () => items[0]) }),
  ]) {
    assert.equal(readSignupAgreement(bad, now), null, String(bad));
  }
});

// An account made by "Continue with Google" on the sign-in page ticked no box:
// there is none there, and Google makes the account on the way back. It owed
// every document and was told so only if it happened to open its account page.
test('an account that has agreed to nothing is asked, and one that has agreed to anything is not', () => {
  const fresh = { acceptanceRequired: [row('terms', 3, null), row('privacy', 2, null)], outstanding: 2, history: [] };
  assert.deepEqual(neverAsked(fresh), [{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 2 }]);
  // Agreed to one of them, at any version: this account has been asked. What
  // is left is waiting (its account page) or changed (the other notice).
  assert.deepEqual(neverAsked({ ...fresh, history: [agreed('terms', 1)] }), []);
  assert.deepEqual(neverAsked({ acceptanceRequired: [row('terms', 3, '2026-10-29T08:00:00+00:00')], outstanding: 0, history: [agreed('terms', 3)] }), []);
  // Nothing is in force that asks for agreement: nothing to ask.
  assert.deepEqual(neverAsked({ acceptanceRequired: [], outstanding: 0, history: [] }), []);
  // A row that is not one is left out; a reply that is not a standing is not "nothing owed".
  assert.deepEqual(neverAsked({ acceptanceRequired: [null, { slug: '../x', versionNumber: 1, acceptedAt: null }, row('terms', 3, null)], history: [] }), [{ slug: 'terms', version: 3 }]);
  for (const reply of [null, undefined, 'ok', [], {}, { acceptanceRequired: [] }, { history: [] }]) assert.equal(neverAsked(reply), null, JSON.stringify(reply));
  // Never both: an account is told of a change only after it agreed to something.
  for (const standing of [fresh, { ...fresh, history: [agreed('terms', 1)] }]) {
    assert.ok(neverAsked(standing)!.length === 0 || changedSince(standing)!.length === 0);
  }
});

test('the notice is told which it is, keeps that for the opening, and sends the reader to where the box is', () => {
  const asked = parseNoticeAnswer({ signedIn: true, changed: [], waiting: [{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 2 }] });
  assert.deepEqual(asked, [{ slug: 'terms', version: 3, first: true }, { slug: 'privacy', version: 2, first: true }]);
  // A route that does not say is one where nobody is waiting.
  assert.deepEqual(parseNoticeAnswer({ signedIn: true, changed: [{ slug: 'terms', version: 2 }] }), [{ slug: 'terms', version: 2 }]);
  // Half an answer is none.
  for (const waiting of ['none', {}, [null], [{ slug: 'Terms', version: 1 }], [{ slug: 'terms' }]]) {
    assert.equal(parseNoticeAnswer({ signedIn: true, changed: [], waiting }), null, JSON.stringify(waiting));
  }
  // Kept for the opening as it was told, and read back the same.
  assert.deepEqual(readOpening(storeOpening(asked!)), asked);
  assert.deepEqual(readOpening(storeOpening([{ slug: 'terms', version: 2 }])), [{ slug: 'terms', version: 2 }]);
  // One document: its own page, which has the button. Several: the account page, which lists them.
  assert.equal(noticeHref([{ slug: 'terms', version: 3, first: true }]), '/policies/terms');
  assert.equal(noticeHref(asked!), '/account');
  assert.equal(noticeHref([{ slug: 'terms', version: 2 }, { slug: 'privacy', version: 5 }]), '/notifications');
  // Put away and agreed to like any other.
  assert.deepEqual(stillToTell(asked!, readDismissed(storeDismissed([], asked!))), []);
  assert.deepEqual(withoutSlug(asked!, 'terms'), [{ slug: 'privacy', version: 2, first: true }]);
});

test('somebody who ticked the box at sign-up is not asked while that agreement is on its way', () => {
  const asked = [{ slug: 'terms', version: 3, first: true as const }, { slug: 'privacy', version: 2, first: true as const }];
  const now = Date.UTC(2026, 10, 27, 9);
  const ticked = storeSignupAgreement([{ slug: 'terms', version: 3 }, { slug: 'privacy', version: 2 }], now);
  // Being recorded by the layout on this same page: not asked a second time.
  assert.deepEqual(notOnItsWay(asked, ticked, now + 1000), []);
  // Nothing ticked, or ticked more than an hour ago: asked.
  assert.deepEqual(notOnItsWay(asked, null, now), asked);
  assert.deepEqual(notOnItsWay(asked, ticked, now + SIGNUP_KEPT_MS + 1), asked);
  assert.deepEqual(notOnItsWay(asked, '{', now), asked);
  // A change is told whatever was ticked.
  assert.deepEqual(notOnItsWay([{ slug: 'terms', version: 4 }], ticked, now), [{ slug: 'terms', version: 4 }]);

  const notice = read('app/_shared/policy-notice.tsx');
  assert.match(notice, /notOnItsWay\(/u);
  // An agreement recorded before the answer arrived is not asked for after it.
  assert.match(notice, /agreedHere\.add\(slug\)/u);
  assert.match(notice, /agreedHere\.has\(/u);
  // Its own sentence and its own way on: nobody is told a document "changed" that they never saw.
  assert.match(notice, /asking \? words\.waiting : words\.changed/u);
  assert.match(notice, /asking \? words\.agree : words\.open/u);
  const layout = read('app/layout.tsx');
  assert.match(layout, /waiting: policyWords\('policy\.waitingCount'\)/u);
  assert.match(layout, /agree: policyWords\('policy\.agreeTitle'\)/u);
  const route = read('app/api/policies/route.ts');
  assert.match(route, /neverAsked\(standing\.data\)/u);
  assert.match(route, /waiting: waiting\.map\(/u);
});
