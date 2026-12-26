#!/usr/bin/env node
// What the production build sends to a browser, read after `next build`.
//
// `web/src/lib/client-bundle.test.ts` follows imports and says no client
// component can reach the catalogues. This reads the output and says none did:
// the import rule is a prediction about a bundler, and this is the bundler's
// answer. It takes one sentence from each of several languages out of the
// catalogue source and looks for it in every file under `.next/static`.
//
// Before 2026-11-17 every page loaded a 1.43 MB chunk (375 kB compressed)
// holding all fifty-one languages, because the provider in the root layout
// imported one small function from the file that imports them all.
//
//   node scripts/client-bundle-check.mjs            after a build in web/
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const statics = join(root, 'web', '.next', 'static');
const messages = join(root, 'web', 'src', 'lib', 'i18n', 'messages');

function fail(message) {
  console.error(`::error title=Client bundle::${message}`);
  process.exit(1);
}

if (!existsSync(statics)) fail('web/.next/static does not exist; run the production build first.');

// Sentences to look for: every quoted value of a few keys, in every language
// that has one, from the files themselves, so the list cannot go stale.
const needles = new Set();
for (const [file, key] of [
  ['lesson.ts', 'lesson.backToCourse'],
  ['learn.ts', 'learn.title'],
  ['course.ts', 'course.back'],
  ['assign.ts', 'assign.reviseExplain'],
  // The files part of the assignment page is a client component that is
  // handed its words; the sentence a learner reads when an upload's outcome
  // is unknown must not be in any script either.
  ['assign.ts', 'assign.fileErrUncertain'],
  ['assess.ts', 'assess.heading'],
  // The players are client components that ask for their sentences; the
  // lesson page hands those over in the page itself. The notice a learner
  // agrees to must be in the one page that shows it and in no script.
  ['player.ts', 'player.recoveryNotice'],
  // The discussion is a client component handed its words by the lesson
  // page. The sentence for a post nobody can confirm must be in that page
  // and in no script.
  ['lesson.ts', 'lesson.discussionUncertain'],
  // The profile form on the account page is a client component handed its
  // words. What the account page promises about closing an account, and what
  // the form says when a save fails, must be in that page and in no script.
  ['account.ts', 'account.closeBody'],
  ['account.ts', 'account.formFailed'],
  // The three forms on the family page are client components handed their
  // words, with no English of their own. What a reader is told about leaving
  // a family, and about a child nobody can confirm was added, must be in
  // that page and in no script.
  ['family.ts', 'family.leaveNote'],
  ['family.ts', 'family.childUnconfirmed'],
  // The buy form is a client component handed its words: a sentence for each
  // of thirty-one reasons, and it has no English of its own. What a buyer is
  // told when nobody can say whether an order exists, and when checkout is
  // closed, must be in that page and in no script.
  ['buy.ts', 'buy.unconfirmed'],
  ['buy.ts', 'buy.closedBody'],
  // The form that closes an account is a client component handed its words.
  // What a reader is told when nobody can say whether the account closed,
  // and what the page says can remain afterwards, must be in that page and
  // in no script.
  ['close.ts', 'close.unconfirmed'],
  ['close.ts', 'close.goesAnswers'],
  // The link that downloads a copy of your data is a client component handed
  // its words. What a reader is told at the eleventh copy in an hour, and
  // what the page says the copy leaves out, must be in that page and in no
  // script.
  ['export.ts', 'export.limit'],
  ['export.ts', 'export.outTokensNote'],
  // The three reading settings are a client component handed its words; the
  // file it shares with the server used to carry the name of every choice in
  // English. What a reader is told when the browser keeps nothing, and what
  // the page says nobody has tested, must be in that page and in no script.
  ['reading.ts', 'reading.notKept'],
  // (2026-11-27: the fourth setting and the button that reads a lesson aloud
  // are client components handed their words too. What the font does not
  // change, and what a reader is told when the device has no voice for the
  // lesson's language, must be in the page and in no script.)
  ['ease.ts', 'ease.lettersDyslexicNote'],
  ['ease.ts', 'ease.lettersElsewhere'],
  ['ease.ts', 'ease.untestedNote'],
  ['ease.ts', 'ease.noVoice'],
  ['ease.ts', 'ease.readNote'],
  // The form that puts a copy back is a client component handed its words.
  // What a reader is told when nobody can say whether the file was put back,
  // and what the page says no file ever puts back, must be in that page and
  // in no script.
  ['restore.ts', 'restore.unconfirmed'],
  ['restore.ts', 'restore.cannotCertNote'],
  // The phone number card is a client component handed its words. What a
  // reader is told when a change got no answer, and the sentence about who
  // may read the number, must be in the account page and in no script.
  ['phone.ts', 'phone.unconfirmed'],
  ['phone.ts', 'phone.lede'],
  // The merge panel is a client component handed its words. What a reader
  // is told when a merge got no answer, and what is deleted by one, must be
  // in the merge page and in no script.
  ['merge.ts', 'merge.unconfirmed'],
  ['merge.ts', 'merge.whatGoes'],
  // The sharing panel and the button that accepts an invitation are client
  // components handed their words. What a reader is told about an address
  // being answered the same way, and that an invitation was sent elsewhere,
  // must be in those two pages and in no script.
  ['share.ts', 'share.sameAnswer'],
  ['share.ts', 'share.acErrOther'],
  // The two copy buttons on the invitation page are a client component
  // handed five sentences. What a reader is told about nothing being paid
  // out, and that only a first name is shown, must be in that page and in
  // no script.
  ['refer.ts', 'refer.honesty'],
  ['refer.ts', 'refer.onlyFirstName'],
  // The page of sponsored seats has no script of its own. What it says
  // about zakat, and that it collects no payment, must be in that page and
  // in no script.
  ['sponsor.ts', 'sponsor.zakat'],
  ['sponsor.ts', 'sponsor.nextPledged'],
  // The pay page has a form, which is a script. What the form says is handed
  // to it by the page, in the reader's language; it is in no script.
  ['sponsor.ts', 'sponsor.payApprove'],
  ['sponsor.ts', 'sponsor.payNot'],
  // The pool and the asking page each have a form. Their words are handed to
  // them by the page too.
  ['sponsor.ts', 'sponsor.plWhyGone'],
  ['sponsor.ts', 'sponsor.rqDone'],
  ['sponsor.ts', 'sponsor.plPayBody'],
  // My orders has two forms, both handed their words by the page. That a
  // request is not a refund, that orders could not be read, and why a code
  // cannot be changed must be in that page and in no script.
  ['orders.ts', 'orders.rfSent'],
  ['orders.ts', 'orders.unread'],
  ['orders.ts', 'orders.pmWhyPaid'],
  // What you have paid has no script of its own. That asking is not a
  // refund, that a statement could not be read, and whose record this is
  // must be in that page and in nothing a browser downloads.
  ['billing.ts', 'billing.askNote'],
  ['billing.ts', 'billing.unread'],
  ['billing.ts', 'billing.recBody'],
  // The receipt is a server page with one island, a button that is handed
  // its label. What it says about an order that is not a receipt, one that
  // could not be read, and what the document is must be in that page and in
  // nothing a browser downloads.
  ['receipt.ts', 'receipt.notBody'],
  ['receipt.ts', 'receipt.unread'],
  ['receipt.ts', 'receipt.record'],
  // The notification centre is a server page with two islands, each handed
  // the words it says. What the page says about where a message goes, about
  // a centre it could not read, and what an island says when no answer came
  // back must be in nothing a browser downloads.
  ['notify.ts', 'notify.lead'],
  ['notify.ts', 'notify.unread'],
  ['notify.ts', 'notify.prefUnsure'],
  // The plans page is a server page, and the page a plan is paid for on
  // hands its form the words it says. What the list says about itself, about
  // plans it could not read, and what the form says when an order is left
  // waiting must be in nothing a browser downloads.
  ['plans.ts', 'plans.lede'],
  ['plans.ts', 'plans.unread'],
  ['plans.ts', 'plans.waiting'],
  // The page an account's plans are kept on is a server page, and hands its
  // two forms the words they say. What it says about itself and about plans
  // it could not read must be in nothing a browser downloads. (What the
  // forms say is in the page a browser is sent, not in a script.)
  ['subs.ts', 'subs.lede'],
  ['subs.ts', 'subs.unread'],
  ['subs.ts', 'subs.partUnread'],
  // The policy register and a document's page are server pages, and the
  // button that records an agreement is handed its words. What the register
  // says about itself, about policies it could not read and about a draft
  // must be in nothing a browser downloads.
  ['policy.ts', 'policy.lede'],
  ['policy.ts', 'policy.unread'],
  ['policy.ts', 'policy.draftBody'],
  // The institution page is a server page, and hands its two islands the
  // words they say. What it says about an institution it could not read and
  // about why nobody can join by an address must be in nothing a browser
  // downloads.
  ['inst.ts', 'inst.unread'],
  ['inst.ts', 'inst.joinClosed'],
  ['inst.ts', 'inst.noMatch'],
  // The page for a school's code and the page of what a school bought are
  // server pages, and the form is handed only what it says. What the school
  // is shown, a family that could not be read and what a member is told
  // must be in nothing a browser downloads.
  ['inst.ts', 'inst.claimSchoolSees'],
  ['inst.ts', 'inst.claimLearnersUnread'],
  ['inst.ts', 'inst.seatsMemberBody'],
  // The page that asks to teach is a server page, and hands its form and
  // its button the words they say. What it says before the form, and what
  // it says to somebody who teaches already or whose application could not
  // be read, must be in nothing a browser downloads.
  ['tapply.ts', 'tapply.byAppointment'],
  ['tapply.ts', 'tapply.unread'],
  ['tapply.ts', 'tapply.closed'],
  // An answer to an application to teach (2026-11-24): the promise on the
  // page that asks, and what its switch and its message say.
  ['tapply.ts', 'tapply.answerTold'],
  ['notify.ts', 'notify.dTeachAnswered'],
  ['notify.ts', 'notify.mTeachNote'],
  // The discussion boards are server pages and hand their forms the words
  // they say. What a reader is told before they write, who is let in and
  // what a board says when it could not be read must be in nothing a
  // browser downloads.
  ['board.ts', 'board.ruleStaff'],
  ['board.ts', 'board.notStudent'],
  ['board.ts', 'board.unread'],
  // The Translate button is a client component that is handed its words; a
  // child's first password and the staff page for teachers are server pages.
  // None of the three parts may be in what every page downloads.
  ['translate.ts', 'translate.by'],
  ['translate.ts', 'translate.offered'],
  ['translate.ts', 'kid.chooseLede'],
  ['translate.ts', 'tq.approveMeans'],
  // A child's own login is a client component handed its words by the family
  // page. What a guardian declares about a child's age, and what detaching
  // does not do, must be in that page and in no script.
  ['child-login.ts', 'family.loginConfirmTwelve'],
  ['child-login.ts', 'family.loginDetachMeans'],
  // Progress and achievements and the streak strip are drawn on the server
  // from `lib/progress-words.ts`; no script may carry their sentences.
  ['progress.ts', 'prog.offChildren'],
  ['progress.ts', 'prog.badgesLede'],
  // A learner's certificates, turning eighteen and a guardian's consent are
  // server pages. Their forms are client components handed their words as
  // props, so the parts themselves must be in nothing a browser downloads.
  ['certificates.ts', 'cert.sheetNote'],
  ['handover.ts', 'handover.keepMeans'],
  ['handover.ts', 'handover.errUnconfirmed'],
  ['guardians.ts', 'guard.fEvidenceHelp'],
  ['guardians.ts', 'guard.eUnconfirmed'],
  // The two pages where a certificate is checked have no script of their own.
  ['verify.ts', 'verify.notToldBody'],
  // The course page hands its button the words; none of them is in a script.
  ['course-page.ts', 'cpage.teacherUnnamedWhy'],
  // The door of a live class is handed its words too.
  ['live.ts', 'live.roomRule'],
  // The memorisation board is a script; its words are handed to it, not built into it.
  ['hifz.ts', 'hifz.addHelp'],
  ['hifz.ts', 'hifz.eUnconfirmed'],
  // Dated classes, save for later and ratings are scripts on the course page;
  // each is handed its words.
  ['course-parts.ts', 'cparts.classesBody'],
  ['course-parts.ts', 'cparts.revBody'],
  ['course-parts.ts', 'cparts.saveUnconfirmed'],
  // The saved list and the lessons kept on a device are scripts handed their
  // words (2026-11-27): what a removal leaves behind must be in no script.
  ['saved.ts', 'saved.unsure'],
  ['downloads.ts', 'downloads.devConfirm'],
  ['downloads.ts', 'downloads.removeUnconfirmed'],
  ['downloads.ts', 'downloads.needConnection'],
  // Asking for help (2026-11-27): two server pages and three scripts handed
  // their words. What a person is promised about who reads a request, and
  // what they are told when nobody can say whether it was sent, must be in
  // nothing a browser downloads.
  ['support.ts', 'support.lede'],
  ['support.ts', 'support.privacy'],
  ['support.ts', 'support.unsureSent'],
  ['support.ts', 'support.closeFinal'],
  // Asking about a lesson and a teacher's public page (2026-11-27): the
  // question box is a script handed its words. What the page promises about
  // rulings, and what it says when an answer could not be read, must be in
  // nothing a browser downloads.
  ['ask.ts', 'ask.rule'],
  ['ask.ts', 'ask.teacherCase'],
  ['ask.ts', 'ask.unsure'],
  ['teacher-page.ts', 'tpub.unread'],
  // A board member's own page (2026-11-27): the vote is a script handed its
  // words. That a vote cannot be undone, and what is said when nobody can
  // tell whether one was recorded, must be in nothing a browser downloads.
  ['panel.ts', 'panel.lede'],
  ['panel.ts', 'panel.cannotUndo'],
  ['panel.ts', 'panel.unsure'],
  ['panel.ts', 'panel.already'],
  // The reviewer register runs in the browser and is handed its words by
  // `/review`; no sentence of it belongs in a script.
  ['review.ts', 'review.applyWhy'],
  ['review.ts', 'review.qualRule'],
  ['review.ts', 'review.declareWhy'],
  ['review.ts', 'review.eUnsure'],
  // One assignment (2026-11-28): the decision and the declaration are
  // scripts handed their words by `/review/[assignmentId]`.
  ['review-assignment.ts', 'ra.notVerdict'],
  ['review-assignment.ts', 'ra.approveNote'],
  ['review-assignment.ts', 'ra.notMoved'],
  ['review-assignment.ts', 'ra.declareNote'],
  // The staff console (2026-11-28) is drawn on the server and nothing on it
  // is a script handed words: whose the switches are, and what a paused
  // queue still needs, must be in nothing a browser downloads.
  ['staff.ts', 'staff.notOwner'],
  ['staff.ts', 'staff.dormantBody'],
  ['staff.ts', 'staff.safeguarding'],
  // The sentence beside each link of the console (2026-11-28) is drawn on
  // the server too. Only the one word for the console in the navigation is
  // handed to a script, as a property, and it is not looked for here.
  ['console.ts', 'console.nRefunds'],
  ['console.ts', 'console.nScreenings'],
  ['console.ts', 'console.nIjazah'],
  // The owner's switchboard (2026-11-28). The switch and the revenue share
  // form are scripts, and the page hands them the reader's words as
  // properties: one language in the HTML, none in a script. What only the
  // owner may do, and what a refusal says, are looked for here.
  ['switch.ts', 'switch.lede'],
  ['switch.ts', 'switch.eNotOwner'],
  ['switch.ts', 'switch.eUnsure'],
  ['switch.ts', 'switch.rsBody'],
  ['switch.ts', 'switch.rsEUnsure'],
  // The teacher's dashboard (2026-11-28). The form that makes a course is a
  // script and is handed the reader's words as properties; what it says when
  // nobody knows whether a course was made, and what the screening record
  // stops, must be in the HTML of one language and in no script.
  ['teach.ts', 'teach.lede'],
  ['teach.ts', 'teach.scBlocks'],
  ['teach.ts', 'teach.ncEUnsure'],
  ['teach.ts', 'teach.ncEDuplicate'],
  // What an institution's administrators fill in (2026-11-28). The three
  // cards are a script and are handed the reader's words as properties; what
  // they say about a key, and when nobody knows whether something was done,
  // must be in the page of one language and in no script.
  ['iadm.ts', 'iadm.bBody'],
  ['iadm.ts', 'iadm.kOnce'],
  ['iadm.ts', 'iadm.eUnsure'],
  ['iadm.ts', 'iadm.eDomainTaken'],
  // The desk an institution's administrators make and withdraw codes at
  // (2026-11-28). The desk is a script and is handed the reader's words as
  // properties; that codes are shown once, what withdrawing a used code does
  // and what is said when nobody knows whether codes were made must be in
  // the page of one language and in no script.
  ['seat.ts', 'seat.what'],
  ['seat.ts', 'seat.nOnce'],
  ['seat.ts', 'seat.wUsed'],
  ['seat.ts', 'seat.eUnsureIssue'],
  // The staff page for scholarly panels (2026-11-29). Its seven controls are
  // a script and are handed the reader's words as properties; what dissolving
  // a panel does, that a decision contradicts the votes and what is said when
  // nobody knows whether something was done must be in the page of one
  // language and in no script.
  ['pcon.ts', 'pcon.lede'],
  ['pcon.ts', 'pcon.dissolveWarn'],
  ['pcon.ts', 'pcon.eContradicts'],
  ['pcon.ts', 'pcon.eBelowQuorum'],
  // The reviewer register and the queue of learner reviews (2026-11-29),
  // on the same rule; not looked for until the desk below was added.
  ['rreg.ts', 'rreg.lede'],
  ['rreg.ts', 'rreg.eUnsure'],
  ['crq.ts', 'crq.lede'],
  ['crq.ts', 'crq.eEdited'],
  // The staff desk for institutions (2026-11-29). Its four forms are a
  // script and are handed the reader's words as properties; what an
  // institution is not, that an institution keeps one administrator, that
  // an order was recorded since the page was read and what to do when
  // nobody knows whether one was must be in the page of one language and
  // in no script.
  ['idir.ts', 'idir.lede'],
  ['idir.ts', 'idir.notBody'],
  ['idir.ts', 'idir.eLastAdmin'],
  ['idir.ts', 'idir.eChanged'],
  ['idir.ts', 'idir.eUnsureOrder'],
  // Giving a course to a reviewer (2026-11-29). The form is a script and is
  // handed the reader's words as properties; who decides, what a set-aside
  // approval means, that nobody reviews their own course and what to do
  // when nobody knows whether a review was assigned must be in the page of
  // one language and in no script.
  ['rasg.ts', 'rasg.lede'],
  ['rasg.ts', 'rasg.asideWhy'],
  ['rasg.ts', 'rasg.eAuthor'],
  ['rasg.ts', 'rasg.eUnsure'],
  // The two panels under a version of a course (2026-11-30). Both are scripts
  // and are handed the reader's words as properties: a hundred and one
  // sentences in each language, which must be in the page of one language
  // and in no script.
  ['vpan.ts', 'vpan.needTitle'],
  ['vpan.ts', 'vpan.needRecountFailed'],
  ['vpan.ts', 'vpan.eWaivedByStaff'],
  ['vpan.ts', 'vpan.eUnsure'],
  // A teacher's money (2026-11-30). The form that asks to be paid and the
  // button that cancels are a script and are handed the reader's words as
  // properties; what the statement is, the sentence about tax a teacher
  // ticks, that a request is already waiting and what to do when nobody
  // knows whether one was recorded must be in the page of one language and
  // in no script.
  ['tmon.ts', 'tmon.earnLede'],
  ['tmon.ts', 'tmon.formTax'],
  ['tmon.ts', 'tmon.eWaiting'],
  ['tmon.ts', 'tmon.eUnsure'],
  // Finance's payout desk (2026-11-30). The buttons under a waiting request
  // and the form that changes the refund hold are scripts and are handed the
  // reader's words as properties; what the desk is, what recording a payment
  // does, that nothing is payable any more and what to do when nobody knows
  // whether a payment was recorded must be in the page of one language and
  // in no script.
  ['apay.ts', 'apay.lede'],
  ['apay.ts', 'apay.payWarn'],
  ['apay.ts', 'apay.eNothing'],
  ['apay.ts', 'apay.eUnsure'],
  // A teacher's course page (2026-11-30). The five small forms are scripts
  // and are handed the reader's words as properties; what rehearsing is,
  // that part of the page is still English, that a rejection is not final
  // and that the versions could not be read must be in the page of one
  // language and in no script.
  ['tcrs.ts', 'tcrs.rehearseNote'],
  ['tcrs.ts', 'tcrs.english'],
  ['tcrs.ts', 'tcrs.rejLede'],
  ['tcrs.ts', 'tcrs.versionsUnread'],
  // The curriculum builder on that page (2026-11-30). It is one script and
  // is handed the reader's words as a property: what a new draft copies,
  // why a published version is frozen, who reads a transcript, what a
  // source is for, and two of what it answers must be in the page of one
  // language and in no script.
  ['tcur.ts', 'tcur.newDraftNote'],
  ['tcur.ts', 'tcur.lockedPublished'],
  ['tcur.ts', 'tcur.trHint'],
  ['tcur.ts', 'tcur.srcLede'],
  ['tcur.ts', 'tcur.nPreviewOff'],
  ['tcur.ts', 'tcur.eLocked'],
  // A teacher's dated classes (2026-11-30). The list is one script and is
  // handed the reader's words as a property: what a dated class is, that
  // the classes could not be read, what switching them off leaves working,
  // what closing a class cannot undo, why the places cannot go below the
  // people in it and what is said when they would must be in the page of
  // one language and in no script.
  ['tcls.ts', 'tcls.lede'],
  ['tcls.ts', 'tcls.unread'],
  ['tcls.ts', 'tcls.off'],
  ['tcls.ts', 'tcls.closeSure'],
  ['tcls.ts', 'tcls.sizeHint'],
  ['tcls.ts', 'tcls.eTooSmall'],
  // The page of one class for its teacher (2026-11-30). It is drawn on the
  // server and the one script on it draws a moment: what the page shows and
  // does not show of a learner, what becomes of a copy, that nobody can be
  // put into a class, that the list is switched off and what the file is
  // must be in the page of one language and in no script.
  ['tros.ts', 'tros.what'],
  ['tros.ts', 'tros.copy'],
  ['tros.ts', 'tros.none'],
  ['tros.ts', 'tros.off'],
  ['tros.ts', 'tros.sheetNote'],
  // A teacher's assignments for one course (2026-11-30). The list is one
  // script and is handed the reader's words as a property: what an
  // assignment is, that the assignments could not be read, what switching
  // them off leaves working, what closing one cannot undo, what revising
  // keeps, that a mark cannot be changed and what is said when an assignment
  // moved meanwhile must be in the page of one language and in no script.
  ['tasg.ts', 'tasg.lede'],
  ['tasg.ts', 'tasg.unread'],
  ['tasg.ts', 'tasg.off'],
  ['tasg.ts', 'tasg.closeSure'],
  ['tasg.ts', 'tasg.revHint'],
  ['tasg.ts', 'tasg.markHint'],
  ['tasg.ts', 'tasg.eMoved'],
  // The teacher's live-classes page (2026-12-01) draws these words on the
  // server and hands the forms only their language's copy. No translation
  // sentence from the new part belongs in what the browser downloads.
  ['tliv.ts', 'tliv.lede'],
  ['tliv.ts', 'tliv.unread'],
  ['tliv.ts', 'tliv.cancelWarn'],
  ['tliv.ts', 'tliv.audienceLimit'],
  ['tliv.ts', 'tliv.recordingHelp'],
  ['tliv.ts', 'tliv.removeWarning'],
  ['tliv.ts', 'tliv.eNoRecording'],
]) {
  const path = join(messages, file);
  if (!existsSync(path)) fail(`${relative(root, path)} is missing; this check reads its sentences from it.`);
  const source = readFileSync(path, 'utf8');
  const pattern = new RegExp(`'${key.replace('.', '\\.')}':\\s*'((?:[^'\\\\]|\\\\.)+)'`, 'gu');
  for (const match of source.matchAll(pattern)) {
    // Only sentences no English page would contain by coincidence.
    if (/[^\u0000-\u007f]/u.test(match[1]) && match[1].length >= 6) needles.add(match[1]);
  }
}
if (needles.size < 20) fail(`only ${needles.size} sentences were found to look for; the check would prove nothing.`);

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, out);
    else out.push(path);
  }
  return out;
}

const all = files(statics);
const scripts = all.filter((path) => path.endsWith('.js'));
if (scripts.length < 10) fail(`only ${scripts.length} scripts under web/.next/static; is this a production build?`);

// A bundler may write a non-ASCII character as an escape. Look for both.
const escaped = (text) => [...text].map((ch) => (ch.charCodeAt(0) > 127 ? `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}` : ch)).join('');

const offenders = [];
let bytes = 0;
let compressed = 0;
let largest = { path: '', bytes: 0 };
for (const path of scripts) {
  const buffer = readFileSync(path);
  bytes += buffer.length;
  compressed += gzipSync(buffer).length;
  if (buffer.length > largest.bytes) largest = { path, bytes: buffer.length };
  const text = buffer.toString('utf8');
  const lower = text.toLowerCase();
  const found = [...needles].filter((needle) => text.includes(needle) || lower.includes(escaped(needle).toLowerCase()));
  if (found.length > 0) offenders.push(`${relative(root, path)} (${buffer.length} bytes) holds ${found.length} of ${needles.size} catalogue sentences`);
}

const kb = (n) => `${Math.round(n / 1024)} kB`;
const summary =
  `${scripts.length} scripts, ${kb(bytes)} (${kb(compressed)} compressed one by one); ` +
  `largest ${relative(statics, largest.path)} at ${kb(largest.bytes)}; looked for ${needles.size} sentences`;

if (offenders.length > 0) {
  fail(`A script the browser downloads contains the translation catalogues. ${offenders.join('; ')}. ${summary}. ` +
    'Find the client component that imports them: node --experimental-strip-types --test web/src/lib/client-bundle.test.ts');
}

// One script that large is the shape the catalogues had. Not a budget for the
// site, a tripwire for the same mistake with different contents.
const LIMIT = 700 * 1024;
if (largest.bytes > LIMIT) {
  fail(`${relative(root, largest.path)} is ${kb(largest.bytes)}, above the ${kb(LIMIT)} tripwire. ${summary}.`);
}

console.log(`::notice title=Client bundle::No catalogue sentence in any script. ${summary}.`);
