// Real Next /institution/claim and /institution/seats pages, the
// /api/institution/claim route and the two writes of /api/institution an
// administrator makes at the desk (making codes, withdrawing one), against an
// entirely synthetic loopback Auth/REST API. This is not evidence about
// hosted Supabase, JWT validation, RLS, or the rules inside
// claim_institution_seat(), my_institution_seats(),
// issue_institution_seat_codes() or void_institution_seat_code(): the
// stand-in answers whatever it is asked, and refuses only when this script
// tells it to. The SQLSTATE beside each refusal is typed here from the
// migration, not read from a database. No real school, code or learner
// is in it; every name, course and code here is invented, and no code is
// ever used on a real database.
//
// What it does show: the page a school's code is typed into, for an account
// with nobody else on it and for one with a child and another adult, in
// English, in Arabic and in English for a language held for review; that
// nobody is chosen for the reader; that a list of learners that could not be
// read is said as that at status 200 with no form drawn; what the page says
// the school sees and can do; the page of what an institution bought for a
// member, for an administrator and when it could not be read; that what an
// administrator works with is drawn for nobody else and is in the reader's
// language, with every day and moment written in UTC by a server whose own
// clock is set elsewhere; the name and status the route gives each refusal;
// that only the hash of a code reaches the database and only a title comes
// back; that codes are made by the route, reach the database as fingerprints
// and come back once; what the desk says and does in a browser for every
// answer, for no answer and for no connection; and that the database's own
// sentences reach nobody. The expected sentences are typed
// here rather than imported, so this fails if a catalogue changes without
// anybody looking at the page.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = { id: '0ca318e2-8b44-4a64-9b58-2af31ab941c7', aud: 'authenticated', role: 'authenticated', email: 'probe@synthetic.example', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, role: 'authenticated', exp })}.fake`;
const session = { access_token: token, refresh_token: 'fake-refresh', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
const cookie = `sb-127-auth-token=base64-${encode(session)}`;

// A sentence only the database would write. It must reach no reader.
const DATABASE_SENTENCE = 'SYNTHETIC-DATABASE permission denied for table institution_seat_codes';
const INSTITUTION = '5b8f6b0e-6b56-4f0a-9d5e-1c9a52a0c001';
const ORDER = '6c9f7c1f-7c67-4a1b-8e6f-2d0b63b1d002';
const OWN = '1ca318e2-8b44-4a64-9b58-2af31ab941c7';
const CHILD = '7d1f2a30-1111-4222-8333-444455556666';
const SPOUSE = '9e2a3b41-aaaa-4bbb-8ccc-ddddeeeeffff';
const K1 = 'a1000000-0000-4000-8000-000000000001';
const K2 = 'a1000000-0000-4000-8000-000000000002';
const K3 = 'a1000000-0000-4000-8000-000000000003';
const K4 = 'a1000000-0000-4000-8000-000000000004';
// Ten characters of the alphabet a code is made from. It opens nothing.
const CODE = 'ABCDEFGHJK';
const HASH = createHash('sha256').update(CODE).digest('hex');
const LONG_TITLE = 'Synthetic-course-with-a-very-long-title-that-has-no-place-to-break-and-would-widen-a-narrow-screen';

const ALONE = [{ id: OWN, display_name: 'Synthetic Parent', learner_type: 'adult', linked_user_id: user.id }];
const FAMILY = [
  ...ALONE,
  { id: CHILD, display_name: 'Synthetic Child', learner_type: 'child', linked_user_id: null },
  { id: SPOUSE, display_name: 'Synthetic Spouse', learner_type: 'adult', linked_user_id: SPOUSE },
];
const NOBODY_BOUGHT = { seats: 0, claimed: 0, unissued: 0 };
const outside = { enabled: true, joined: false, isAdmin: false, orders: [], totals: NOBODY_BOUGHT };
const member = (enabled = true) => ({ enabled, joined: true, isAdmin: false, orders: [], totals: NOBODY_BOUGHT });
const admin = (enabled = true) => ({
  enabled, joined: true, isAdmin: true, institutionId: INSTITUTION,
  orders: [{
    orderId: ORDER, courseId: 'c-1', courseTitle: LONG_TITLE, versionNumber: 3, seats: 30, issued: 10, claimed: 3, voided: 1, remaining: 20,
    unitPriceMinor: 150000, currency: 'UGX', invoiceReference: 'SYNTHETIC-INVOICE-0001', purchasedOn: '2026-11-02', note: 'Synthetic note about the order',
    codes: [
      // 21:30 UTC is the next day in Kolkata, where the server's clock is set below.
      { id: K1, tail: '4F2A', issuedAt: '2026-11-03T08:00:00+00:00', claimed: true, claimedAt: '2026-11-04T21:30:00+00:00', voided: false, voidedReason: null },
      { id: K2, tail: '9XQZ', issuedAt: '2026-11-03T08:00:00+00:00', claimed: false, claimedAt: null, voided: false, voidedReason: null },
      { id: K3, tail: '7MNP', issuedAt: '2026-11-03T08:00:00+00:00', claimed: false, claimedAt: null, voided: true, voidedReason: 'Synthetic reason' },
      { id: K4, tail: '2WVU', issuedAt: '2026-11-03T08:00:00+00:00', claimed: true, claimedAt: '2026-11-05T10:15:00+00:00', voided: true, voidedReason: 'سبب مصطنع' },
    ],
  }],
  totals: { seats: 30, claimed: 3, unissued: 20 },
});
const CLAIMED = { courseId: 'c-1', courseTitle: 'Synthetic Tajwid', courseSlug: 'synthetic-tajwid', versionNumber: 3, learnerProfileId: CHILD, orderId: ORDER };

const fresh = () => ({
  // What the learner list answers.
  learners: FAMILY,
  // What my_institution_seats() answers.
  seats: member(),
  // Paths that answer with a database error.
  broken: new Set(),
  // What claim_institution_seat() answers: 'ok', an object to answer with, or [status, body].
  claim: 'ok',
  // What issue_institution_seat_codes() answers: 'ok', an object, [status, body], or 'hangup' (the connection is dropped).
  issue: 'ok',
  // What void_institution_seat_code() answers, the same way.
  void: 'ok',
  // How long it takes.
  delay: 0,
});
let state = fresh();

const calls = [];
const fake = createServer(async (req, res) => {
  res.setHeader('content-type', 'application/json');
  let body = ''; for await (const chunk of req) body += chunk;
  if (req.url === '/auth/v1/user') {
    if (req.headers.authorization !== `Bearer ${token}`) { res.writeHead(401); res.end('{"message":"not authenticated"}'); return; }
    res.end(JSON.stringify(user)); return;
  }
  const signedIn = req.headers.authorization === `Bearer ${token}`;
  if (!req.url?.startsWith('/rest/v1/')) { res.writeHead(401); res.end('{}'); return; }
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const payload = body ? JSON.parse(body) : null;
  calls.push({ method: req.method, path, payload, query: url.search, signedIn, raw: body });
  const send = (value) => res.end(JSON.stringify(value));
  if (state.broken.has(path)) { res.writeHead(500); send({ code: 'XX000', message: DATABASE_SENTENCE }); return; }
  if (path === '/rest/v1/rpc/setting_bool') { send(false); return; }
  if (!signedIn) { res.writeHead(401); res.end('{}'); return; }
  if (path === '/rest/v1/learner_profiles') send(state.learners);
  else if (path === '/rest/v1/rpc/my_institution_seats') send(state.seats);
  else if (path === '/rest/v1/rpc/claim_institution_seat') {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    if (state.claim === 'ok') send(CLAIMED);
    else if (Array.isArray(state.claim)) { res.writeHead(state.claim[0]); send(state.claim[1]); }
    else send(state.claim);
  }
  else if (path === '/rest/v1/rpc/issue_institution_seat_codes' || path === '/rest/v1/rpc/void_institution_seat_code') {
    if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
    const issuing = path.endsWith('issue_institution_seat_codes');
    const say = issuing ? state.issue : state.void;
    if (say === 'hangup') { res.destroy(); return; }
    if (say === 'ok') send(issuing ? { issued: payload.p_codes.length, total: 10 + payload.p_codes.length, seats: 30, SYNTHETIC: 'SYNTHETIC-DATABASE detail nobody asked for' } : { voided: true, alreadyVoided: false, entitlementRevoked: false });
    else if (Array.isArray(say) && typeof say[0] === 'number') { res.writeHead(say[0]); send(say[1]); }
    else send(say);
  }
  else if (path === '/rest/v1/rpc/notification_badge') send(0);
  else if (path === '/rest/v1/rpc/has_role') send(false);
  else if (path.startsWith('/rest/v1/rpc/')) send({});
  else send([]);
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));
const root = resolve(import.meta.dirname, '..');
const rpcs = (name) => calls.filter((c) => c.path === `/rest/v1/rpc/${name}`);
const refusal = (status, code, message) => [status, { code, message, details: null, hint: null }];
const noAnswer = [503, { message: 'SYNTHETIC-DATABASE upstream connect error' }];

const reservation = createServer(); await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
const port = reservation.address().port; await new Promise((r) => reservation.close(r));
const next = spawn(process.execPath, [resolve(root, 'node_modules/next/dist/bin/next'), 'dev', '-H', '0.0.0.0', '-p', String(port)], {
  cwd: resolve(root, 'web'), detached: true,
  env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NEXT_TELEMETRY_DISABLED: '1', TZ: 'Asia/Kolkata', NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fake.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
const seen = { logs: '' };
const origin = `http://localhost:${port}`;

// The page itself: what is inside <main>, without the scripts Next adds, the
// comments React puts between two pieces of text, or the entity it writes an
// apostrophe as.
const inner = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"');
const has = (html, sentences, what) => { for (const sentence of sentences) assert.ok(html.includes(sentence), `${what} lacks "${sentence}"\n${html.slice(0, 9000)}`); };
const hasNot = (html, sentences, what) => { for (const sentence of sentences) assert.ok(!html.includes(sentence), `${what} still says "${sentence}"`); };
// What the database calls things. None of it is a sentence.
const STORED = ['SYNTHETIC-DATABASE', 'institution:', 'code_used', 'code_voided', 'not_your_learner', 'already_enrolled', 'seats_closed', '>adult<', '>child<', INSTITUTION, HASH];
// English a translated page must not hold. Names, titles and codes here all begin "Synthetic" or are Latin letters.
const ENGLISH_ONLY = ['Use a code', 'Type the code', 'The school', 'Your code', 'Ten letters', 'Who is this', 'One code', 'Myself', 'This course', 'could not be read', 'Use this code', 'My learning', 'Catalogue', 'Account settings', 'Institutions', 'Choose a learner', '(child)', 'Courses the', 'Codes from schools', 'Only the', 'You are a member', 'Your institution', 'Seats', 'Claim'];
// What only an administrator is shown.
const ADMIN_ONLY = ['data-inst-admin', 'data-seat-', 'Codes bought', 'has not bought', 'A code is one learner', 'Make the codes', 'How a school buys codes', 'SYNTHETIC-INVOICE', '4F2A', LONG_TITLE, 'Withdraw', 'privacy@'];
// English an administrator's page in another language must not hold either.
const DESK_ENGLISH = ['Codes ', ' codes', 'Invoice', 'Version', 'Bought on', 'Made:', 'Used', 'Withdraw', 'Cancel', 'Not used', 'Untitled', 'How a school', 'No payment', 'Why ', ' seats ', 'Seat '];

const EN = {
  title: 'Use a code from a school',
  lede: 'Type the code the school gave you. It works once. It adds a course for the learner you choose, and you pay nothing.',
  sees: 'The school sees which of its codes have been used and when. It is not shown the learner’s name. If the school kept a note of who was given each code, it can tell that yours was used.',
  withdraw: 'The school can withdraw a code later. If it withdraws one that was used, the learner can no longer open the course. The work already done is kept.',
  help: 'Ten letters and numbers, on the letter or card from the school. Small letters and the dash do not matter. A code never has the letters I, L or O, and never a zero or a one.',
  forMe: 'This course will be added for you.',
  whoNote: 'One code is for one learner. Once it is used for one learner, it cannot be used for another.',
  unread: 'The learners on your account could not be read just now, so the code cannot be used here yet. Nothing was used. Try again in a moment.',
  seatsTitle: 'Courses the institution bought',
  seatsUnread: 'What your institution bought could not be read just now. This does not mean it bought nothing. Try again in a moment.',
  seatsOff: 'Codes from schools are switched off at the moment. Until they are switched on again, nothing new can be bought, no code can be given out and no code can be used. Courses already added by a code are not taken away.',
  memberTitle: 'Only the institution’s administrators see this page',
  memberBody: 'You are a member of this institution and not one of its administrators, so the courses it bought are not listed for you. If you were given a code, it is used on another page.',
};
const AR = {
  title: 'استخدام رمز من مدرسة',
  lede: 'اكتب الرمز الذي أعطتك إياه المدرسة. يعمل مرة واحدة. يضيف دورة للمتعلّم الذي تختاره، ولا تدفع شيئًا.',
  sees: 'ترى المدرسة أيّ رموزها استُخدم ومتى. لا يُعرض عليها اسم المتعلّم. إذا احتفظت المدرسة بسجلّ لمن أُعطي كل رمز، فبإمكانها أن تعرف أن رمزك استُخدم.',
  withdraw: 'يمكن للمدرسة أن تسحب رمزًا لاحقًا. إذا سحبت رمزًا استُخدم، لا يستطيع المتعلّم فتح الدورة بعد ذلك. يبقى العمل الذي أُنجز محفوظًا.',
  code: 'رمزك',
  help: 'عشرة أحرف وأرقام، على الرسالة أو البطاقة من المدرسة. الأحرف الصغيرة والشرطة لا تهمّ. لا يحتوي الرمز أبدًا على الأحرف I أو L أو O، ولا على صفر أو واحد.',
  who: 'لمن هذه الدورة؟',
  whoNote: 'الرمز الواحد لمتعلّم واحد. إذا استُخدم لمتعلّم، لا يمكن استخدامه لآخر.',
  choose: 'اختر متعلّمًا',
  me: 'لي أنا',
  forMe: 'ستُضاف هذه الدورة لك.',
  unread: 'تعذّرت قراءة المتعلّمين في حسابك الآن، لذا لا يمكن استخدام الرمز هنا بعد. لم يُستخدم شيء. حاول مرة أخرى بعد قليل.',
  submit: 'استخدم هذا الرمز',
  working: 'جارٍ العمل…',
  doneWhere: 'ستجدها في صفحة التعلّم.',
  learning: 'تعلّمي',
  another: 'استخدم رمزًا آخر',
  unsure: 'لم نتمكّن من التأكّد من أن الرمز استُخدم. انظر في صفحة التعلّم قبل أن تحاول مرة أخرى.',
  failed: 'تعذّر تنفيذ ذلك. لم يتغيّر شيء.',
  signedOut: 'لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.',
  unknown: 'ليس لدينا رمز كهذا. راجعه على ما أعطتك المدرسة. لم يُستخدم شيء.',
  used: 'استُخدم هذا الرمز من قبل، والرمز يعمل مرة واحدة. إذا استخدمته أنت، فالدورة في صفحة التعلّم. وإن لم تستخدمه، فاطلب من المدرسة رمزًا آخر.',
  voided: 'سحبت المدرسة هذا الرمز. اطلب من المدرسة رمزًا غيره.',
  courseGone: 'الدورة التي يخصّها هذا الرمز لا يمكن الانضمام إليها الآن. لم يُستخدم الرمز، فيمكنك تجربته لاحقًا.',
  notYours: 'لا يمكنك استخدام رمز لهذا المتعلّم. لم يُستخدم الرمز.',
  already: 'هذا المتعلّم مسجّل من قبل في الدورة التي يخصّها هذا الرمز. لم يُستخدم الرمز، فيمكن استخدامه لمتعلّم آخر.',
  closed: 'لا يمكن استخدام رموز المدارس الآن. لم يُستخدم الرمز. حاول لاحقًا.',
  seatsTitle: 'الدورات التي اشترتها المؤسسة',
  seatsUnread: 'تعذّرت قراءة ما اشترته مؤسستك الآن. هذا لا يعني أنها لم تشترِ شيئًا. حاول مرة أخرى بعد قليل.',
  seatsOff: 'رموز المدارس موقوفة الآن. إلى أن تُشغَّل من جديد، لا يمكن شراء شيء جديد ولا إعطاء رمز ولا استخدام رمز. الدورات التي أُضيفت برمز من قبل لا تُسحب.',
  memberTitle: 'مسؤولو المؤسسة وحدهم يرون هذه الصفحة',
  memberBody: 'أنت عضو في هذه المؤسسة ولست من مسؤوليها، لذا لا تُعرض عليك الدورات التي اشترتها. إذا أُعطيت رمزًا، فهو يُستخدم في صفحة أخرى.',
  useCode: 'استخدم رمزًا',
};
// What the desk says, typed here from the catalogue as it stood on 2026-11-28.
const SEAT_EN = {
  what: 'A code is one learner on one version of one course. The school buys a number of codes, makes them on this page and gives one to each learner, and whoever uses a code gets the course. The school sees which of its codes were used and when. It is never shown the learner or a name. A school that kept a note of who was given each code can tell whose was used.',
  empty: 'Your institution has not bought any codes yet. When it does, the order is listed here and you make the codes on this page.',
  tBought: 'Codes bought: {count}',
  tUsed: 'Codes in use: {count}',
  tLeft: 'Codes still to make: {count}',
  oVersion: 'Version {number}',
  oInvoice: 'Invoice: {reference}',
  oRecorded: 'Bought on: {day}',
  oMade: 'Codes made: {count}',
  oUsed: 'Codes used: {count}',
  oWithdrawn: 'Codes withdrawn: {count}',
  iLabel: 'How many codes to make now?',
  iHelp: 'You can make them a few at a time: one class now, the rest later. No more than {max} at once. The codes are shown once, as soon as they are made.',
  iDo: 'Make the codes',
  iDoing: 'Making the codes…',
  iAll: 'Every code on this order has been made.',
  nTitle: 'The new codes',
  nOnce: 'This is the only time these codes are shown.',
  nBody: 'Only a fingerprint of each code is kept, so nobody can read one back, the people who run this site included. Print them, copy them or write them down before you leave this page.',
  nLost: 'A code that is lost cannot be shown again and cannot be made again. Withdraw it in the list below so that nobody who finds it can use it, and write to us.',
  nLocked: 'Until these codes are hidden nothing else on this page can be done, and the numbers and the list below do not count them yet.',
  nCopy: 'Copy all',
  nCopied: 'Copied',
  nCopyFailed: 'The codes could not be copied. Select them and copy them by hand.',
  nPrint: 'Print this page',
  nHide: 'I have kept them. Hide them.',
  nTail: 'Each code works once. Its last four characters stay on this page, so when somebody asks about the code ending {tail}, you can find it in the list below.',
  cTitle: 'Codes made so far',
  cUnused: 'Not used yet',
  cUsed: 'Used',
  cWithdrawn: 'Withdrawn',
  cWithdrawnUsed: 'Withdrawn after it was used',
  cMade: 'Made: {when}',
  cUsedOn: 'Used: {when}',
  cWhy: 'Why it was withdrawn:',
  wOpen: 'Withdraw this code',
  wLabel: 'Why is this code being withdrawn?',
  wUnused: 'The code will stop working. Nothing else changes.',
  wUsed: 'This code has been used. Withdrawing it takes the course away from the learner who used it. The work they have already done is kept.',
  wKept: 'The reason is kept and shown on this page. A withdrawn code is not replaced: no new code is made in its place.',
  wDo: 'Withdraw',
  wCancel: 'Cancel',
  wDone: 'The code was withdrawn.',
  wDoneUsed: 'The code was withdrawn, and the learner who used it can no longer open the course.',
  wAlready: 'This code had already been withdrawn. Nothing was changed.',
  bTitle: 'How a school buys codes',
  bBody: 'No payment is taken on this site. A school pays by bank transfer or against an invoice, and a member of our staff records the order here with the invoice’s reference. Nothing on this page charges anybody, and nothing on it can give money back.',
  bHow: 'To buy codes, write to {address} and say which course, how many learners and how the school will pay. When the order has been recorded, it is listed on this page.',
  eSignedOut: 'You are signed out. Sign in and try again.',
  eNotAdmin: 'Only an administrator of this institution can do that. Nothing was changed.',
  eClosed: 'Codes from schools are switched off at the moment. Nothing was changed.',
  eOrderGone: 'That order could not be found. No code was made.',
  eCodeGone: 'That code could not be found. Nothing was changed.',
  eNotEnough: 'This order does not have that many codes left to make. No code was made. Look at the number above and try again.',
  eCount: 'Type a whole number from {min} to {max}.',
  eReason: 'Write why. The reason is kept with the code.',
  eRefused: 'That could not be done. Nothing was changed.',
  eUnsureIssue: 'We do not know whether the codes were made. Look at the list on this page before you try again. If it holds codes you were never shown, they were made and cannot be shown: withdraw them and write to us.',
  eUnsureVoid: 'We could not confirm that the code was withdrawn. Look at the list on this page before you try again.',
};
const SEAT_AR = {
  what: 'الرمز الواحد متعلّم واحد لإصدار واحد من دورة واحدة. تشتري المدرسة عددًا من الرموز، وتُنشئها في هذه الصفحة وتعطي كل متعلّم رمزًا، ومن يستخدم رمزًا يحصل على الدورة. ترى المدرسة أيّ رموزها استُخدم ومتى. لا يُعرض عليها المتعلّم ولا أي اسم أبدًا. والمدرسة التي احتفظت بسجلّ لمن أُعطي كل رمز تستطيع أن تعرف رمز مَن استُخدم.',
  empty: 'لم تشترِ مؤسستك أي رموز بعد. حين تشتري، يظهر الطلب هنا وتُنشئ الرموز في هذه الصفحة.',
  tBought: 'الرموز المشتراة: {count}',
  tUsed: 'الرموز المستخدمة حاليًا: {count}',
  tLeft: 'الرموز التي لم تُنشأ بعد: {count}',
  oVersion: 'الإصدار {number}',
  oInvoice: 'الفاتورة: {reference}',
  oRecorded: 'تاريخ الشراء: {day}',
  oMade: 'الرموز المُنشأة: {count}',
  oUsed: 'الرموز التي استُخدمت: {count}',
  oWithdrawn: 'الرموز المسحوبة: {count}',
  iLabel: 'كم رمزًا تُنشئ الآن؟',
  iHelp: 'يمكنك إنشاؤها على دفعات: صف الآن والبقية لاحقًا. لا أكثر من {max} في المرة الواحدة. تُعرض الرموز مرة واحدة، فور إنشائها.',
  iDo: 'أنشئ الرموز',
  iDoing: 'جارٍ إنشاء الرموز…',
  iAll: 'أُنشئت كل رموز هذا الطلب.',
  nTitle: 'الرموز الجديدة',
  nOnce: 'هذه هي المرة الوحيدة التي تُعرض فيها هذه الرموز.',
  nBody: 'لا تُحفظ من كل رمز إلا بصمته، فلا يستطيع أحد قراءته من جديد، ولا حتى من يديرون هذا الموقع. اطبعها أو انسخها أو دوّنها قبل أن تغادر هذه الصفحة.',
  nLost: 'الرمز الذي يضيع لا يمكن عرضه ثانية ولا إنشاؤه ثانية. اسحبه من القائمة أدناه حتى لا يستخدمه من يجده، واكتب إلينا.',
  nLocked: 'إلى أن تُخفى هذه الرموز لا يمكن فعل شيء آخر في هذه الصفحة، والأرقام والقائمة أدناه لا تحسبها بعد.',
  nCopy: 'انسخ الكل',
  nCopied: 'تم النسخ',
  nCopyFailed: 'تعذّر نسخ الرموز. حدّدها وانسخها يدويًا.',
  nPrint: 'اطبع هذه الصفحة',
  nHide: 'احتفظتُ بها. أخفِها.',
  nTail: 'كل رمز يعمل مرة واحدة. تبقى أحرفه الأربعة الأخيرة في هذه الصفحة، فإذا سأل أحد عن الرمز المنتهي بـ {tail} وجدته في القائمة أدناه.',
  cTitle: 'الرموز المُنشأة حتى الآن',
  cUnused: 'لم يُستخدم بعد',
  cUsed: 'استُخدم',
  cWithdrawn: 'مسحوب',
  cWithdrawnUsed: 'سُحب بعد أن استُخدم',
  cMade: 'أُنشئ في: {when}',
  cUsedOn: 'استُخدم في: {when}',
  cWhy: 'سبب سحبه:',
  wOpen: 'اسحب هذا الرمز',
  wLabel: 'لماذا يُسحب هذا الرمز؟',
  wUnused: 'سيتوقف الرمز عن العمل. لا يتغيّر شيء آخر.',
  wUsed: 'هذا الرمز استُخدم. سحبه ينزع الدورة من المتعلّم الذي استخدمه. يبقى العمل الذي أنجزه محفوظًا.',
  wKept: 'يُحفظ السبب ويُعرض في هذه الصفحة. الرمز المسحوب لا يُعوَّض: لا يُنشأ رمز جديد مكانه.',
  wDo: 'اسحب',
  wCancel: 'إلغاء',
  wDone: 'سُحب الرمز.',
  wDoneUsed: 'سُحب الرمز، ولم يعد المتعلّم الذي استخدمه يستطيع فتح الدورة.',
  wAlready: 'كان هذا الرمز قد سُحب من قبل. لم يتغيّر شيء.',
  bTitle: 'كيف تشتري المدرسة الرموز',
  bBody: 'لا يُؤخذ أي دفع في هذا الموقع. تدفع المدرسة بتحويل مصرفي أو مقابل فاتورة، ويسجّل أحد أفراد فريق العمل الطلب هنا مع مرجع الفاتورة. لا شيء في هذه الصفحة يخصم مالًا من أحد، ولا شيء فيها يستطيع ردّ مال.',
  bHow: 'لشراء رموز، اكتب إلى {address} واذكر الدورة وعدد المتعلّمين وكيف ستدفع المدرسة. حين يُسجَّل الطلب، يظهر في هذه الصفحة.',
  eSignedOut: 'لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.',
  eNotAdmin: 'لا يستطيع فعل ذلك إلا مسؤول في هذه المؤسسة. لم يتغيّر شيء.',
  eClosed: 'رموز المدارس موقوفة الآن. لم يتغيّر شيء.',
  eOrderGone: 'تعذّر العثور على ذلك الطلب. لم يُنشأ أي رمز.',
  eCodeGone: 'تعذّر العثور على ذلك الرمز. لم يتغيّر شيء.',
  eNotEnough: 'لم يبقَ في هذا الطلب هذا العدد من الرموز لإنشائه. لم يُنشأ أي رمز. انظر إلى العدد أعلاه وحاول مرة أخرى.',
  eCount: 'اكتب عددًا صحيحًا من {min} إلى {max}.',
  eReason: 'اكتب السبب. يُحفظ السبب مع الرمز.',
  eRefused: 'تعذّر تنفيذ ذلك. لم يتغيّر شيء.',
  eUnsureIssue: 'لا نعلم هل أُنشئت الرموز. انظر في القائمة في هذه الصفحة قبل أن تحاول مرة أخرى. إن كان فيها رموز لم تُعرض عليك قط، فقد أُنشئت ولا يمكن عرضها: اسحبها واكتب إلينا.',
  eUnsureVoid: 'لم نتمكّن من التأكّد من أن الرمز سُحب. انظر في القائمة في هذه الصفحة قبل أن تحاول مرة أخرى.',
};
const fill = (text, parts) => text.replace(/\{([a-zA-Z]+)\}/g, (gap, name) => (name in parts ? String(parts[name]) : gap));
const crumbs = (account, institutions, here) => `<nav class="crumbs"><a href="/account">${account}</a><span aria-hidden="true">›</span><a href="/institution">${institutions}</a><span aria-hidden="true">›</span><span>${here}</span></nav>`;
const isolated = (name) => `\u2068${name}\u2069`;

let browser;
try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Next startup timed out\n${seen.logs}`)), 60000);
    const receive = (chunk) => { seen.logs += chunk.toString(); if (seen.logs.includes('Ready in')) { clearTimeout(timeout); resolveReady(); } };
    next.stdout.on('data', receive); next.stderr.on('data', receive);
    next.once('error', (e) => { clearTimeout(timeout); reject(e); });
    next.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Next exited ${code}\n${seen.logs}`)); });
  });

  const request = (path, headers = {}) => fetch(`${origin}${path}`, { headers, redirect: 'manual', signal: AbortSignal.timeout(90000) });
  const whole = async (path, headers = {}, status = 200) => { const response = await request(path, headers); assert.equal(response.status, status, `${path}\n${seen.logs.slice(-2000)}`); return response.text(); };
  const page = async (path, code = 'en') => {
    const html = inner(await whole(path, { cookie, 'accept-language': code }));
    // Whatever the page says, it never says it in the database's words.
    hasNot(html, STORED, `${path} in ${code}`);
    return html;
  };
  const send = async (body, headers = { cookie }) => {
    const response = await fetch(`${origin}/api/institution/claim`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: AbortSignal.timeout(90000) });
    const text = await response.text();
    assert.equal(text.includes('SYNTHETIC-DATABASE'), false, `the route passed on a sentence that is not its own: ${text}`);
    return { status: response.status, json: JSON.parse(text) };
  };
  const expect = (answer, status, code, what) => {
    assert.equal(answer.status, status, `${what}: ${JSON.stringify(answer)}`);
    assert.equal(answer.json.ok, false, what);
    assert.equal(answer.json.code, code, `${what}: ${JSON.stringify(answer)}`);
    assert.equal(typeof answer.json.message, 'string', what);
    assert.deepEqual(Object.keys(answer.json).sort(), ['code', 'message', 'ok'], what);
  };

  // ------------------------------------------------- the page a code is used on
  // Signed out: sent to sign in, and nothing is asked of the database.
  calls.length = 0;
  let away = await request('/institution/claim', { 'accept-language': 'en' });
  assert.equal(away.status, 307);
  assert.equal(new URL(away.headers.get('location'), origin).pathname + new URL(away.headers.get('location'), origin).search, '/sign-in?next=/institution/claim');
  assert.equal(calls.filter((c) => c.path === '/rest/v1/learner_profiles').length, 0);

  // An account with nobody else on it: told who the course is for, asked nothing.
  state = fresh(); state.learners = ALONE;
  let full = await whole('/institution/claim', { cookie, 'accept-language': 'en' });
  assert.match(full, /<html[^>]*lang="en"[^>]*dir="ltr"/);
  assert.match(full, /<title>Use a code from a school/);
  let html = await page('/institution/claim');
  has(html, [
    `<div class="page narrow inst-page">${crumbs('Account settings', 'Institutions', EN.title)}`,
    `<h1>${EN.title}</h1><p class="muted">${EN.lede}</p>`,
    'data-claim-state="form"', '<label for="seat-code">Your code</label>', 'placeholder="ABCDE-FGHJK"', 'dir="ltr"',
    `<p class="muted claim-help" id="seat-code-help">${EN.help}</p>`,
    `<p class="muted claim-help" data-claim-for="me">${EN.forMe}</p>`,
    `<p class="muted claim-note">${EN.sees}</p><p class="muted claim-note">${EN.withdraw}</p>`,
    '<a href="/learn">My learning</a> · <a href="/catalogue">Catalogue</a>',
  ], 'the page for an account on its own');
  hasNot(html, ['<select', 'Who is this course for?', 'not told', 'Claim a seat', 'no card', 'Synthetic Parent', 'data-claim-state="unread"'], 'the page for an account on its own');
  // Nothing can be pressed before a code is typed.
  assert.match(html, /<button type="submit" class="btn" disabled=""[^>]*data-claim-button="true">Use this code<\/button>/);
  // The list is asked for with the same four columns and two filters, and by nobody else's name.
  const asked = calls.filter((c) => c.path === '/rest/v1/learner_profiles').at(-1);
  assert.equal(asked.method, 'GET');
  assert.equal(new URLSearchParams(asked.query).get('select'), 'id,display_name,learner_type,linked_user_id');
  assert.equal(new URLSearchParams(asked.query).get('status'), 'eq.active');
  assert.equal(new URLSearchParams(asked.query).get('deleted_at'), 'is.null');

  // No learner at all yet: the same, because the database makes the account's own.
  state = fresh(); state.learners = [];
  html = await page('/institution/claim');
  has(html, [EN.forMe, 'data-claim-state="form"'], 'the page for an account with no learner yet');
  hasNot(html, ['<select'], 'the page for an account with no learner yet');

  // A child and another adult: asked who, with nobody chosen, and the account's own name not offered twice.
  state = fresh();
  html = await page('/institution/claim');
  has(html, [
    '<label for="seat-learner">Who is this course for?</label>',
    `<option value="" selected="">Choose a learner</option><option value="self">Myself</option><option value="${CHILD}">${isolated('Synthetic Child')} (child)</option><option value="${SPOUSE}">Synthetic Spouse</option></select>`,
    `<p class="muted claim-help" id="seat-learner-help">${EN.whoNote}</p>`,
  ], 'the page for an account with a family');
  hasNot(html, ['Synthetic Parent', EN.forMe, OWN], 'the page for an account with a family');

  // Unread, four ways: said as that at 200, and no form to spend a code on the wrong learner.
  for (const [what, set] of [
    ['a database error', (s) => s.broken.add('/rest/v1/learner_profiles')],
    ['a reply that is not a list', (s) => { s.learners = { SYNTHETIC: 'not what was asked for' }; }],
    ['a learner of a kind nobody knows', (s) => { s.learners = [...FAMILY, { id: CHILD, display_name: 'Synthetic Other', learner_type: 'pupil', linked_user_id: null }]; }],
    ['a learner with no name', (s) => { s.learners = [{ id: CHILD, display_name: null, learner_type: 'child', linked_user_id: null }]; }],
  ]) {
    state = fresh(); set(state);
    html = await page('/institution/claim');
    has(html, [`<div class="notice error" role="alert" data-claim-state="unread">${EN.unread}</div>`, EN.sees], `unread (${what})`);
    hasNot(html, ['<form', 'seat-code', '<select', EN.forMe, 'Use this code'], `unread (${what})`);
  }
  console.log('Code page: signed out is sent to sign in; an account on its own is told the course is for them and asked nothing; a family is asked who with nobody chosen; what the school sees and can withdraw is said; a list unread four ways is said at 200 with no form.');

  // Arabic.
  state = fresh();
  full = await whole('/institution/claim', { cookie, 'accept-language': 'ar' });
  assert.match(full, /<html[^>]*lang="ar"[^>]*dir="rtl"/);
  assert.match(full, new RegExp(`<title>${AR.title}`));
  let ar = await page('/institution/claim', 'ar');
  has(ar, [
    `<div class="page narrow inst-page">${crumbs('إعدادات الحساب', 'المؤسسات', AR.title)}`,
    `<h1>${AR.title}</h1><p class="muted">${AR.lede}</p>`,
    `<label for="seat-code">${AR.code}</label>`, AR.help, `<label for="seat-learner">${AR.who}</label>`,
    `<option value="" selected="">${AR.choose}</option><option value="self">${AR.me}</option><option value="${CHILD}">${isolated('Synthetic Child')} (طفل)</option>`,
    AR.whoNote, `>${AR.submit}</button>`, AR.sees, AR.withdraw, `<a href="/learn">${AR.learning}</a>`,
  ], 'the code page in Arabic');
  hasNot(ar, ENGLISH_ONLY, 'the code page in Arabic');
  // The code is Latin letters whatever the page's direction.
  assert.match(ar, /<input[^>]*id="seat-code"[^>]*>/);
  assert.match(/<input[^>]*id="seat-code"[^>]*>/.exec(ar)[0], /dir="ltr"/);
  state = fresh(); state.learners = ALONE;
  ar = await page('/institution/claim', 'ar');
  has(ar, [AR.forMe], 'the code page in Arabic, alone');
  state = fresh(); state.broken.add('/rest/v1/learner_profiles');
  ar = await page('/institution/claim', 'ar');
  has(ar, [`data-claim-state="unread">${AR.unread}</div>`], 'the code page in Arabic, unread');
  hasNot(ar, ENGLISH_ONLY, 'the code page in Arabic, unread');
  // A language held for review reads this part in English, and the page says so.
  state = fresh();
  const ha = await page('/institution/claim', 'ha');
  has(ha, [`<div class="page narrow inst-page" lang="en" dir="ltr">${crumbs('Account settings', 'Institutions', EN.title)}`, EN.lede, 'Who is this course for?'], 'the code page for a held language');
  console.log('Code page in Arabic: the form, who it is for, what the school sees and unread all in Arabic with no other English and no stored word, the code’s own field left to right; a held language reads the page in English, marked.');

  // --------------------------------------------- the page of what was bought
  calls.length = 0;
  away = await request('/institution/seats', { 'accept-language': 'en' });
  assert.equal(away.status, 307);
  assert.equal(new URL(away.headers.get('location'), origin).search, '?next=/institution/seats');
  assert.equal(rpcs('my_institution_seats').length, 0);
  // Somebody who has not joined is sent to the institution page.
  state = fresh(); state.seats = outside;
  away = await request('/institution/seats', { cookie, 'accept-language': 'en' });
  assert.equal(away.status, 307);
  assert.equal(new URL(away.headers.get('location'), origin).pathname, '/institution');

  // A member.
  state = fresh();
  full = await whole('/institution/seats', { cookie, 'accept-language': 'en' });
  assert.match(full, /<title>Courses the institution bought/);
  html = await page('/institution/seats');
  has(html, [
    `<div class="page wide inst-page">${crumbs('Account settings', 'Institutions', EN.seatsTitle)}`,
    `<h1>${EN.seatsTitle}</h1>`,
    `<section class="card inst-card" data-seats-state="member"><h2>${EN.memberTitle}</h2><p class="muted">${EN.memberBody} <a href="/institution/claim">Use a code</a></p></section>`,
    '<p class="inst-code"><a href="/institution">Your institution</a></p>',
  ], 'the member’s page');
  // A member is not told what was or was not bought, and nothing of an administrator's is drawn.
  hasNot(html, [...ADMIN_ONLY, 'data-seats-off', 'nobody at the school', 'The parts below'], 'the member’s page');
  state = fresh(); state.seats = member(false);
  html = await page('/institution/seats');
  has(html, [`<div class="notice warn" role="status" data-seats-off="true">${EN.seatsOff}</div>`, EN.memberTitle], 'the member’s page with codes off');

  // An administrator: everything in the page's language, every count a count of codes.
  state = fresh(); state.seats = admin();
  html = await page('/institution/seats');
  const deskOf = (W, n, when) => [
    `data-seats-state="admin"><p class="muted seat-what">${W.what}</p><ul class="seat-counts" data-seat-totals="true"><li>${fill(W.tBought, { count: n(30) })}</li><li>${fill(W.tUsed, { count: n(3) })}</li><li>${fill(W.tLeft, { count: n(20) })}</li></ul><div class="seat-desk"><section class="card seat-order" data-seat-order="${ORDER}"><div class="outline-h"><h2><bdi>${LONG_TITLE}</bdi></h2><span class="muted seat-small">${fill(W.oVersion, { number: n(3) })}</span></div>`,
    `<ul class="seat-facts" data-seat-facts="true"><li>${fill(W.oInvoice, { reference: '<bdi>SYNTHETIC-INVOICE-0001</bdi>' })}</li><li>${fill(W.oRecorded, { day: when.day })}</li></ul><p class="muted"><bdi>Synthetic note about the order</bdi></p>`,
    `<ul class="seat-counts" data-seat-counts="true"><li>${fill(W.tBought, { count: n(30) })}</li><li>${fill(W.oMade, { count: n(10) })}</li><li>${fill(W.oUsed, { count: n(3) })}</li><li>${fill(W.oWithdrawn, { count: n(1) })}</li><li>${fill(W.tLeft, { count: n(20) })}</li></ul><form class="inst-fields" data-seat-form="issue"><label for="count-${ORDER}">${W.iLabel}</label>`,
    `<p class="muted seat-small" id="count-help-${ORDER}">${fill(W.iHelp, { max: n(200) })}</p>`, `>${W.iDo}</button>`, `<h3>${W.cTitle}</h3><ul class="seat-codes">`,
    // Used, and the moments are UTC's, not the server's: 21:30 is the fourth there and the fifth in Kolkata.
    `<li class="seat-code" data-seat-code="used"><div class="seat-code-head"><code dir="ltr" id="tail-${K1}">…4F2A</code><span class="badge ok">${W.cUsed}</span></div><p class="muted seat-small">${fill(W.cMade, { when: when.made })}</p><p class="muted seat-small">${fill(W.cUsedOn, { when: when.used })}</p><button type="button" class="btn secondary seat-open" aria-describedby="tail-${K1}">${W.wOpen}</button></li>`,
    `<li class="seat-code" data-seat-code="unused"><div class="seat-code-head"><code dir="ltr" id="tail-${K2}">…9XQZ</code><span class="badge neutral">${W.cUnused}</span></div><p class="muted seat-small">${fill(W.cMade, { when: when.made })}</p><button type="button" class="btn secondary seat-open" aria-describedby="tail-${K2}">${W.wOpen}</button></li>`,
    // Withdrawn: the reason as it was typed, kept in one piece, and nothing left to press.
    `<li class="seat-code" data-seat-code="withdrawn"><div class="seat-code-head"><code dir="ltr" id="tail-${K3}">…7MNP</code><span class="badge neutral">${W.cWithdrawn}</span></div><p class="muted seat-small">${fill(W.cMade, { when: when.made })}</p><p class="muted seat-small">${W.cWhy} <bdi>Synthetic reason</bdi></p></li>`,
    `<span class="badge neutral">${W.cWithdrawnUsed}</span>`, `${W.cWhy} <bdi>سبب مصطنع</bdi></p></li></ul></section></div>`,
    `<section class="card seat-buy" data-seat-buy="true"><h2>${W.bTitle}</h2><p class="muted">${W.bBody}</p><p class="muted">${fill(W.bHow, { address: '<a href="mailto:privacy@ayahspring.com" dir="ltr">privacy@ayahspring.com</a>' })}</p></section></div>`,
  ];
  const plain = (value) => String(value);
  has(html, [
    '<div class="inst-admin seats-admin" data-inst-admin="true" data-seats-state="admin"><p class="muted seat-what">',
    ...deskOf(SEAT_EN, plain, { day: 'Nov 2, 2026', made: 'Nov 3, 2026, 8:00 AM UTC', used: 'Nov 4, 2026, 9:30 PM UTC' }),
  ], 'the administrator’s page');
  // In English nothing needs marking; no gap is left unfilled; nothing is called a seat; the codes themselves are nowhere.
  hasNot(html, ['The parts below', 'lang="en"', 'inst-english', EN.memberTitle, 'data-seats-off', 'data-seat-new', 'data-seat-said', ' seat ', ' seats ', 'Seat', 'claimed', 'issued', 'voided', 'Nov 5, 2026, 3:00'], 'the administrator’s page');
  assert.doesNotMatch(html, /\{[a-zA-Z]+\}/, 'a gap was left unfilled');
  state = fresh(); state.seats = admin(false);
  html = await page('/institution/seats');
  has(html, [EN.seatsOff, 'data-seats-state="admin"'], 'the administrator’s page with codes off');
  // An administrator whose institution bought nothing is told so, with no counts; nobody else is.
  state = fresh(); state.seats = { ...admin(), orders: [], totals: NOBODY_BOUGHT };
  html = await page('/institution/seats');
  has(html, [`<p class="muted seat-what">${SEAT_EN.what}</p><div class="seat-desk"><p class="empty" data-seat-none="true">${SEAT_EN.empty}</p></div><section class="card seat-buy"`], 'an administrator with nothing bought');
  hasNot(html, ['data-seat-totals', 'data-seat-order'], 'an administrator with nothing bought');
  // Every code made: no field to make more. No title, no version, no day and no note: said or left out, never invented.
  state = fresh(); state.seats = admin();
  Object.assign(state.seats.orders[0], { courseTitle: null, versionNumber: null, purchasedOn: null, note: null, issued: 30, remaining: 0 });
  html = await page('/institution/seats');
  has(html, [
    '<div class="outline-h"><h2><bdi>Untitled course</bdi></h2></div><ul class="seat-facts" data-seat-facts="true"><li>Invoice: <bdi>SYNTHETIC-INVOICE-0001</bdi></li></ul><ul class="seat-counts"',
    `<li>Codes still to make: 0</li></ul><p class="muted" data-seat-all="true">${SEAT_EN.iAll}</p><h3>`,
  ], 'an order with every code made');
  hasNot(html, ['data-seat-form="issue"', 'A course', 'Version', 'Bought on'], 'an order with every code made');

  // Unread, four ways: said as that at 200, and never a redirect as though nobody had joined.
  for (const [what, set] of [
    ['a database error', (s) => s.broken.add('/rest/v1/rpc/my_institution_seats')],
    ['a reply that does not say whether this account has joined', (s) => { s.seats = { SYNTHETIC: 'not what was asked for' }; }],
    ['no reply', (s) => { s.seats = null; }],
    ['an administrator’s reply without its orders', (s) => { s.seats = { enabled: true, joined: true, isAdmin: true, totals: NOBODY_BOUGHT }; }],
  ]) {
    state = fresh(); set(state);
    html = await page('/institution/seats');
    has(html, [`<div class="notice error" role="alert" data-seats-state="unread">${EN.seatsUnread}</div>`, '<a href="/institution">Your institution</a>'], `unread (${what})`);
    hasNot(html, [...ADMIN_ONLY, EN.memberTitle, 'The seats could not be read'], `unread (${what})`);
  }

  // Arabic: a member, an administrator, unread.
  state = fresh(); state.seats = member(false);
  full = await whole('/institution/seats', { cookie, 'accept-language': 'ar' });
  assert.match(full, new RegExp(`<title>${AR.seatsTitle}`));
  ar = await page('/institution/seats', 'ar');
  has(ar, [
    `${crumbs('إعدادات الحساب', 'المؤسسات', AR.seatsTitle)}`, `<h1>${AR.seatsTitle}</h1>`, `data-seats-off="true">${AR.seatsOff}</div>`,
    `<h2>${AR.memberTitle}</h2><p class="muted">${AR.memberBody} <a href="/institution/claim">${AR.useCode}</a></p>`, '<a href="/institution">مؤسستك</a>',
  ], 'the member’s page in Arabic');
  hasNot(ar, [...ENGLISH_ONLY, ...ADMIN_ONLY], 'the member’s page in Arabic');
  state = fresh(); state.seats = admin();
  ar = await page('/institution/seats', 'ar');
  has(ar, [
    '<div class="inst-admin seats-admin" data-inst-admin="true" data-seats-state="admin"><p class="muted seat-what">', `<h1>${AR.seatsTitle}</h1>`,
    ...deskOf(SEAT_AR, plain, { day: '2 نوفمبر 2026', made: '3 نوفمبر 2026، 8:00 ص UTC', used: '4 نوفمبر 2026، 9:30 م UTC' }),
  ], 'the administrator’s page in Arabic');
  // The whole page, the administrator's half included: no English but what somebody typed, and no block marked as another language.
  hasNot(ar, [...ENGLISH_ONLY, ...DESK_ENGLISH, 'inst-english', 'lang="en"'], 'the administrator’s page in Arabic');
  assert.doesNotMatch(ar, /\{[a-zA-Z]+\}/, 'a gap was left unfilled in Arabic');
  state = fresh(); state.seats = { ...admin(), orders: [], totals: NOBODY_BOUGHT };
  ar = await page('/institution/seats', 'ar');
  has(ar, [`<p class="empty" data-seat-none="true">${SEAT_AR.empty}</p>`], 'an administrator with nothing bought, in Arabic');
  state = fresh(); state.seats = admin(); state.seats.orders[0].courseTitle = '   ';
  ar = await page('/institution/seats', 'ar');
  has(ar, ['<h2><bdi>دورة بلا عنوان</bdi></h2>'], 'an order with no title, in Arabic');
  // Persian counts in its own digits, in every count, and the day and the moments with them.
  state = fresh(); state.seats = admin();
  const fa = await page('/institution/seats', 'fa');
  has(fa, ['۳۰', '۲۰۰', '<li>', 'data-seat-totals="true"'], 'the administrator’s page in Persian');
  assert.doesNotMatch(fa.slice(fa.indexOf('data-seat-totals'), fa.indexOf('data-seat-facts')).replace(/<[^>]*>/g, ''), /[0-9]/, 'a count in Persian in digits that are not Persian');
  hasNot(fa, [...DESK_ENGLISH, 'lang="en"'], 'the administrator’s page in Persian');
  // A language held for review reads the page in English, and the frame says so once: the desk is not marked again inside it.
  const held = await page('/institution/seats', 'ha');
  has(held, [`<div class="page wide inst-page" lang="en" dir="ltr">${crumbs('Account settings', 'Institutions', EN.seatsTitle)}`, '<div class="inst-admin seats-admin" data-inst-admin="true" data-seats-state="admin"><p class="muted seat-what">A code is one learner'], 'the administrator’s page for a held language');
  state = fresh(); state.broken.add('/rest/v1/rpc/my_institution_seats');
  ar = await page('/institution/seats', 'ar');
  has(ar, [`data-seats-state="unread">${AR.seatsUnread}</div>`], 'unread in Arabic');
  hasNot(ar, ENGLISH_ONLY, 'unread in Arabic');
  console.log('Bought page: signed out and not joined are sent on; a member is told only administrators see it and where a code is used, and nothing of what was bought; an administrator’s orders and codes are drawn for nobody else, in English and in Arabic with no block marked as another language, every count a count of codes, the day and each moment as UTC has them though the server’s clock is in Kolkata, Persian in its own digits, an order with no title, version, day or note inventing none; codes off is said to both; unread four ways is said at 200 and is not a redirect.');

  // ------------------------------------------------------------- the route
  // Signed out: the database is not asked.
  state = fresh(); calls.length = 0;
  expect(await send({ code: CODE }, {}), 401, 'not_signed_in', 'signed out');
  assert.equal(rpcs('claim_institution_seat').length, 0);
  // Not the shape of a code: refused here, and the database is not asked.
  for (const bad of [undefined, '', 'ABCDE', 'ABCDEFGHJKM', 'ABCDEFGHJO', 'ABCDEFGHJ1', 'ABCDE_FGHJK', 7, ['ABCDEFGHJK']]) {
    expect(await send({ code: bad }), 400, 'bad_code', `code ${JSON.stringify(bad)}`);
  }
  // Somebody who is not the shape of a learner: refused here, so a code is never spent on a guess.
  for (const bad of ['self', 'not-a-learner', 7, { id: CHILD }, `${CHILD}x`]) {
    expect(await send({ code: CODE, learnerProfileId: bad }), 403, 'not_your_learner', `learner ${JSON.stringify(bad)}`);
  }
  assert.equal(rpcs('claim_institution_seat').length, 0);
  // A body that is not JSON, and one that is not an object.
  let answer = await send('{not json');
  assert.equal(answer.status, 400); assert.equal(answer.json.ok, false);
  expect(await send('[]'), 400, 'bad_code', 'a body that is a list');
  assert.equal(rpcs('claim_institution_seat').length, 0);

  // A code as a person types it: only its hash reaches the database, and only the title comes back.
  for (const [typed, learner, sent] of [[CODE, undefined, null], ['abcde-fghjk', null, null], [' abcde fghjk ', '', null], ['ABCDE-FGHJK', CHILD.toUpperCase(), CHILD]]) {
    calls.length = 0;
    answer = await send({ code: typed, learnerProfileId: learner });
    assert.deepEqual(answer, { status: 200, json: { ok: true, courseTitle: 'Synthetic Tajwid' } }, `typed ${typed}`);
    const made = rpcs('claim_institution_seat');
    assert.equal(made.length, 1);
    assert.deepEqual(made[0].payload, { p_code_hash: HASH, p_learner: sent });
    assert.equal(calls.some((c) => (c.raw + c.query).toUpperCase().includes(CODE)), false, 'the code itself reached the database');
  }
  // A success that names no course is still a success.
  state = fresh(); state.claim = { courseId: 'c-1' };
  assert.deepEqual(await send({ code: CODE }), { status: 200, json: { ok: true, courseTitle: null } });

  // Each sentence the database raises, by name and status.
  for (const [state5, raised, status, code] of [
    ['42501', 'institution:not_signed_in', 401, 'not_signed_in'],
    ['0A000', 'institution:seats_closed', 503, 'seats_closed'],
    ['22023', 'institution:bad_code', 400, 'bad_code'],
    ['P0002', 'institution:code_unknown', 404, 'code_unknown'],
    ['23514', 'institution:code_voided', 410, 'code_voided'],
    ['23505', 'institution:code_used', 409, 'code_used'],
    ['23514', 'institution:course_unavailable', 409, 'course_unavailable'],
    ['42501', 'institution:not_your_learner', 403, 'not_your_learner'],
    ['23505', 'institution:already_enrolled', 409, 'already_enrolled'],
  ]) {
    state = fresh(); state.claim = refusal(400, state5, raised);
    expect(await send({ code: CODE, learnerProfileId: CHILD }), status, code, raised);
  }
  // A refusal with no name of ours, and a name from another part of the same route: refused, nothing changed.
  state = fresh(); state.claim = refusal(403, '42501', DATABASE_SENTENCE);
  expect(await send({ code: CODE }), 500, 'refused', 'an unnamed refusal');
  state = fresh(); state.claim = refusal(400, 'P0001', 'institution:last_admin');
  expect(await send({ code: CODE }), 500, 'refused', 'a name from another part');
  // No answer from the database: the code may be spent, and the route does not say it is not.
  state = fresh(); state.claim = noAnswer;
  answer = await send({ code: CODE });
  expect(answer, 502, 'unconfirmed', 'no answer');
  assert.doesNotMatch(answer.json.message, /Nothing was|not used/);
  console.log('Code route: signed out, nine shapes that are not a code and five that are not a learner reach no database; a code typed four ways reaches it as one hash and only a title comes back; each of the nine sentences using a code raises answered by name and status; an unnamed refusal and a name from another part 500, no answer 502 and not called unspent, with nothing of the database’s in any reply.');

  // ------------------------------------------- the desk's two writes, the route
  {
    const desk = async (body, headers = { cookie }) => {
      const response = await fetch(`${origin}/api/institution`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
      const text = await response.text();
      assert.equal(text.includes('SYNTHETIC-DATABASE'), false, `the route passed on something that is not its own: ${text}`);
      assert.equal(text.includes('institution:'), false, `the route passed on a name the database raised: ${text}`);
      return { status: response.status, json: JSON.parse(text) };
    };
    const made = () => rpcs('issue_institution_seat_codes');
    const withdrawn = () => rpcs('void_institution_seat_code');

    // Signed out: the database is asked nothing.
    state = fresh(); calls.length = 0;
    expect(await desk({ action: 'issueSeats', orderId: ORDER, count: 3 }, {}), 401, 'not_signed_in', 'making codes signed out');
    expect(await desk({ action: 'voidSeat', codeId: K2, reason: 'Synthetic' }, {}), 401, 'not_signed_in', 'withdrawing signed out');
    // Not the shape of an order, and not a number of codes that can be made at once: refused here.
    for (const bad of [undefined, '', 'k-1', 7, `${ORDER}x`, { id: ORDER }]) expect(await desk({ action: 'issueSeats', orderId: bad, count: 3 }), 404, 'order_not_found', `order ${JSON.stringify(bad)}`);
    for (const bad of [undefined, null, '', 0, -1, 201, 1.5, '1.5', 'ten', '٢٠١', '3 0', '+3', [3], true]) expect(await desk({ action: 'issueSeats', orderId: ORDER, count: bad }), 422, 'count', `count ${JSON.stringify(bad)}`);
    // Not the shape of a code's id, and no reason.
    for (const bad of [undefined, '', 'k-2', 7, `${K2}x`]) expect(await desk({ action: 'voidSeat', codeId: bad, reason: 'Synthetic' }), 404, 'code_not_found', `code ${JSON.stringify(bad)}`);
    for (const bad of [undefined, null, '', '   ', 7, ['why']]) expect(await desk({ action: 'voidSeat', codeId: K2, reason: bad }), 422, 'reason', `reason ${JSON.stringify(bad)}`);
    assert.equal(made().length + withdrawn().length, 0, 'the database was asked about something the route refuses itself');

    // Making codes: the route makes them, the database gets a fingerprint and four characters of each, and they come back once.
    for (const [typed, count] of [[3, 3], ['2', 2], ['۲', 2], [' ١٢ ', 12], [200, 200]]) {
      calls.length = 0;
      const answer = await desk({ action: 'issueSeats', orderId: ORDER.toUpperCase(), count: typed });
      assert.equal(answer.status, 200, JSON.stringify(answer));
      assert.deepEqual(Object.keys(answer.json).sort(), ['codes', 'issued', 'ok', 'shownOnce'], 'the answer holds more than the codes');
      assert.equal(answer.json.ok, true); assert.equal(answer.json.issued, count); assert.equal(answer.json.shownOnce, true);
      assert.equal(answer.json.codes.length, count);
      assert.equal(new Set(answer.json.codes).size, count, 'the same code twice');
      for (const code of answer.json.codes) assert.match(code, /^[A-HJKMNP-Z2-9]{5}-[A-HJKMNP-Z2-9]{5}$/);
      assert.equal(made().length, 1);
      assert.deepEqual(Object.keys(made()[0].payload).sort(), ['p_codes', 'p_order']);
      assert.equal(made()[0].payload.p_order, ORDER.toUpperCase());
      assert.deepEqual(made()[0].payload.p_codes, answer.json.codes.map((code) => ({ hash: createHash('sha256').update(code.replace('-', '')).digest('hex'), tail: code.slice(-4) })));
      for (const code of answer.json.codes) assert.equal(calls.some((c) => c.raw.includes(code) || c.raw.includes(code.replace('-', ''))), false, 'a code itself reached the database');
    }
    // Each sentence making codes raises, by name and status; and what has no name is refused, with nothing made.
    for (const [state5, raised, status, code] of [
      ['42501', 'institution:not_signed_in', 401, 'not_signed_in'],
      ['0A000', 'institution:seats_closed', 409, 'closed'],
      ['P0002', 'institution:order_not_found', 404, 'order_not_found'],
      ['42501', 'institution:not_an_admin', 403, 'not_an_admin'],
      ['22023', 'institution:codes_out_of_range', 422, 'count'],
      ['23514', 'institution:not_enough_seats', 409, 'not_enough'],
      ['22023', 'institution:no_codes', 500, 'refused'],
      ['22023', 'institution:bad_code', 500, 'refused'],
      ['23505', 'SYNTHETIC-DATABASE duplicate key value violates unique constraint "institution_seat_codes_code_hash_key"', 500, 'refused'],
      ['42501', DATABASE_SENTENCE, 500, 'refused'],
      ['P0001', 'institution:last_admin', 500, 'refused'],
      // The route has one table for both writes, so a name only withdrawing raises is answered by name here too.
      ['P0002', 'institution:code_not_found', 404, 'code_not_found'],
    ]) {
      state = fresh(); state.issue = refusal(400, state5, raised);
      const answer = await desk({ action: 'issueSeats', orderId: ORDER, count: 3 });
      expect(answer, status, code, raised);
    }
    // No answer, a dropped connection, and an error that is the connection's own: codes may have been made, and it is not said that they were not.
    for (const [what, say] of [['no answer', noAnswer], ['a dropped connection', 'hangup'], ['a connection error with a state', refusal(500, '08006', 'SYNTHETIC-DATABASE connection failure')]]) {
      state = fresh(); state.issue = say;
      const answer = await desk({ action: 'issueSeats', orderId: ORDER, count: 3 });
      expect(answer, 502, 'unconfirmed', `making codes, ${what}`);
      assert.doesNotMatch(answer.json.message, /Nothing was|No code was|not made/);
    }

    // Withdrawing: the id and the reason with the blanks at its ends gone, and three facts back.
    state = fresh(); calls.length = 0;
    let answer = await desk({ action: 'voidSeat', codeId: K2, reason: '  Synthetic reason, typed  ' });
    assert.deepEqual(answer, { status: 200, json: { ok: true, voided: true, alreadyVoided: false, entitlementRevoked: false } });
    assert.deepEqual(withdrawn().map((c) => c.payload), [{ p_code: K2, p_reason: 'Synthetic reason, typed' }]);
    state = fresh(); state.void = { voided: true, alreadyVoided: true, entitlementRevoked: false, SYNTHETIC: 'SYNTHETIC-DATABASE detail' };
    assert.deepEqual((await desk({ action: 'voidSeat', codeId: K3, reason: 'Synthetic' })).json, { ok: true, voided: true, alreadyVoided: true, entitlementRevoked: false });
    state = fresh(); state.void = { voided: true, alreadyVoided: false, entitlementRevoked: true };
    assert.deepEqual((await desk({ action: 'voidSeat', codeId: K1, reason: 'Synthetic' })).json, { ok: true, voided: true, alreadyVoided: false, entitlementRevoked: true });
    // An answer that does not say the code was withdrawn is passed on as not saying so.
    for (const empty of [{}, null, [], 'done']) {
      state = fresh(); state.void = empty;
      assert.deepEqual((await desk({ action: 'voidSeat', codeId: K2, reason: 'Synthetic' })).json, { ok: true, voided: false, alreadyVoided: false, entitlementRevoked: false }, JSON.stringify(empty));
    }
    for (const [state5, raised, status, code] of [
      ['42501', 'institution:not_signed_in', 401, 'not_signed_in'],
      ['23514', 'institution:reason_required', 422, 'reason'],
      ['P0002', 'institution:code_not_found', 404, 'code_not_found'],
      ['42501', 'institution:not_an_admin', 403, 'not_an_admin'],
      ['42501', DATABASE_SENTENCE, 500, 'refused'],
      ['22P02', 'SYNTHETIC-DATABASE invalid input syntax for type uuid', 500, 'refused'],
    ]) {
      state = fresh(); state.void = refusal(400, state5, raised);
      expect(await desk({ action: 'voidSeat', codeId: K2, reason: 'Synthetic' }), status, code, raised);
    }
    for (const [what, say] of [['no answer', noAnswer], ['a dropped connection', 'hangup']]) {
      state = fresh(); state.void = say;
      answer = await desk({ action: 'voidSeat', codeId: K2, reason: 'Synthetic' });
      expect(answer, 502, 'unconfirmed', `withdrawing, ${what}`);
      assert.doesNotMatch(answer.json.message, /Nothing was|not withdrawn/);
    }
    console.log('Desk route: signed out, six shapes that are not an order, fourteen that are not a number of codes, five that are not a code’s id and six that are not a reason reach no database; a number typed five ways (two of them in Persian and Arabic digits) makes that many codes, each of them different, of which the database is sent a fingerprint and four characters and never the code, and they come back once with nothing else of the database’s; twelve refusals of making and six of withdrawing answered by name and status; no answer, a dropped connection and a connection error 502 and never called undone; withdrawing sends the id and the trimmed reason and passes on three facts and nothing else.');
  }

  // ----------------------------------------------------------- in a browser
  if (process.env.RESPONSIVE_PLAYWRIGHT && process.env.RESPONSIVE_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.RESPONSIVE_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.RESPONSIVE_CHROME, headless: true, args: ['--no-sandbox'] });
    const visit = async (path, code, width) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en' });
      await context.addCookies([{ name: 'sb-127-auth-token', value: `base64-${encode(session)}`, url: origin }, { name: 'ayahspring_locale', value: code, url: origin }]);
      const tab = await context.newPage();
      const errors = []; tab.on('pageerror', (e) => errors.push(String(e)));
      // A refused request is said on the console, and this script refuses on purpose.
      tab.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 400)); });
      const sent = []; tab.on('request', (r) => { if (r.url().includes('/api/institution')) sent.push(r.postDataJSON()); });
      // Nothing in the browser talks to the database itself.
      const direct = []; tab.on('request', (r) => { if (r.url().includes('/rest/v1/') || r.url().includes('/auth/v1/')) direct.push(r.url()); });
      await tab.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
      return { context, tab, errors, sent, direct };
    };
    // The caret is left alone: hiding it writes a style on each field, and on a
    // page that has just been loaded React reports that as a mismatch.
    const shot = async (tab, name) => { if (process.env.RESPONSIVE_SCREENSHOTS) await tab.screenshot({ path: `${process.env.RESPONSIVE_SCREENSHOTS}/${name}.png`, fullPage: true, caret: 'initial' }); };
    const fits = (tab) => tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    const direction = (tab, selector) => tab.evaluate((s) => getComputedStyle(document.querySelector(s)).direction, selector);

    for (const [code, title, bought, dir] of [['en', EN.title, EN.seatsTitle, 'ltr'], ['ar', AR.title, AR.seatsTitle, 'rtl'], ['ta', 'பள்ளி கொடுத்த குறியீட்டைப் பயன்படுத்துதல்', 'நிறுவனம் வாங்கிய பாடநெறிகள்', 'ltr']]) {
      for (const width of [320, 390, 1440]) {
        // The form, with a family to choose from.
        state = fresh();
        let { context, tab, errors } = await visit('/institution/claim', code, width);
        assert.equal(await tab.evaluate(() => document.documentElement.lang), code);
        assert.equal(await tab.getByRole('heading', { name: title, exact: true, level: 1 }).count(), 1, `${code} ${width}: heading`);
        assert.equal(await direction(tab, 'main h1'), dir);
        assert.equal(await direction(tab, '#seat-code'), 'ltr');
        assert.equal(await tab.locator('#seat-learner').inputValue(), '');
        assert.ok(await fits(tab), `${code} ${width}: the code page is wider than the screen`);
        if ([390, 1440].includes(width)) await shot(tab, `seats-claim-${code}-${width}`);
        assert.deepEqual(errors, [], `${code} ${width}: the code page`);
        await context.close();

        // A member, with codes switched off.
        state = fresh(); state.seats = member(false);
        ({ context, tab, errors } = await visit('/institution/seats', code, width));
        assert.equal(await tab.getByRole('heading', { name: bought, exact: true, level: 1 }).count(), 1, `${code} ${width}: heading`);
        assert.equal(await tab.locator('[data-seats-state="member"]').count(), 1);
        assert.equal(await tab.locator('[data-inst-admin]').count(), 0);
        assert.ok(await fits(tab), `${code} ${width}: the member’s page is wider than the screen`);
        if (width === 390) await shot(tab, `seats-member-${code}-${width}`);
        assert.deepEqual(errors, [], `${code} ${width}: the member’s page`);
        await context.close();

        // An administrator, with a title, an invoice and codes that have no place to break.
        state = fresh(); state.seats = admin();
        ({ context, tab, errors } = await visit('/institution/seats', code, width));
        assert.equal(await tab.locator('[data-inst-admin]').count(), 1);
        // The administrator's half stands as the page does, and is not marked as another language.
        assert.equal(await direction(tab, '[data-inst-admin]'), dir);
        assert.equal(await direction(tab, '[data-seat-order] h2'), dir);
        assert.equal(await direction(tab, 'main h1'), dir);
        assert.equal(await tab.locator('[data-inst-admin]').getAttribute('lang'), null);
        assert.equal(await tab.locator('.inst-english').count(), 0);
        // A code's last characters, and the address to write to, read left to right whatever the page.
        assert.equal(await direction(tab, `#tail-${K1}`), 'ltr');
        assert.equal(await direction(tab, '[data-seat-buy] a'), 'ltr');
        assert.equal(await tab.locator('[data-seat-buy] a').getAttribute('href'), 'mailto:privacy@ayahspring.com');
        // No gap is left unfilled, and every field has a label.
        assert.doesNotMatch(await tab.locator('main').innerText(), /\{[a-zA-Z]+\}/, `${code} ${width}: a gap was left unfilled`);
        assert.deepEqual(await tab.locator('[data-inst-admin] input, [data-inst-admin] select').evaluateAll((all) => all.filter((el) => !document.querySelector(`label[for="${el.id}"]`)?.textContent.trim()).map((el) => el.id)), [], `${code} ${width}: a field with no label`);
        assert.ok(await fits(tab), `${code} ${width}: the administrator’s page is wider than the screen`);
        if ([390, 1440].includes(width)) await shot(tab, `seats-admin-${code}-${width}`);
        // The box a reason is typed in, open on a code that was used: still no wider than the screen.
        await tab.locator(`[data-seat-code="used"] .seat-open`).click();
        await tab.locator('[data-seat-form="withdraw"]').waitFor();
        assert.equal(await tab.locator('[data-seat-form="withdraw"] .notice.warn').count(), 1, `${code} ${width}: what withdrawing a used code does is not said as a warning`);
        assert.ok(await fits(tab), `${code} ${width}: the page with a reason’s box open is wider than the screen`);
        if (width === 390) await shot(tab, `seats-admin-${code}-${width}-withdrawing`);
        assert.deepEqual(errors, [], `${code} ${width}: the administrator’s page`);
        await context.close();
      }
    }
    console.log('Code page and bought page in a browser: English, Arabic and Tamil at 320, 390 and 1440; the form, a member and an administrator, nothing wider than the screen with a reason’s box open or shut, the administrator’s half standing as the page does and marked as no other language, no gap unfilled, every field labelled, the code’s field, a code’s last characters and the address left to right on a right-to-left page.');

    // The desk, in Arabic at 390: making codes.
    {
      const W = SEAT_AR;
      state = fresh(); state.seats = admin();
      const { context, tab, errors, sent, direct } = await visit('/institution/seats', 'ar', 390);
      await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
      const dialogs = []; tab.on('dialog', (d) => { dialogs.push(d.type()); d.dismiss().catch(() => {}); });
      const order = tab.locator(`[data-seat-order="${ORDER}"]`);
      const field = order.locator(`[id="count-${ORDER}"]`);
      const button = order.locator('[data-seat-form="issue"] button[type="submit"]');
      const said = order.locator('[data-seat-form="issue"] [data-seat-said]');
      const says = (text, tone) => order.locator(`[data-seat-form="issue"] [data-seat-said="${tone}"]`).filter({ hasText: text }).waitFor();
      const idle = () => tab.waitForFunction(() => !document.querySelector('[data-seat-form="issue"] button[type="submit"]')?.disabled);
      const read = () => rpcs('my_institution_seats').length;
      const made = () => rpcs('issue_institution_seat_codes').length;
      assert.equal(await button.textContent(), W.iDo);
      assert.equal(await field.getAttribute('inputmode'), 'numeric');

      // Nothing typed, not a number, more than can be made at once: said under the button, and nothing is asked.
      calls.length = 0;
      for (const typed of ['', 'عشرة', '0', '201', '2.5']) {
        await field.fill(typed);
        await button.click();
        await says(fill(W.eCount, { min: 1, max: 200 }), 'error');
        assert.equal(await said.getAttribute('role'), 'alert');
        assert.equal(await field.inputValue(), typed);
      }
      // More than the order has left (20): said here too, since the page can only be behind in the other direction.
      await field.fill('21');
      await button.click();
      await says(W.eNotEnough, 'error');
      assert.equal(made(), 0, 'the database was asked for a number the page could refuse');
      assert.equal(sent.filter(Boolean).length, 0);

      // Each refusal, in Arabic, with what was typed still there; the page is read again when it may be behind.
      await field.fill('3');
      for (const [state5, raised, sentence, tone, again] of [
        ['0A000', 'institution:seats_closed', W.eClosed, 'warn', true],
        ['P0002', 'institution:order_not_found', W.eOrderGone, 'error', true],
        ['23514', 'institution:not_enough_seats', W.eNotEnough, 'error', true],
        ['42501', 'institution:not_an_admin', W.eNotAdmin, 'error', false],
        ['42501', 'institution:not_signed_in', W.eSignedOut, 'error', false],
        ['22023', 'institution:codes_out_of_range', fill(W.eCount, { min: 1, max: 200 }), 'error', false],
        ['42501', DATABASE_SENTENCE, W.eRefused, 'warn', false],
      ]) {
        state.issue = refusal(400, state5, raised);
        const before = read();
        await button.click();
        await says(sentence, tone);
        await idle();
        assert.equal(read() - before, again ? 1 : 0, `${raised}: the page was ${again ? 'not ' : ''}read again`);
        assert.equal(await field.inputValue(), '3', `${raised}: the field was cleared`);
        assert.equal(await tab.locator('[data-seat-new]').count(), 0);
      }
      await shot(tab, 'seats-desk-ar-390-refused');
      // No answer from the database: not known, said as a warning with where to look, and the page is read again.
      state.issue = noAnswer;
      let before = read();
      await button.click();
      await says(W.eUnsureIssue, 'warn');
      await idle();
      assert.equal(read() - before, 1, 'not knowing, the page was not read again');
      // An answer the route would never give: a name with another name's status, a success with no codes, one with something that is not a code.
      for (const [what, reply] of [
        ['a name with the wrong status', { status: 404, body: { ok: false, code: 'closed' } }],
        ['a name nobody knows', { status: 409, body: { ok: false, code: 'SYNTHETIC-DATABASE' } }],
        ['not JSON', { status: 500, text: '<html>SYNTHETIC-DATABASE</html>' }],
        ['a success with no codes', { status: 200, body: { ok: true, issued: 3 } }],
        ['a success with an empty list', { status: 200, body: { ok: true, codes: [] } }],
        ['a success with something that is not a code', { status: 200, body: { ok: true, codes: ['ABCDE-FGHJK', 'SYNTHETIC-DATABASE'] } }],
        ['a success that says it is not one', { status: 200, body: { ok: false, codes: ['ABCDE-FGHJK'] } }],
      ]) {
        await tab.route('**/api/institution', (route) => route.fulfill({ status: reply.status, contentType: reply.text ? 'text/html' : 'application/json', body: reply.text ?? JSON.stringify(reply.body) }), { times: 1 });
        await button.click();
        await says(W.eUnsureIssue, 'warn');
        await idle();
        assert.equal(await tab.locator('[data-seat-new]').count(), 0, `${what}: codes were drawn`);
        assert.equal(await tab.locator('main').evaluate((m) => m.textContent.includes('SYNTHETIC-DATABASE')), false, what);
      }
      // No connection: the same sentence, the button comes back, the page stays, and what was typed is still there.
      state.issue = refusal(400, '42501', 'institution:not_an_admin');
      await button.click(); await says(W.eNotAdmin, 'error');
      await context.setOffline(true);
      before = read();
      await button.click();
      await says(W.eUnsureIssue, 'warn');
      await idle();
      assert.equal(read(), before, 'with no connection the page was read again');
      assert.equal(await field.inputValue(), '3');
      await context.setOffline(false);

      // Pressed twice while the answer is on its way: one batch. The page is not read again while the codes are on it.
      state.issue = 'ok'; state.delay = 700; calls.length = 0;
      const sentBefore = sent.length;
      await field.fill('٣');
      // Sent twice in one instant, before the button has had time to go grey.
      await order.locator('[data-seat-form="issue"]').evaluate((form) => { form.requestSubmit(); form.requestSubmit(); });
      const sheet = tab.locator('[data-seat-new]');
      await sheet.waitFor();
      state.delay = 0;
      assert.equal(made(), 1, 'pressed twice, two batches were made');
      assert.deepEqual(sent.slice(sentBefore), [{ action: 'issueSeats', orderId: ORDER, count: 3 }]);
      const codes = (await sheet.locator('pre').textContent()).split('\n');
      assert.equal(codes.length, 3);
      for (const code of codes) assert.match(code, /^[A-HJKMNP-Z2-9]{5}-[A-HJKMNP-Z2-9]{5}$/);
      assert.deepEqual(rpcs('issue_institution_seat_codes')[0].payload.p_codes.map((c) => c.tail), codes.map((c) => c.slice(-4)));
      // Drawn inside the order they belong to, left to right, with the reader taken to them.
      assert.equal(await order.locator('[data-seat-new]').count(), 1);
      assert.equal(await direction(tab, '[data-seat-new] pre'), 'ltr');
      assert.equal(await tab.evaluate(() => document.activeElement?.hasAttribute('data-seat-new')), true, 'the reader was not taken to the codes');
      assert.equal(await sheet.getAttribute('aria-labelledby'), 'seat-new-title');
      assert.equal(await tab.locator('#seat-new-title').textContent(), W.nTitle);
      const text = await sheet.innerText();
      for (const sentence of [W.nOnce, W.nBody, W.nLost, W.nLocked, fill(W.nTail, { tail: codes[0].slice(-4) })]) assert.ok(text.includes(sentence), `the new codes lack "${sentence}"\n${text}`);
      assert.equal(await direction(tab, '[data-seat-new] p code'), 'ltr');
      // Nothing else can be pressed, and nothing was read again.
      assert.equal(await button.isDisabled(), true);
      assert.equal(await field.isDisabled(), true);
      assert.equal(await tab.locator('.seat-open:not([disabled])').count(), 0, 'a code can be withdrawn while new codes are showing');
      assert.equal(await field.inputValue(), '');
      await tab.waitForTimeout(400);
      assert.equal(read(), 0, 'the page was read again while the only copy of the codes was on it');
      assert.ok(await fits(tab), 'the page with new codes on it is wider than the screen');
      await shot(tab, 'seats-desk-ar-390-new');
      // On paper: the course, the codes and what to know about them. Not the site's header and footer, a button, the codes made before or how to buy.
      await tab.emulateMedia({ media: 'print' });
      const seen = (selector) => tab.locator(selector).evaluateAll((all) => all.filter((one) => one.getClientRects().length > 0).length);
      assert.equal(await seen('[data-seat-new] pre'), 1, 'the codes are not on the printed sheet');
      assert.equal(await seen(`[data-seat-order="${ORDER}"] h2`), 1, 'the printed sheet does not say which course the codes are for');
      assert.equal(await seen('#seat-new-title'), 1);
      for (const gone of ['.masthead', 'footer', '.crumbs', 'button', 'input', '[data-seat-code]', '[data-seat-buy]', '[data-seat-totals]', '[data-seat-counts]', '.seat-what', '[data-seat-copied]']) {
        assert.ok(await tab.locator(gone).count() > 0, `${gone} is not on the page at all`);
        assert.equal(await seen(gone), 0, `${gone} is on the printed sheet`);
      }
      const paper = await sheet.innerText();
      for (const sentence of [W.nOnce, W.nLost, ...codes]) assert.ok(paper.includes(sentence), `the printed sheet lacks "${sentence}"`);
      await tab.emulateMedia({ media: 'screen' });
      assert.ok(await seen('button') > 0);
      // Copying: all of them, one to a line, and it says so; refused, it says to do it by hand.
      await sheet.locator('[data-seat-copy]').click();
      await sheet.locator('[data-seat-copied="yes"]').filter({ hasText: W.nCopied }).waitFor();
      assert.equal(await tab.evaluate(() => navigator.clipboard.readText()), codes.join('\n'));
      await tab.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('synthetic')); });
      await sheet.locator('[data-seat-copy]').click();
      await sheet.locator('[data-seat-copied="failed"]').filter({ hasText: W.nCopyFailed }).waitFor();
      // Reloading the tab asks first, and staying keeps the codes.
      await tab.evaluate(() => { setTimeout(() => window.location.reload(), 0); });
      await tab.waitForFunction(() => true);
      await tab.waitForTimeout(600);
      assert.deepEqual(dialogs, ['beforeunload'], 'reloading with the codes on the page did not ask first');
      assert.equal((await sheet.locator('pre').textContent()).split('\n').length, 3, 'the codes were lost');

      // Hidden: gone for good, and only now is the page read again, with the codes counted.
      state.seats = admin(); Object.assign(state.seats.orders[0], { issued: 13, remaining: 17 });
      await sheet.locator('[data-seat-hide]').click();
      await order.locator('[data-seat-counts] li').filter({ hasText: fill(W.oMade, { count: 13 }) }).waitFor();
      assert.equal(await tab.locator('[data-seat-new]').count(), 0);
      assert.equal(read(), 1);
      await idle();
      assert.equal(await tab.locator('main').evaluate((m, list) => list.some((code) => m.textContent.includes(code)), codes), false, 'a code is still on the page after it was hidden');
      // With the codes gone, reloading asks nothing.
      dialogs.length = 0;
      await tab.reload({ waitUntil: 'networkidle' });
      assert.deepEqual(dialogs, []);
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    // The desk, in Arabic at 390: withdrawing a code.
    {
      const W = SEAT_AR;
      state = fresh(); state.seats = admin();
      const { context, tab, errors, sent, direct } = await visit('/institution/seats', 'ar', 390);
      const row = (id) => tab.locator('li.seat-code').filter({ has: tab.locator(`[id="tail-${id}"]`) });
      const says = (id, text, tone) => row(id).locator(`[data-seat-said="${tone}"]`).filter({ hasText: text }).waitFor();
      const idle = () => tab.waitForFunction(() => !document.querySelector('.seat-open, [data-seat-form="withdraw"] button[type="submit"]')?.disabled);
      const read = () => rpcs('my_institution_seats').length;
      const asked = () => rpcs('void_institution_seat_code');
      const why = tab.locator(`[id="why-${K2}"]`);
      const go = row(K2).locator('[data-seat-form="withdraw"] button[type="submit"]');

      // Withdrawn codes have nothing to press; the other two say which code the button is about.
      assert.equal(await row(K3).locator('button').count(), 0);
      assert.equal(await row(K4).locator('button').count(), 0);
      assert.equal(await row(K2).locator('.seat-open').getAttribute('aria-describedby'), `tail-${K2}`);
      // Opening the box: the reader is in it, and it says what withdrawing an unused code does and that the code is not replaced.
      await row(K2).locator('.seat-open').click();
      await why.waitFor();
      assert.equal(await tab.evaluate(() => document.activeElement?.id), `why-${K2}`);
      assert.equal(await tab.locator(`label[for="why-${K2}"]`).textContent(), W.wLabel);
      assert.equal(await tab.locator(`[id="why-note-${K2}"]`).innerText(), `${W.wUnused}\n\n${W.wKept}`);
      assert.equal(await row(K2).locator('.notice.warn').count(), 0);
      assert.equal(await go.textContent(), W.wDo);
      // No reason: said under the box, and nothing is asked.
      calls.length = 0;
      for (const typed of ['', '   ']) {
        await why.fill(typed);
        await go.click();
        await says(K2, W.eReason, 'error');
      }
      assert.equal(asked().length, 0);
      // What is typed reads its own way.
      assert.equal(await why.getAttribute('dir'), 'auto');
      await why.fill('Synthetic reason typed in English');
      assert.equal(await direction(tab, `[id="why-${K2}"]`), 'ltr');
      await why.fill('  سبب مصطنع مكتوب  ');
      assert.equal(await direction(tab, `[id="why-${K2}"]`), 'rtl');

      // Each refusal in Arabic, the reason still in its box.
      for (const [state5, raised, sentence, tone, again] of [
        ['P0002', 'institution:code_not_found', W.eCodeGone, 'error', true],
        ['42501', 'institution:not_an_admin', W.eNotAdmin, 'error', false],
        ['42501', 'institution:not_signed_in', W.eSignedOut, 'error', false],
        ['23514', 'institution:reason_required', W.eReason, 'error', false],
        ['42501', DATABASE_SENTENCE, W.eRefused, 'warn', false],
      ]) {
        state.void = refusal(400, state5, raised);
        const before = read();
        await go.click();
        await says(K2, sentence, tone);
        await idle();
        assert.equal(read() - before, again ? 1 : 0, `${raised}: the page was ${again ? 'not ' : ''}read again`);
        assert.equal(await why.inputValue(), '  سبب مصطنع مكتوب  ', `${raised}: the reason was cleared`);
      }
      // No answer, an answer that does not say it was withdrawn, and no connection: not known, and where to look.
      state.void = noAnswer;
      await go.click(); await says(K2, W.eUnsureVoid, 'warn'); await idle();
      state.void = {};
      let before = read();
      await go.click(); await says(K2, W.eUnsureVoid, 'warn'); await idle();
      assert.equal(read() - before, 1);
      state.void = refusal(400, '42501', 'institution:not_an_admin');
      await go.click(); await says(K2, W.eNotAdmin, 'error');
      await context.setOffline(true);
      before = read();
      await go.click(); await says(K2, W.eUnsureVoid, 'warn'); await idle();
      assert.equal(read(), before, 'with no connection the page was read again');
      assert.equal(await why.inputValue(), '  سبب مصطنع مكتوب  ');
      await context.setOffline(false);
      await shot(tab, 'seats-desk-ar-390-withdraw-unsure');
      assert.ok(await fits(tab));

      // Cancel shuts the box and takes what was said about it away; opening it again starts empty.
      await row(K2).getByRole('button', { name: W.wCancel, exact: true }).click();
      assert.equal(await why.count(), 0);
      assert.equal(await tab.locator('[data-seat-said]').count(), 0);
      await row(K2).locator('.seat-open').click();
      assert.equal(await why.inputValue(), '');

      // Pressed twice: one request, with the trimmed reason. Done is said in the code's own box, which now says it is withdrawn and why.
      await why.fill('  سبب مصطنع مكتوب  ');
      state.void = 'ok'; state.delay = 700; calls.length = 0;
      state.seats = admin(); Object.assign(state.seats.orders[0].codes[1], { voided: true, voidedReason: 'سبب مصطنع مكتوب' }); state.seats.orders[0].voided = 2;
      const sentBefore = sent.length;
      await tab.locator(`[data-seat-code]:has([id="why-${K2}"]) [data-seat-form="withdraw"]`).evaluate((form) => { form.requestSubmit(); form.requestSubmit(); });
      await says(K2, W.wDone, 'ok');
      state.delay = 0;
      assert.deepEqual(asked().map((c) => c.payload), [{ p_code: K2, p_reason: 'سبب مصطنع مكتوب' }], 'pressed twice, the code was withdrawn twice, or the reason was sent untrimmed');
      assert.deepEqual(sent.slice(sentBefore), [{ action: 'voidSeat', codeId: K2, reason: '  سبب مصطنع مكتوب  ' }]);
      await row(K2).locator('.badge').filter({ hasText: W.cWithdrawn }).waitFor();
      assert.equal(await row(K2).getAttribute('data-seat-code'), 'withdrawn');
      assert.equal(await row(K2).locator('bdi').textContent(), 'سبب مصطنع مكتوب');
      assert.equal(await row(K2).locator('button, input').count(), 0);
      assert.equal(await row(K2).locator('[data-seat-said]').getAttribute('role'), 'status');
      assert.equal(read(), 1);
      await tab.locator('[data-seat-counts] li').filter({ hasText: fill(W.oWithdrawn, { count: 2 }) }).waitFor();
      await shot(tab, 'seats-desk-ar-390-withdrawn');

      // A code that was used: what it does to the learner is a warning before the button, and said again once done.
      await idle();
      await row(K1).locator('.seat-open').click();
      assert.equal(await row(K1).locator('[data-seat-form="withdraw"] .notice.warn').textContent(), W.wUsed);
      await tab.locator(`[id="why-${K1}"]`).fill('Synthetic');
      state.void = { voided: true, alreadyVoided: false, entitlementRevoked: true };
      await row(K1).locator('[data-seat-form="withdraw"] button[type="submit"]').click();
      await says(K1, W.wDoneUsed, 'ok');
      await idle();
      // Somebody else withdrew it first: nothing was changed, and it says so rather than "withdrawn".
      await row(K1).locator('.seat-open').click();
      await tab.locator(`[id="why-${K1}"]`).fill('Synthetic');
      state.void = { voided: true, alreadyVoided: true, entitlementRevoked: false };
      await row(K1).locator('[data-seat-form="withdraw"] button[type="submit"]').click();
      await says(K1, W.wAlready, 'warn');
      await idle();
      // A code that is gone from the list by the time the answer comes: what was said is still said, above the orders.
      await row(K1).locator('.seat-open').click();
      await tab.locator(`[id="why-${K1}"]`).fill('Synthetic');
      state.void = refusal(400, 'P0002', 'institution:code_not_found');
      state.seats = admin(); state.seats.orders[0].codes.shift();
      await row(K1).locator('[data-seat-form="withdraw"] button[type="submit"]').click();
      await tab.locator(`.seat-desk > [data-seat-said="error"]`).filter({ hasText: W.eCodeGone }).waitFor();
      assert.equal(await row(K1).count(), 0);
      assert.equal(await tab.locator('main').evaluate((m) => m.textContent.includes('SYNTHETIC-DATABASE') || m.textContent.includes('institution:')), false);
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    // Persian: the number is typed in Persian digits and the limits are said in them.
    {
      state = fresh(); state.seats = admin();
      const { context, tab, errors, sent } = await visit('/institution/seats', 'fa', 390);
      const field = tab.locator(`[id="count-${ORDER}"]`);
      const button = tab.locator('[data-seat-form="issue"] button[type="submit"]');
      await button.click();
      const refused = tab.locator('[data-seat-form="issue"] [data-seat-said="error"]');
      await refused.waitFor();
      assert.match(await refused.textContent(), /۱.*۲۰۰/);
      assert.doesNotMatch(await refused.textContent(), /[0-9{}]/);
      await field.fill('۲');
      await button.click();
      await tab.locator('[data-seat-new]').waitFor();
      assert.deepEqual(sent.filter(Boolean), [{ action: 'issueSeats', orderId: ORDER, count: 2 }]);
      assert.equal((await tab.locator('[data-seat-new] pre').textContent()).split('\n').length, 2);
      assert.ok(await fits(tab));
      assert.deepEqual(errors, []);
      await context.close();
    }
    // English at 320: the new codes, and nothing wider than the screen.
    {
      state = fresh(); state.seats = admin();
      // What somebody typed with no place to break: a title, a reference, a note and a reason, each one word of sixty letters.
      const LONG = 'SYNTHETIC'.repeat(7).slice(0, 60);
      Object.assign(state.seats.orders[0], { courseTitle: LONG, invoiceReference: LONG, note: LONG });
      state.seats.orders[0].codes[2].voidedReason = LONG;
      const { context, tab, errors } = await visit('/institution/seats', 'en', 320);
      assert.equal(await tab.locator(`[data-seat-order="${ORDER}"] h2`).textContent(), LONG);
      assert.ok(await fits(tab), 'a title, a reference, a note or a reason with no place to break is wider than a phone');
      await tab.locator(`[id="count-${ORDER}"]`).fill('20');
      await tab.locator('[data-seat-form="issue"] button[type="submit"]').click();
      await tab.locator('[data-seat-new]').waitFor();
      const text = await tab.locator('[data-seat-new]').innerText();
      for (const sentence of [SEAT_EN.nTitle, SEAT_EN.nOnce, SEAT_EN.nBody, SEAT_EN.nLost, SEAT_EN.nLocked]) assert.ok(text.includes(sentence), `the new codes lack "${sentence}"`);
      assert.equal((await tab.locator('[data-seat-new] pre').textContent()).split('\n').length, 20);
      assert.equal(await tab.getByRole('button', { name: SEAT_EN.nHide, exact: true }).count(), 1);
      assert.ok(await fits(tab), 'twenty new codes at 320 are wider than the screen');
      await shot(tab, 'seats-desk-en-320-new');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('The desk in a browser, in Arabic at 390: five things that are not a number and one that is more than is left are said under the button and ask nothing; seven refusals of making said in Arabic with the number still typed, the page read again for the three it may be behind on; no answer, seven answers the route would never give and no connection all say it is not known whether codes were made, and draw none; pressed twice, one batch; the codes are drawn once inside their order, left to right, the reader taken to them, everything else locked and the page not read again; on paper the course, the codes and what to know about them, with no header, footer, button or older code; copying takes all of them and a refused copy says so; reloading asks first; hidden, they are gone and the page is read once. Withdrawing: no reason asks nothing; what is typed reads its own way; five refusals, no answer, an answer that does not say and no connection; cancel; pressed twice, one request with the trimmed reason, and done is said in the code’s own box; a used code warns before and says after; already withdrawn says nothing changed; a code gone from the list is still answered about. Persian digits are read and written; twenty codes, and a title, a reference, a note and a reason of sixty letters with no place to break, fit a 320 screen in English.');

    // Using a code, in Arabic, for a child.
    {
      state = fresh();
      const { context, tab, errors, sent, direct } = await visit('/institution/claim', 'ar', 390);
      const field = tab.locator('#seat-code');
      const who = tab.locator('#seat-learner');
      const button = tab.locator('[data-claim-button]');
      const says = (text) => tab.locator('[data-claim-refusal]').filter({ hasText: text }).waitFor();
      assert.equal(await button.textContent(), AR.submit);

      // What is typed is reformed, and nothing can be pressed until somebody is chosen.
      assert.equal(await button.isDisabled(), true);
      await field.fill('abcde fghjk');
      assert.equal(await field.inputValue(), 'ABCDE-FGHJK');
      assert.equal(await button.isDisabled(), true, 'the button waits for a learner');
      await who.selectOption(CHILD);
      assert.equal(await button.isDisabled(), false);

      // Each refusal in Arabic, and what was typed is still there.
      for (const [state5, raised, sentence] of [
        ['P0002', 'institution:code_unknown', AR.unknown],
        ['23505', 'institution:code_used', AR.used],
        ['23514', 'institution:code_voided', AR.voided],
        ['23514', 'institution:course_unavailable', AR.courseGone],
        ['42501', 'institution:not_your_learner', AR.notYours],
        ['23505', 'institution:already_enrolled', AR.already],
        ['0A000', 'institution:seats_closed', AR.closed],
        ['42501', 'institution:not_signed_in', AR.signedOut],
        ['42501', DATABASE_SENTENCE, AR.failed],
      ]) {
        state.claim = refusal(400, state5, raised);
        await button.click();
        await says(sentence);
        assert.equal(await field.inputValue(), 'ABCDE-FGHJK', `${raised}: the field was cleared`);
        assert.equal(await who.inputValue(), CHILD);
        assert.equal(await button.isEnabled(), true);
      }
      await shot(tab, 'seats-claim-ar-390-refused');
      // No answer: it does not know, and says where to look.
      state.claim = noAnswer;
      await button.click();
      await says(AR.unsure);
      // The connection goes: the same, and the button comes back to life.
      state.claim = refusal(400, 'P0002', 'institution:code_unknown');
      await button.click(); await says(AR.unknown);
      await context.setOffline(true);
      await button.click();
      await says(AR.unsure);
      assert.equal(await button.isEnabled(), true, 'the button stays busy for good when the request cannot be made');
      await context.setOffline(false);
      assert.equal(await tab.locator('main').evaluate((m) => m.textContent.includes('SYNTHETIC-DATABASE') || m.textContent.includes('institution:')), false);

      // Pressed twice while the answer is on its way: one request, and the button says it is working.
      state.claim = 'ok'; state.delay = 700; calls.length = 0;
      const before = sent.length;
      await button.dblclick();
      await tab.locator('[data-claim-state="done"]').waitFor();
      assert.equal(rpcs('claim_institution_seat').length, 1, 'pressed twice, the code was sent twice');
      assert.deepEqual(sent.slice(before), [{ code: 'ABCDE-FGHJK', learnerProfileId: CHILD }]);
      assert.deepEqual(rpcs('claim_institution_seat')[0].payload, { p_code_hash: HASH, p_learner: CHILD });
      // Done: the title the database gave, kept in one piece, and where to find the course.
      const done = tab.locator('[data-claim-state="done"]');
      assert.equal(await done.locator('[role="status"]').textContent(), 'استُخدم الرمز. أُضيفت هذه الدورة: Synthetic Tajwid');
      assert.equal(await done.locator('bdi').textContent(), 'Synthetic Tajwid');
      assert.equal(await done.getByRole('link', { name: AR.learning, exact: true }).getAttribute('href'), '/learn');
      assert.ok(await fits(tab));
      await shot(tab, 'seats-claim-ar-390-done');

      // Another code: an empty field, and again nobody chosen.
      state.delay = 0;
      await done.getByRole('button', { name: AR.another, exact: true }).click();
      assert.equal(await field.inputValue(), '');
      assert.equal(await who.inputValue(), '');
      await field.fill('ABCDEFGHJK');
      assert.equal(await button.isDisabled(), true);
      // For oneself: no learner is named, and the database finds or makes the account's own.
      await who.selectOption('self');
      calls.length = 0; state.claim = { courseId: 'c-1' };
      await button.click();
      await tab.locator('[data-claim-state="done"]').waitFor();
      assert.deepEqual(rpcs('claim_institution_seat')[0].payload, { p_code_hash: HASH, p_learner: null });
      assert.equal(await tab.locator('[data-claim-state="done"] [role="status"]').textContent(), 'استُخدم الرمز وأُضيفت الدورة.');
      assert.deepEqual(direct, [], 'the browser talked to the database itself');
      assert.deepEqual(errors, []);
      await context.close();
    }
    // An account on its own, in English: asked nothing, and the code goes to no named learner.
    {
      state = fresh(); state.learners = ALONE;
      const { context, tab, errors } = await visit('/institution/claim', 'en', 390);
      assert.equal(await tab.locator('#seat-learner').count(), 0);
      assert.equal(await tab.locator('[data-claim-for="me"]').textContent(), EN.forMe);
      const button = tab.locator('[data-claim-button]');
      await tab.locator('#seat-code').fill('abcdefghjk');
      assert.equal(await button.isEnabled(), true);
      // A shape the route refuses is said, not sent on.
      await tab.locator('#seat-code').fill('abcdefghjo');
      calls.length = 0;
      await button.click();
      await tab.locator('[data-claim-refusal]').filter({ hasText: 'That is not the shape of a code. Check each letter and number against what the school gave you.' }).waitFor();
      assert.equal(rpcs('claim_institution_seat').length, 0);
      await tab.locator('#seat-code').fill('abcdefghjk');
      await button.click();
      await tab.locator('[data-claim-state="done"]').waitFor();
      assert.deepEqual(rpcs('claim_institution_seat')[0].payload, { p_code_hash: HASH, p_learner: null });
      assert.equal(await tab.locator('[data-claim-state="done"] [role="status"]').textContent(), 'The code was used. This course was added: Synthetic Tajwid');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Using a code in Arabic at 390: what is typed is reformed; nothing can be pressed until a learner is chosen; nine refusals said in Arabic with the code still in the field; no answer and no connection both say it is not known whether the code was used; pressed twice, one request; done names the course and where it is; another code starts with nobody chosen; for oneself no learner is named.');
  }
  console.log('Seats HTTP smoke passed. Not real Auth, RLS or the database’s own rules; every school, course, learner and code in it is invented, and no code was used on a real database.');
} catch (e) { console.error(seen.logs.slice(-4000)); throw e; }
finally {
  if (browser) await browser.close();
  try { process.kill(-next.pid, 'SIGTERM'); } catch { /* already exited */ }
  if (next.exitCode === null) await Promise.race([once(next, 'exit'), new Promise((r) => setTimeout(r, 5000))]);
  try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already exited */ }
  await new Promise((r) => fake.close(r));
}
