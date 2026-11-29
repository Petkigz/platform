import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * Giving a course to a reviewer, `/admin/reviews`: what the page is for and
 * who decides, how many versions wait and how many reviewers are verified,
 * the versions whose approval was set aside when their reviewer was
 * suspended, the facts beside each version, who has it open, the form that
 * assigns it, what came of assigning, and a sentence for each way an
 * assignment is refused.
 *
 * Written on 2026-11-29, in the same twenty-seven languages as the other
 * staff pages (`staff.`, `console.`, `pcon.`, `rreg.`, `crq.`, `idir.`).
 * **Written by the people who built the site and read by no speaker.**
 * Several of these sentences say what a member of staff can rely on: that a
 * reviewer cannot take a course and a teacher cannot choose a reviewer, that
 * an approval set aside no longer counts, that a published course stays
 * published until staff withdraw it, that nobody is the scholarly reviewer
 * of their own course, that nothing was assigned a second time, and what to
 * do when nobody knows whether an assignment was made. A wrong one
 * misdescribes a rule, and the last of them could have one version given to
 * one reviewer twice over, if the database did not refuse the second.
 * Nothing here enforces any of it: the database and the route decide,
 * whatever the sentence says.
 *
 * Every count is a name, a colon and `{count}`, so that no language needs a
 * plural form. `{count}`, `{standing}`, `{needed}`, `{passed}`, `{all}` and
 * `{number}` arrive in the reader's digits.
 *
 * A "review", a "reviewer", "verified", "suspended", "set aside", the
 * "register", a "subject" and "staff" are said as `rreg.` says them, since
 * this page and the register describe one rule; a "version", "submitted"
 * and "approved" as `pcon.` says them; a "teacher" as `ra.` says it. To
 * "assign" is the word `rreg.noneVerified` already uses for it. French puts
 * a no-break space before `:` and `;`. Uzbek writes oʻ and gʻ with U+02BB
 * and the glottal mark with U+02BC. Thai has no full stops. Chinese never
 * says 您. Dari is the Persian with the words the older parts use in
 * Afghanistan.
 *
 * Sixteen sentences are copies, letter for letter, of what older parts say
 * in every one of the languages: the eyebrow, the title (the register's
 * link to this page), the count of verified reviewers, "the register could
 * not be read", "Version {number}", "Approved", "Submitted for review", the
 * heading over what a version still needs, the note that what follows is in
 * English, the register's name, "A reviewer with no name", "Kind of
 * review", its two kinds, "Working…" and the refusal for somebody signed
 * out. They are copied rather than borrowed so that this part is whole on
 * its own.
 *
 * Not here: a course's title and a reviewer's name are somebody's own
 * words, in whatever language they were typed. The two panels under "what
 * this version still needs" are shared with the reviewer's and the
 * teacher's pages and are still in English; the page marks them as English
 * and says so. Nothing the database says in its own words is here either: a
 * refusal reaches the reader as one of the `rasg.e…` sentences or not at
 * all.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/rasg.txt`.
 */
export const RASG: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'rasg.eyebrow': 'الإدارة',
    'rasg.title': 'إسناد المراجعات',
    'rasg.lede':
      'دورات تنتظر مراجعًا. إسناد المراجعة قرار يتخذه الطاقم: لا يستطيع المراجع أن يأخذ دورة لنفسه، ولا يستطيع المعلّم أن يختار من يراجع دورته.',
    'rasg.nSubmitted': 'مقدَّمة للمراجعة: {count}',
    'rasg.nVerified': 'المراجعون الموثَّقون: {count}',
    'rasg.noneVerified':
      'لا يوجد مراجع موثَّق حتى الآن، فلا يمكن إسناد شيء مما في الأسفل. يتقدّم الشخص بنفسه من صفحة المراجعة الخاصة به، ويُنظر في طلبه في سجلّ المراجعين؛ ولا يستطيع الطاقم أن يجعل غيره مراجعًا.',
    'rasg.unread':
      'تعذّرت الآن قراءة الدورات المقدَّمة للمراجعة. لم يتغيّر شيء. حاول مرة أخرى بعد قليل.',
    'rasg.registerUnread': 'تعذّرت قراءة السجل الآن. لم يتغيّر شيء. حاول مرة أخرى بعد قليل.',
    'rasg.asideUnread':
      'تعذّرت قراءة ما إذا كانت هناك دورة تنتظر مراجعة جديدة. أعد تحميل الصفحة قبل أن تعدّ القائمة أدناه كاملة.',
    'rasg.asideHead': 'تنتظر مراجعة جديدة: {count}',
    'rasg.asideWhy':
      'مراجع وافق على هذه الإصدارات ثم أُوقف بعد ذلك، فنُحّيت موافقته ولم تعد تُحتسب. يحتاج كل منها إلى مراجعة من مراجع موثَّق آخر. الدورة المنشورة من قبل تبقى منشورة في هذه الأثناء؛ وسحبها قرارك أنت، ولا تفعله أي مراجعة.',
    'rasg.asideBelow': 'منها إصدارات مقدَّمة للمراجعة، معلَّمة في القائمة أدناه: {count}',
    'rasg.noTitle': 'دورة تعذّرت قراءة عنوانها',
    'rasg.version': 'الإصدار {number}',
    'rasg.stPublished': 'منشورة، وما زالت منشورة',
    'rasg.stApproved': 'موافَق عليها، غير منشورة',
    'rasg.fSetAside': 'موافقات نُحّيت لأن المراجع أُوقف: {count}',
    'rasg.fStanding': 'موافقات ما زالت قائمة: {standing}. المطلوب: {needed}',
    'rasg.fOpenReq':
      'متطلبات مراجعة فُتحت من جديد، وكل منها يحتاج إلى مراجع يحق له مراجعة مادته: {count}',
    'rasg.fAgainst': 'مراجعون أعادوا هذا الإصدار أو رفضوه: {count}',
    'rasg.fStillPublished': 'ما زال منشورًا: لا يسحبه أحد سواك.',
    'rasg.fNotMoved': 'لم يُحرَّك من مكانه.',
    'rasg.open': 'مراجعات أُسندت وما زالت مفتوحة: {count}',
    'rasg.noneOpen': 'لا أحد لديه مراجعة مفتوحة لهذا الإصدار.',
    'rasg.openUnread': 'تعذّرت الآن قراءة من لديه مراجعة مفتوحة لهذا الإصدار.',
    'rasg.subHead': 'مقدَّمة للمراجعة',
    'rasg.none': 'لم يُقدَّم شيء للمراجعة.',
    'rasg.reqOpen': 'متطلبات مراجعة ما زالت مفتوحة: {count}',
    'rasg.needsUnread': 'تعذّرت الآن قراءة متطلبات المراجعة لهذا الإصدار. أعد تحميل الصفحة.',
    'rasg.needs': 'ما تحتاج إليه هذه النسخة، وما جرى التحقق منه',
    'rasg.checks': 'الفحوص الناجحة: {passed} من {all}',
    'rasg.english': 'اللوحتان التاليتان بالإنجليزية في الوقت الحاضر.',
    'rasg.regLink': 'سجلّ المراجعين',
    'rasg.assign': 'أسنِد إلى مراجع',
    'rasg.reviewer': 'المراجع',
    'rasg.unnamed': 'مراجع بلا اسم',
    'rasg.scope': 'نوع المراجعة',
    'rasg.scopeTechnical': 'تقنية',
    'rasg.scopeScholarly': 'علمية',
    'rasg.submit': 'أسنِد',
    'rasg.working': 'جارٍ العمل…',
    'rasg.done': 'أُسندت. يجدها المراجع في صفحة المراجعة الخاصة به، وله أن يقبلها أو يعتذر عنها.',
    'rasg.eSignedOut': 'سجّل الدخول من جديد أولًا.',
    'rasg.eNotYours': 'الطاقم وحده يسند المراجعات. لم يتغيّر شيء.',
    'rasg.eChoose': 'اختر مراجعًا أولًا.',
    'rasg.eAuthor':
      'هذا المراجع هو من كتب هذا الإصدار، ولا أحد يكون المراجع العلمي لدورته. اختر مراجعًا آخر.',
    'rasg.eNotActive': 'هذا الشخص لم يعد مراجعًا موثَّقًا. لم يُسند شيء. أعد تحميل الصفحة.',
    'rasg.eNotAuthorised':
      'هذا المراجع لا يحق له مراجعة مادة يتطلبها هذا الإصدار، في هذا النوع من المراجعة. اختر مراجعًا آخر، أو امنحه المادة أولًا في سجلّ المراجعين.',
    'rasg.eConflict':
      'إفصاح في سجلّ المراجعين يمنع إسناد هذا الإصدار إلى هذا المراجع. اختر مراجعًا آخر.',
    'rasg.eAlready':
      'هذا المراجع لديه من قبل مراجعة مفتوحة لهذا الإصدار من هذا النوع. لم يُسند شيء مرة ثانية.',
    'rasg.eGone': 'هذا الإصدار أو هذا المراجع لم يعد موجودًا. أعد تحميل الصفحة.',
    'rasg.eRefused': 'لم تُسند. أعد تحميل الصفحة لترى ما ينتظر.',
    'rasg.eUnsure':
      'لا أحد يستطيع أن يقول هل أُسندت. أعد تحميل الصفحة وانظر من لديه مراجعة مفتوحة لهذا الإصدار قبل أن تسندها من جديد.',
  },
  ur: {
    'rasg.eyebrow': 'انتظامیہ',
    'rasg.title': 'جائزے تفویض کریں',
    'rasg.lede':
      'جائزہ لینے والے کے منتظر کورس۔ جائزہ سونپنا عملے کا فیصلہ ہے: جائزہ لینے والا خود کوئی کورس نہیں لے سکتا، اور استاد یہ نہیں چن سکتا کہ اس کے کورس کا جائزہ کون لے۔',
    'rasg.nSubmitted': 'جائزے کے لیے جمع: {count}',
    'rasg.nVerified': 'تصدیق شدہ جائزہ لینے والے: {count}',
    'rasg.noneVerified':
      'ابھی تک کوئی تصدیق شدہ جائزہ لینے والا نہیں، اس لیے نیچے کی کوئی چیز سونپی نہیں جا سکتی۔ ہر شخص اپنے جائزے کے صفحے سے خود درخواست دیتا ہے اور اس کی جانچ جائزہ لینے والوں کے رجسٹر میں ہوتی ہے؛ عملہ کسی اور کو جائزہ لینے والا نہیں بنا سکتا۔',
    'rasg.unread':
      'جائزے کے لیے جمع کورس ابھی پڑھے نہیں جا سکے۔ کچھ نہیں بدلا۔ تھوڑی دیر میں دوبارہ کوشش کریں۔',
    'rasg.registerUnread':
      'رجسٹر ابھی پڑھا نہیں جا سکا۔ کچھ نہیں بدلا۔ تھوڑی دیر میں دوبارہ کوشش کریں۔',
    'rasg.asideUnread':
      'یہ پڑھا نہیں جا سکا کہ کوئی کورس نئے جائزے کا منتظر ہے یا نہیں۔ نیچے کی فہرست کو مکمل سمجھنے سے پہلے صفحہ دوبارہ کھولیں۔',
    'rasg.asideHead': 'نئے جائزے کے منتظر: {count}',
    'rasg.asideWhy':
      'جس جائزہ لینے والے نے انہیں منظور کیا تھا اسے بعد میں معطل کر دیا گیا، اس لیے وہ منظوری الگ رکھ دی گئی اور اب شمار نہیں ہوتی۔ ہر ایک کو کسی دوسرے تصدیق شدہ جائزہ لینے والے کا جائزہ درکار ہے۔ جو کورس پہلے سے شائع ہے وہ اس دوران شائع رہتا ہے؛ اسے ہٹانا آپ کا فیصلہ ہے، کوئی جائزہ یہ نہیں کرتا۔',
    'rasg.asideBelow': 'ان میں سے جائزے کے لیے جمع ورژن، جو نیچے کی فہرست میں نشان زد ہیں: {count}',
    'rasg.noTitle': 'ایک کورس جس کا عنوان پڑھا نہیں جا سکا',
    'rasg.version': 'ورژن {number}',
    'rasg.stPublished': 'شائع شدہ، اور اب بھی شائع ہے',
    'rasg.stApproved': 'منظور، غیر شائع شدہ',
    'rasg.fSetAside': 'منظوریاں جو جائزہ لینے والے کی معطلی کی وجہ سے الگ رکھی گئیں: {count}',
    'rasg.fStanding': 'منظوریاں جو اب بھی قائم ہیں: {standing}۔ درکار: {needed}',
    'rasg.fOpenReq':
      'جائزے کے تقاضے جو دوبارہ کھل گئے، اور ہر ایک کو ایسا جائزہ لینے والا چاہیے جو اس کے مضمون کا جائزہ لے سکتا ہو: {count}',
    'rasg.fAgainst': 'جائزہ لینے والے جنہوں نے یہ ورژن واپس کیا یا مسترد کیا: {count}',
    'rasg.fStillPublished': 'یہ اب بھی شائع ہے: آپ کے سوا اسے کوئی نہیں ہٹاتا۔',
    'rasg.fNotMoved': 'اسے اپنی جگہ سے نہیں ہٹایا گیا۔',
    'rasg.open': 'سونپے گئے جائزے جو اب بھی کھلے ہیں: {count}',
    'rasg.noneOpen': 'اس ورژن کا کوئی جائزہ کسی کے پاس کھلا نہیں۔',
    'rasg.openUnread': 'یہ ابھی پڑھا نہیں جا سکا کہ اس ورژن کا جائزہ کس کے پاس کھلا ہے۔',
    'rasg.subHead': 'جائزے کے لیے جمع',
    'rasg.none': 'جائزے کے لیے کچھ جمع نہیں ہوا۔',
    'rasg.reqOpen': 'جائزے کے تقاضے جو اب بھی کھلے ہیں: {count}',
    'rasg.needsUnread': 'اس ورژن کے جائزے کے تقاضے ابھی پڑھے نہیں جا سکے۔ صفحہ دوبارہ کھولیں۔',
    'rasg.needs': 'اس نسخے کو کیا درکار ہے، اور کیا جانچا جا چکا ہے',
    'rasg.checks': 'کامیاب جانچیں: {all} میں سے {passed}',
    'rasg.english': 'نیچے کے دونوں خانے فی الحال انگریزی میں ہیں۔',
    'rasg.regLink': 'جائزہ لینے والوں کا رجسٹر',
    'rasg.assign': 'جائزہ لینے والے کو سونپیں',
    'rasg.reviewer': 'جائزہ لینے والا',
    'rasg.unnamed': 'بے نام جائزہ لینے والا',
    'rasg.scope': 'جائزے کی قسم',
    'rasg.scopeTechnical': 'تکنیکی',
    'rasg.scopeScholarly': 'علمی',
    'rasg.submit': 'سونپیں',
    'rasg.working': 'کام جاری ہے…',
    'rasg.done':
      'سونپ دیا گیا۔ جائزہ لینے والا اسے اپنے جائزے کے صفحے پر پائے گا، اور اسے قبول کر سکتا ہے یا معذرت کر سکتا ہے۔',
    'rasg.eSignedOut': 'پہلے دوبارہ سائن ان کریں۔',
    'rasg.eNotYours': 'جائزہ صرف عملہ سونپتا ہے۔ کچھ نہیں بدلا۔',
    'rasg.eChoose': 'پہلے جائزہ لینے والا چنیں۔',
    'rasg.eAuthor':
      'یہ ورژن اسی جائزہ لینے والے نے لکھا ہے، اور کوئی اپنے ہی کورس کا علمی جائزہ لینے والا نہیں ہوتا۔ کوئی دوسرا جائزہ لینے والا چنیں۔',
    'rasg.eNotActive':
      'یہ شخص اب تصدیق شدہ جائزہ لینے والا نہیں رہا۔ کچھ نہیں سونپا گیا۔ صفحہ دوبارہ کھولیں۔',
    'rasg.eNotAuthorised':
      'یہ جائزہ لینے والا اس قسم کے جائزے میں اس مضمون کا جائزہ نہیں لے سکتا جو اس ورژن کو درکار ہے۔ کوئی دوسرا جائزہ لینے والا چنیں، یا پہلے جائزہ لینے والوں کے رجسٹر میں اسے وہ مضمون دیں۔',
    'rasg.eConflict':
      'جائزہ لینے والوں کے رجسٹر کا ایک اعلان اس جائزہ لینے والے کو یہ ورژن سونپے جانے سے روکتا ہے۔ کوئی دوسرا جائزہ لینے والا چنیں۔',
    'rasg.eAlready':
      'اس جائزہ لینے والے کے پاس اس قسم کے جائزے کے لیے یہ ورژن پہلے سے کھلا ہے۔ دوسری بار کچھ نہیں سونپا گیا۔',
    'rasg.eGone': 'یہ ورژن یا یہ جائزہ لینے والا اب موجود نہیں۔ صفحہ دوبارہ کھولیں۔',
    'rasg.eRefused': 'یہ نہیں سونپا گیا۔ صفحہ دوبارہ کھولیں اور دیکھیں کہ کیا منتظر ہے۔',
    'rasg.eUnsure':
      'کوئی نہیں بتا سکتا کہ یہ سونپا گیا یا نہیں۔ صفحہ دوبارہ کھولیں اور دوبارہ سونپنے سے پہلے دیکھ لیں کہ اس ورژن کا جائزہ کس کے پاس کھلا ہے۔',
  },
  fa: {
    'rasg.eyebrow': 'مدیریت',
    'rasg.title': 'واگذاری بازبینی‌ها',
    'rasg.lede':
      'دوره‌هایی که منتظر بازبین‌اند. واگذاری بازبینی تصمیم کارکنان است: بازبین نمی‌تواند دوره‌ای را برای خودش بردارد، و معلم نمی‌تواند انتخاب کند چه کسی دوره‌اش را بازبینی کند.',
    'rasg.nSubmitted': 'فرستاده‌شده برای بازبینی: {count}',
    'rasg.nVerified': 'بازبین‌های تأییدشده: {count}',
    'rasg.noneVerified':
      'هنوز هیچ بازبین تأییدشده‌ای نیست، پس هیچ‌یک از موارد پایین را نمی‌توان واگذار کرد. هر کس خودش، از صفحهٔ بازبینی خودش، درخواست می‌دهد و در فهرست بازبینان بررسی می‌شود؛ کارکنان نمی‌توانند کس دیگری را بازبین کنند.',
    'rasg.unread':
      'دوره‌های فرستاده‌شده برای بازبینی اکنون خوانده نشد. چیزی تغییر نکرد. کمی بعد دوباره تلاش کنید.',
    'rasg.registerUnread': 'فهرست اکنون خوانده نشد. چیزی تغییر نکرد. کمی بعد دوباره تلاش کنید.',
    'rasg.asideUnread':
      'خوانده نشد که آیا دوره‌ای منتظر بازبینی تازه است یا نه. پیش از آنکه فهرست پایین را کامل بدانید، صفحه را دوباره بار کنید.',
    'rasg.asideHead': 'منتظر بازبینی تازه: {count}',
    'rasg.asideWhy':
      'بازبینی که این‌ها را تأیید کرده بود بعداً تعلیق شد، پس آن تأیید کنار گذاشته شد و دیگر به حساب نمی‌آید. هر یک به بازبینیِ بازبین تأییدشدهٔ دیگری نیاز دارد. دوره‌ای که پیش‌تر منتشر شده در این میان منتشر می‌ماند؛ برداشتن آن تصمیم شماست و هیچ بازبینی‌ای این کار را نمی‌کند.',
    'rasg.asideBelow':
      'از این میان، نسخه‌های فرستاده‌شده برای بازبینی که در فهرست پایین نشان‌دار شده‌اند: {count}',
    'rasg.noTitle': 'دوره‌ای که عنوانش خوانده نشد',
    'rasg.version': 'نسخهٔ {number}',
    'rasg.stPublished': 'منتشرشده، و هنوز منتشر است',
    'rasg.stApproved': 'تأییدشده، منتشرنشده',
    'rasg.fSetAside': 'تأییدهایی که به سبب تعلیق بازبین کنار گذاشته شد: {count}',
    'rasg.fStanding': 'تأییدهایی که هنوز پابرجاست: {standing}. لازم: {needed}',
    'rasg.fOpenReq':
      'الزام‌های بازبینی که دوباره باز شده‌اند و هر یک بازبینی می‌خواهد که بتواند موضوع آن را بازبینی کند: {count}',
    'rasg.fAgainst': 'بازبین‌هایی که این نسخه را برگردانده یا رد کرده‌اند: {count}',
    'rasg.fStillPublished': 'هنوز منتشر است: جز شما کسی آن را برنمی‌دارد.',
    'rasg.fNotMoved': 'جابه‌جا نشده است.',
    'rasg.open': 'بازبینی‌های واگذارشده که هنوز بازند: {count}',
    'rasg.noneOpen': 'هیچ‌کس بازبینیِ بازی از این نسخه ندارد.',
    'rasg.openUnread': 'اکنون خوانده نشد که چه کسی بازبینیِ بازی از این نسخه دارد.',
    'rasg.subHead': 'فرستاده‌شده برای بازبینی',
    'rasg.none': 'چیزی برای بازبینی فرستاده نشده است.',
    'rasg.reqOpen': 'الزام‌های بازبینی که هنوز بازند: {count}',
    'rasg.needsUnread': 'الزام‌های بازبینیِ این نسخه اکنون خوانده نشد. صفحه را دوباره بار کنید.',
    'rasg.needs': 'آنچه این نسخه لازم دارد، و آنچه بررسی شده است',
    'rasg.checks': 'بررسی‌های موفق: {passed} از {all}',
    'rasg.english': 'دو بخش زیر فعلاً به انگلیسی است.',
    'rasg.regLink': 'فهرست بازبینان',
    'rasg.assign': 'واگذاری به یک بازبین',
    'rasg.reviewer': 'بازبین',
    'rasg.unnamed': 'بازبین بی‌نام',
    'rasg.scope': 'نوع بازبینی',
    'rasg.scopeTechnical': 'فنی',
    'rasg.scopeScholarly': 'علمی',
    'rasg.submit': 'واگذار کنید',
    'rasg.working': 'در حال انجام…',
    'rasg.done':
      'واگذار شد. بازبین آن را در صفحهٔ بازبینی خودش می‌یابد و می‌تواند آن را بپذیرد یا نپذیرد.',
    'rasg.eSignedOut': 'نخست دوباره وارد شوید.',
    'rasg.eNotYours': 'فقط کارکنان بازبینی واگذار می‌کنند. چیزی تغییر نکرد.',
    'rasg.eChoose': 'نخست یک بازبین انتخاب کنید.',
    'rasg.eAuthor':
      'این بازبین خودش این نسخه را نوشته است، و هیچ‌کس بازبین علمی دورهٔ خودش نیست. بازبین دیگری انتخاب کنید.',
    'rasg.eNotActive':
      'این شخص دیگر بازبین تأییدشده نیست. چیزی واگذار نشد. صفحه را دوباره بار کنید.',
    'rasg.eNotAuthorised':
      'این بازبین نمی‌تواند موضوعی را که این نسخه لازم دارد، در این نوع بازبینی، بازبینی کند. بازبین دیگری انتخاب کنید، یا نخست در فهرست بازبینان آن موضوع را به او بدهید.',
    'rasg.eConflict':
      'یک اعلام تعارض در فهرست بازبینان مانع واگذاری این نسخه به این بازبین است. بازبین دیگری انتخاب کنید.',
    'rasg.eAlready':
      'این بازبین از پیش بازبینیِ بازی از این نسخه، از همین نوع، دارد. چیزی برای بار دوم واگذار نشد.',
    'rasg.eGone': 'این نسخه یا این بازبین دیگر وجود ندارد. صفحه را دوباره بار کنید.',
    'rasg.eRefused': 'واگذار نشد. صفحه را دوباره بار کنید تا ببینید چه چیزی منتظر است.',
    'rasg.eUnsure':
      'هیچ‌کس نمی‌تواند بگوید واگذار شد یا نه. صفحه را دوباره بار کنید و پیش از واگذاری دوباره ببینید چه کسی بازبینیِ بازی از این نسخه دارد.',
  },
  'fa-af': {
    'rasg.eyebrow': 'اداره',
    'rasg.title': 'سپردن بازبینی‌ها',
    'rasg.lede':
      'کورس‌هایی که منتظر بازبین‌اند. سپردن بازبینی تصمیم کارمندان است: بازبین نمی‌تواند کورسی را برای خودش بگیرد، و استاد نمی‌تواند انتخاب کند چه کسی کورسش را بازبینی کند.',
    'rasg.nSubmitted': 'فرستاده‌شده برای بازبینی: {count}',
    'rasg.nVerified': 'بازبین‌های تأییدشده: {count}',
    'rasg.noneVerified':
      'هنوز هیچ بازبین تأییدشده‌ای نیست، پس هیچ‌یک از موارد پایین را نمی‌توان سپرد. هر کس خودش، از صفحهٔ بازبینی خودش، درخواست می‌دهد و در فهرست بازبین‌ها بررسی می‌شود؛ کارمندان نمی‌توانند کس دیگری را بازبین کنند.',
    'rasg.unread':
      'کورس‌های فرستاده‌شده برای بازبینی فعلاً خوانده نشد. چیزی تغییر نکرد. کمی بعد دوباره کوشش کنید.',
    'rasg.registerUnread': 'فهرست فعلاً خوانده نشد. چیزی تغییر نکرد. کمی بعد دوباره کوشش کنید.',
    'rasg.asideUnread':
      'خوانده نشد که آیا کورسی منتظر بازبینی تازه است یا نه. پیش از آنکه فهرست پایین را مکمل بدانید، صفحه را دوباره باز کنید.',
    'rasg.asideHead': 'منتظر بازبینی تازه: {count}',
    'rasg.asideWhy':
      'بازبینی که این‌ها را تأیید کرده بود بعداً تعلیق شد، پس آن تأیید کنار گذاشته شد و دیگر حساب نمی‌شود. هر یک به بازبینیِ بازبین تأییدشدهٔ دیگری نیاز دارد. کورسی که پیش‌تر نشر شده در این میان نشرشده می‌ماند؛ برداشتن آن تصمیم شماست و هیچ بازبینی‌ای این کار را نمی‌کند.',
    'rasg.asideBelow':
      'از این میان، نسخه‌های فرستاده‌شده برای بازبینی که در فهرست پایین نشانی شده‌اند: {count}',
    'rasg.noTitle': 'کورسی که عنوانش خوانده نشد',
    'rasg.version': 'نسخهٔ {number}',
    'rasg.stPublished': 'نشرشده، و هنوز نشر است',
    'rasg.stApproved': 'تأییدشده، نشرنشده',
    'rasg.fSetAside': 'تأییدهایی که به سبب تعلیق بازبین کنار گذاشته شد: {count}',
    'rasg.fStanding': 'تأییدهایی که هنوز پابرجاست: {standing}. ضرورت: {needed}',
    'rasg.fOpenReq':
      'شرط‌های بازبینی که دوباره باز شده‌اند و هر یک بازبینی می‌خواهد که بتواند مضمون آن را بازبینی کند: {count}',
    'rasg.fAgainst': 'بازبین‌هایی که این نسخه را پس فرستاده یا رد کرده‌اند: {count}',
    'rasg.fStillPublished': 'هنوز نشر است: جز شما کسی آن را برنمی‌دارد.',
    'rasg.fNotMoved': 'از جایش حرکت داده نشده است.',
    'rasg.open': 'بازبینی‌های سپرده‌شده که هنوز بازند: {count}',
    'rasg.noneOpen': 'هیچ‌کس بازبینیِ بازِ این نسخه را در دست ندارد.',
    'rasg.openUnread': 'فعلاً خوانده نشد که بازبینیِ بازِ این نسخه در دست چه کسی است.',
    'rasg.subHead': 'فرستاده‌شده برای بازبینی',
    'rasg.none': 'چیزی برای بازبینی فرستاده نشده است.',
    'rasg.reqOpen': 'شرط‌های بازبینی که هنوز بازند: {count}',
    'rasg.needsUnread': 'شرط‌های بازبینیِ این نسخه فعلاً خوانده نشد. صفحه را دوباره باز کنید.',
    'rasg.needs': 'آنچه این نسخه ضرورت دارد، و آنچه بررسی شده است',
    'rasg.checks': 'بررسی‌های کامیاب: {passed} از {all}',
    'rasg.english': 'دو بخش زیر فعلاً به انگلیسی است.',
    'rasg.regLink': 'فهرست بازبین‌ها',
    'rasg.assign': 'سپردن به یک بازبین',
    'rasg.reviewer': 'بازبین',
    'rasg.unnamed': 'بازبین بی‌نام',
    'rasg.scope': 'نوع بازبینی',
    'rasg.scopeTechnical': 'تخنیکی',
    'rasg.scopeScholarly': 'علمی',
    'rasg.submit': 'بسپارید',
    'rasg.working': 'در حال اجرا…',
    'rasg.done':
      'سپرده شد. بازبین آن را در صفحهٔ بازبینی خودش می‌یابد و می‌تواند آن را بپذیرد یا نپذیرد.',
    'rasg.eSignedOut': 'اول دوباره داخل شوید.',
    'rasg.eNotYours': 'تنها کارمندان بازبینی می‌سپارند. چیزی تغییر نکرد.',
    'rasg.eChoose': 'اول یک بازبین انتخاب کنید.',
    'rasg.eAuthor':
      'این بازبین خودش این نسخه را نوشته است، و هیچ‌کس بازبین علمی کورس خودش نیست. بازبین دیگری انتخاب کنید.',
    'rasg.eNotActive':
      'این شخص دیگر بازبین تأییدشده نیست. چیزی سپرده نشد. صفحه را دوباره باز کنید.',
    'rasg.eNotAuthorised':
      'این بازبین نمی‌تواند مضمونی را که این نسخه ضرورت دارد، در این نوع بازبینی، بازبینی کند. بازبین دیگری انتخاب کنید، یا اول در فهرست بازبین‌ها آن مضمون را به او بدهید.',
    'rasg.eConflict':
      'یک اعلام تعارض در فهرست بازبین‌ها مانع سپردن این نسخه به این بازبین است. بازبین دیگری انتخاب کنید.',
    'rasg.eAlready':
      'این بازبین از پیش بازبینیِ بازی از این نسخه، از همین نوع، دارد. چیزی برای بار دوم سپرده نشد.',
    'rasg.eGone': 'این نسخه یا این بازبین دیگر وجود ندارد. صفحه را دوباره باز کنید.',
    'rasg.eRefused': 'سپرده نشد. صفحه را دوباره باز کنید تا ببینید چه چیزی منتظر است.',
    'rasg.eUnsure':
      'هیچ‌کس گفته نمی‌تواند که سپرده شد یا نه. صفحه را دوباره باز کنید و پیش از دوباره سپردن ببینید بازبینیِ بازِ این نسخه در دست چه کسی است.',
  },
  tr: {
    'rasg.eyebrow': 'Yönetim',
    'rasg.title': 'Değerlendirme ata',
    'rasg.lede':
      'Değerlendirici bekleyen kurslar. Değerlendirme atamak görevlilerin kararıdır: bir değerlendirici kendine kurs alamaz, bir öğretmen de kursunu kimin değerlendireceğini seçemez.',
    'rasg.nSubmitted': 'Değerlendirmeye gönderildi: {count}',
    'rasg.nVerified': 'Doğrulanmış değerlendiriciler: {count}',
    'rasg.noneVerified':
      'Henüz doğrulanmış bir değerlendirici yok; bu yüzden aşağıdakilerin hiçbiri atanamaz. Kişi kendi değerlendirme sayfasından kendisi başvurur ve değerlendirici kütüğünde kontrol edilir; görevliler başka birini değerlendirici yapamaz.',
    'rasg.unread':
      'Değerlendirmeye gönderilen kurslar şu anda okunamadı. Hiçbir şey değişmedi. Biraz sonra yeniden deneyin.',
    'rasg.registerUnread':
      'Kütük şu anda okunamadı. Hiçbir şey değişmedi. Biraz sonra yeniden deneyin.',
    'rasg.asideUnread':
      'Yeni bir değerlendirme bekleyen kurs olup olmadığı okunamadı. Aşağıdaki listeyi eksiksiz saymadan önce sayfayı yeniden yükleyin.',
    'rasg.asideHead': 'Yeni bir değerlendirme bekliyor: {count}',
    'rasg.asideWhy':
      'Bunları onaylayan bir değerlendirici sonradan askıya alındı; bu yüzden o onay bir kenara ayrıldı ve artık sayılmıyor. Her birinin doğrulanmış başka bir değerlendiricinin değerlendirmesine ihtiyacı var. Daha önce yayımlanmış bir kurs bu sırada yayımda kalır; onu yayımdan kaldırmak sizin kararınızdır, hiçbir değerlendirme bunu yapmaz.',
    'rasg.asideBelow':
      'Bunlardan, aşağıdaki listede işaretlenmiş olan değerlendirmeye gönderilmiş sürümler: {count}',
    'rasg.noTitle': 'Başlığı okunamayan bir kurs',
    'rasg.version': 'Sürüm {number}',
    'rasg.stPublished': 'Yayımlandı ve hâlâ yayımda',
    'rasg.stApproved': 'Onaylandı, yayımlanmadı',
    'rasg.fSetAside': 'Değerlendirici askıya alındığı için bir kenara ayrılan onaylar: {count}',
    'rasg.fStanding': 'Hâlâ geçerli olan onaylar: {standing}. Gereken: {needed}',
    'rasg.fOpenReq':
      'Yeniden açılan ve her biri konusunu değerlendirebilecek bir değerlendirici gerektiren değerlendirme şartları: {count}',
    'rasg.fAgainst': 'Bu sürümü geri gönderen ya da reddeden değerlendiriciler: {count}',
    'rasg.fStillPublished': 'Hâlâ yayımda: onu sizden başka hiçbir şey yayımdan kaldırmaz.',
    'rasg.fNotMoved': 'Yerinden oynatılmadı.',
    'rasg.open': 'Atanmış ve hâlâ açık olan değerlendirmeler: {count}',
    'rasg.noneOpen': 'Bu sürümün açık bir değerlendirmesi kimsede yok.',
    'rasg.openUnread': 'Bu sürümün açık değerlendirmesinin kimde olduğu şu anda okunamadı.',
    'rasg.subHead': 'Değerlendirmeye gönderildi',
    'rasg.none': 'Değerlendirmeye hiçbir şey gönderilmedi.',
    'rasg.reqOpen': 'Hâlâ açık olan değerlendirme şartları: {count}',
    'rasg.needsUnread':
      'Bu sürümün değerlendirme şartları şu anda okunamadı. Sayfayı yeniden yükleyin.',
    'rasg.needs': 'Bu sürümün neye ihtiyacı var ve neler denetlendi',
    'rasg.checks': 'Geçilen denetimler: {all} içinden {passed}',
    'rasg.english': 'Aşağıdaki iki bölüm şimdilik İngilizce.',
    'rasg.regLink': 'Değerlendirici kütüğü',
    'rasg.assign': 'Bir değerlendirici ata',
    'rasg.reviewer': 'Değerlendirici',
    'rasg.unnamed': 'Adsız değerlendirici',
    'rasg.scope': 'Değerlendirme türü',
    'rasg.scopeTechnical': 'Teknik',
    'rasg.scopeScholarly': 'İlmî',
    'rasg.submit': 'Ata',
    'rasg.working': 'Çalışıyor…',
    'rasg.done':
      'Atandı. Değerlendirici bunu kendi değerlendirme sayfasında bulur; kabul edebilir ya da geri çevirebilir.',
    'rasg.eSignedOut': 'Önce yeniden oturum açın.',
    'rasg.eNotYours': 'Değerlendirmeyi yalnızca görevliler atar. Hiçbir şey değişmedi.',
    'rasg.eChoose': 'Önce bir değerlendirici seçin.',
    'rasg.eAuthor':
      'Bu sürümü o değerlendirici yazdı ve kimse kendi kursunun ilmî değerlendiricisi olamaz. Başka bir değerlendirici seçin.',
    'rasg.eNotActive':
      'Bu kişi artık doğrulanmış bir değerlendirici değil. Hiçbir şey atanmadı. Sayfayı yeniden yükleyin.',
    'rasg.eNotAuthorised':
      'O değerlendirici, bu sürümün gerektirdiği bir konuyu bu değerlendirme türünde değerlendiremez. Başka bir değerlendirici seçin ya da önce değerlendirici kütüğünde konuyu ona verin.',
    'rasg.eConflict':
      'Değerlendirici kütüğündeki bir beyan, bu sürümün o değerlendiriciye atanmasına engel oluyor. Başka bir değerlendirici seçin.',
    'rasg.eAlready':
      'O değerlendiricide bu sürüm, bu değerlendirme türü için zaten açık. İkinci kez hiçbir şey atanmadı.',
    'rasg.eGone': 'Bu sürüm ya da bu değerlendirici artık yok. Sayfayı yeniden yükleyin.',
    'rasg.eRefused': 'Atanmadı. Neyin beklediğini görmek için sayfayı yeniden yükleyin.',
    'rasg.eUnsure':
      'Bunun atanıp atanmadığını kimse söyleyemez. Sayfayı yeniden yükleyin ve yeniden atamadan önce bu sürümün açık değerlendirmesinin kimde olduğuna bakın.',
  },
  id: {
    'rasg.eyebrow': 'Administrasi',
    'rasg.title': 'Tugaskan tinjauan',
    'rasg.lede':
      'Kursus yang menunggu peninjau. Menugaskan tinjauan adalah keputusan staf: peninjau tidak dapat mengambil kursus untuk dirinya sendiri, dan guru tidak dapat memilih siapa yang meninjau kursusnya.',
    'rasg.nSubmitted': 'Diajukan untuk ditinjau: {count}',
    'rasg.nVerified': 'Peninjau terverifikasi: {count}',
    'rasg.noneVerified':
      'Belum ada peninjau terverifikasi, sehingga tidak ada satu pun di bawah ini yang dapat ditugaskan. Seseorang mendaftar sendiri, di halaman tinjauannya sendiri, lalu diperiksa di daftar peninjau; staf tidak dapat menjadikan orang lain peninjau.',
    'rasg.unread':
      'Kursus yang diajukan untuk ditinjau tidak dapat dibaca saat ini. Tidak ada yang berubah. Coba lagi sebentar lagi.',
    'rasg.registerUnread':
      'Daftar tidak dapat dibaca saat ini. Tidak ada yang berubah. Coba lagi sebentar lagi.',
    'rasg.asideUnread':
      'Tidak dapat dibaca apakah ada kursus yang menunggu tinjauan baru. Muat ulang halaman sebelum menganggap daftar di bawah ini sudah lengkap.',
    'rasg.asideHead': 'Menunggu tinjauan baru: {count}',
    'rasg.asideWhy':
      'Peninjau yang menyetujui versi-versi ini kemudian ditangguhkan, sehingga persetujuan itu dikesampingkan dan tidak lagi dihitung. Masing-masing memerlukan tinjauan dari peninjau terverifikasi lain. Kursus yang sudah terbit tetap terbit sementara itu; menariknya adalah keputusan Anda, dan tidak ada tinjauan yang melakukannya.',
    'rasg.asideBelow':
      'Di antaranya, versi yang diajukan untuk ditinjau dan ditandai dalam daftar di bawah: {count}',
    'rasg.noTitle': 'Kursus yang judulnya tidak dapat dibaca',
    'rasg.version': 'Versi {number}',
    'rasg.stPublished': 'Diterbitkan, dan masih terbit',
    'rasg.stApproved': 'Disetujui, belum terbit',
    'rasg.fSetAside': 'Persetujuan yang dikesampingkan karena peninjaunya ditangguhkan: {count}',
    'rasg.fStanding': 'Persetujuan yang masih berlaku: {standing}. Yang diperlukan: {needed}',
    'rasg.fOpenReq':
      'Persyaratan tinjauan yang terbuka lagi, masing-masing memerlukan peninjau yang boleh meninjau bidangnya: {count}',
    'rasg.fAgainst': 'Peninjau yang mengembalikan atau menolak versi ini: {count}',
    'rasg.fStillPublished': 'Masih terbit: tidak ada yang menariknya selain Anda.',
    'rasg.fNotMoved': 'Belum dipindahkan.',
    'rasg.open': 'Tinjauan yang ditugaskan dan masih terbuka: {count}',
    'rasg.noneOpen': 'Tidak ada yang memegang tinjauan terbuka atas versi ini.',
    'rasg.openUnread':
      'Siapa yang memegang tinjauan terbuka atas versi ini tidak dapat dibaca saat ini.',
    'rasg.subHead': 'Diajukan untuk ditinjau',
    'rasg.none': 'Belum ada yang diajukan untuk ditinjau.',
    'rasg.reqOpen': 'Persyaratan tinjauan yang masih terbuka: {count}',
    'rasg.needsUnread':
      'Persyaratan tinjauan versi ini tidak dapat dibaca saat ini. Muat ulang halaman.',
    'rasg.needs': 'Apa yang dibutuhkan versi ini, dan apa yang sudah diperiksa',
    'rasg.checks': 'Pemeriksaan yang lulus: {passed} dari {all}',
    'rasg.english': 'Dua panel di bawah ini untuk sementara berbahasa Inggris.',
    'rasg.regLink': 'Daftar peninjau',
    'rasg.assign': 'Tugaskan peninjau',
    'rasg.reviewer': 'Peninjau',
    'rasg.unnamed': 'Peninjau tanpa nama',
    'rasg.scope': 'Jenis tinjauan',
    'rasg.scopeTechnical': 'Teknis',
    'rasg.scopeScholarly': 'Keilmuan',
    'rasg.submit': 'Tugaskan',
    'rasg.working': 'Sedang diproses…',
    'rasg.done':
      'Ditugaskan. Peninjau menemukannya di halaman tinjauannya sendiri, dan boleh menerima atau menolak tawaran itu.',
    'rasg.eSignedOut': 'Masuk lagi terlebih dahulu.',
    'rasg.eNotYours': 'Hanya staf yang menugaskan tinjauan. Tidak ada yang berubah.',
    'rasg.eChoose': 'Pilih peninjau terlebih dahulu.',
    'rasg.eAuthor':
      'Peninjau itu menulis versi ini, dan tidak seorang pun menjadi peninjau keilmuan bagi kursusnya sendiri. Pilih peninjau lain.',
    'rasg.eNotActive':
      'Orang itu bukan lagi peninjau terverifikasi. Tidak ada yang ditugaskan. Muat ulang halaman.',
    'rasg.eNotAuthorised':
      'Peninjau itu tidak boleh meninjau bidang yang disyaratkan versi ini, untuk jenis tinjauan ini. Pilih peninjau lain, atau berikan dahulu bidang itu di daftar peninjau.',
    'rasg.eConflict':
      'Sebuah pernyataan di daftar peninjau menghalangi peninjau itu dari versi ini. Pilih peninjau lain.',
    'rasg.eAlready':
      'Peninjau itu sudah memegang versi ini secara terbuka untuk jenis tinjauan ini. Tidak ada yang ditugaskan untuk kedua kalinya.',
    'rasg.eGone': 'Versi itu atau peninjau itu sudah tidak ada. Muat ulang halaman.',
    'rasg.eRefused': 'Tidak ditugaskan. Muat ulang halaman untuk melihat apa yang menunggu.',
    'rasg.eUnsure':
      'Tidak ada yang dapat memastikan apakah itu ditugaskan. Muat ulang halaman dan lihat siapa yang memegang tinjauan terbuka atas versi ini sebelum menugaskannya lagi.',
  },
  ms: {
    'rasg.eyebrow': 'Pentadbiran',
    'rasg.title': 'Tugaskan semakan',
    'rasg.lede':
      'Kursus yang menunggu penyemak. Menugaskan semakan ialah keputusan kakitangan: penyemak tidak boleh mengambil kursus untuk dirinya sendiri, dan guru tidak boleh memilih siapa yang menyemak kursusnya.',
    'rasg.nSubmitted': 'Dihantar untuk semakan: {count}',
    'rasg.nVerified': 'Penyemak disahkan: {count}',
    'rasg.noneVerified':
      'Belum ada penyemak disahkan, maka tiada satu pun di bawah ini boleh ditugaskan. Seseorang memohon sendiri, di halaman semakannya sendiri, dan disemak dalam daftar penyemak; kakitangan tidak boleh menjadikan orang lain penyemak.',
    'rasg.unread':
      'Kursus yang dihantar untuk semakan tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Cuba lagi sebentar lagi.',
    'rasg.registerUnread':
      'Daftar tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Cuba lagi sebentar lagi.',
    'rasg.asideUnread':
      'Tidak dapat dibaca sama ada mana-mana kursus sedang menunggu semakan baharu. Muat semula halaman sebelum menganggap senarai di bawah ini lengkap.',
    'rasg.asideHead': 'Menunggu semakan baharu: {count}',
    'rasg.asideWhy':
      'Penyemak yang meluluskan versi-versi ini kemudiannya digantung, maka kelulusan itu diketepikan dan tidak lagi dikira. Setiap satu memerlukan semakan oleh penyemak disahkan yang lain. Kursus yang sudah diterbitkan kekal diterbitkan buat sementara; menariknya ialah keputusan anda, dan tiada semakan yang melakukannya.',
    'rasg.asideBelow':
      'Antaranya, versi yang dihantar untuk semakan dan ditandakan dalam senarai di bawah: {count}',
    'rasg.noTitle': 'Kursus yang tajuknya tidak dapat dibaca',
    'rasg.version': 'Versi {number}',
    'rasg.stPublished': 'Diterbitkan, dan masih diterbitkan',
    'rasg.stApproved': 'Diluluskan, belum diterbitkan',
    'rasg.fSetAside': 'Kelulusan yang diketepikan kerana penyemaknya digantung: {count}',
    'rasg.fStanding': 'Kelulusan yang masih kekal: {standing}. Diperlukan: {needed}',
    'rasg.fOpenReq':
      'Keperluan semakan yang terbuka semula, setiap satu memerlukan penyemak yang boleh menyemak subjeknya: {count}',
    'rasg.fAgainst': 'Penyemak yang memulangkan atau menolak versi ini: {count}',
    'rasg.fStillPublished': 'Masih diterbitkan: tiada yang menariknya selain anda.',
    'rasg.fNotMoved': 'Belum dialihkan.',
    'rasg.open': 'Semakan yang ditugaskan dan masih terbuka: {count}',
    'rasg.noneOpen': 'Tiada sesiapa memegang semakan terbuka bagi versi ini.',
    'rasg.openUnread':
      'Siapa yang memegang semakan terbuka bagi versi ini tidak dapat dibaca sekarang.',
    'rasg.subHead': 'Dihantar untuk semakan',
    'rasg.none': 'Tiada apa-apa yang dihantar untuk semakan.',
    'rasg.reqOpen': 'Keperluan semakan yang masih terbuka: {count}',
    'rasg.needsUnread':
      'Keperluan semakan versi ini tidak dapat dibaca sekarang. Muat semula halaman.',
    'rasg.needs': 'Apa yang diperlukan oleh versi ini, dan apa yang telah diperiksa',
    'rasg.checks': 'Pemeriksaan yang lulus: {passed} daripada {all}',
    'rasg.english': 'Dua panel di bawah buat masa ini dalam bahasa Inggeris.',
    'rasg.regLink': 'Daftar penyemak',
    'rasg.assign': 'Tugaskan penyemak',
    'rasg.reviewer': 'Penyemak',
    'rasg.unnamed': 'Penyemak tanpa nama',
    'rasg.scope': 'Jenis semakan',
    'rasg.scopeTechnical': 'Teknikal',
    'rasg.scopeScholarly': 'Keilmuan',
    'rasg.submit': 'Tugaskan',
    'rasg.working': 'Sedang diproses…',
    'rasg.done':
      'Ditugaskan. Penyemak menemuinya di halaman semakannya sendiri, dan boleh menerima atau menolak tawaran itu.',
    'rasg.eSignedOut': 'Log masuk semula dahulu.',
    'rasg.eNotYours': 'Hanya kakitangan yang menugaskan semakan. Tiada apa-apa yang berubah.',
    'rasg.eChoose': 'Pilih penyemak dahulu.',
    'rasg.eAuthor':
      'Penyemak itu menulis versi ini, dan tiada sesiapa menjadi penyemak keilmuan bagi kursusnya sendiri. Pilih penyemak lain.',
    'rasg.eNotActive':
      'Orang itu bukan lagi penyemak disahkan. Tiada apa-apa yang ditugaskan. Muat semula halaman.',
    'rasg.eNotAuthorised':
      'Penyemak itu tidak boleh menyemak subjek yang dikehendaki oleh versi ini, bagi jenis semakan ini. Pilih penyemak lain, atau berikan subjek itu dahulu dalam daftar penyemak.',
    'rasg.eConflict':
      'Satu perisytiharan dalam daftar penyemak menghalang penyemak itu daripada versi ini. Pilih penyemak lain.',
    'rasg.eAlready':
      'Penyemak itu sudah memegang versi ini secara terbuka bagi jenis semakan ini. Tiada apa-apa yang ditugaskan buat kali kedua.',
    'rasg.eGone': 'Versi itu atau penyemak itu sudah tiada. Muat semula halaman.',
    'rasg.eRefused':
      'Tidak ditugaskan. Muat semula halaman untuk melihat apa yang sedang menunggu.',
    'rasg.eUnsure':
      'Tiada sesiapa dapat memastikan sama ada itu ditugaskan. Muat semula halaman dan lihat siapa yang memegang semakan terbuka bagi versi ini sebelum menugaskannya lagi.',
  },
  bn: {
    'rasg.eyebrow': 'প্রশাসন',
    'rasg.title': 'পর্যালোচনা বরাদ্দ করুন',
    'rasg.lede':
      'পর্যালোচকের অপেক্ষায় থাকা কোর্স। পর্যালোচনার দায়িত্ব দেওয়া কর্মীদের সিদ্ধান্ত: কোনো পর্যালোচক নিজে থেকে কোনো কোর্স নিতে পারেন না, আর কোনো শিক্ষক ঠিক করতে পারেন না তাঁর কোর্স কে পর্যালোচনা করবেন।',
    'rasg.nSubmitted': 'পর্যালোচনার জন্য জমা দেওয়া: {count}',
    'rasg.nVerified': 'যাচাইকৃত পর্যালোচক: {count}',
    'rasg.noneVerified':
      'এখনো কোনো যাচাইকৃত পর্যালোচক নেই, তাই নিচের কোনোটিরই দায়িত্ব দেওয়া যাবে না। প্রত্যেকে নিজের পর্যালোচনা পাতা থেকে নিজেই আবেদন করেন এবং পর্যালোচকদের তালিকায় তাঁকে যাচাই করা হয়; কর্মীরা অন্য কাউকে পর্যালোচক বানাতে পারেন না।',
    'rasg.unread':
      'পর্যালোচনার জন্য জমা দেওয়া কোর্সগুলো এখন পড়া যায়নি। কিছুই বদলায়নি। একটু পরে আবার চেষ্টা করুন।',
    'rasg.registerUnread': 'তালিকা এখন পড়া যায়নি। কিছুই বদলায়নি। একটু পরে আবার চেষ্টা করুন।',
    'rasg.asideUnread':
      'কোনো কোর্স নতুন পর্যালোচনার অপেক্ষায় আছে কি না পড়া যায়নি। নিচের তালিকাকে সম্পূর্ণ ধরে নেওয়ার আগে পাতাটি আবার লোড করুন।',
    'rasg.asideHead': 'নতুন পর্যালোচনার অপেক্ষায়: {count}',
    'rasg.asideWhy':
      'যে পর্যালোচক এগুলো অনুমোদন করেছিলেন তাঁকে পরে স্থগিত করা হয়েছে, তাই সেই অনুমোদন সরিয়ে রাখা হয়েছে এবং আর গোনা হয় না। প্রতিটির জন্য অন্য কোনো যাচাইকৃত পর্যালোচকের পর্যালোচনা লাগবে। আগে থেকেই প্রকাশিত কোর্স এর মধ্যে প্রকাশিতই থাকে; সেটি নামিয়ে নেওয়া আপনার সিদ্ধান্ত, কোনো পর্যালোচনা তা করে না।',
    'rasg.asideBelow':
      'এগুলোর মধ্যে পর্যালোচনার জন্য জমা দেওয়া সংস্করণ, যা নিচের তালিকায় চিহ্নিত: {count}',
    'rasg.noTitle': 'এমন একটি কোর্স যার শিরোনাম পড়া যায়নি',
    'rasg.version': 'সংস্করণ {number}',
    'rasg.stPublished': 'প্রকাশিত, এবং এখনো প্রকাশিত',
    'rasg.stApproved': 'অনুমোদিত, অপ্রকাশিত',
    'rasg.fSetAside': 'পর্যালোচক স্থগিত হওয়ায় সরিয়ে রাখা অনুমোদন: {count}',
    'rasg.fStanding': 'যে অনুমোদনগুলো এখনো বহাল: {standing}। দরকার: {needed}',
    'rasg.fOpenReq':
      'আবার খোলা পর্যালোচনার শর্ত, যার প্রতিটির জন্য এমন পর্যালোচক লাগবে যিনি তার বিষয় পর্যালোচনা করতে পারেন: {count}',
    'rasg.fAgainst': 'যে পর্যালোচকেরা এই সংস্করণ ফেরত দিয়েছেন বা প্রত্যাখ্যান করেছেন: {count}',
    'rasg.fStillPublished': 'এটি এখনো প্রকাশিত: আপনি ছাড়া আর কিছুই এটি নামায় না।',
    'rasg.fNotMoved': 'এটি সরানো হয়নি।',
    'rasg.open': 'দায়িত্ব দেওয়া এবং এখনো খোলা পর্যালোচনা: {count}',
    'rasg.noneOpen': 'এই সংস্করণের কোনো পর্যালোচনা কারও কাছে খোলা নেই।',
    'rasg.openUnread': 'এই সংস্করণের পর্যালোচনা কার কাছে খোলা আছে তা এখন পড়া যায়নি।',
    'rasg.subHead': 'পর্যালোচনার জন্য জমা দেওয়া',
    'rasg.none': 'পর্যালোচনার জন্য কিছুই জমা দেওয়া হয়নি।',
    'rasg.reqOpen': 'এখনো খোলা পর্যালোচনার শর্ত: {count}',
    'rasg.needsUnread': 'এই সংস্করণের পর্যালোচনার শর্তগুলো এখন পড়া যায়নি। পাতাটি আবার লোড করুন।',
    'rasg.needs': 'এই সংস্করণের কী দরকার, আর কী যাচাই করা হয়েছে',
    'rasg.checks': 'উত্তীর্ণ যাচাই: {all}-এর মধ্যে {passed}',
    'rasg.english': 'নিচের দুটি প্যানেল আপাতত ইংরেজিতে।',
    'rasg.regLink': 'পর্যালোচকদের তালিকা',
    'rasg.assign': 'একজন পর্যালোচককে দায়িত্ব দিন',
    'rasg.reviewer': 'পর্যালোচক',
    'rasg.unnamed': 'নামহীন পর্যালোচক',
    'rasg.scope': 'পর্যালোচনার ধরন',
    'rasg.scopeTechnical': 'কারিগরি',
    'rasg.scopeScholarly': 'ইলমি',
    'rasg.submit': 'দায়িত্ব দিন',
    'rasg.working': 'কাজ চলছে…',
    'rasg.done':
      'দায়িত্ব দেওয়া হয়েছে। পর্যালোচক এটি নিজের পর্যালোচনা পাতায় পাবেন, এবং গ্রহণ করতে বা ফিরিয়ে দিতে পারেন।',
    'rasg.eSignedOut': 'আগে আবার সাইন ইন করুন।',
    'rasg.eNotYours': 'পর্যালোচনার দায়িত্ব শুধু কর্মীরাই দেন। কিছুই বদলায়নি।',
    'rasg.eChoose': 'আগে একজন পর্যালোচক বেছে নিন।',
    'rasg.eAuthor':
      'এই সংস্করণ ওই পর্যালোচকই লিখেছেন, আর কেউ নিজের কোর্সের ইলমি পর্যালোচক হন না। অন্য কোনো পর্যালোচক বেছে নিন।',
    'rasg.eNotActive':
      'ওই ব্যক্তি আর যাচাইকৃত পর্যালোচক নন। কোনো দায়িত্ব দেওয়া হয়নি। পাতাটি আবার লোড করুন।',
    'rasg.eNotAuthorised':
      'এই ধরনের পর্যালোচনায়, এই সংস্করণের দরকারি একটি বিষয় ওই পর্যালোচক পর্যালোচনা করতে পারেন না। অন্য কোনো পর্যালোচক বেছে নিন, অথবা আগে পর্যালোচকদের তালিকায় তাঁকে বিষয়টি দিন।',
    'rasg.eConflict':
      'পর্যালোচকদের তালিকার একটি ঘোষণা ওই পর্যালোচককে এই সংস্করণের দায়িত্ব দেওয়ায় বাধা দিচ্ছে। অন্য কোনো পর্যালোচক বেছে নিন।',
    'rasg.eAlready':
      'এই ধরনের পর্যালোচনার জন্য এই সংস্করণ ওই পর্যালোচকের কাছে আগে থেকেই খোলা আছে। দ্বিতীয়বার কোনো দায়িত্ব দেওয়া হয়নি।',
    'rasg.eGone': 'ওই সংস্করণ বা ওই পর্যালোচক আর নেই। পাতাটি আবার লোড করুন।',
    'rasg.eRefused': 'দায়িত্ব দেওয়া হয়নি। কী অপেক্ষায় আছে দেখতে পাতাটি আবার লোড করুন।',
    'rasg.eUnsure':
      'দায়িত্ব দেওয়া হয়েছে কি না কেউ বলতে পারে না। পাতাটি আবার লোড করুন এবং আবার দায়িত্ব দেওয়ার আগে দেখে নিন এই সংস্করণের পর্যালোচনা কার কাছে খোলা আছে।',
  },
  hi: {
    'rasg.eyebrow': 'प्रशासन',
    'rasg.title': 'समीक्षाएँ सौंपें',
    'rasg.lede':
      'समीक्षक की प्रतीक्षा कर रहे कोर्स। समीक्षा सौंपना कर्मचारियों का फ़ैसला है: कोई समीक्षक ख़ुद कोई कोर्स नहीं ले सकता, और कोई शिक्षक यह नहीं चुन सकता कि उसके कोर्स की समीक्षा कौन करे।',
    'rasg.nSubmitted': 'समीक्षा के लिए जमा: {count}',
    'rasg.nVerified': 'सत्यापित समीक्षक: {count}',
    'rasg.noneVerified':
      'अभी कोई सत्यापित समीक्षक नहीं है, इसलिए नीचे का कुछ भी सौंपा नहीं जा सकता। हर व्यक्ति अपने समीक्षा पृष्ठ से ख़ुद आवेदन करता है और उसकी जाँच समीक्षकों की पंजी में होती है; कर्मचारी किसी और को समीक्षक नहीं बना सकते।',
    'rasg.unread':
      'समीक्षा के लिए जमा कोर्स अभी पढ़े नहीं जा सके। कुछ नहीं बदला। थोड़ी देर में फिर कोशिश करें।',
    'rasg.registerUnread':
      'पंजी अभी पढ़ी नहीं जा सकी। कुछ नहीं बदला। थोड़ी देर में फिर कोशिश करें।',
    'rasg.asideUnread':
      'यह पढ़ा नहीं जा सका कि कोई कोर्स नई समीक्षा की प्रतीक्षा में है या नहीं। नीचे की सूची को पूरा मानने से पहले पेज फिर से लोड करें।',
    'rasg.asideHead': 'नई समीक्षा की प्रतीक्षा में: {count}',
    'rasg.asideWhy':
      'जिस समीक्षक ने इन्हें मंज़ूर किया था उसे बाद में निलंबित कर दिया गया, इसलिए वह मंज़ूरी अलग रख दी गई और अब गिनी नहीं जाती। हर एक को किसी दूसरे सत्यापित समीक्षक की समीक्षा चाहिए। जो कोर्स पहले से प्रकाशित है वह इस बीच प्रकाशित रहता है; उसे हटाना आपका फ़ैसला है, कोई समीक्षा यह नहीं करती।',
    'rasg.asideBelow':
      'इनमें से समीक्षा के लिए जमा संस्करण, जो नीचे की सूची में चिह्नित हैं: {count}',
    'rasg.noTitle': 'एक कोर्स जिसका शीर्षक पढ़ा नहीं जा सका',
    'rasg.version': 'संस्करण {number}',
    'rasg.stPublished': 'प्रकाशित, और अब भी प्रकाशित है',
    'rasg.stApproved': 'मंज़ूर, अप्रकाशित',
    'rasg.fSetAside': 'समीक्षक के निलंबन के कारण अलग रखी गई मंज़ूरियाँ: {count}',
    'rasg.fStanding': 'जो मंज़ूरियाँ अब भी क़ायम हैं: {standing}। ज़रूरी: {needed}',
    'rasg.fOpenReq':
      'समीक्षा की शर्तें जो फिर खुल गई हैं, और हर एक को ऐसा समीक्षक चाहिए जो उसके विषय की समीक्षा कर सकता हो: {count}',
    'rasg.fAgainst': 'समीक्षक जिन्होंने यह संस्करण लौटाया या नामंज़ूर किया: {count}',
    'rasg.fStillPublished': 'यह अब भी प्रकाशित है: आपके सिवा इसे कोई नहीं हटाता।',
    'rasg.fNotMoved': 'इसे अपनी जगह से नहीं हटाया गया है।',
    'rasg.open': 'सौंपी गई समीक्षाएँ जो अब भी खुली हैं: {count}',
    'rasg.noneOpen': 'इस संस्करण की कोई समीक्षा किसी के पास खुली नहीं है।',
    'rasg.openUnread': 'यह अभी पढ़ा नहीं जा सका कि इस संस्करण की समीक्षा किसके पास खुली है।',
    'rasg.subHead': 'समीक्षा के लिए जमा',
    'rasg.none': 'समीक्षा के लिए कुछ जमा नहीं हुआ है।',
    'rasg.reqOpen': 'समीक्षा की शर्तें जो अब भी खुली हैं: {count}',
    'rasg.needsUnread':
      'इस संस्करण की समीक्षा की शर्तें अभी पढ़ी नहीं जा सकीं। पेज फिर से लोड करें।',
    'rasg.needs': 'इस संस्करण को क्या चाहिए, और क्या जाँचा जा चुका है',
    'rasg.checks': 'पास हुई जाँचें: {all} में से {passed}',
    'rasg.english': 'नीचे के दोनों पैनल फ़िलहाल अंग्रेज़ी में हैं।',
    'rasg.regLink': 'समीक्षकों की पंजी',
    'rasg.assign': 'किसी समीक्षक को सौंपें',
    'rasg.reviewer': 'समीक्षक',
    'rasg.unnamed': 'बिना नाम का समीक्षक',
    'rasg.scope': 'समीक्षा का प्रकार',
    'rasg.scopeTechnical': 'तकनीकी',
    'rasg.scopeScholarly': 'इल्मी',
    'rasg.submit': 'सौंपें',
    'rasg.working': 'काम चल रहा है…',
    'rasg.done':
      'सौंप दी गई। समीक्षक इसे अपने समीक्षा पृष्ठ पर पाएगा, और इसे स्वीकार कर सकता है या मना कर सकता है।',
    'rasg.eSignedOut': 'पहले दोबारा साइन इन करें।',
    'rasg.eNotYours': 'समीक्षा केवल कर्मचारी सौंपते हैं। कुछ नहीं बदला।',
    'rasg.eChoose': 'पहले एक समीक्षक चुनें।',
    'rasg.eAuthor':
      'यह संस्करण उसी समीक्षक ने लिखा है, और कोई अपने ही कोर्स का इल्मी समीक्षक नहीं होता। कोई दूसरा समीक्षक चुनें।',
    'rasg.eNotActive':
      'वह व्यक्ति अब सत्यापित समीक्षक नहीं है। कुछ नहीं सौंपा गया। पेज फिर से लोड करें।',
    'rasg.eNotAuthorised':
      'वह समीक्षक इस प्रकार की समीक्षा में उस विषय की समीक्षा नहीं कर सकता जो इस संस्करण को चाहिए। कोई दूसरा समीक्षक चुनें, या पहले समीक्षकों की पंजी में उसे वह विषय दें।',
    'rasg.eConflict':
      'समीक्षकों की पंजी की एक घोषणा उस समीक्षक को यह संस्करण सौंपे जाने से रोकती है। कोई दूसरा समीक्षक चुनें।',
    'rasg.eAlready':
      'उस समीक्षक के पास इस प्रकार की समीक्षा के लिए यह संस्करण पहले से खुला है। दूसरी बार कुछ नहीं सौंपा गया।',
    'rasg.eGone': 'वह संस्करण या वह समीक्षक अब नहीं है। पेज फिर से लोड करें।',
    'rasg.eRefused': 'यह नहीं सौंपी गई। क्या प्रतीक्षा में है यह देखने के लिए पेज फिर से लोड करें।',
    'rasg.eUnsure':
      'कोई नहीं बता सकता कि यह सौंपी गई या नहीं। पेज फिर से लोड करें और दोबारा सौंपने से पहले देख लें कि इस संस्करण की समीक्षा किसके पास खुली है।',
  },
  fr: {
    'rasg.eyebrow': 'Administration',
    'rasg.title': 'Attribuer les relectures',
    'rasg.lede':
      'Cours en attente d’un relecteur. Attribuer une relecture est une décision de l’équipe : un relecteur ne peut pas prendre un cours pour lui-même, et un enseignant ne peut pas choisir qui relit le sien.',
    'rasg.nSubmitted': 'Soumis à la relecture : {count}',
    'rasg.nVerified': 'Relecteurs vérifiés : {count}',
    'rasg.noneVerified':
      'Personne n’est encore relecteur vérifié : rien de ce qui suit ne peut donc être attribué. Chacun se porte candidat lui-même, sur sa propre page de relecture, et est vérifié dans le registre des relecteurs ; l’équipe ne peut pas faire de quelqu’un d’autre un relecteur.',
    'rasg.unread':
      'Les cours soumis à la relecture n’ont pas pu être lus pour l’instant. Rien n’a été modifié. Réessayez dans un instant.',
    'rasg.registerUnread':
      'Le registre n’a pas pu être lu pour l’instant. Rien n’a été modifié. Réessayez dans un instant.',
    'rasg.asideUnread':
      'Impossible de lire si un cours attend une nouvelle relecture. Rechargez la page avant de tenir la liste ci-dessous pour complète.',
    'rasg.asideHead': 'En attente d’une nouvelle relecture : {count}',
    'rasg.asideWhy':
      'Un relecteur qui avait approuvé ces versions a été suspendu ensuite : cette approbation a donc été mise de côté et ne compte plus. Chacune a besoin d’une relecture par un autre relecteur vérifié. Un cours déjà publié le reste entre-temps ; le retirer est votre décision, et aucune relecture ne le fait.',
    'rasg.asideBelow':
      'Parmi elles, versions soumises à la relecture et signalées dans la liste ci-dessous : {count}',
    'rasg.noTitle': 'Un cours dont le titre n’a pas pu être lu',
    'rasg.version': 'Version n° {number}',
    'rasg.stPublished': 'Publié, et toujours publié',
    'rasg.stApproved': 'Approuvé, non publié',
    'rasg.fSetAside': 'Approbations mises de côté parce que le relecteur a été suspendu : {count}',
    'rasg.fStanding': 'Approbations qui tiennent encore : {standing}. Nécessaires : {needed}',
    'rasg.fOpenReq':
      'Exigences de relecture de nouveau ouvertes, chacune demandant un relecteur qui peut relire sa matière : {count}',
    'rasg.fAgainst': 'Relecteurs qui ont renvoyé ou rejeté cette version : {count}',
    'rasg.fStillPublished': 'Il est toujours publié : rien ne le retire, sinon vous.',
    'rasg.fNotMoved': 'Il n’a pas été déplacé.',
    'rasg.open': 'Relectures attribuées et encore ouvertes : {count}',
    'rasg.noneOpen': 'Personne n’a de relecture ouverte pour cette version.',
    'rasg.openUnread':
      'Impossible de lire pour l’instant qui a une relecture ouverte pour cette version.',
    'rasg.subHead': 'Soumis à la relecture',
    'rasg.none': 'Rien n’a été soumis à la relecture.',
    'rasg.reqOpen': 'Exigences de relecture encore ouvertes : {count}',
    'rasg.needsUnread':
      'Les exigences de relecture de cette version n’ont pas pu être lues pour l’instant. Rechargez la page.',
    'rasg.needs': 'Ce dont cette version a besoin, et ce qui a été vérifié',
    'rasg.checks': 'Contrôles réussis : {passed} sur {all}',
    'rasg.english': 'Les deux panneaux ci-dessous sont en anglais pour l’instant.',
    'rasg.regLink': 'Registre des relecteurs',
    'rasg.assign': 'Attribuer à un relecteur',
    'rasg.reviewer': 'Relecteur',
    'rasg.unnamed': 'Relecteur sans nom',
    'rasg.scope': 'Type de relecture',
    'rasg.scopeTechnical': 'Technique',
    'rasg.scopeScholarly': 'Savante',
    'rasg.submit': 'Attribuer',
    'rasg.working': 'En cours…',
    'rasg.done':
      'Attribuée. Le relecteur la trouve sur sa page de relecture, et peut l’accepter ou la décliner.',
    'rasg.eSignedOut': 'Reconnectez-vous d’abord.',
    'rasg.eNotYours': 'Seule l’équipe attribue une relecture. Rien n’a été modifié.',
    'rasg.eChoose': 'Choisissez d’abord un relecteur.',
    'rasg.eAuthor':
      'Ce relecteur a écrit cette version, et personne n’est le relecteur savant de son propre cours. Choisissez un autre relecteur.',
    'rasg.eNotActive':
      'Cette personne n’est plus un relecteur vérifié. Rien n’a été attribué. Rechargez la page.',
    'rasg.eNotAuthorised':
      'Ce relecteur ne peut pas relire une matière que cette version exige, pour ce type de relecture. Choisissez un autre relecteur, ou accordez-lui d’abord la matière dans le registre des relecteurs.',
    'rasg.eConflict':
      'Une déclaration dans le registre des relecteurs empêche d’attribuer cette version à ce relecteur. Choisissez un autre relecteur.',
    'rasg.eAlready':
      'Ce relecteur a déjà cette version ouverte pour ce type de relecture. Rien n’a été attribué une seconde fois.',
    'rasg.eGone': 'Cette version ou ce relecteur n’existe plus. Rechargez la page.',
    'rasg.eRefused': 'Elle n’a pas été attribuée. Rechargez la page pour voir ce qui attend.',
    'rasg.eUnsure':
      'Personne ne peut dire si elle a été attribuée. Rechargez la page et regardez qui a une relecture ouverte pour cette version avant de l’attribuer à nouveau.',
  },
  es: {
    'rasg.eyebrow': 'Administración',
    'rasg.title': 'Asignar revisiones',
    'rasg.lede':
      'Cursos que esperan a un revisor. Asignar una revisión es una decisión del personal: un revisor no puede tomar un curso para sí mismo, y un docente no puede elegir quién revisa el suyo.',
    'rasg.nSubmitted': 'Enviado a revisión: {count}',
    'rasg.nVerified': 'Revisores verificados: {count}',
    'rasg.noneVerified':
      'Todavía no hay ningún revisor verificado, así que nada de lo que sigue se puede asignar. Cada persona lo solicita por sí misma, en su propia página de revisión, y se la comprueba en el registro de revisores; el personal no puede convertir a otra persona en revisor.',
    'rasg.unread':
      'No se pudieron leer en este momento los cursos enviados a revisión. No se cambió nada. Inténtelo de nuevo en un momento.',
    'rasg.registerUnread':
      'No se pudo leer el registro en este momento. No se cambió nada. Inténtelo de nuevo en un momento.',
    'rasg.asideUnread':
      'No se pudo leer si algún curso espera una nueva revisión. Vuelva a cargar la página antes de dar por completa la lista de abajo.',
    'rasg.asideHead': 'En espera de una nueva revisión: {count}',
    'rasg.asideWhy':
      'Un revisor que aprobó estas versiones fue suspendido después, así que esa aprobación se dejó a un lado y ya no cuenta. Cada una necesita una revisión de otro revisor verificado. Un curso ya publicado sigue publicado mientras tanto; retirarlo es decisión suya, y ninguna revisión lo hace.',
    'rasg.asideBelow':
      'De ellas, versiones enviadas a revisión y marcadas en la lista de abajo: {count}',
    'rasg.noTitle': 'Un curso cuyo título no se pudo leer',
    'rasg.version': 'Versión {number}',
    'rasg.stPublished': 'Publicado, y sigue publicado',
    'rasg.stApproved': 'Aprobado, sin publicar',
    'rasg.fSetAside': 'Aprobaciones dejadas a un lado porque el revisor fue suspendido: {count}',
    'rasg.fStanding': 'Aprobaciones que siguen en pie: {standing}. Necesarias: {needed}',
    'rasg.fOpenReq':
      'Requisitos de revisión abiertos de nuevo, cada uno de los cuales necesita un revisor que pueda revisar su materia: {count}',
    'rasg.fAgainst': 'Revisores que han devuelto o rechazado esta versión: {count}',
    'rasg.fStillPublished': 'Sigue publicado: nada lo retira salvo usted.',
    'rasg.fNotMoved': 'No se ha movido.',
    'rasg.open': 'Revisiones asignadas y todavía abiertas: {count}',
    'rasg.noneOpen': 'Nadie tiene abierta una revisión de esta versión.',
    'rasg.openUnread':
      'No se pudo leer en este momento quién tiene abierta una revisión de esta versión.',
    'rasg.subHead': 'Enviado a revisión',
    'rasg.none': 'No se ha enviado nada a revisión.',
    'rasg.reqOpen': 'Requisitos de revisión todavía abiertos: {count}',
    'rasg.needsUnread':
      'No se pudieron leer en este momento los requisitos de revisión de esta versión. Vuelva a cargar la página.',
    'rasg.needs': 'Lo que necesita esta versión, y lo que se ha comprobado',
    'rasg.checks': 'Comprobaciones superadas: {passed} de {all}',
    'rasg.english': 'Los dos paneles de abajo están en inglés por ahora.',
    'rasg.regLink': 'Registro de revisores',
    'rasg.assign': 'Asignar a un revisor',
    'rasg.reviewer': 'Revisor',
    'rasg.unnamed': 'Revisor sin nombre',
    'rasg.scope': 'Tipo de revisión',
    'rasg.scopeTechnical': 'Técnica',
    'rasg.scopeScholarly': 'Erudita',
    'rasg.submit': 'Asignar',
    'rasg.working': 'Procesando…',
    'rasg.done':
      'Asignada. El revisor la encuentra en su página de revisión, y puede aceptarla o declinarla.',
    'rasg.eSignedOut': 'Inicie sesión de nuevo primero.',
    'rasg.eNotYours': 'Solo el personal asigna una revisión. No se cambió nada.',
    'rasg.eChoose': 'Elija primero un revisor.',
    'rasg.eAuthor':
      'Ese revisor escribió esta versión, y nadie es el revisor erudito de su propio curso. Elija otro revisor.',
    'rasg.eNotActive':
      'Esa persona ya no es un revisor verificado. No se asignó nada. Vuelva a cargar la página.',
    'rasg.eNotAuthorised':
      'Ese revisor no puede revisar una materia que esta versión exige, para este tipo de revisión. Elija otro revisor, o concédale antes la materia en el registro de revisores.',
    'rasg.eConflict':
      'Una declaración en el registro de revisores impide asignar esta versión a ese revisor. Elija otro revisor.',
    'rasg.eAlready':
      'Ese revisor ya tiene abierta esta versión para este tipo de revisión. No se asignó nada por segunda vez.',
    'rasg.eGone': 'Esa versión o ese revisor ya no existe. Vuelva a cargar la página.',
    'rasg.eRefused': 'No se asignó. Vuelva a cargar la página para ver qué está en espera.',
    'rasg.eUnsure':
      'Nadie puede decir si eso se asignó. Vuelva a cargar la página y mire quién tiene abierta una revisión de esta versión antes de asignarla otra vez.',
  },
  pt: {
    'rasg.eyebrow': 'Administração',
    'rasg.title': 'Atribuir revisões',
    'rasg.lede':
      'Cursos à espera de um revisor. Atribuir uma revisão é uma decisão da equipa: um revisor não pode tomar um curso para si, e um professor não pode escolher quem revê o seu.',
    'rasg.nSubmitted': 'Enviado para revisão: {count}',
    'rasg.nVerified': 'Revisores verificados: {count}',
    'rasg.noneVerified':
      'Ainda não há nenhum revisor verificado, pelo que nada do que se segue pode ser atribuído. Cada pessoa candidata-se por si própria, na sua página de revisão, e é verificada no registo de revisores; a equipa não pode fazer de outra pessoa um revisor.',
    'rasg.unread':
      'Não foi possível ler neste momento os cursos enviados para revisão. Nada foi alterado. Tente de novo daqui a pouco.',
    'rasg.registerUnread':
      'Não foi possível ler o registo neste momento. Nada foi alterado. Tente de novo daqui a pouco.',
    'rasg.asideUnread':
      'Não foi possível ler se algum curso está à espera de uma nova revisão. Volte a carregar a página antes de dar a lista abaixo por completa.',
    'rasg.asideHead': 'À espera de uma nova revisão: {count}',
    'rasg.asideWhy':
      'Um revisor que aprovou estas versões foi suspenso depois, pelo que essa aprovação foi posta de parte e já não conta. Cada uma precisa de uma revisão por outro revisor verificado. Um curso já publicado continua publicado entretanto; retirá-lo é decisão sua, e nenhuma revisão o faz.',
    'rasg.asideBelow':
      'Destas, versões enviadas para revisão e assinaladas na lista abaixo: {count}',
    'rasg.noTitle': 'Um curso cujo título não foi possível ler',
    'rasg.version': 'Versão {number}',
    'rasg.stPublished': 'Publicado, e continua publicado',
    'rasg.stApproved': 'Aprovado, não publicado',
    'rasg.fSetAside': 'Aprovações postas de parte porque o revisor foi suspenso: {count}',
    'rasg.fStanding': 'Aprovações que ainda se mantêm: {standing}. Necessárias: {needed}',
    'rasg.fOpenReq':
      'Requisitos de revisão abertos de novo, cada um a precisar de um revisor que possa rever a sua matéria: {count}',
    'rasg.fAgainst': 'Revisores que devolveram ou rejeitaram esta versão: {count}',
    'rasg.fStillPublished': 'Continua publicado: nada o retira, a não ser por decisão sua.',
    'rasg.fNotMoved': 'Não foi movido.',
    'rasg.open': 'Revisões atribuídas e ainda em aberto: {count}',
    'rasg.noneOpen': 'Ninguém tem uma revisão desta versão em aberto.',
    'rasg.openUnread':
      'Não foi possível ler neste momento quem tem uma revisão desta versão em aberto.',
    'rasg.subHead': 'Enviado para revisão',
    'rasg.none': 'Nada foi enviado para revisão.',
    'rasg.reqOpen': 'Requisitos de revisão ainda em aberto: {count}',
    'rasg.needsUnread':
      'Não foi possível ler neste momento os requisitos de revisão desta versão. Volte a carregar a página.',
    'rasg.needs': 'O que esta versão precisa, e o que foi verificado',
    'rasg.checks': 'Verificações aprovadas: {passed} de {all}',
    'rasg.english': 'Os dois painéis abaixo estão em inglês por agora.',
    'rasg.regLink': 'Registo de revisores',
    'rasg.assign': 'Atribuir a um revisor',
    'rasg.reviewer': 'Revisor',
    'rasg.unnamed': 'Revisor sem nome',
    'rasg.scope': 'Tipo de revisão',
    'rasg.scopeTechnical': 'Técnica',
    'rasg.scopeScholarly': 'Erudita',
    'rasg.submit': 'Atribuir',
    'rasg.working': 'A processar…',
    'rasg.done':
      'Atribuída. O revisor encontra-a na sua página de revisão, e pode aceitá-la ou recusá-la.',
    'rasg.eSignedOut': 'Inicie sessão de novo primeiro.',
    'rasg.eNotYours': 'Só a equipa atribui uma revisão. Nada foi alterado.',
    'rasg.eChoose': 'Escolha primeiro um revisor.',
    'rasg.eAuthor':
      'Esse revisor escreveu esta versão, e ninguém é o revisor erudito do seu próprio curso. Escolha outro revisor.',
    'rasg.eNotActive':
      'Essa pessoa já não é um revisor verificado. Nada foi atribuído. Volte a carregar a página.',
    'rasg.eNotAuthorised':
      'Esse revisor não pode rever uma matéria que esta versão exige, para este tipo de revisão. Escolha outro revisor, ou conceda-lhe primeiro a matéria no registo de revisores.',
    'rasg.eConflict':
      'Uma declaração no registo de revisores impede que esta versão seja atribuída a esse revisor. Escolha outro revisor.',
    'rasg.eAlready':
      'Esse revisor já tem esta versão em aberto para este tipo de revisão. Nada foi atribuído uma segunda vez.',
    'rasg.eGone': 'Essa versão ou esse revisor já não existe. Volte a carregar a página.',
    'rasg.eRefused': 'Não foi atribuída. Volte a carregar a página para ver o que está à espera.',
    'rasg.eUnsure':
      'Ninguém pode dizer se isso foi atribuído. Volte a carregar a página e veja quem tem uma revisão desta versão em aberto antes de a atribuir outra vez.',
  },
  sw: {
    'rasg.eyebrow': 'Usimamizi',
    'rasg.title': 'Panga ukaguzi',
    'rasg.lede':
      'Kozi zinazosubiri mkaguzi. Kupanga ukaguzi ni uamuzi wa wafanyakazi: mkaguzi hawezi kujichukulia kozi, na mwalimu hawezi kuchagua nani akague kozi yake.',
    'rasg.nSubmitted': 'Yaliyowasilishwa kwa ukaguzi: {count}',
    'rasg.nVerified': 'Wakaguzi waliothibitishwa: {count}',
    'rasg.noneVerified':
      'Bado hakuna mkaguzi aliyethibitishwa, kwa hiyo hakuna chochote hapa chini kinachoweza kupangwa. Mtu huomba mwenyewe, kwenye ukurasa wake wa ukaguzi, na hukaguliwa kwenye rejista ya wakaguzi; wafanyakazi hawawezi kumfanya mtu mwingine kuwa mkaguzi.',
    'rasg.unread':
      'Kozi zilizowasilishwa kwa ukaguzi hazikuweza kusomwa kwa sasa. Hakuna kilichobadilishwa. Jaribu tena baada ya muda mfupi.',
    'rasg.registerUnread':
      'Rejista haikuweza kusomwa kwa sasa. Hakuna kilichobadilishwa. Jaribu tena baada ya muda mfupi.',
    'rasg.asideUnread':
      'Haikuwezekana kusoma kama kuna kozi inayosubiri ukaguzi mpya. Pakia ukurasa upya kabla ya kuichukulia orodha iliyo hapa chini kuwa kamili.',
    'rasg.asideHead': 'Yanayosubiri ukaguzi mpya: {count}',
    'rasg.asideWhy':
      'Mkaguzi aliyeidhinisha matoleo haya alisimamishwa baadaye, kwa hiyo idhini hiyo iliwekwa kando na haihesabiwi tena. Kila moja linahitaji ukaguzi wa mkaguzi mwingine aliyethibitishwa. Kozi iliyokwisha chapishwa hubaki imechapishwa wakati huo; kuiondoa ni uamuzi wako, na hakuna ukaguzi unaofanya hivyo.',
    'rasg.asideBelow':
      'Kati ya hayo, matoleo yaliyowasilishwa kwa ukaguzi na kuwekewa alama kwenye orodha iliyo hapa chini: {count}',
    'rasg.noTitle': 'Kozi ambayo kichwa chake hakikuweza kusomwa',
    'rasg.version': 'Toleo la {number}',
    'rasg.stPublished': 'Imechapishwa, na bado imechapishwa',
    'rasg.stApproved': 'Limekubaliwa, halijachapishwa',
    'rasg.fSetAside': 'Idhini zilizowekwa kando kwa sababu mkaguzi alisimamishwa: {count}',
    'rasg.fStanding': 'Idhini ambazo bado zinasimama: {standing}. Zinazohitajika: {needed}',
    'rasg.fOpenReq':
      'Masharti ya ukaguzi yaliyofunguliwa tena, kila moja likihitaji mkaguzi anayeweza kukagua somo lake: {count}',
    'rasg.fAgainst': 'Wakaguzi waliorudisha au kukataa toleo hili: {count}',
    'rasg.fStillPublished': 'Bado imechapishwa: hakuna kinachoiondoa isipokuwa wewe.',
    'rasg.fNotMoved': 'Haijahamishwa.',
    'rasg.open': 'Kaguzi zilizopangwa na ambazo bado ziko wazi: {count}',
    'rasg.noneOpen': 'Hakuna mwenye ukaguzi ulio wazi wa toleo hili.',
    'rasg.openUnread': 'Haikuwezekana kusoma kwa sasa nani ana ukaguzi ulio wazi wa toleo hili.',
    'rasg.subHead': 'Limewasilishwa kwa ukaguzi',
    'rasg.none': 'Hakuna kilichowasilishwa kwa ukaguzi.',
    'rasg.reqOpen': 'Masharti ya ukaguzi ambayo bado yako wazi: {count}',
    'rasg.needsUnread':
      'Masharti ya ukaguzi ya toleo hili hayakuweza kusomwa kwa sasa. Pakia ukurasa upya.',
    'rasg.needs': 'Toleo hili linahitaji nini, na nini kimehakikiwa',
    'rasg.checks': 'Hakiki zilizopita: {passed} kati ya {all}',
    'rasg.english': 'Paneli mbili zilizo hapa chini ziko kwa Kiingereza kwa sasa.',
    'rasg.regLink': 'Rejista ya wakaguzi',
    'rasg.assign': 'Mpangie mkaguzi',
    'rasg.reviewer': 'Mkaguzi',
    'rasg.unnamed': 'Mkaguzi asiye na jina',
    'rasg.scope': 'Aina ya ukaguzi',
    'rasg.scopeTechnical': 'Kiufundi',
    'rasg.scopeScholarly': 'Kielimu',
    'rasg.submit': 'Panga',
    'rasg.working': 'Inafanya kazi…',
    'rasg.done':
      'Umepangwa. Mkaguzi atauona kwenye ukurasa wake wa ukaguzi, na anaweza kuukubali au kuukataa.',
    'rasg.eSignedOut': 'Ingia tena kwanza.',
    'rasg.eNotYours': 'Ni wafanyakazi pekee wanaopanga ukaguzi. Hakuna kilichobadilishwa.',
    'rasg.eChoose': 'Chagua mkaguzi kwanza.',
    'rasg.eAuthor':
      'Mkaguzi huyo ndiye aliyeandika toleo hili, na hakuna anayekuwa mkaguzi wa kielimu wa kozi yake mwenyewe. Chagua mkaguzi mwingine.',
    'rasg.eNotActive':
      'Mtu huyo si mkaguzi aliyethibitishwa tena. Hakuna kilichopangwa. Pakia ukurasa upya.',
    'rasg.eNotAuthorised':
      'Mkaguzi huyo hawezi kukagua somo ambalo toleo hili linahitaji, kwa aina hii ya ukaguzi. Chagua mkaguzi mwingine, au kwanza mpe somo hilo kwenye rejista ya wakaguzi.',
    'rasg.eConflict':
      'Tamko lililo kwenye rejista ya wakaguzi linamzuia mkaguzi huyo kupangiwa toleo hili. Chagua mkaguzi mwingine.',
    'rasg.eAlready':
      'Mkaguzi huyo tayari ana toleo hili wazi kwa aina hii ya ukaguzi. Hakuna kilichopangwa mara ya pili.',
    'rasg.eGone': 'Toleo hilo au mkaguzi huyo hayupo tena. Pakia ukurasa upya.',
    'rasg.eRefused': 'Haukupangwa. Pakia ukurasa upya uone kinachosubiri.',
    'rasg.eUnsure':
      'Hakuna anayeweza kusema kama ulipangwa. Pakia ukurasa upya na uangalie nani ana ukaguzi ulio wazi wa toleo hili kabla ya kuupanga tena.',
  },
  af: {
    'rasg.eyebrow': 'Administrasie',
    'rasg.title': 'Ken beoordelings toe',
    'rasg.lede':
      'Kursusse wat op ’n beoordelaar wag. Om ’n beoordeling toe te wys is ’n besluit vir personeel: ’n beoordelaar kan nie self ’n kursus neem nie, en ’n onderwyser kan nie kies wie syne beoordeel nie.',
    'rasg.nSubmitted': 'Ingedien vir beoordeling: {count}',
    'rasg.nVerified': 'Geverifieerde beoordelaars: {count}',
    'rasg.noneVerified':
      'Niemand is nog ’n geverifieerde beoordelaar nie, dus kan niks hieronder toegewys word nie. ’n Persoon doen self aansoek, op sy eie beoordelingsbladsy, en word in die beoordelaarsregister nagegaan; personeel kan nie iemand anders ’n beoordelaar maak nie.',
    'rasg.unread':
      'Die kursusse wat vir beoordeling ingedien is, kon nie nou gelees word nie. Niks is verander nie. Probeer oor ’n oomblik weer.',
    'rasg.registerUnread':
      'Die register kon nie nou gelees word nie. Niks is verander nie. Probeer oor ’n oomblik weer.',
    'rasg.asideUnread':
      'Of enige kursus op ’n nuwe beoordeling wag, kon nie gelees word nie. Laai die bladsy weer voordat jy die lys hieronder as volledig beskou.',
    'rasg.asideHead': 'Wag op ’n nuwe beoordeling: {count}',
    'rasg.asideWhy':
      '’n Beoordelaar wat hierdie weergawes goedgekeur het, is daarna opgeskort, dus is daardie goedkeuring opsy gesit en tel dit nie meer nie. Elkeen het ’n beoordeling deur ’n ander geverifieerde beoordelaar nodig. ’n Kursus wat reeds gepubliseer is, bly intussen gepubliseer; om dit te onttrek is jou besluit, en geen beoordeling doen dit nie.',
    'rasg.asideBelow':
      'Hiervan is weergawes wat vir beoordeling ingedien is en in die lys hieronder gemerk is: {count}',
    'rasg.noTitle': '’n Kursus waarvan die titel nie gelees kon word nie',
    'rasg.version': 'Weergawe {number}',
    'rasg.stPublished': 'Gepubliseer, en steeds gepubliseer',
    'rasg.stApproved': 'Goedgekeur, nie gepubliseer nie',
    'rasg.fSetAside': 'Goedkeurings wat opsy gesit is omdat die beoordelaar opgeskort is: {count}',
    'rasg.fStanding': 'Goedkeurings wat nog staan: {standing}. Nodig: {needed}',
    'rasg.fOpenReq':
      'Beoordelingsvereistes wat weer oop is, elk met ’n beoordelaar nodig wat sy vak mag beoordeel: {count}',
    'rasg.fAgainst': 'Beoordelaars wat hierdie weergawe teruggestuur of verwerp het: {count}',
    'rasg.fStillPublished': 'Dit is steeds gepubliseer: niks onttrek dit behalwe jy nie.',
    'rasg.fNotMoved': 'Dit is nie geskuif nie.',
    'rasg.open': 'Beoordelings wat toegewys is en nog oop is: {count}',
    'rasg.noneOpen': 'Niemand het ’n oop beoordeling van hierdie weergawe nie.',
    'rasg.openUnread':
      'Wie ’n oop beoordeling van hierdie weergawe het, kon nie nou gelees word nie.',
    'rasg.subHead': 'Ingedien vir beoordeling',
    'rasg.none': 'Niks is vir beoordeling ingedien nie.',
    'rasg.reqOpen': 'Beoordelingsvereistes wat nog oop is: {count}',
    'rasg.needsUnread':
      'Die beoordelingsvereistes van hierdie weergawe kon nie nou gelees word nie. Laai die bladsy weer.',
    'rasg.needs': 'Wat hierdie weergawe nodig het, en wat nagegaan is',
    'rasg.checks': 'Kontroles geslaag: {passed} uit {all}',
    'rasg.english': 'Die twee panele hieronder is vir eers in Engels.',
    'rasg.regLink': 'Beoordelaarsregister',
    'rasg.assign': 'Wys aan ’n beoordelaar toe',
    'rasg.reviewer': 'Beoordelaar',
    'rasg.unnamed': 'Beoordelaar sonder naam',
    'rasg.scope': 'Soort beoordeling',
    'rasg.scopeTechnical': 'Tegnies',
    'rasg.scopeScholarly': 'Geleerd',
    'rasg.submit': 'Wys toe',
    'rasg.working': 'Besig…',
    'rasg.done':
      'Toegewys. Die beoordelaar kry dit op sy beoordelingsbladsy, en kan dit aanvaar of van die hand wys.',
    'rasg.eSignedOut': 'Meld eers weer aan.',
    'rasg.eNotYours': 'Net personeel wys ’n beoordeling toe. Niks is verander nie.',
    'rasg.eChoose': 'Kies eers ’n beoordelaar.',
    'rasg.eAuthor':
      'Daardie beoordelaar het hierdie weergawe geskryf, en niemand is die geleerde beoordelaar van sy eie kursus nie. Kies ’n ander beoordelaar.',
    'rasg.eNotActive':
      'Daardie persoon is nie meer ’n geverifieerde beoordelaar nie. Niks is toegewys nie. Laai die bladsy weer.',
    'rasg.eNotAuthorised':
      'Daardie beoordelaar mag nie ’n vak beoordeel wat hierdie weergawe vereis nie, vir hierdie soort beoordeling. Kies ’n ander beoordelaar, of ken eers die vak in die beoordelaarsregister toe.',
    'rasg.eConflict':
      '’n Verklaring in die beoordelaarsregister verhinder dat hierdie weergawe aan daardie beoordelaar toegewys word. Kies ’n ander beoordelaar.',
    'rasg.eAlready':
      'Daardie beoordelaar het hierdie weergawe reeds oop vir hierdie soort beoordeling. Niks is ’n tweede keer toegewys nie.',
    'rasg.eGone':
      'Daardie weergawe of daardie beoordelaar is nie meer daar nie. Laai die bladsy weer.',
    'rasg.eRefused': 'Dit is nie toegewys nie. Laai die bladsy weer om te sien wat wag.',
    'rasg.eUnsure':
      'Niemand kan sê of dit toegewys is nie. Laai die bladsy weer en kyk wie ’n oop beoordeling van hierdie weergawe het voordat jy dit weer toewys.',
  },
  'zh-hans': {
    'rasg.eyebrow': '管理',
    'rasg.title': '分派审阅',
    'rasg.lede': '等待审阅者的课程。分派审阅由工作人员决定：审阅者不能自行领取课程，教师也不能挑选由谁审阅自己的课程。',
    'rasg.nSubmitted': '已提交审阅：{count}',
    'rasg.nVerified': '已核实的审阅者：{count}',
    'rasg.noneVerified': '目前还没有已核实的审阅者，因此下面的内容都无法分派。每个人在自己的审阅页面上自行申请，并在审阅者名册上接受核实；工作人员不能把别人设为审阅者。',
    'rasg.unread': '目前无法读取已提交审阅的课程。没有任何更改。请稍后再试。',
    'rasg.registerUnread': '目前无法读取名册。没有任何更改。请稍后再试。',
    'rasg.asideUnread': '无法读取是否有课程在等待重新审阅。请先重新加载页面，再把下面的列表当作完整的列表。',
    'rasg.asideHead': '等待重新审阅：{count}',
    'rasg.asideWhy':
      '曾通过这些版本的一位审阅者后来被暂停，因此那条通过意见已被搁置，不再计入。每个版本都需要由另一位已核实的审阅者审阅。已经发布的课程在此期间保持发布；是否下架由你决定，任何审阅都不会让它下架。',
    'rasg.asideBelow': '其中已提交审阅、并在下面的列表中标出的版本：{count}',
    'rasg.noTitle': '无法读取标题的课程',
    'rasg.version': '第 {number} 版',
    'rasg.stPublished': '已发布，并且仍在发布',
    'rasg.stApproved': '已通过，未发布',
    'rasg.fSetAside': '因审阅者被暂停而搁置的通过意见：{count}',
    'rasg.fStanding': '仍然有效的通过意见：{standing}。需要：{needed}',
    'rasg.fOpenReq': '重新开放的审阅要求，每一项都需要一位可以审阅该学科的审阅者：{count}',
    'rasg.fAgainst': '已退回或否决这个版本的审阅者：{count}',
    'rasg.fStillPublished': '它仍在发布：除了你，没有什么会让它下架。',
    'rasg.fNotMoved': '它没有被移动。',
    'rasg.open': '已分派且仍未完成的审阅：{count}',
    'rasg.noneOpen': '没有人手上有这个版本尚未完成的审阅。',
    'rasg.openUnread': '目前无法读取谁手上有这个版本尚未完成的审阅。',
    'rasg.subHead': '已提交审阅',
    'rasg.none': '还没有提交审阅的内容。',
    'rasg.reqOpen': '仍未满足的审阅要求：{count}',
    'rasg.needsUnread': '目前无法读取这个版本的审阅要求。请重新加载页面。',
    'rasg.needs': '这个版本需要什么，以及已检查了什么',
    'rasg.checks': '已通过的检查：{all} 项中的 {passed} 项',
    'rasg.english': '下面两个面板暂时为英文。',
    'rasg.regLink': '审阅者名册',
    'rasg.assign': '分派给审阅者',
    'rasg.reviewer': '审阅者',
    'rasg.unnamed': '未署名的审阅者',
    'rasg.scope': '审阅类型',
    'rasg.scopeTechnical': '技术',
    'rasg.scopeScholarly': '学术',
    'rasg.submit': '分派',
    'rasg.working': '处理中…',
    'rasg.done': '已分派。审阅者会在自己的审阅页面上看到它，可以接受，也可以谢绝。',
    'rasg.eSignedOut': '请先重新登录。',
    'rasg.eNotYours': '只有工作人员可以分派审阅。没有任何更改。',
    'rasg.eChoose': '请先选择一位审阅者。',
    'rasg.eAuthor': '这个版本就是那位审阅者写的，而任何人都不能做自己课程的学术审阅者。请选择另一位审阅者。',
    'rasg.eNotActive': '那个人已不再是已核实的审阅者。没有分派任何内容。请重新加载页面。',
    'rasg.eNotAuthorised': '就这种审阅类型而言，那位审阅者不能审阅这个版本所要求的某个学科。请选择另一位审阅者，或先在审阅者名册上授予该学科。',
    'rasg.eConflict': '审阅者名册上的一项申报禁止把这个版本分派给那位审阅者。请选择另一位审阅者。',
    'rasg.eAlready': '那位审阅者手上已有这个版本尚未完成的同类审阅。没有再次分派。',
    'rasg.eGone': '那个版本或那位审阅者已不存在。请重新加载页面。',
    'rasg.eRefused': '没有分派。请重新加载页面，查看有哪些在等待。',
    'rasg.eUnsure': '无法确定是否已分派。请重新加载页面，先查看谁手上有这个版本尚未完成的审阅，再决定是否重新分派。',
  },
  'zh-hant': {
    'rasg.eyebrow': '管理',
    'rasg.title': '分派審閱',
    'rasg.lede': '等待審閱者的課程。分派審閱由工作人員決定：審閱者不能自行領取課程，教師也不能挑選由誰審閱自己的課程。',
    'rasg.nSubmitted': '已提交審閱：{count}',
    'rasg.nVerified': '已核實的審閱者：{count}',
    'rasg.noneVerified': '目前還沒有已核實的審閱者，因此下面的內容都無法分派。每個人在自己的審閱頁面上自行申請，並在審閱者名冊上接受核實；工作人員不能把別人設為審閱者。',
    'rasg.unread': '目前無法讀取已提交審閱的課程。沒有任何變更。請稍後再試。',
    'rasg.registerUnread': '目前無法讀取名冊。沒有任何變更。請稍後再試。',
    'rasg.asideUnread': '無法讀取是否有課程在等待重新審閱。請先重新載入頁面，再把下面的清單當作完整的清單。',
    'rasg.asideHead': '等待重新審閱：{count}',
    'rasg.asideWhy':
      '曾通過這些版本的一位審閱者後來被暫停，因此那條通過意見已被擱置，不再計入。每個版本都需要由另一位已核實的審閱者審閱。已經發布的課程在此期間保持發布；是否下架由你決定，任何審閱都不會讓它下架。',
    'rasg.asideBelow': '其中已提交審閱、並在下面的清單中標出的版本：{count}',
    'rasg.noTitle': '無法讀取標題的課程',
    'rasg.version': '第 {number} 版',
    'rasg.stPublished': '已發布，並且仍在發布',
    'rasg.stApproved': '已通過，未發布',
    'rasg.fSetAside': '因審閱者被暫停而擱置的通過意見：{count}',
    'rasg.fStanding': '仍然有效的通過意見：{standing}。需要：{needed}',
    'rasg.fOpenReq': '重新開放的審閱要求，每一項都需要一位可以審閱該學科的審閱者：{count}',
    'rasg.fAgainst': '已退回或否決這個版本的審閱者：{count}',
    'rasg.fStillPublished': '它仍在發布：除了你，沒有什麼會讓它下架。',
    'rasg.fNotMoved': '它沒有被移動。',
    'rasg.open': '已分派且仍未完成的審閱：{count}',
    'rasg.noneOpen': '沒有人手上有這個版本尚未完成的審閱。',
    'rasg.openUnread': '目前無法讀取誰手上有這個版本尚未完成的審閱。',
    'rasg.subHead': '已提交審閱',
    'rasg.none': '還沒有提交審閱的內容。',
    'rasg.reqOpen': '仍未滿足的審閱要求：{count}',
    'rasg.needsUnread': '目前無法讀取這個版本的審閱要求。請重新載入頁面。',
    'rasg.needs': '這個版本需要什麼，以及已檢查了什麼',
    'rasg.checks': '已通過的檢查：{all} 項中的 {passed} 項',
    'rasg.english': '下面兩個面板暫時為英文。',
    'rasg.regLink': '審閱者名冊',
    'rasg.assign': '分派給審閱者',
    'rasg.reviewer': '審閱者',
    'rasg.unnamed': '未署名的審閱者',
    'rasg.scope': '審閱類型',
    'rasg.scopeTechnical': '技術',
    'rasg.scopeScholarly': '學術',
    'rasg.submit': '分派',
    'rasg.working': '處理中…',
    'rasg.done': '已分派。審閱者會在自己的審閱頁面上看到它，可以接受，也可以婉拒。',
    'rasg.eSignedOut': '請先重新登入。',
    'rasg.eNotYours': '只有工作人員可以分派審閱。沒有任何變更。',
    'rasg.eChoose': '請先選擇一位審閱者。',
    'rasg.eAuthor': '這個版本就是那位審閱者寫的，而任何人都不能做自己課程的學術審閱者。請選擇另一位審閱者。',
    'rasg.eNotActive': '那個人已不再是已核實的審閱者。沒有分派任何內容。請重新載入頁面。',
    'rasg.eNotAuthorised': '就這種審閱類型而言，那位審閱者不能審閱這個版本所要求的某個學科。請選擇另一位審閱者，或先在審閱者名冊上授予該學科。',
    'rasg.eConflict': '審閱者名冊上的一項申報禁止把這個版本分派給那位審閱者。請選擇另一位審閱者。',
    'rasg.eAlready': '那位審閱者手上已有這個版本尚未完成的同類審閱。沒有再次分派。',
    'rasg.eGone': '那個版本或那位審閱者已不存在。請重新載入頁面。',
    'rasg.eRefused': '沒有分派。請重新載入頁面，查看有哪些在等待。',
    'rasg.eUnsure': '無法確定是否已分派。請重新載入頁面，先查看誰手上有這個版本尚未完成的審閱，再決定是否重新分派。',
  },
  vi: {
    'rasg.eyebrow': 'Quản trị',
    'rasg.title': 'Giao việc duyệt',
    'rasg.lede':
      'Các khóa học đang chờ người duyệt. Giao việc duyệt là quyết định của nhân viên: người duyệt không thể tự nhận một khóa học, và giáo viên không thể chọn ai duyệt khóa học của mình.',
    'rasg.nSubmitted': 'Đã gửi để duyệt: {count}',
    'rasg.nVerified': 'Người duyệt đã xác minh: {count}',
    'rasg.noneVerified':
      'Chưa có ai là người duyệt đã xác minh, nên không mục nào bên dưới có thể được giao. Mỗi người tự đăng ký, trên trang duyệt của chính mình, và được kiểm tra trong sổ đăng ký người duyệt; nhân viên không thể biến người khác thành người duyệt.',
    'rasg.unread':
      'Hiện không đọc được các khóa học đã gửi để duyệt. Không có gì thay đổi. Hãy thử lại sau giây lát.',
    'rasg.registerUnread':
      'Hiện không đọc được sổ. Không có gì thay đổi. Hãy thử lại sau giây lát.',
    'rasg.asideUnread':
      'Không đọc được liệu có khóa học nào đang chờ một lượt duyệt mới hay không. Hãy tải lại trang trước khi coi danh sách bên dưới là đầy đủ.',
    'rasg.asideHead': 'Đang chờ một lượt duyệt mới: {count}',
    'rasg.asideWhy':
      'Một người duyệt đã chấp thuận các phiên bản này về sau bị tạm ngưng, nên chấp thuận đó bị gác lại và không còn được tính. Mỗi phiên bản cần một lượt duyệt của người duyệt đã xác minh khác. Khóa học đã xuất bản thì trong lúc đó vẫn được xuất bản; gỡ nó xuống là quyết định của bạn, và không lượt duyệt nào làm việc đó.',
    'rasg.asideBelow':
      'Trong số này, các phiên bản đã gửi để duyệt và được đánh dấu trong danh sách bên dưới: {count}',
    'rasg.noTitle': 'Một khóa học không đọc được tiêu đề',
    'rasg.version': 'Phiên bản {number}',
    'rasg.stPublished': 'Đã xuất bản, và vẫn đang được xuất bản',
    'rasg.stApproved': 'Đã chấp thuận, chưa xuất bản',
    'rasg.fSetAside': 'Chấp thuận bị gác lại vì người duyệt bị tạm ngưng: {count}',
    'rasg.fStanding': 'Chấp thuận vẫn còn hiệu lực: {standing}. Cần có: {needed}',
    'rasg.fOpenReq':
      'Yêu cầu duyệt được mở lại, mỗi yêu cầu cần một người duyệt được duyệt môn của nó: {count}',
    'rasg.fAgainst': 'Người duyệt đã trả lại hoặc bác bỏ phiên bản này: {count}',
    'rasg.fStillPublished': 'Nó vẫn đang được xuất bản: không gì gỡ nó xuống ngoài bạn.',
    'rasg.fNotMoved': 'Nó chưa bị dời đi.',
    'rasg.open': 'Lượt duyệt đã giao và còn mở: {count}',
    'rasg.noneOpen': 'Không ai đang có lượt duyệt còn mở cho phiên bản này.',
    'rasg.openUnread': 'Hiện không đọc được ai đang có lượt duyệt còn mở cho phiên bản này.',
    'rasg.subHead': 'Đã gửi để duyệt',
    'rasg.none': 'Chưa có gì được gửi để duyệt.',
    'rasg.reqOpen': 'Yêu cầu duyệt còn mở: {count}',
    'rasg.needsUnread':
      'Hiện không đọc được các yêu cầu duyệt của phiên bản này. Hãy tải lại trang.',
    'rasg.needs': 'Phiên bản này cần gì, và những gì đã được kiểm tra',
    'rasg.checks': 'Kiểm tra đã đạt: {passed} trên {all}',
    'rasg.english': 'Hai bảng bên dưới hiện bằng tiếng Anh.',
    'rasg.regLink': 'Sổ đăng ký người duyệt',
    'rasg.assign': 'Giao cho một người duyệt',
    'rasg.reviewer': 'Người duyệt',
    'rasg.unnamed': 'Người duyệt chưa có tên',
    'rasg.scope': 'Loại duyệt',
    'rasg.scopeTechnical': 'Kỹ thuật',
    'rasg.scopeScholarly': 'Học thuật',
    'rasg.submit': 'Giao',
    'rasg.working': 'Đang xử lý…',
    'rasg.done':
      'Đã giao. Người duyệt thấy nó trên trang duyệt của mình, và có thể nhận hoặc từ chối nhận.',
    'rasg.eSignedOut': 'Hãy đăng nhập lại trước.',
    'rasg.eNotYours': 'Chỉ nhân viên mới giao việc duyệt. Không có gì thay đổi.',
    'rasg.eChoose': 'Hãy chọn một người duyệt trước.',
    'rasg.eAuthor':
      'Người duyệt đó đã viết phiên bản này, và không ai là người duyệt học thuật cho khóa học của chính mình. Hãy chọn người duyệt khác.',
    'rasg.eNotActive':
      'Người đó không còn là người duyệt đã xác minh. Không có gì được giao. Hãy tải lại trang.',
    'rasg.eNotAuthorised':
      'Người duyệt đó không được duyệt một môn mà phiên bản này yêu cầu, với loại duyệt này. Hãy chọn người duyệt khác, hoặc cấp môn đó trước trong sổ đăng ký người duyệt.',
    'rasg.eConflict':
      'Một khai báo trong sổ đăng ký người duyệt ngăn việc giao phiên bản này cho người duyệt đó. Hãy chọn người duyệt khác.',
    'rasg.eAlready':
      'Người duyệt đó đã có phiên bản này còn mở cho loại duyệt này. Không có gì được giao lần thứ hai.',
    'rasg.eGone': 'Phiên bản đó hoặc người duyệt đó không còn nữa. Hãy tải lại trang.',
    'rasg.eRefused': 'Chưa được giao. Hãy tải lại trang để xem những gì đang chờ.',
    'rasg.eUnsure':
      'Không ai có thể nói việc đó đã được giao hay chưa. Hãy tải lại trang và xem ai đang có lượt duyệt còn mở cho phiên bản này trước khi giao lần nữa.',
  },
  th: {
    'rasg.eyebrow': 'การดูแลระบบ',
    'rasg.title': 'มอบหมายงานตรวจทาน',
    'rasg.lede':
      'คอร์สที่รอผู้ตรวจทาน การมอบหมายงานตรวจทานเป็นการตัดสินใจของเจ้าหน้าที่ ผู้ตรวจทานรับคอร์สเองไม่ได้ และผู้สอนเลือกไม่ได้ว่าใครจะตรวจทานคอร์สของตน',
    'rasg.nSubmitted': 'ส่งให้ตรวจทานแล้ว: {count}',
    'rasg.nVerified': 'ผู้ตรวจทานที่ยืนยันแล้ว: {count}',
    'rasg.noneVerified':
      'ยังไม่มีผู้ตรวจทานที่ยืนยันแล้ว จึงมอบหมายสิ่งใดด้านล่างไม่ได้ แต่ละคนสมัครด้วยตนเองในหน้าการตรวจทานของตน และได้รับการตรวจสอบในทะเบียนผู้ตรวจทาน เจ้าหน้าที่ทำให้คนอื่นเป็นผู้ตรวจทานไม่ได้',
    'rasg.unread':
      'อ่านคอร์สที่ส่งให้ตรวจทานไม่ได้ในขณะนี้ ไม่มีสิ่งใดเปลี่ยนแปลง โปรดลองอีกครั้งในอีกสักครู่',
    'rasg.registerUnread':
      'อ่านทะเบียนไม่ได้ในขณะนี้ ไม่มีสิ่งใดเปลี่ยนแปลง โปรดลองอีกครั้งในอีกสักครู่',
    'rasg.asideUnread':
      'อ่านไม่ได้ว่ามีคอร์สใดรอการตรวจทานใหม่อยู่หรือไม่ โปรดโหลดหน้านี้ใหม่ก่อนจะถือว่ารายการด้านล่างครบถ้วน',
    'rasg.asideHead': 'รอการตรวจทานใหม่: {count}',
    'rasg.asideWhy':
      'ผู้ตรวจทานที่อนุมัติเวอร์ชันเหล่านี้ถูกระงับในภายหลัง การอนุมัตินั้นจึงถูกพักไว้และไม่นับอีกต่อไป แต่ละเวอร์ชันต้องได้รับการตรวจทานจากผู้ตรวจทานที่ยืนยันแล้วอีกคน คอร์สที่เผยแพร่แล้วยังคงเผยแพร่อยู่ในระหว่างนี้ การถอดคอร์สออกเป็นการตัดสินใจของคุณ และไม่มีการตรวจทานใดทำเช่นนั้น',
    'rasg.asideBelow':
      'ในจำนวนนี้ เวอร์ชันที่ส่งให้ตรวจทานแล้วและทำเครื่องหมายไว้ในรายการด้านล่าง: {count}',
    'rasg.noTitle': 'คอร์สที่อ่านชื่อไม่ได้',
    'rasg.version': 'ฉบับที่ {number}',
    'rasg.stPublished': 'เผยแพร่แล้ว และยังเผยแพร่อยู่',
    'rasg.stApproved': 'อนุมัติแล้ว ยังไม่เผยแพร่',
    'rasg.fSetAside': 'การอนุมัติที่ถูกพักไว้เพราะผู้ตรวจทานถูกระงับ: {count}',
    'rasg.fStanding': 'การอนุมัติที่ยังมีผลอยู่: {standing} ที่ต้องมี: {needed}',
    'rasg.fOpenReq':
      'ข้อกำหนดการตรวจทานที่เปิดอีกครั้ง แต่ละข้อต้องมีผู้ตรวจทานที่ตรวจทานวิชานั้นได้: {count}',
    'rasg.fAgainst': 'ผู้ตรวจทานที่ส่งคืนหรือไม่อนุมัติเวอร์ชันนี้: {count}',
    'rasg.fStillPublished': 'ยังเผยแพร่อยู่ ไม่มีสิ่งใดถอดออกได้นอกจากคุณ',
    'rasg.fNotMoved': 'ยังไม่ได้ถูกย้าย',
    'rasg.open': 'งานตรวจทานที่มอบหมายแล้วและยังเปิดอยู่: {count}',
    'rasg.noneOpen': 'ไม่มีใครมีงานตรวจทานของเวอร์ชันนี้เปิดค้างอยู่',
    'rasg.openUnread': 'อ่านไม่ได้ในขณะนี้ว่าใครมีงานตรวจทานของเวอร์ชันนี้เปิดค้างอยู่',
    'rasg.subHead': 'ส่งให้ตรวจทานแล้ว',
    'rasg.none': 'ยังไม่มีสิ่งใดส่งให้ตรวจทาน',
    'rasg.reqOpen': 'ข้อกำหนดการตรวจทานที่ยังเปิดอยู่: {count}',
    'rasg.needsUnread': 'อ่านข้อกำหนดการตรวจทานของเวอร์ชันนี้ไม่ได้ในขณะนี้ โปรดโหลดหน้านี้ใหม่',
    'rasg.needs': 'เวอร์ชันนี้ต้องการอะไร และตรวจอะไรไปแล้ว',
    'rasg.checks': 'การตรวจที่ผ่าน: {passed} จาก {all}',
    'rasg.english': 'สองแผงด้านล่างยังเป็นภาษาอังกฤษอยู่ในตอนนี้',
    'rasg.regLink': 'ทะเบียนผู้ตรวจทาน',
    'rasg.assign': 'มอบหมายให้ผู้ตรวจทาน',
    'rasg.reviewer': 'ผู้ตรวจทาน',
    'rasg.unnamed': 'ผู้ตรวจทานที่ไม่มีชื่อ',
    'rasg.scope': 'ประเภทการตรวจทาน',
    'rasg.scopeTechnical': 'ด้านเทคนิค',
    'rasg.scopeScholarly': 'ด้านวิชาการศาสนา',
    'rasg.submit': 'มอบหมาย',
    'rasg.working': 'กำลังดำเนินการ…',
    'rasg.done': 'มอบหมายแล้ว ผู้ตรวจทานจะพบงานนี้ในหน้าการตรวจทานของตน และจะรับหรือไม่รับก็ได้',
    'rasg.eSignedOut': 'โปรดเข้าสู่ระบบอีกครั้งก่อน',
    'rasg.eNotYours': 'มีเพียงเจ้าหน้าที่เท่านั้นที่มอบหมายงานตรวจทาน ไม่มีสิ่งใดเปลี่ยนแปลง',
    'rasg.eChoose': 'โปรดเลือกผู้ตรวจทานก่อน',
    'rasg.eAuthor':
      'ผู้ตรวจทานคนนั้นเป็นผู้เขียนเวอร์ชันนี้ และไม่มีใครเป็นผู้ตรวจทานด้านวิชาการศาสนาของคอร์สตนเอง โปรดเลือกผู้ตรวจทานคนอื่น',
    'rasg.eNotActive':
      'บุคคลนั้นไม่ใช่ผู้ตรวจทานที่ยืนยันแล้วอีกต่อไป ไม่มีการมอบหมายสิ่งใด โปรดโหลดหน้านี้ใหม่',
    'rasg.eNotAuthorised':
      'ผู้ตรวจทานคนนั้นตรวจทานวิชาที่เวอร์ชันนี้กำหนดไม่ได้ สำหรับการตรวจทานประเภทนี้ โปรดเลือกผู้ตรวจทานคนอื่น หรือมอบวิชานั้นในทะเบียนผู้ตรวจทานก่อน',
    'rasg.eConflict':
      'การแจ้งรายการหนึ่งในทะเบียนผู้ตรวจทานห้ามมอบหมายเวอร์ชันนี้ให้ผู้ตรวจทานคนนั้น โปรดเลือกผู้ตรวจทานคนอื่น',
    'rasg.eAlready':
      'ผู้ตรวจทานคนนั้นมีเวอร์ชันนี้เปิดค้างอยู่แล้วสำหรับการตรวจทานประเภทนี้ ไม่มีการมอบหมายซ้ำเป็นครั้งที่สอง',
    'rasg.eGone': 'เวอร์ชันนั้นหรือผู้ตรวจทานคนนั้นไม่มีอยู่แล้ว โปรดโหลดหน้านี้ใหม่',
    'rasg.eRefused': 'ไม่ได้มอบหมาย โปรดโหลดหน้านี้ใหม่เพื่อดูว่ามีอะไรรออยู่',
    'rasg.eUnsure':
      'ไม่มีใครบอกได้ว่าได้มอบหมายแล้วหรือไม่ โปรดโหลดหน้านี้ใหม่และดูว่าใครมีงานตรวจทานของเวอร์ชันนี้เปิดค้างอยู่ก่อนมอบหมายอีกครั้ง',
  },
  fil: {
    'rasg.eyebrow': 'Pangangasiwa',
    'rasg.title': 'Magtalaga ng mga pagsusuri',
    'rasg.lede':
      'Mga kursong naghihintay ng tagasuri. Desisyon ng mga kawani ang pag-aatas ng pagsusuri: hindi makakakuha ng kurso ang tagasuri para sa sarili niya, at hindi mapipili ng guro kung sino ang susuri sa kurso niya.',
    'rasg.nSubmitted': 'Isinumite para suriin: {count}',
    'rasg.nVerified': 'Mga beripikadong tagasuri: {count}',
    'rasg.noneVerified':
      'Wala pang beripikadong tagasuri, kaya walang maiaatas sa alinman sa nasa ibaba. Ang tao mismo ang nag-aaplay, sa sarili niyang pahina ng pagsusuri, at sinusuri siya sa talaan ng mga tagasuri; hindi magagawang tagasuri ng mga kawani ang ibang tao.',
    'rasg.unread':
      'Hindi mabasa sa ngayon ang mga kursong isinumite para suriin. Walang nabago. Subukan muli maya-maya.',
    'rasg.registerUnread':
      'Hindi mabasa ang talaan sa ngayon. Walang nabago. Subukan muli maya-maya.',
    'rasg.asideUnread':
      'Hindi mabasa kung may kursong naghihintay ng bagong pagsusuri. I-load muli ang pahina bago ituring na kumpleto ang listahan sa ibaba.',
    'rasg.asideHead': 'Naghihintay ng bagong pagsusuri: {count}',
    'rasg.asideWhy':
      'Sinuspinde pagkatapos ang isang tagasuring nag-apruba sa mga ito, kaya isinantabi ang pag-aprubang iyon at hindi na ito binibilang. Kailangan ng bawat isa ng pagsusuri mula sa ibang beripikadong tagasuri. Ang kursong nailathala na ay nananatiling nakalathala pansamantala; ikaw ang magpapasya kung aalisin ito, at walang pagsusuring gumagawa niyon.',
    'rasg.asideBelow':
      'Sa mga ito, mga bersiyong isinumite para suriin at minarkahan sa listahan sa ibaba: {count}',
    'rasg.noTitle': 'Isang kursong hindi mabasa ang pamagat',
    'rasg.version': 'Bersyon {number}',
    'rasg.stPublished': 'Nailathala, at nakalathala pa rin',
    'rasg.stApproved': 'Inaprubahan, hindi pa nailalathala',
    'rasg.fSetAside': 'Mga pag-aprubang isinantabi dahil sinuspinde ang tagasuri: {count}',
    'rasg.fStanding': 'Mga pag-aprubang nananatili pa: {standing}. Kailangan: {needed}',
    'rasg.fOpenReq':
      'Mga kinakailangan sa pagsusuri na bukas muli, na bawat isa ay nangangailangan ng tagasuring maaaring magsuri ng paksa nito: {count}',
    'rasg.fAgainst': 'Mga tagasuring nagbalik o hindi nag-apruba sa bersiyong ito: {count}',
    'rasg.fStillPublished': 'Nakalathala pa rin ito: walang mag-aalis nito kundi ikaw.',
    'rasg.fNotMoved': 'Hindi ito nagalaw.',
    'rasg.open': 'Mga pagsusuring iniatas at bukas pa: {count}',
    'rasg.noneOpen': 'Walang may hawak ng bukas na pagsusuri ng bersiyong ito.',
    'rasg.openUnread':
      'Hindi mabasa sa ngayon kung sino ang may hawak ng bukas na pagsusuri ng bersiyong ito.',
    'rasg.subHead': 'Isinumite para suriin',
    'rasg.none': 'Walang naisumite para suriin.',
    'rasg.reqOpen': 'Mga kinakailangan sa pagsusuri na bukas pa: {count}',
    'rasg.needsUnread':
      'Hindi mabasa sa ngayon ang mga kinakailangan sa pagsusuri ng bersiyong ito. I-load muli ang pahina.',
    'rasg.needs': 'Ang kailangan ng bersiyong ito, at ang nasuri na',
    'rasg.checks': 'Mga tsek na pumasa: {passed} sa {all}',
    'rasg.english': 'Nasa Ingles muna ang dalawang panel sa ibaba.',
    'rasg.regLink': 'Talaan ng mga tagasuri',
    'rasg.assign': 'Iatas sa isang tagasuri',
    'rasg.reviewer': 'Tagasuri',
    'rasg.unnamed': 'Tagasuring walang pangalan',
    'rasg.scope': 'Uri ng pagsusuri',
    'rasg.scopeTechnical': 'Teknikal',
    'rasg.scopeScholarly': 'Pang-iskolar',
    'rasg.submit': 'Iatas',
    'rasg.working': 'Ginagawa…',
    'rasg.done':
      'Naiatas na. Makikita ito ng tagasuri sa sarili niyang pahina ng pagsusuri, at maaari niya itong tanggapin o tanggihan.',
    'rasg.eSignedOut': 'Mag-sign in muna ulit.',
    'rasg.eNotYours': 'Mga kawani lang ang nag-aatas ng pagsusuri. Walang nabago.',
    'rasg.eChoose': 'Pumili muna ng tagasuri.',
    'rasg.eAuthor':
      'Ang tagasuring iyon ang sumulat ng bersiyong ito, at walang sinumang nagiging pang-iskolar na tagasuri ng sarili niyang kurso. Pumili ng ibang tagasuri.',
    'rasg.eNotActive':
      'Hindi na beripikadong tagasuri ang taong iyon. Walang naiatas. I-load muli ang pahina.',
    'rasg.eNotAuthorised':
      'Hindi maaaring suriin ng tagasuring iyon ang isang paksang hinihingi ng bersiyong ito, para sa uring ito ng pagsusuri. Pumili ng ibang tagasuri, o ibigay muna ang paksa sa talaan ng mga tagasuri.',
    'rasg.eConflict':
      'May deklarasyon sa talaan ng mga tagasuri na humahadlang sa pag-aatas ng bersiyong ito sa tagasuring iyon. Pumili ng ibang tagasuri.',
    'rasg.eAlready':
      'Hawak na ng tagasuring iyon ang bersiyong ito nang bukas para sa uring ito ng pagsusuri. Walang naiatas sa ikalawang pagkakataon.',
    'rasg.eGone': 'Wala na ang bersiyong iyon o ang tagasuring iyon. I-load muli ang pahina.',
    'rasg.eRefused':
      'Hindi ito naiatas. I-load muli ang pahina para makita kung ano ang naghihintay.',
    'rasg.eUnsure':
      'Walang makapagsasabi kung naiatas iyon. I-load muli ang pahina at tingnan kung sino ang may hawak ng bukas na pagsusuri ng bersiyong ito bago ito iatas ulit.',
  },
  uz: {
    'rasg.eyebrow': 'Boshqaruv',
    'rasg.title': 'Taqrizlarni biriktirish',
    'rasg.lede':
      'Taqrizchini kutayotgan kurslar. Taqrizni topshirish xodimlarning qarori: taqrizchi kursni oʻzi ola olmaydi, oʻqituvchi esa kursini kim taqriz qilishini tanlay olmaydi.',
    'rasg.nSubmitted': 'Taqrizga yuborilgan: {count}',
    'rasg.nVerified': 'Tasdiqlangan taqrizchilar: {count}',
    'rasg.noneVerified':
      'Hali hech kim tasdiqlangan taqrizchi emas, shuning uchun quyidagilarning hech birini topshirib boʻlmaydi. Kishi oʻzi, oʻzining taqriz sahifasida ariza beradi va taqrizchilar roʻyxatida tekshiriladi; xodimlar boshqa birovni taqrizchi qila olmaydi.',
    'rasg.unread':
      'Taqrizga yuborilgan kurslarni hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Birozdan soʻng qayta urinib koʻring.',
    'rasg.registerUnread':
      'Roʻyxatni hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Birozdan soʻng qayta urinib koʻring.',
    'rasg.asideUnread':
      'Biror kurs yangi taqrizni kutayotgan-kutmayotganini oʻqib boʻlmadi. Quyidagi roʻyxatni toʻliq deb hisoblashdan oldin sahifani qayta yuklang.',
    'rasg.asideHead': 'Yangi taqrizni kutmoqda: {count}',
    'rasg.asideWhy':
      'Bularni maʼqullagan taqrizchi keyin toʻxtatib qoʻyildi, shuning uchun oʻsha maʼqullash chetga qoʻyildi va endi hisobga olinmaydi. Har biriga boshqa tasdiqlangan taqrizchining taqrizi kerak. Allaqachon nashr etilgan kurs bu orada nashr etilganicha qoladi; uni olib tashlash sizning qaroringiz, hech bir taqriz buni qilmaydi.',
    'rasg.asideBelow':
      'Shulardan taqrizga yuborilgan va quyidagi roʻyxatda belgilangan versiyalar: {count}',
    'rasg.noTitle': 'Sarlavhasini oʻqib boʻlmagan kurs',
    'rasg.version': '{number}-versiya',
    'rasg.stPublished': 'Nashr etilgan va hamon nashrda',
    'rasg.stApproved': 'Maʼqullangan, nashr qilinmagan',
    'rasg.fSetAside':
      'Taqrizchi toʻxtatib qoʻyilgani uchun chetga qoʻyilgan maʼqullashlar: {count}',
    'rasg.fStanding': 'Hamon kuchda boʻlgan maʼqullashlar: {standing}. Kerak: {needed}',
    'rasg.fOpenReq':
      'Qayta ochilgan taqriz talablari, har biriga oʻz fanini taqriz qila oladigan taqrizchi kerak: {count}',
    'rasg.fAgainst': 'Bu versiyani qaytargan yoki rad etgan taqrizchilar: {count}',
    'rasg.fStillPublished': 'U hamon nashrda: uni sizdan boshqa hech narsa olib tashlamaydi.',
    'rasg.fNotMoved': 'U joyidan qoʻzgʻatilmagan.',
    'rasg.open': 'Topshirilgan va hamon ochiq taqrizlar: {count}',
    'rasg.noneOpen': 'Bu versiyaning ochiq taqrizi hech kimda yoʻq.',
    'rasg.openUnread': 'Bu versiyaning ochiq taqrizi kimda ekanini hozir oʻqib boʻlmadi.',
    'rasg.subHead': 'Taqrizga yuborilgan',
    'rasg.none': 'Taqrizga hech narsa yuborilmagan.',
    'rasg.reqOpen': 'Hamon ochiq taqriz talablari: {count}',
    'rasg.needsUnread':
      'Bu versiyaning taqriz talablarini hozir oʻqib boʻlmadi. Sahifani qayta yuklang.',
    'rasg.needs': 'Bu versiyaga nima kerak va nimalar tekshirilgan',
    'rasg.checks': 'Oʻtgan tekshiruvlar: {all} dan {passed}',
    'rasg.english': 'Quyidagi ikki panel hozircha ingliz tilida.',
    'rasg.regLink': 'Taqrizchilar roʻyxati',
    'rasg.assign': 'Taqrizchiga topshirish',
    'rasg.reviewer': 'Taqrizchi',
    'rasg.unnamed': 'Ismsiz taqrizchi',
    'rasg.scope': 'Taqriz turi',
    'rasg.scopeTechnical': 'Texnik',
    'rasg.scopeScholarly': 'Ilmiy',
    'rasg.submit': 'Topshirish',
    'rasg.working': 'Bajarilmoqda…',
    'rasg.done':
      'Topshirildi. Taqrizchi uni oʻzining taqriz sahifasida topadi va qabul qilishi yoki rad etishi mumkin.',
    'rasg.eSignedOut': 'Avval qayta kiring.',
    'rasg.eNotYours': 'Taqrizni faqat xodimlar topshiradi. Hech narsa oʻzgarmadi.',
    'rasg.eChoose': 'Avval taqrizchini tanlang.',
    'rasg.eAuthor':
      'Bu versiyani oʻsha taqrizchi yozgan, hech kim esa oʻz kursining ilmiy taqrizchisi boʻlmaydi. Boshqa taqrizchini tanlang.',
    'rasg.eNotActive':
      'U kishi endi tasdiqlangan taqrizchi emas. Hech narsa topshirilmadi. Sahifani qayta yuklang.',
    'rasg.eNotAuthorised':
      'Oʻsha taqrizchi bu taqriz turida ushbu versiya talab qiladigan fanni taqriz qila olmaydi. Boshqa taqrizchini tanlang yoki avval taqrizchilar roʻyxatida unga oʻsha fanni bering.',
    'rasg.eConflict':
      'Taqrizchilar roʻyxatidagi bayonot bu versiyani oʻsha taqrizchiga topshirishga toʻsiq boʻladi. Boshqa taqrizchini tanlang.',
    'rasg.eAlready':
      'Oʻsha taqrizchida bu versiya ushbu taqriz turi uchun allaqachon ochiq. Ikkinchi marta hech narsa topshirilmadi.',
    'rasg.eGone': 'Oʻsha versiya yoki oʻsha taqrizchi endi yoʻq. Sahifani qayta yuklang.',
    'rasg.eRefused': 'Topshirilmadi. Nima kutayotganini koʻrish uchun sahifani qayta yuklang.',
    'rasg.eUnsure':
      'Bu topshirilgan-topshirilmaganini hech kim ayta olmaydi. Sahifani qayta yuklang va qayta topshirishdan oldin bu versiyaning ochiq taqrizi kimda ekaniga qarang.',
  },
  kk: {
    'rasg.eyebrow': 'Әкімшілік',
    'rasg.title': 'Рецензияларды тағайындау',
    'rasg.lede':
      'Рецензентті күтіп тұрған курстар. Рецензияны тапсыру – қызметкерлердің шешімі: рецензент курсты өзі ала алмайды, ал мұғалім өз курсын кім рецензиялайтынын таңдай алмайды.',
    'rasg.nSubmitted': 'Рецензияға жіберілген: {count}',
    'rasg.nVerified': 'Расталған рецензенттер: {count}',
    'rasg.noneVerified':
      'Әзірге ешкім расталған рецензент емес, сондықтан төмендегілердің ешқайсысын тапсыруға болмайды. Адам өзі, өзінің рецензия бетінде өтінім береді және рецензенттер тізілімінде тексеріледі; қызметкерлер басқа біреуді рецензент ете алмайды.',
    'rasg.unread':
      'Рецензияға жіберілген курстарды қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Сәлден кейін қайталап көріңіз.',
    'rasg.registerUnread':
      'Тізілімді қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Сәлден соң қайталап көріңіз.',
    'rasg.asideUnread':
      'Қандай да бір курстың жаңа рецензияны күтіп тұрған-тұрмағанын оқу мүмкін болмады. Төмендегі тізімді толық деп санамас бұрын бетті қайта жүктеңіз.',
    'rasg.asideHead': 'Жаңа рецензияны күтуде: {count}',
    'rasg.asideWhy':
      'Бұларды мақұлдаған рецензент кейін тоқтатыла тұрды, сондықтан сол мақұлдау шетке қойылды және енді есепке алынбайды. Әрқайсысына басқа расталған рецензенттің рецензиясы қажет. Бұрыннан жарияланған курс осы аралықта жарияланған күйінде қалады; оны алып тастау – сіздің шешіміңіз, ешбір рецензия мұны істемейді.',
    'rasg.asideBelow':
      'Солардың ішінде рецензияға жіберілген және төмендегі тізімде белгіленген нұсқалар: {count}',
    'rasg.noTitle': 'Тақырыбын оқу мүмкін болмаған курс',
    'rasg.version': '{number}-нұсқа',
    'rasg.stPublished': 'Жарияланған және әлі де жарияланып тұр',
    'rasg.stApproved': 'Мақұлданған, жарияланбаған',
    'rasg.fSetAside': 'Рецензент тоқтатыла тұрғандықтан шетке қойылған мақұлдаулар: {count}',
    'rasg.fStanding': 'Әлі күшінде тұрған мақұлдаулар: {standing}. Қажет: {needed}',
    'rasg.fOpenReq':
      'Қайта ашылған рецензия талаптары, әрқайсысына өз пәнін рецензиялай алатын рецензент қажет: {count}',
    'rasg.fAgainst': 'Осы нұсқаны қайтарған немесе қабылдамаған рецензенттер: {count}',
    'rasg.fStillPublished': 'Ол әлі де жарияланып тұр: оны сізден басқа ештеңе алып тастамайды.',
    'rasg.fNotMoved': 'Ол орнынан қозғалған жоқ.',
    'rasg.open': 'Тапсырылған және әлі ашық рецензиялар: {count}',
    'rasg.noneOpen': 'Осы нұсқаның ашық рецензиясы ешкімде жоқ.',
    'rasg.openUnread': 'Осы нұсқаның ашық рецензиясы кімде екенін қазір оқу мүмкін болмады.',
    'rasg.subHead': 'Рецензияға жіберілген',
    'rasg.none': 'Рецензияға ештеңе жіберілген жоқ.',
    'rasg.reqOpen': 'Әлі ашық рецензия талаптары: {count}',
    'rasg.needsUnread':
      'Осы нұсқаның рецензия талаптарын қазір оқу мүмкін болмады. Бетті қайта жүктеңіз.',
    'rasg.needs': 'Бұл нұсқаға не керек және не тексерілген',
    'rasg.checks': 'Өткен тексерулер: {all} ішінен {passed}',
    'rasg.english': 'Төмендегі екі панель әзірге ағылшын тілінде.',
    'rasg.regLink': 'Рецензенттер тізілімі',
    'rasg.assign': 'Рецензентке тапсыру',
    'rasg.reviewer': 'Рецензент',
    'rasg.unnamed': 'Аты жоқ рецензент',
    'rasg.scope': 'Рецензия түрі',
    'rasg.scopeTechnical': 'Техникалық',
    'rasg.scopeScholarly': 'Ғылыми',
    'rasg.submit': 'Тапсыру',
    'rasg.working': 'Орындалып жатыр…',
    'rasg.done':
      'Тапсырылды. Рецензент оны өзінің рецензия бетінен табады және оны қабылдай немесе одан бас тарта алады.',
    'rasg.eSignedOut': 'Алдымен қайта кіріңіз.',
    'rasg.eNotYours': 'Рецензияны тек қызметкерлер тапсырады. Ештеңе өзгерген жоқ.',
    'rasg.eChoose': 'Алдымен рецензентті таңдаңыз.',
    'rasg.eAuthor':
      'Осы нұсқаны сол рецензент жазған, ал ешкім өз курсының ғылыми рецензенті болмайды. Басқа рецензентті таңдаңыз.',
    'rasg.eNotActive':
      'Ол адам енді расталған рецензент емес. Ештеңе тапсырылған жоқ. Бетті қайта жүктеңіз.',
    'rasg.eNotAuthorised':
      'Сол рецензент рецензияның осы түрінде бұл нұсқа талап ететін пәнді рецензиялай алмайды. Басқа рецензентті таңдаңыз немесе алдымен рецензенттер тізілімінде оған сол пәнді беріңіз.',
    'rasg.eConflict':
      'Рецензенттер тізіліміндегі мәлімдеме осы нұсқаны сол рецензентке тапсыруға кедергі болады. Басқа рецензентті таңдаңыз.',
    'rasg.eAlready':
      'Сол рецензентте бұл нұсқа рецензияның осы түрі үшін онсыз да ашық тұр. Екінші рет ештеңе тапсырылған жоқ.',
    'rasg.eGone': 'Сол нұсқа немесе сол рецензент енді жоқ. Бетті қайта жүктеңіз.',
    'rasg.eRefused': 'Тапсырылмады. Не күтіп тұрғанын көру үшін бетті қайта жүктеңіз.',
    'rasg.eUnsure':
      'Мұның тапсырылған-тапсырылмағанын ешкім айта алмайды. Бетті қайта жүктеп, қайта тапсырмас бұрын осы нұсқаның ашық рецензиясы кімде екенін қараңыз.',
  },
  az: {
    'rasg.eyebrow': 'İdarəetmə',
    'rasg.title': 'Rəyləri təyin et',
    'rasg.lede':
      'Rəyçi gözləyən kurslar. Rəyi tapşırmaq əməkdaşların qərarıdır: rəyçi kursu özü götürə bilməz, müəllim isə kursuna kimin rəy verəcəyini seçə bilməz.',
    'rasg.nSubmitted': 'Rəyə göndərilib: {count}',
    'rasg.nVerified': 'Təsdiqlənmiş rəyçilər: {count}',
    'rasg.noneVerified':
      'Hələ heç kim təsdiqlənmiş rəyçi deyil, ona görə aşağıdakıların heç biri tapşırıla bilməz. Şəxs özü, öz rəy səhifəsində müraciət edir və rəyçilər reyestrində yoxlanılır; əməkdaşlar başqasını rəyçi edə bilməz.',
    'rasg.unread':
      'Rəyə göndərilmiş kursları hazırda oxumaq mümkün olmadı. Heç nə dəyişmədi. Bir azdan yenidən cəhd edin.',
    'rasg.registerUnread':
      'Reyestri hazırda oxumaq mümkün olmadı. Heç nə dəyişmədi. Bir azdan yenidən cəhd edin.',
    'rasg.asideUnread':
      'Hansısa kursun yeni rəy gözləyib-gözləmədiyini oxumaq mümkün olmadı. Aşağıdakı siyahını tam saymazdan əvvəl səhifəni yenidən yükləyin.',
    'rasg.asideHead': 'Yeni rəy gözləyir: {count}',
    'rasg.asideWhy':
      'Bunları təsdiq etmiş rəyçi sonradan dayandırılıb, ona görə həmin təsdiq kənara qoyulub və artıq sayılmır. Hər birinə başqa təsdiqlənmiş rəyçinin rəyi lazımdır. Artıq dərc olunmuş kurs bu müddətdə dərc olunmuş qalır; onu götürmək sizin qərarınızdır və heç bir rəy bunu etmir.',
    'rasg.asideBelow':
      'Bunlardan rəyə göndərilmiş və aşağıdakı siyahıda işarələnmiş versiyalar: {count}',
    'rasg.noTitle': 'Başlığını oxumaq mümkün olmayan kurs',
    'rasg.version': 'Versiya {number}',
    'rasg.stPublished': 'Dərc olunub və hələ də dərcdədir',
    'rasg.stApproved': 'Təsdiqlənib, dərc olunmayıb',
    'rasg.fSetAside': 'Rəyçi dayandırıldığı üçün kənara qoyulmuş təsdiqlər: {count}',
    'rasg.fStanding': 'Hələ qüvvədə olan təsdiqlər: {standing}. Lazımdır: {needed}',
    'rasg.fOpenReq':
      'Yenidən açılmış rəy tələbləri, hər birinə öz fənninə rəy verə bilən rəyçi lazımdır: {count}',
    'rasg.fAgainst': 'Bu versiyanı geri qaytarmış və ya rədd etmiş rəyçilər: {count}',
    'rasg.fStillPublished': 'O hələ də dərcdədir: onu sizdən başqa heç nə götürmür.',
    'rasg.fNotMoved': 'O yerindən tərpədilməyib.',
    'rasg.open': 'Tapşırılmış və hələ açıq olan rəylər: {count}',
    'rasg.noneOpen': 'Bu versiyanın açıq rəyi heç kimdə yoxdur.',
    'rasg.openUnread': 'Bu versiyanın açıq rəyinin kimdə olduğunu hazırda oxumaq mümkün olmadı.',
    'rasg.subHead': 'Rəyə göndərilib',
    'rasg.none': 'Rəyə heç nə göndərilməyib.',
    'rasg.reqOpen': 'Hələ açıq olan rəy tələbləri: {count}',
    'rasg.needsUnread':
      'Bu versiyanın rəy tələblərini hazırda oxumaq mümkün olmadı. Səhifəni yenidən yükləyin.',
    'rasg.needs': 'Bu versiyaya nə lazımdır və nələr yoxlanılıb',
    'rasg.checks': 'Keçilmiş yoxlamalar: {all} yoxlamadan {passed}',
    'rasg.english': 'Aşağıdakı iki panel hələlik ingilis dilindədir.',
    'rasg.regLink': 'Rəyçilər reyestri',
    'rasg.assign': 'Rəyçiyə tapşırın',
    'rasg.reviewer': 'Rəyçi',
    'rasg.unnamed': 'Adsız rəyçi',
    'rasg.scope': 'Rəyin növü',
    'rasg.scopeTechnical': 'Texniki',
    'rasg.scopeScholarly': 'Elmi',
    'rasg.submit': 'Tapşırın',
    'rasg.working': 'İcra olunur…',
    'rasg.done':
      'Tapşırıldı. Rəyçi onu öz rəy səhifəsində tapır və onu qəbul edə və ya ondan imtina edə bilər.',
    'rasg.eSignedOut': 'Əvvəlcə yenidən daxil olun.',
    'rasg.eNotYours': 'Rəyi yalnız əməkdaşlar tapşırır. Heç nə dəyişmədi.',
    'rasg.eChoose': 'Əvvəlcə rəyçi seçin.',
    'rasg.eAuthor':
      'Bu versiyanı həmin rəyçi yazıb, heç kim isə öz kursunun elmi rəyçisi olmur. Başqa rəyçi seçin.',
    'rasg.eNotActive':
      'Həmin şəxs artıq təsdiqlənmiş rəyçi deyil. Heç nə tapşırılmadı. Səhifəni yenidən yükləyin.',
    'rasg.eNotAuthorised':
      'Həmin rəyçi rəyin bu növündə bu versiyanın tələb etdiyi fənnə rəy verə bilməz. Başqa rəyçi seçin və ya əvvəlcə rəyçilər reyestrində ona həmin fənni verin.',
    'rasg.eConflict':
      'Rəyçilər reyestrindəki bir bəyanat bu versiyanın həmin rəyçiyə tapşırılmasına mane olur. Başqa rəyçi seçin.',
    'rasg.eAlready':
      'Bu versiya rəyin bu növü üçün həmin rəyçidə onsuz da açıqdır. İkinci dəfə heç nə tapşırılmadı.',
    'rasg.eGone': 'Həmin versiya və ya həmin rəyçi artıq yoxdur. Səhifəni yenidən yükləyin.',
    'rasg.eRefused': 'Tapşırılmadı. Nəyin gözlədiyini görmək üçün səhifəni yenidən yükləyin.',
    'rasg.eUnsure':
      'Bunun tapşırılıb-tapşırılmadığını heç kim deyə bilməz. Səhifəni yenidən yükləyin və yenidən tapşırmazdan əvvəl bu versiyanın açıq rəyinin kimdə olduğuna baxın.',
  },
  tg: {
    'rasg.eyebrow': 'Маъмурият',
    'rasg.title': 'Супурдани бознигариҳо',
    'rasg.lede':
      'Курсҳое, ки бознигарро интизоранд. Супоридани бознигарӣ қарори кормандон аст: бознигар курсро худаш гирифта наметавонад ва муаллим интихоб карда наметавонад, ки курси ӯро кӣ бознигарӣ мекунад.',
    'rasg.nSubmitted': 'Ба бознигарӣ фиристода шудааст: {count}',
    'rasg.nVerified': 'Бознигарони тасдиқшуда: {count}',
    'rasg.noneVerified':
      'Ҳанӯз ҳеҷ кас бознигари тасдиқшуда нест, бинобар ин ҳеҷ яке аз чизҳои поён супорида намешавад. Шахс худаш, дар саҳифаи бознигарии худ, ариза медиҳад ва дар феҳристи бознигарон тафтиш мешавад; кормандон каси дигарро бознигар карда наметавонанд.',
    'rasg.unread':
      'Курсҳои ба бознигарӣ фиристодашударо ҳоло хондан муяссар нашуд. Ҳеҷ чиз тағйир наёфт. Пас аз лаҳзае дубора кӯшиш кунед.',
    'rasg.registerUnread':
      'Феҳристро ҳоло хондан имкон нашуд. Ҳеҷ чиз тағйир наёфт. Каме баъдтар дубора кӯшиш кунед.',
    'rasg.asideUnread':
      'Хондан муяссар нашуд, ки оё ягон курс бознигарии навро интизор аст. Пеш аз он ки рӯйхати поёнро пурра ҳисобед, саҳифаро аз нав бор кунед.',
    'rasg.asideHead': 'Бознигарии навро интизор аст: {count}',
    'rasg.asideWhy':
      'Бознигаре, ки инҳоро тасдиқ карда буд, баъдтар боздошта шуд, бинобар ин он тасдиқ як сӯ гузошта шуд ва дигар ба ҳисоб намеравад. Ҳар яке ба бознигарии бознигари дигари тасдиқшуда ниёз дорад. Курсе, ки аллакай нашр шудааст, дар ин миён нашршуда мемонад; бардоштани он қарори шумост ва ҳеҷ бознигарӣ ин корро намекунад.',
    'rasg.asideBelow':
      'Аз инҳо нусхаҳое, ки ба бознигарӣ фиристода шудаанд ва дар рӯйхати поён нишона шудаанд: {count}',
    'rasg.noTitle': 'Курсе, ки унвонашро хондан муяссар нашуд',
    'rasg.version': 'Нусхаи {number}',
    'rasg.stPublished': 'Нашр шудааст ва ҳанӯз дар нашр аст',
    'rasg.stApproved': 'Тасдиқшуда, нашрнашуда',
    'rasg.fSetAside':
      'Тасдиқҳое, ки бо сабаби боздошта шудани бознигар як сӯ гузошта шудаанд: {count}',
    'rasg.fStanding': 'Тасдиқҳое, ки ҳанӯз эътибор доранд: {standing}. Лозим: {needed}',
    'rasg.fOpenReq':
      'Талаботи бознигарие, ки аз нав кушода шудаанд ва ҳар яке бознигареро мехоҳад, ки фанни онро бознигарӣ карда тавонад: {count}',
    'rasg.fAgainst': 'Бознигароне, ки ин нусхаро баргардондаанд ё рад кардаанд: {count}',
    'rasg.fStillPublished': 'Он ҳанӯз дар нашр аст: онро ҷуз шумо ҳеҷ чиз намебардорад.',
    'rasg.fNotMoved': 'Он аз ҷояш ҷунбонда нашудааст.',
    'rasg.open': 'Бознигариҳои супоридашуда ва ҳанӯз кушода: {count}',
    'rasg.noneOpen': 'Бознигарии кушодаи ин нусха дар дасти ҳеҷ кас нест.',
    'rasg.openUnread': 'Ҳоло хондан муяссар нашуд, ки бознигарии кушодаи ин нусха дар дасти кист.',
    'rasg.subHead': 'Барои бознигарӣ пешниҳод шудааст',
    'rasg.none': 'Ба бознигарӣ ҳеҷ чиз фиристода нашудааст.',
    'rasg.reqOpen': 'Талаботи бознигарие, ки ҳанӯз кушодаанд: {count}',
    'rasg.needsUnread':
      'Талаботи бознигарии ин нусхаро ҳоло хондан муяссар нашуд. Саҳифаро аз нав бор кунед.',
    'rasg.needs': 'Ба ин нусха чӣ лозим аст ва чӣ тафтиш шудааст',
    'rasg.checks': 'Санҷишҳои гузашта: {passed} аз {all}',
    'rasg.english': 'Ду панели поён ҳоло ба забони англисӣ мебошанд.',
    'rasg.regLink': 'Феҳристи бознигарон',
    'rasg.assign': 'Ба бознигар супоред',
    'rasg.reviewer': 'Бознигар',
    'rasg.unnamed': 'Бознигари беном',
    'rasg.scope': 'Навъи бознигарӣ',
    'rasg.scopeTechnical': 'Техникӣ',
    'rasg.scopeScholarly': 'Илмӣ',
    'rasg.submit': 'Супоред',
    'rasg.working': 'Кор карда истодааст…',
    'rasg.done':
      'Супорида шуд. Бознигар онро дар саҳифаи бознигарии худ меёбад ва метавонад онро қабул кунад ё аз он даст кашад.',
    'rasg.eSignedOut': 'Аввал аз нав ворид шавед.',
    'rasg.eNotYours': 'Бознигариро танҳо кормандон месупоранд. Ҳеҷ чиз тағйир наёфт.',
    'rasg.eChoose': 'Аввал бознигарро интихоб кунед.',
    'rasg.eAuthor':
      'Ин нусхаро ҳамон бознигар навиштааст ва ҳеҷ кас бознигари илмии курси худ намешавад. Бознигари дигарро интихоб кунед.',
    'rasg.eNotActive':
      'Он шахс дигар бознигари тасдиқшуда нест. Ҳеҷ чиз супорида нашуд. Саҳифаро аз нав бор кунед.',
    'rasg.eNotAuthorised':
      'Он бознигар дар ин навъи бознигарӣ фаннеро, ки ин нусха талаб мекунад, бознигарӣ карда наметавонад. Бознигари дигарро интихоб кунед ё аввал дар феҳристи бознигарон он фанро ба ӯ диҳед.',
    'rasg.eConflict':
      'Изҳороте дар феҳристи бознигарон намегузорад, ки ин нусха ба он бознигар супорида шавад. Бознигари дигарро интихоб кунед.',
    'rasg.eAlready':
      'Ин нусха барои ин навъи бознигарӣ аллакай дар дасти он бознигар кушода аст. Бори дуюм ҳеҷ чиз супорида нашуд.',
    'rasg.eGone': 'Он нусха ё он бознигар дигар нест. Саҳифаро аз нав бор кунед.',
    'rasg.eRefused': 'Супорида нашуд. Саҳифаро аз нав бор кунед, то бинед, ки чӣ интизор аст.',
    'rasg.eUnsure':
      'Ҳеҷ кас гуфта наметавонад, ки ин супорида шуд ё не. Саҳифаро аз нав бор кунед ва пеш аз дубора супоридан нигаред, ки бознигарии кушодаи ин нусха дар дасти кист.',
  },
  ky: {
    'rasg.eyebrow': 'Башкаруу',
    'rasg.title': 'Рецензияларды дайындоо',
    'rasg.lede':
      'Рецензентти күтүп турган курстар. Рецензияны тапшыруу — кызматкерлердин чечими: рецензент курсту өзү ала албайт, ал эми мугалим курсун ким рецензиялай турганын тандай албайт.',
    'rasg.nSubmitted': 'Рецензияга жөнөтүлгөн: {count}',
    'rasg.nVerified': 'Ырасталган рецензенттер: {count}',
    'rasg.noneVerified':
      'Азырынча эч ким ырасталган рецензент эмес, ошондуктан төмөндөгүлөрдүн эч бирин тапшырууга болбойт. Адам өзү, өзүнүн рецензия бетинде арыз берет жана рецензенттер реестринде текшерилет; кызматкерлер башка бирөөнү рецензент кыла албайт.',
    'rasg.unread':
      'Рецензияга жөнөтүлгөн курстарды азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Бир аздан кийин кайра аракет кылыңыз.',
    'rasg.registerUnread':
      'Реестрди азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Бир аздан кийин кайра аракет кылыңыз.',
    'rasg.asideUnread':
      'Кайсы бир курс жаңы рецензияны күтүп жатканын же күтпөй жатканын окуу мүмкүн болгон жок. Төмөндөгү тизмени толук деп эсептөөрдөн мурда баракты кайра жүктөңүз.',
    'rasg.asideHead': 'Жаңы рецензияны күтүүдө: {count}',
    'rasg.asideWhy':
      'Буларды жактырган рецензент кийин токтотулуп турган, ошондуктан ошол жактыруу четке коюлду жана мындан ары эсепке алынбайт. Ар бирине башка ырасталган рецензенттин рецензиясы керек. Мурунтан жарыяланган курс ушул аралыкта жарыяланган бойдон калат; аны алып салуу — сиздин чечимиңиз, эч бир рецензия муну кылбайт.',
    'rasg.asideBelow':
      'Алардын ичинен рецензияга жөнөтүлгөн жана төмөндөгү тизмеде белгиленген версиялар: {count}',
    'rasg.noTitle': 'Аталышын окуу мүмкүн болбогон курс',
    'rasg.version': '{number}-версия',
    'rasg.stPublished': 'Жарыяланган жана дагы эле жарыяланып турат',
    'rasg.stApproved': 'Жактырылган, жарыялана элек',
    'rasg.fSetAside': 'Рецензент токтотулуп тургандыктан четке коюлган жактыруулар: {count}',
    'rasg.fStanding': 'Дагы эле күчүндө турган жактыруулар: {standing}. Керек: {needed}',
    'rasg.fOpenReq':
      'Кайра ачылган рецензия талаптары, ар бирине өз предметин рецензиялай алган рецензент керек: {count}',
    'rasg.fAgainst': 'Бул версияны кайтарган же четке каккан рецензенттер: {count}',
    'rasg.fStillPublished': 'Ал дагы эле жарыяланып турат: аны сизден башка эч нерсе алып салбайт.',
    'rasg.fNotMoved': 'Ал ордунан жылдырылган жок.',
    'rasg.open': 'Тапшырылган жана дагы эле ачык рецензиялар: {count}',
    'rasg.noneOpen': 'Бул версиянын ачык рецензиясы эч кимде жок.',
    'rasg.openUnread': 'Бул версиянын ачык рецензиясы кимде экенин азыр окуу мүмкүн болгон жок.',
    'rasg.subHead': 'Рецензияга жөнөтүлгөн',
    'rasg.none': 'Рецензияга эч нерсе жөнөтүлгөн жок.',
    'rasg.reqOpen': 'Дагы эле ачык рецензия талаптары: {count}',
    'rasg.needsUnread':
      'Бул версиянын рецензия талаптарын азыр окуу мүмкүн болгон жок. Баракты кайра жүктөңүз.',
    'rasg.needs': 'Бул версияга эмне керек жана эмнелер текшерилген',
    'rasg.checks': 'Өткөн текшерүүлөр: {all} ичинен {passed}',
    'rasg.english': 'Төмөндөгү эки панель азырынча англис тилинде.',
    'rasg.regLink': 'Рецензенттер реестри',
    'rasg.assign': 'Рецензентке тапшыруу',
    'rasg.reviewer': 'Рецензент',
    'rasg.unnamed': 'Аты жок рецензент',
    'rasg.scope': 'Рецензиянын түрү',
    'rasg.scopeTechnical': 'Техникалык',
    'rasg.scopeScholarly': 'Илимий',
    'rasg.submit': 'Тапшыруу',
    'rasg.working': 'Иштеп жатат…',
    'rasg.done':
      'Тапшырылды. Рецензент аны өзүнүн рецензия бетинен табат жана аны кабыл ала же андан баш тарта алат.',
    'rasg.eSignedOut': 'Адегенде кайра кириңиз.',
    'rasg.eNotYours': 'Рецензияны кызматкерлер гана тапшырат. Эч нерсе өзгөргөн жок.',
    'rasg.eChoose': 'Адегенде рецензентти тандаңыз.',
    'rasg.eAuthor':
      'Бул версияны ошол рецензент жазган, ал эми эч ким өз курсунун илимий рецензенти болбойт. Башка рецензентти тандаңыз.',
    'rasg.eNotActive':
      'Ал адам мындан ары ырасталган рецензент эмес. Эч нерсе тапшырылган жок. Баракты кайра жүктөңүз.',
    'rasg.eNotAuthorised':
      'Ошол рецензент рецензиянын бул түрүндө ушул версия талап кылган предметти рецензиялай албайт. Башка рецензентти тандаңыз же адегенде рецензенттер реестринде ага ошол предметти бериңиз.',
    'rasg.eConflict':
      'Рецензенттер реестриндеги билдирүү бул версияны ошол рецензентке тапшырууга тоскоол болот. Башка рецензентти тандаңыз.',
    'rasg.eAlready':
      'Ошол рецензентте бул версия рецензиянын ушул түрү үчүн ансыз да ачык турат. Экинчи жолу эч нерсе тапшырылган жок.',
    'rasg.eGone': 'Ошол версия же ошол рецензент мындан ары жок. Баракты кайра жүктөңүз.',
    'rasg.eRefused': 'Тапшырылган жок. Эмне күтүп турганын көрүү үчүн баракты кайра жүктөңүз.',
    'rasg.eUnsure':
      'Мунун тапшырылганын же тапшырылбаганын эч ким айта албайт. Баракты кайра жүктөп, кайра тапшыраардан мурда бул версиянын ачык рецензиясы кимде экенин караңыз.',
  },
  tk: {
    'rasg.eyebrow': 'Dolandyryş',
    'rasg.title': 'Synlary bellemek',
    'rasg.lede':
      'Synça garaşýan kurslar. Syny tabşyrmak işgärleriň kararydyr: synçy kursy özi alyp bilmeýär, mugallym bolsa kursuna kimiň syn berjegini saýlap bilmeýär.',
    'rasg.nSubmitted': 'Syna iberilen: {count}',
    'rasg.nVerified': 'Tassyklanan synçylar: {count}',
    'rasg.noneVerified':
      'Entek hiç kim tassyklanan synçy däl, şonuň üçin aşakdakylaryň hiç birini tabşyryp bolmaýar. Adam özi, öz syn sahypasynda ýüz tutýar we synçylaryň sanawynda barlanýar; işgärler başga birini synçy edip bilmeýär.',
    'rasg.unread':
      'Syna iberilen kurslary häzir okap bolmady. Hiç zat üýtgemedi. Biraz wagtdan täzeden synanyşyň.',
    'rasg.registerUnread':
      'Sanawy häzir okap bolmady. Hiç zat üýtgemedi. Biraz wagtdan gaýtadan synanyşyň.',
    'rasg.asideUnread':
      'Haýsydyr bir kursuň täze syna garaşýandygyny ýa-da garaşmaýandygyny okap bolmady. Aşakdaky sanawy doly hasaplamazdan öň sahypany täzeden ýükläň.',
    'rasg.asideHead': 'Täze syna garaşýar: {count}',
    'rasg.asideWhy':
      'Bulary tassyklan synçy soň togtadyldy, şonuň üçin şol tassyklama bir gyra goýuldy we indi hasaba alynmaýar. Her birine başga bir tassyklanan synçynyň syny gerek. Eýýäm çap edilen kurs bu aralykda çap edilen ýagdaýynda galýar; ony aýyrmak siziň kararyňyz, hiç bir syn muny etmeýär.',
    'rasg.asideBelow': 'Şolardan syna iberilen we aşakdaky sanawda bellenen wersiýalar: {count}',
    'rasg.noTitle': 'Ady okap bolmadyk kurs',
    'rasg.version': 'Wersiýa {number}',
    'rasg.stPublished': 'Çap edilen we henizem çapda',
    'rasg.stApproved': 'Tassyklanan, çap edilmedik',
    'rasg.fSetAside': 'Synçy togtadylandygy sebäpli bir gyra goýlan tassyklamalar: {count}',
    'rasg.fStanding': 'Henizem güýjünde duran tassyklamalar: {standing}. Gerek: {needed}',
    'rasg.fOpenReq':
      'Täzeden açylan syn talaplary, her birine öz dersine syn berip bilýän synçy gerek: {count}',
    'rasg.fAgainst': 'Bu wersiýany yzyna gaýtaran ýa-da ret eden synçylar: {count}',
    'rasg.fStillPublished': 'Ol henizem çapda: ony sizden başga hiç zat aýyrmaýar.',
    'rasg.fNotMoved': 'Ol ýerinden gozgalmady.',
    'rasg.open': 'Tabşyrylan we henizem açyk synlar: {count}',
    'rasg.noneOpen': 'Bu wersiýanyň açyk syny hiç kimde ýok.',
    'rasg.openUnread': 'Bu wersiýanyň açyk synynyň kimdedigini häzir okap bolmady.',
    'rasg.subHead': 'Syna iberilen',
    'rasg.none': 'Syna hiç zat iberilmedi.',
    'rasg.reqOpen': 'Henizem açyk syn talaplary: {count}',
    'rasg.needsUnread':
      'Bu wersiýanyň syn talaplaryny häzir okap bolmady. Sahypany täzeden ýükläň.',
    'rasg.needs': 'Bu wersiýa näme gerek we nämeler barlandy',
    'rasg.checks': 'Geçen barlaglar: {all} sanydan {passed}',
    'rasg.english': 'Aşakdaky iki panel häzirlikçe iňlis dilinde.',
    'rasg.regLink': 'Synçylaryň sanawy',
    'rasg.assign': 'Synça tabşyrmak',
    'rasg.reviewer': 'Synçy',
    'rasg.unnamed': 'Atsyz synçy',
    'rasg.scope': 'Synyň görnüşi',
    'rasg.scopeTechnical': 'Tehniki',
    'rasg.scopeScholarly': 'Ylmy',
    'rasg.submit': 'Tabşyrmak',
    'rasg.working': 'Işlenýär…',
    'rasg.done':
      'Tabşyryldy. Synçy ony öz syn sahypasynda tapýar we ony kabul edip ýa-da ondan ýüz dönderip bilýär.',
    'rasg.eSignedOut': 'Ilki täzeden giriň.',
    'rasg.eNotYours': 'Syny diňe işgärler tabşyrýar. Hiç zat üýtgemedi.',
    'rasg.eChoose': 'Ilki synçyny saýlaň.',
    'rasg.eAuthor':
      'Bu wersiýany şol synçy ýazdy, hiç kim bolsa öz kursunyň ylmy synçysy bolmaýar. Başga synçyny saýlaň.',
    'rasg.eNotActive':
      'Ol adam indi tassyklanan synçy däl. Hiç zat tabşyrylmady. Sahypany täzeden ýükläň.',
    'rasg.eNotAuthorised':
      'Şol synçy synyň bu görnüşinde şu wersiýanyň talap edýän dersine syn berip bilmeýär. Başga synçyny saýlaň ýa-da ilki synçylaryň sanawynda oňa şol dersi beriň.',
    'rasg.eConflict':
      'Synçylaryň sanawyndaky bir beýannama bu wersiýany şol synça tabşyrmaga päsgel berýär. Başga synçyny saýlaň.',
    'rasg.eAlready':
      'Bu wersiýa synyň şu görnüşi üçin şol synçyda eýýäm açyk dur. Ikinji gezek hiç zat tabşyrylmady.',
    'rasg.eGone': 'Şol wersiýa ýa-da şol synçy indi ýok. Sahypany täzeden ýükläň.',
    'rasg.eRefused': 'Tabşyrylmady. Nämäniň garaşýandygyny görmek üçin sahypany täzeden ýükläň.',
    'rasg.eUnsure':
      'Munuň tabşyrylandygyny ýa-da tabşyrylmandygyny hiç kim aýdyp bilmez. Sahypany täzeden ýükläň we täzeden tabşyrmazdan öň bu wersiýanyň açyk synynyň kimdedigine serediň.',
  },
  ta: {
    'rasg.eyebrow': 'நிர்வாகம்',
    'rasg.title': 'மதிப்பாய்வுகளை ஒப்படைக்க',
    'rasg.lede':
      'மதிப்பாய்வாளருக்காகக் காத்திருக்கும் பாடநெறிகள். மதிப்பாய்வை ஒதுக்குவது பணியாளர்களின் முடிவு: மதிப்பாய்வாளர் ஒரு பாடநெறியைத் தாமே எடுத்துக்கொள்ள முடியாது, ஆசிரியர் தம் பாடநெறியை யார் மதிப்பாய்வு செய்வது என்று தேர்ந்தெடுக்க முடியாது.',
    'rasg.nSubmitted': 'மதிப்பாய்வுக்குச் சமர்ப்பிக்கப்பட்டவை: {count}',
    'rasg.nVerified': 'சரிபார்க்கப்பட்ட மதிப்பாய்வாளர்கள்: {count}',
    'rasg.noneVerified':
      'இன்னும் யாரும் சரிபார்க்கப்பட்ட மதிப்பாய்வாளர் இல்லை; எனவே கீழே உள்ள எதையும் ஒதுக்க முடியாது. ஒவ்வொருவரும் தம் சொந்த மதிப்பாய்வுப் பக்கத்தில் தாமே விண்ணப்பிக்கிறார், மதிப்பாய்வாளர் பதிவேட்டில் சரிபார்க்கப்படுகிறார்; பணியாளர்கள் வேறொருவரை மதிப்பாய்வாளராக்க முடியாது.',
    'rasg.unread':
      'மதிப்பாய்வுக்குச் சமர்ப்பிக்கப்பட்ட பாடநெறிகளை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. சிறிது நேரத்தில் மீண்டும் முயலுங்கள்.',
    'rasg.registerUnread':
      'பதிவேட்டை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. சிறிது நேரத்தில் மீண்டும் முயலவும்.',
    'rasg.asideUnread':
      'ஏதேனும் பாடநெறி புதிய மதிப்பாய்வுக்காகக் காத்திருக்கிறதா என்று படிக்க முடியவில்லை. கீழே உள்ள பட்டியலை முழுமையானதாகக் கொள்ளும் முன் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'rasg.asideHead': 'புதிய மதிப்பாய்வுக்காகக் காத்திருப்பவை: {count}',
    'rasg.asideWhy':
      'இவற்றை அங்கீகரித்த மதிப்பாய்வாளர் பின்னர் இடைநிறுத்தப்பட்டார்; எனவே அந்த அங்கீகாரம் ஒதுக்கி வைக்கப்பட்டது, இனி கணக்கில் வராது. ஒவ்வொன்றுக்கும் வேறொரு சரிபார்க்கப்பட்ட மதிப்பாய்வாளரின் மதிப்பாய்வு தேவை. ஏற்கெனவே வெளியிடப்பட்ட பாடநெறி இதற்கிடையில் வெளியிடப்பட்டதாகவே இருக்கும்; அதை நீக்குவது உங்கள் முடிவு, எந்த மதிப்பாய்வும் அதைச் செய்யாது.',
    'rasg.asideBelow':
      'இவற்றில், மதிப்பாய்வுக்குச் சமர்ப்பிக்கப்பட்டு கீழே உள்ள பட்டியலில் குறிக்கப்பட்ட பதிப்புகள்: {count}',
    'rasg.noTitle': 'தலைப்பைப் படிக்க முடியாத ஒரு பாடநெறி',
    'rasg.version': 'பதிப்பு {number}',
    'rasg.stPublished': 'வெளியிடப்பட்டது, இன்னும் வெளியீட்டில் உள்ளது',
    'rasg.stApproved': 'அங்கீகரிக்கப்பட்டது, வெளியிடப்படவில்லை',
    'rasg.fSetAside':
      'மதிப்பாய்வாளர் இடைநிறுத்தப்பட்டதால் ஒதுக்கி வைக்கப்பட்ட அங்கீகாரங்கள்: {count}',
    'rasg.fStanding': 'இன்னும் நிலைத்திருக்கும் அங்கீகாரங்கள்: {standing}. தேவை: {needed}',
    'rasg.fOpenReq':
      'மீண்டும் திறக்கப்பட்ட மதிப்பாய்வுத் தேவைகள்; ஒவ்வொன்றுக்கும் அதன் பாடத்தை மதிப்பாய்வு செய்யக்கூடிய மதிப்பாய்வாளர் தேவை: {count}',
    'rasg.fAgainst':
      'இந்தப் பதிப்பைத் திருப்பி அனுப்பிய அல்லது நிராகரித்த மதிப்பாய்வாளர்கள்: {count}',
    'rasg.fStillPublished': 'இது இன்னும் வெளியீட்டில் உள்ளது: உங்களைத் தவிர எதுவும் இதை நீக்காது.',
    'rasg.fNotMoved': 'இது நகர்த்தப்படவில்லை.',
    'rasg.open': 'ஒதுக்கப்பட்டு இன்னும் திறந்திருக்கும் மதிப்பாய்வுகள்: {count}',
    'rasg.noneOpen': 'இந்தப் பதிப்பின் திறந்த மதிப்பாய்வு யாரிடமும் இல்லை.',
    'rasg.openUnread':
      'இந்தப் பதிப்பின் திறந்த மதிப்பாய்வு யாரிடம் உள்ளது என்று இப்போது படிக்க முடியவில்லை.',
    'rasg.subHead': 'மதிப்பாய்வுக்குச் சமர்ப்பிக்கப்பட்டது',
    'rasg.none': 'மதிப்பாய்வுக்கு எதுவும் சமர்ப்பிக்கப்படவில்லை.',
    'rasg.reqOpen': 'இன்னும் திறந்திருக்கும் மதிப்பாய்வுத் தேவைகள்: {count}',
    'rasg.needsUnread':
      'இந்தப் பதிப்பின் மதிப்பாய்வுத் தேவைகளை இப்போது படிக்க முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'rasg.needs': 'இந்தப் பதிப்புக்கு என்ன தேவை, என்ன சரிபார்க்கப்பட்டுள்ளது',
    'rasg.checks': 'தேர்ச்சி பெற்ற சரிபார்ப்புகள்: {all} இல் {passed}',
    'rasg.english': 'கீழே உள்ள இரண்டு பலகங்களும் தற்போது ஆங்கிலத்தில் உள்ளன.',
    'rasg.regLink': 'மதிப்பாய்வாளர் பதிவேடு',
    'rasg.assign': 'மதிப்பாய்வாளருக்கு ஒதுக்குங்கள்',
    'rasg.reviewer': 'மதிப்பாய்வாளர்',
    'rasg.unnamed': 'பெயரில்லாத மதிப்பாய்வாளர்',
    'rasg.scope': 'மதிப்பாய்வின் வகை',
    'rasg.scopeTechnical': 'தொழில்நுட்பம்',
    'rasg.scopeScholarly': 'மார்க்க அறிவு',
    'rasg.submit': 'ஒதுக்குங்கள்',
    'rasg.working': 'செயல்படுகிறது…',
    'rasg.done':
      'ஒதுக்கப்பட்டது. மதிப்பாய்வாளர் இதைத் தம் மதிப்பாய்வுப் பக்கத்தில் காண்பார்; இதை ஏற்கலாம் அல்லது மறுக்கலாம்.',
    'rasg.eSignedOut': 'முதலில் மீண்டும் உள்நுழையுங்கள்.',
    'rasg.eNotYours':
      'மதிப்பாய்வைப் பணியாளர்கள் மட்டுமே ஒதுக்குகிறார்கள். எதுவும் மாற்றப்படவில்லை.',
    'rasg.eChoose': 'முதலில் ஒரு மதிப்பாய்வாளரைத் தேர்ந்தெடுங்கள்.',
    'rasg.eAuthor':
      'இந்தப் பதிப்பை எழுதியவர் அந்த மதிப்பாய்வாளரே; யாரும் தம் சொந்தப் பாடநெறியின் மார்க்க அறிவு மதிப்பாய்வாளர் ஆவதில்லை. வேறொரு மதிப்பாய்வாளரைத் தேர்ந்தெடுங்கள்.',
    'rasg.eNotActive':
      'அந்த நபர் இனி சரிபார்க்கப்பட்ட மதிப்பாய்வாளர் இல்லை. எதுவும் ஒதுக்கப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'rasg.eNotAuthorised':
      'இந்த வகை மதிப்பாய்வில், இந்தப் பதிப்புக்குத் தேவையான ஒரு பாடத்தை அந்த மதிப்பாய்வாளர் மதிப்பாய்வு செய்ய முடியாது. வேறொரு மதிப்பாய்வாளரைத் தேர்ந்தெடுங்கள், அல்லது முதலில் மதிப்பாய்வாளர் பதிவேட்டில் அவருக்கு அந்தப் பாடத்தை வழங்குங்கள்.',
    'rasg.eConflict':
      'மதிப்பாய்வாளர் பதிவேட்டில் உள்ள ஓர் அறிவிப்பு இந்தப் பதிப்பை அந்த மதிப்பாய்வாளருக்கு ஒதுக்குவதைத் தடுக்கிறது. வேறொரு மதிப்பாய்வாளரைத் தேர்ந்தெடுங்கள்.',
    'rasg.eAlready':
      'இந்த வகை மதிப்பாய்வுக்காக இந்தப் பதிப்பு அந்த மதிப்பாய்வாளரிடம் ஏற்கெனவே திறந்திருக்கிறது. இரண்டாவது முறை எதுவும் ஒதுக்கப்படவில்லை.',
    'rasg.eGone':
      'அந்தப் பதிப்பு அல்லது அந்த மதிப்பாய்வாளர் இனி இல்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'rasg.eRefused':
      'இது ஒதுக்கப்படவில்லை. எவை காத்திருக்கின்றன என்று பார்க்கப் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'rasg.eUnsure':
      'அது ஒதுக்கப்பட்டதா என்று யாராலும் சொல்ல முடியாது. பக்கத்தை மீண்டும் ஏற்றி, மீண்டும் ஒதுக்கும் முன் இந்தப் பதிப்பின் திறந்த மதிப்பாய்வு யாரிடம் உள்ளது என்று பாருங்கள்.',
  },
  ne: {
    'rasg.eyebrow': 'प्रशासन',
    'rasg.title': 'समीक्षा जिम्मा लगाउनुहोस्',
    'rasg.lede':
      'समीक्षक पर्खिरहेका कोर्सहरू। समीक्षा दिनु कर्मचारीको निर्णय हो: समीक्षकले आफैँ कोर्स लिन सक्दैन, र शिक्षकले आफ्नो कोर्सको समीक्षा कसले गर्ने भनेर रोज्न सक्दैन।',
    'rasg.nSubmitted': 'समीक्षाका लागि पेस गरिएका: {count}',
    'rasg.nVerified': 'प्रमाणित समीक्षकहरू: {count}',
    'rasg.noneVerified':
      'अहिलेसम्म कोही पनि प्रमाणित समीक्षक छैन, त्यसैले तलका कुनै पनि कुरा दिन सकिँदैन। व्यक्तिले आफ्नै समीक्षा पृष्ठबाट आफैँ आवेदन दिन्छ र समीक्षकहरूको दर्तामा जाँचिन्छ; कर्मचारीले अरू कसैलाई समीक्षक बनाउन सक्दैनन्।',
    'rasg.unread':
      'समीक्षाका लागि पेस गरिएका कोर्सहरू अहिले पढ्न सकिएन। केही पनि परिवर्तन भएन। एकैछिनमा फेरि प्रयास गर्नुहोस्।',
    'rasg.registerUnread':
      'दर्ता अहिले पढ्न सकिएन। केही पनि परिवर्तन भएन। केही बेरमा फेरि प्रयास गर्नुहोस्।',
    'rasg.asideUnread':
      'कुनै कोर्स नयाँ समीक्षा पर्खिरहेको छ कि छैन पढ्न सकिएन। तलको सूचीलाई पूरा मान्नुअघि पृष्ठ फेरि लोड गर्नुहोस्।',
    'rasg.asideHead': 'नयाँ समीक्षा पर्खिरहेका: {count}',
    'rasg.asideWhy':
      'यिनलाई स्वीकृत गर्ने समीक्षक पछि निलम्बित भए, त्यसैले त्यो स्वीकृति पन्छाइयो र अब गनिँदैन। हरेकलाई अर्को प्रमाणित समीक्षकको समीक्षा चाहिन्छ। पहिले नै प्रकाशित कोर्स यस बीचमा प्रकाशित नै रहन्छ; त्यसलाई हटाउनु तपाईंको निर्णय हो, र कुनै समीक्षाले त्यो गर्दैन।',
    'rasg.asideBelow':
      'यीमध्ये समीक्षाका लागि पेस गरिएका र तलको सूचीमा चिन्ह लगाइएका संस्करणहरू: {count}',
    'rasg.noTitle': 'शीर्षक पढ्न नसकिएको कोर्स',
    'rasg.version': 'संस्करण {number}',
    'rasg.stPublished': 'प्रकाशित, र अझै प्रकाशित छ',
    'rasg.stApproved': 'स्वीकृत, अप्रकाशित',
    'rasg.fSetAside': 'समीक्षक निलम्बित भएकाले पन्छाइएका स्वीकृतिहरू: {count}',
    'rasg.fStanding': 'अझै कायम रहेका स्वीकृतिहरू: {standing}। चाहिने: {needed}',
    'rasg.fOpenReq':
      'फेरि खुलेका समीक्षाका सर्तहरू, जसमा हरेकलाई आफ्नो विषयको समीक्षा गर्न सक्ने समीक्षक चाहिन्छ: {count}',
    'rasg.fAgainst': 'यो संस्करण फर्काएका वा अस्वीकार गरेका समीक्षकहरू: {count}',
    'rasg.fStillPublished': 'यो अझै प्रकाशित छ: तपाईंबाहेक कसैले पनि यसलाई हटाउँदैन।',
    'rasg.fNotMoved': 'यसलाई सारिएको छैन।',
    'rasg.open': 'दिइएका र अझै खुला समीक्षाहरू: {count}',
    'rasg.noneOpen': 'यो संस्करणको खुला समीक्षा कसैसँग छैन।',
    'rasg.openUnread': 'यो संस्करणको खुला समीक्षा कोसँग छ भनेर अहिले पढ्न सकिएन।',
    'rasg.subHead': 'समीक्षाका लागि पेस गरिएको',
    'rasg.none': 'समीक्षाका लागि केही पनि पेस गरिएको छैन।',
    'rasg.reqOpen': 'अझै खुला समीक्षाका सर्तहरू: {count}',
    'rasg.needsUnread':
      'यो संस्करणका समीक्षाका सर्तहरू अहिले पढ्न सकिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'rasg.needs': 'यो संस्करणलाई के चाहिन्छ, र के जाँचिएको छ',
    'rasg.checks': 'पास भएका जाँचहरू: {all} मध्ये {passed}',
    'rasg.english': 'तलका दुई प्यानल अहिलेका लागि अङ्ग्रेजीमा छन्।',
    'rasg.regLink': 'समीक्षकहरूको दर्ता',
    'rasg.assign': 'समीक्षकलाई दिनुहोस्',
    'rasg.reviewer': 'समीक्षक',
    'rasg.unnamed': 'नाम नभएको समीक्षक',
    'rasg.scope': 'समीक्षाको प्रकार',
    'rasg.scopeTechnical': 'प्राविधिक',
    'rasg.scopeScholarly': 'इल्मी',
    'rasg.submit': 'दिनुहोस्',
    'rasg.working': 'काम भइरहेको छ…',
    'rasg.done':
      'दिइयो। समीक्षकले यसलाई आफ्नो समीक्षा पृष्ठमा भेट्छन्, र यसलाई स्वीकार गर्न वा नलिन सक्छन्।',
    'rasg.eSignedOut': 'पहिले फेरि साइन इन गर्नुहोस्।',
    'rasg.eNotYours': 'समीक्षा कर्मचारीले मात्र दिन्छन्। केही पनि परिवर्तन भएन।',
    'rasg.eChoose': 'पहिले एक जना समीक्षक छान्नुहोस्।',
    'rasg.eAuthor':
      'यो संस्करण त्यही समीक्षकले लेखेका हुन्, र कोही पनि आफ्नै कोर्सको इल्मी समीक्षक हुँदैन। अर्को समीक्षक छान्नुहोस्।',
    'rasg.eNotActive':
      'त्यो व्यक्ति अब प्रमाणित समीक्षक होइन। केही पनि दिइएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'rasg.eNotAuthorised':
      'त्यो समीक्षकले यस प्रकारको समीक्षामा यो संस्करणलाई चाहिने विषयको समीक्षा गर्न सक्दैनन्। अर्को समीक्षक छान्नुहोस्, वा पहिले समीक्षकहरूको दर्तामा उहाँलाई त्यो विषय दिनुहोस्।',
    'rasg.eConflict':
      'समीक्षकहरूको दर्तामा रहेको एउटा घोषणाले यो संस्करण त्यो समीक्षकलाई दिन रोक्छ। अर्को समीक्षक छान्नुहोस्।',
    'rasg.eAlready':
      'यस प्रकारको समीक्षाका लागि यो संस्करण त्यो समीक्षकसँग पहिले नै खुला छ। दोस्रो पटक केही पनि दिइएन।',
    'rasg.eGone': 'त्यो संस्करण वा त्यो समीक्षक अब छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'rasg.eRefused': 'यो दिइएन। के पर्खिरहेको छ हेर्न पृष्ठ फेरि लोड गर्नुहोस्।',
    'rasg.eUnsure':
      'यो दिइयो कि दिइएन कसैले भन्न सक्दैन। पृष्ठ फेरि लोड गर्नुहोस् र फेरि दिनुअघि यो संस्करणको खुला समीक्षा कोसँग छ हेर्नुहोस्।',
  },
};
