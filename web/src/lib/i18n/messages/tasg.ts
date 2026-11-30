import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * A teacher's assignments for one course, `/teach/[courseId]/assignments`:
 * making an assignment, opening it to learners, closing it, cancelling it,
 * saying whether marked work may be revised, and marking what a learner
 * handed in.
 *
 * Written on 2026-11-30, in the same twenty-seven languages as the rest of
 * the teacher's side (`teach.ts`, `tcrs.ts`, `tcur.ts`, `tcls.ts`,
 * `tros.ts`). **Written by the people who built the site and read by no
 * speaker.** Several sentences say what a teacher can rely on, and a wrong
 * one has a teacher doing something that cannot be undone: that an open
 * assignment's words, deadline and points can no longer be changed
 * (`tasg.newLede`); that an assignment closed or cancelled cannot be
 * opened again (`tasg.closeSure`, `tasg.cancelSure`); that a mark cannot be
 * changed once the work has gone back (`tasg.markHint`); that late work is
 * refused unless the box is ticked (`tasg.fLateHint`); and that files are
 * not scanned for malware (`tasg.filesNote`, `tasg.unscanned`), which is
 * the sentence that keeps a teacher from trusting a file nobody checked.
 * Nothing here enforces any of it: the database decides, whatever the
 * sentence says. Those seven are the ones a speaker should read first, and
 * after them the twenty-four that begin `tasg.e…` and `tasg.n…`, which
 * are what a teacher reads after pressing something.
 *
 * The word for an assignment, for a class, for a version of the course and
 * for a draft is the one each language already has on the learner's page
 * (`assign.…`) and on the teacher's (`tcls.…`, `tcrs.…`). "To mark" and
 * "to revise" are said many times here and in several languages there was
 * no older sentence to take them from; a speaker may well want another
 * word, and it would have to change in every sentence that has it.
 *
 * None of the eighty-six sentences says in English what an older sentence
 * says. What already has a name is not named again: the page's title, the
 * deadline, "no deadline", "late work accepted", the three states of a
 * learner's work, its version, its mark, its files and everything said of
 * one file are what the learner reads of the same assignment
 * (`assign.…`); "{earned} of {possible}" is the quiz's (`assess.score`);
 * the number of a version, the label of the version to choose, the clock
 * the dates are on, "saving" and "keep it" are the teacher's course page's
 * and the list of classes' (`tcrs.…`, `tcls.…`); a class's name is as it
 * was typed. Five refusals are the course page's too (`tcrs.eSignedOut`,
 * `tcrs.eNotYours`, `tcrs.eGone`, `tcrs.eRefused`, `tcrs.eUnsure`). The
 * other side of that: a hold put on one of those parts for a language
 * would leave those words English inside a page otherwise in that
 * language.
 *
 * The seven sentences with a count, a moment, a code or a number of points
 * end with it in every language, so that no language needs a number in the
 * middle of a clause whose grammar depends on it. `{max}` in three
 * refusals is a limit of the database's, in the reader's digits, and
 * stands where the language wants it. A moment is drawn by the page on the
 * reader's own clock; a piece of work is called by the first characters of
 * its number (`tasg.work`), because the page is not told whose it is.
 *
 * Not here: the title and the instructions of an assignment, a learner's
 * written work and the feedback a teacher wrote, which are as they were
 * typed. Nothing the database says in its own words is here either: a
 * refusal is one of the sentences of this part or of the course page's,
 * and the database's sentence goes to the log.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/tasg.txt`.
 */
export const TASG: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'tasg.lede':
      'عمل يسلّمه المتعلّم وتصحّحه أنت، غير الاختبارات. كل واجب يتبع إصدارًا منشورًا واحدًا من هذه الدورة.',
    'tasg.unread': 'تعذّرت الآن قراءة واجبات هذه الدورة. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tasg.workUnread':
      'تعذّرت الآن قراءة الأعمال المسلَّمة، فلا يُعرض منها شيء. هذا لا يعني أن شيئًا لم يُسلَّم. حمّل الصفحة من جديد.',
    'tasg.earlierUnread': 'تعذّرت الآن قراءة النسخ السابقة من هذا العمل.',
    'tasg.off':
      'الواجبات متوقفة في هذا الموقع الآن. لا يمكن إنشاء واجب ولا فتحه. ما زال ممكنًا إغلاق واجب مفتوح أو إلغاؤه، وما زال ممكنًا تصحيح ما سُلّم من أعمال.',
    'tasg.newTitle': 'أنشئ واجبًا',
    'tasg.editTitle': 'غيّر هذه المسودة',
    'tasg.newLede':
      'يُنشأ مسودةً لا يراها أي متعلّم. افتحه حين يجهز: بعد فتحه لا يمكن تغيير نصه ولا موعده النهائي ولا نقاطه.',
    'tasg.noPublished': 'الواجب يحتاج إلى إصدار منشور، وليس لهذه الدورة إصدار منشور بعد.',
    'tasg.fFor': 'لمن هو',
    'tasg.forAll': 'كل من يدرس هذا الإصدار بوتيرته الذاتية',
    'tasg.fDueAt': 'الموعد النهائي للصف كله (اختياري)',
    'tasg.fDueDays': 'عدد الأيام المتاحة للمتعلّم من يوم تسجيله (اختياري)',
    'tasg.fDueHint': 'إن تُرك فارغًا فلا موعد نهائي.',
    'tasg.fTitle': 'عنوان الواجب',
    'tasg.fInstructions': 'ما يُطلب من المتعلّم أن يفعله',
    'tasg.fPoints': 'النقاط التي يُصحَّح العمل من مجموعها (اختياري)',
    'tasg.fPointsHint': 'إن تُرك فارغًا نال العمل ملاحظات مكتوبة بلا نتيجة.',
    'tasg.fLate': 'اقبل العمل الذي يُسلَّم بعد الموعد النهائي وصحّحه',
    'tasg.fLateHint': 'إن لم تُحدَّد هذه الخانة رُفض العمل الذي يأتي بعد الموعد النهائي.',
    'tasg.create': 'أنشئ المسودة',
    'tasg.saveDraft': 'احفظ المسودة',
    'tasg.stopEditing': 'توقّف عن تغييرها',
    'tasg.filesNote':
      'يستطيع المتعلّم أن يسلّم نصًّا مكتوبًا، وملفات حيث يكون تخزين الملفات مُعدًّا. لا تُفحص الملفات حاليًّا بحثًا عن برمجيات خبيثة.',
    'tasg.none': 'لا واجبات بعد.',
    'tasg.stDraft': 'مسودة، لم تُفتح بعد',
    'tasg.stOpen': 'مفتوح للمتعلّمين',
    'tasg.stClosed': 'مغلق أمام أعمال جديدة',
    'tasg.stCancelled': 'واجب ملغى',
    'tasg.dueDays': 'الأيام من التسجيل إلى الموعد النهائي: {count}',
    'tasg.lateRefused': 'يُرفض العمل المتأخر',
    'tasg.revOnce': 'يُصحَّح مرة واحدة، بلا مراجعة',
    'tasg.revNoLimit': 'المراجعة مسموحة، بلا حد',
    'tasg.revLimit': 'النسخ التي يجوز للمتعلّم تسليمها: {count}',
    'tasg.edit': 'غيّر المسودة',
    'tasg.editShut':
      'هذه المسودة لصف غير مفتوح، أو أن الصفوف المحدَّدة بتاريخ متوقفة، فلا يمكن تغييرها ولا فتحها. يمكن إلغاؤها.',
    'tasg.open': 'افتحه للمتعلّمين',
    'tasg.close': 'أوقف استلام الأعمال',
    'tasg.closeSure':
      'هل توقف استلام الأعمال لهذا الواجب؟ لن يمكن تسليم شيء بعد ذلك، ولا يمكن فتحه من جديد. ما سُلّم من أعمال يبقى ممكنًا تصحيحه.',
    'tasg.cancel': 'ألغِ الواجب',
    'tasg.cancelSure': 'هل تلغي هذا الواجب؟ الواجب الملغى لا يمكن فتحه من جديد.',
    'tasg.revTitle': 'المراجعة بعد التصحيح',
    'tasg.revAllow': 'اسمح للمتعلّم بمراجعة العمل بعد أن تصحّحه',
    'tasg.revCount': 'عدد النسخ المسموح بها، مع احتساب الأولى',
    'tasg.revCountHint': 'إن تُرك فارغًا جاز للمتعلّم أن يراجع كلما شاء.',
    'tasg.revSave': 'احفظ قاعدة المراجعة',
    'tasg.revHint':
      'المراجعة تعيد فتح العمل مسودةً وتُبقي النسخة التي صحّحتها. بعد الموعد النهائي لا يستطيع المتعلّم أن يراجع إلا إذا كان العمل المتأخر مقبولًا.',
    'tasg.workTitle': 'أعمال المتعلّمين',
    'tasg.workNone': 'لم يبدأ أي متعلّم هذا العمل بعد.',
    'tasg.work': 'العمل: {code}',
    'tasg.handedIn': 'سُلّم في: {date}',
    'tasg.unscanned': 'لم تُفحص هذه الملفات بحثًا عن برمجيات خبيثة. احترس حين تفتح أيًّا منها.',
    'tasg.fileClear': 'سُجّل تدقيق لهذا الملف',
    'tasg.fileClearOn': 'سُجّل تدقيق لهذا الملف في: {date}',
    'tasg.fileConcern': 'دُوّن قلق بشأن هذا الملف',
    'tasg.fileConcernOn': 'دُوّن قلق بشأن هذا الملف في: {date}',
    'tasg.fileNoReview': 'لم يُسجَّل تدقيق لهذا الملف',
    'tasg.fScore': 'النتيجة، من مجموع {points}',
    'tasg.fFeedback': 'ملاحظات لهذا المتعلّم وحده لا للصف',
    'tasg.mark': 'صحّحه وأعِده',
    'tasg.markHint':
      'بعد إعادته لا تستطيع تغيير التصحيح. إن كانت المراجعة مسموحة استطاع المتعلّم أن يسلّم نسخة جديدة لتصحّحها.',
    'tasg.drafting': 'لم يسلّم المتعلّم هذا العمل بعد.',
    'tasg.nMade': 'أُنشئت المسودة. لا يراها أي متعلّم حتى تفتحها.',
    'tasg.nEdited': 'حُفظت المسودة.',
    'tasg.nOpened': 'الواجب مفتوح للمتعلّمين.',
    'tasg.nClosed': 'لم يعد الواجب يستلم أعمالًا.',
    'tasg.nCancelled': 'أُلغي الواجب.',
    'tasg.nPolicy': 'حُفظت قاعدة المراجعة.',
    'tasg.nMarked': 'سُجّل التصحيح وعاد العمل إلى المتعلّم.',
    'tasg.eOff': 'الواجبات متوقفة في هذا الموقع الآن، فلا يمكن إنشاء واجب ولا فتحه. لم يتغيّر شيء.',
    'tasg.eClassesOff':
      'الصفوف المحدَّدة بتاريخ متوقفة في هذا الموقع الآن، فلا يمكن إنشاء واجب لصف ولا تغييره ولا فتحه. لم يتغيّر شيء.',
    'tasg.eVersion': 'الواجب يحتاج إلى دورة نشطة وإلى إصدار منشور منها. لم يتغيّر شيء.',
    'tasg.eClassShut':
      'ذلك الصف غير مفتوح، والواجب المخصَّص لصف يحتاج إلى صف مفتوح. لم يتغيّر شيء.',
    'tasg.eTitle': 'اكتب عنوانًا للواجب، بما لا يزيد على {max} حرفًا.',
    'tasg.eInstructions': 'اجعل ما يُطلب من المتعلّم لا يزيد على {max} حرفًا.',
    'tasg.eDays': 'الأيام عدد صحيح، واحد أو أكثر. اتركه فارغًا إن لم يكن هناك موعد نهائي.',
    'tasg.eDueRange': 'يجب أن يقع الموعد النهائي بين بداية الصف ونهايته. لم يتغيّر شيء.',
    'tasg.ePastDue':
      'مضى الموعد النهائي لهذا الواجب والعمل المتأخر مرفوض، فلا يمكن فتحه. لم يتغيّر شيء.',
    'tasg.ePoints': 'النقاط عدد أكبر من صفر. اتركه فارغًا لملاحظات بلا نتيجة.',
    'tasg.eMoved': 'لم يعد هذا الواجب كما عرضته هذه الصفحة. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tasg.eLimit': 'عدد النسخ المسموح بها عدد صحيح، واحد أو أكثر. اتركه فارغًا إن لم يكن هناك حد.',
    'tasg.eNotWaiting': 'لم يعد هذا العمل ينتظر التصحيح. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tasg.eScore': 'النتيجة عدد من صفر إلى النقاط التي يُصحَّح العمل من مجموعها.',
    'tasg.eEmptyMark': 'ضع نتيجة أو اكتب ملاحظات قبل أن تعيده.',
    'tasg.eFeedback': 'اجعل الملاحظات لا تزيد على {max} حرفًا.',
    'tasg.eInactive': 'حسابك غير نشط، فلا تستطيع تصحيح الأعمال. لم يتغيّر شيء.',
  },
  ur: {
    'tasg.lede':
      'وہ کام جو متعلم جمع کراتا ہے اور آپ جانچتے ہیں، کوئزوں کے علاوہ۔ ہر اسائنمنٹ اس کورس کے ایک شائع شدہ نسخے سے جڑی ہوتی ہے۔',
    'tasg.unread':
      'اس کورس کی اسائنمنٹس ابھی پڑھی نہیں جا سکیں۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tasg.workUnread':
      'جمع کرایا گیا کام ابھی پڑھا نہیں جا سکا، اس لیے اس میں سے کچھ نہیں دکھایا گیا۔ اس کا مطلب یہ نہیں کہ کچھ جمع نہیں ہوا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tasg.earlierUnread': 'اس کام کے پچھلے ورژن ابھی پڑھے نہیں جا سکے۔',
    'tasg.off':
      'اس سائٹ پر اسائنمنٹس ابھی بند ہیں۔ کوئی اسائنمنٹ بنائی یا کھولی نہیں جا سکتی۔ جو کھلی ہے اسے اب بھی بند یا منسوخ کیا جا سکتا ہے، اور جو کام جمع ہو چکا ہے اسے اب بھی جانچا جا سکتا ہے۔',
    'tasg.newTitle': 'اسائنمنٹ بنائیں',
    'tasg.editTitle': 'یہ مسودہ بدلیں',
    'tasg.newLede':
      'یہ مسودے کے طور پر بنتی ہے جسے کوئی متعلم نہیں دیکھتا۔ تیار ہونے پر اسے کھولیں: کھلنے کے بعد اس کے الفاظ، اس کی آخری تاریخ اور اس کے کل نمبر بدلے نہیں جا سکتے۔',
    'tasg.noPublished': 'اسائنمنٹ کے لیے ایک شائع شدہ نسخہ چاہیے، اور اس کورس کا ابھی کوئی نہیں۔',
    'tasg.fFor': 'یہ کس کے لیے ہے',
    'tasg.forAll': 'ہر وہ شخص جو یہ نسخہ اپنی رفتار سے پڑھ رہا ہے',
    'tasg.fDueAt': 'پوری کلاس کے لیے آخری تاریخ (اختیاری)',
    'tasg.fDueDays': 'داخلے کے دن سے متعلم کو ملنے والے دن (اختیاری)',
    'tasg.fDueHint': 'خالی چھوڑنے پر کوئی آخری تاریخ نہیں ہوتی۔',
    'tasg.fTitle': 'اسائنمنٹ کا عنوان',
    'tasg.fInstructions': 'متعلم سے کیا کرنے کو کہا گیا ہے',
    'tasg.fPoints': 'کل نمبر جن میں سے جانچ ہوگی (اختیاری)',
    'tasg.fPointsHint': 'خالی چھوڑنے پر کام کو تحریری تبصرہ ملتا ہے اور کوئی نمبر نہیں۔',
    'tasg.fLate': 'آخری تاریخ کے بعد جمع ہونے والا کام قبول کریں اور اسے جانچیں',
    'tasg.fLateHint': 'نشان نہ لگانے پر آخری تاریخ کے بعد آنے والا کام رد کر دیا جاتا ہے۔',
    'tasg.create': 'مسودہ بنائیں',
    'tasg.saveDraft': 'مسودہ محفوظ کر لیں',
    'tasg.stopEditing': 'اسے بدلنا چھوڑ دیں',
    'tasg.filesNote':
      'متعلم تحریر جمع کرا سکتا ہے، اور جہاں فائلوں کا اسٹوریج تیار ہو وہاں فائلیں بھی۔ فائلوں کو فی الحال میلویئر کے لیے اسکین نہیں کیا جاتا۔',
    'tasg.none': 'ابھی کوئی اسائنمنٹ نہیں۔',
    'tasg.stDraft': 'مسودہ، ابھی کھلا نہیں',
    'tasg.stOpen': 'متعلمین کے لیے کھلی ہے',
    'tasg.stClosed': 'نئے کام کے لیے بند ہے',
    'tasg.stCancelled': 'اسائنمنٹ منسوخ ہے',
    'tasg.dueDays': 'داخلے سے آخری تاریخ تک کے دن: {count}',
    'tasg.lateRefused': 'تاخیر سے کام رد ہوتا ہے',
    'tasg.revOnce': 'ایک بار جانچ، نظرِ ثانی کے بغیر',
    'tasg.revNoLimit': 'نظرِ ثانی کی اجازت ہے، کسی حد کے بغیر',
    'tasg.revLimit': 'ورژن جو متعلم جمع کرا سکتا ہے: {count}',
    'tasg.edit': 'مسودہ بدلیں',
    'tasg.editShut':
      'یہ مسودہ ایسی کلاس کے لیے ہے جو کھلی نہیں، یا تاریخ وار کلاسیں بند ہیں، اس لیے اسے بدلا یا کھولا نہیں جا سکتا۔ اسے منسوخ کیا جا سکتا ہے۔',
    'tasg.open': 'اسے متعلمین کے لیے کھولیں',
    'tasg.close': 'کام لینا بند کریں',
    'tasg.closeSure':
      'کیا اس اسائنمنٹ کے لیے کام لینا بند کرنا ہے؟ اس کے بعد کچھ جمع نہیں ہو سکے گا، اور اسے دوبارہ کھولا نہیں جا سکتا۔ جو کام جمع ہو چکا ہے اسے اب بھی جانچا جا سکتا ہے۔',
    'tasg.cancel': 'اسائنمنٹ منسوخ کریں',
    'tasg.cancelSure':
      'کیا یہ اسائنمنٹ منسوخ کرنی ہے؟ منسوخ کی گئی اسائنمنٹ دوبارہ نہیں کھولی جا سکتی۔',
    'tasg.revTitle': 'جانچ کے بعد نظرِ ثانی',
    'tasg.revAllow': 'آپ کے جانچنے کے بعد متعلم کو کام پر نظرِ ثانی کرنے دیں',
    'tasg.revCount': 'اجازت یافتہ ورژن، پہلے کو گن کر',
    'tasg.revCountHint': 'خالی چھوڑنے پر متعلم جتنی بار چاہے نظرِ ثانی کر سکتا ہے۔',
    'tasg.revSave': 'نظرِ ثانی کا قاعدہ محفوظ کریں',
    'tasg.revHint':
      'نظرِ ثانی کام کو دوبارہ مسودے کے طور پر کھولتی ہے اور وہ ورژن رکھتی ہے جسے آپ نے جانچا۔ آخری تاریخ کے بعد متعلم صرف تب نظرِ ثانی کر سکتا ہے جب تاخیر سے کام قبول ہو۔',
    'tasg.workTitle': 'متعلمین کا کام',
    'tasg.workNone': 'ابھی کسی متعلم نے یہ کام شروع نہیں کیا۔',
    'tasg.work': 'کام: {code}',
    'tasg.handedIn': 'جمع ہوا: {date}',
    'tasg.unscanned':
      'ان فائلوں کو میلویئر کے لیے اسکین نہیں کیا گیا۔ کوئی فائل کھولتے وقت احتیاط کریں۔',
    'tasg.fileClear': 'اس فائل کا جائزہ درج ہے',
    'tasg.fileClearOn': 'اس فائل کا جائزہ درج ہوا: {date}',
    'tasg.fileConcern': 'اس فائل کے بارے میں ایک تشویش درج کی گئی',
    'tasg.fileConcernOn': 'اس فائل کے بارے میں تشویش درج کی گئی: {date}',
    'tasg.fileNoReview': 'اس فائل کا کوئی جائزہ درج نہیں',
    'tasg.fScore': 'حاصل نمبر، کل نمبر: {points}',
    'tasg.fFeedback': 'تبصرہ، صرف اس متعلم کے لیے، کلاس کے لیے نہیں',
    'tasg.mark': 'جانچ کر واپس بھیجیں',
    'tasg.markHint':
      'واپس بھیجنے کے بعد آپ جانچ نہیں بدل سکتے۔ اگر نظرِ ثانی کی اجازت ہے تو متعلم نیا ورژن جمع کرا سکتا ہے تاکہ آپ اسے جانچیں۔',
    'tasg.drafting': 'متعلم نے یہ ابھی جمع نہیں کرایا۔',
    'tasg.nMade': 'مسودہ بن گیا۔ جب تک آپ اسے نہ کھولیں کوئی متعلم اسے نہیں دیکھتا۔',
    'tasg.nEdited': 'مسودہ محفوظ ہو گیا۔',
    'tasg.nOpened': 'اسائنمنٹ متعلمین کے لیے کھلی ہے۔',
    'tasg.nClosed': 'اسائنمنٹ اب مزید کام نہیں لیتی۔',
    'tasg.nCancelled': 'اسائنمنٹ منسوخ ہو گئی۔',
    'tasg.nPolicy': 'نظرِ ثانی کا قاعدہ محفوظ ہو گیا۔',
    'tasg.nMarked': 'جانچ درج ہو گئی اور کام متعلم کے پاس واپس ہے۔',
    'tasg.eOff':
      'اس سائٹ پر اسائنمنٹس ابھی بند ہیں، اس لیے کوئی اسائنمنٹ بنائی یا کھولی نہیں جا سکتی۔ کچھ نہیں بدلا۔',
    'tasg.eClassesOff':
      'اس سائٹ پر تاریخ وار کلاسیں ابھی بند ہیں، اس لیے کسی کلاس کے لیے اسائنمنٹ بنائی، بدلی یا کھولی نہیں جا سکتی۔ کچھ نہیں بدلا۔',
    'tasg.eVersion': 'اسائنمنٹ کے لیے ایک فعال کورس اور اس کا شائع شدہ نسخہ چاہیے۔ کچھ نہیں بدلا۔',
    'tasg.eClassShut':
      'وہ کلاس کھلی نہیں، اور کلاس کی اسائنمنٹ کے لیے کھلی کلاس چاہیے۔ کچھ نہیں بدلا۔',
    'tasg.eTitle': 'اسائنمنٹ کو ایک عنوان دیں، زیادہ سے زیادہ {max} حروف میں۔',
    'tasg.eInstructions': 'متعلم سے جو کرنے کو کہا گیا ہے اسے زیادہ سے زیادہ {max} حروف میں رکھیں۔',
    'tasg.eDays': 'دن ایک مکمل عدد ہوتے ہیں، ایک یا زیادہ۔ آخری تاریخ نہ ہو تو اسے خالی چھوڑ دیں۔',
    'tasg.eDueRange':
      'آخری تاریخ کلاس کے آغاز اور اس کے اختتام کے درمیان ہونی چاہیے۔ کچھ نہیں بدلا۔',
    'tasg.ePastDue':
      'اس اسائنمنٹ کی آخری تاریخ گزر چکی ہے اور تاخیر سے کام رد ہوتا ہے، اس لیے اسے کھولا نہیں جا سکتا۔ کچھ نہیں بدلا۔',
    'tasg.ePoints': 'کل نمبر صفر سے بڑا عدد ہوتے ہیں۔ بغیر نمبر کے تبصرے کے لیے اسے خالی چھوڑ دیں۔',
    'tasg.eMoved':
      'یہ اسائنمنٹ اب ویسی نہیں رہی جیسی اس صفحے نے دکھائی تھی۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tasg.eLimit':
      'اجازت یافتہ ورژن ایک مکمل عدد ہوتے ہیں، ایک یا زیادہ۔ حد نہ ہو تو اسے خالی چھوڑ دیں۔',
    'tasg.eNotWaiting':
      'یہ کام اب جانچ کا انتظار نہیں کر رہا۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tasg.eScore': 'نمبر صفر سے لے کر اس کام کے کل نمبروں تک کا ایک عدد ہوتا ہے۔',
    'tasg.eEmptyMark': 'واپس بھیجنے سے پہلے نمبر دیں یا تبصرہ لکھیں۔',
    'tasg.eFeedback': 'تبصرے کو زیادہ سے زیادہ {max} حروف میں رکھیں۔',
    'tasg.eInactive': 'آپ کا اکاؤنٹ فعال نہیں، اس لیے آپ کام نہیں جانچ سکتے۔ کچھ نہیں بدلا۔',
  },
  fa: {
    'tasg.lede':
      'کاری که یادگیرنده تحویل می‌دهد و شما تصحیح می‌کنید، جدا از آزمونک‌ها. هر تکلیف به یک نسخهٔ منتشرشده از این دوره تعلق دارد.',
    'tasg.unread':
      'تکلیف‌های این دوره هم‌اکنون خوانده نشد. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tasg.workUnread':
      'کارهای تحویل‌شده هم‌اکنون خوانده نشد، پس هیچ‌کدام نشان داده نمی‌شود. این به آن معنا نیست که چیزی تحویل نشده است. صفحه را دوباره بار کنید.',
    'tasg.earlierUnread': 'نسخه‌های پیشین این کار هم‌اکنون خوانده نشد.',
    'tasg.off':
      'تکلیف‌ها هم‌اکنون در این سایت خاموش‌اند. نمی‌توان تکلیفی ساخت یا باز کرد. تکلیفی را که باز است هنوز می‌توان بست یا لغو کرد، و کاری را که تحویل شده هنوز می‌توان تصحیح کرد.',
    'tasg.newTitle': 'ساختن تکلیف',
    'tasg.editTitle': 'تغییر این پیش‌نویس',
    'tasg.newLede':
      'به‌صورت پیش‌نویسی ساخته می‌شود که هیچ یادگیرنده‌ای آن را نمی‌بیند. وقتی آماده شد بازش کنید: پس از باز شدن، متن و مهلت و امتیازهای آن دیگر تغییر نمی‌کند.',
    'tasg.noPublished': 'تکلیف به یک نسخهٔ منتشرشده نیاز دارد، و این دوره هنوز هیچ ندارد.',
    'tasg.fFor': 'برای چه کسی است',
    'tasg.forAll': 'هر کس که این نسخه را با سرعت خودش می‌خواند',
    'tasg.fDueAt': 'مهلت برای همهٔ کلاس (اختیاری)',
    'tasg.fDueDays': 'روزهایی که یادگیرنده از روز ثبت‌نامش فرصت دارد (اختیاری)',
    'tasg.fDueHint': 'اگر خالی بماند، مهلتی نیست.',
    'tasg.fTitle': 'عنوان تکلیف',
    'tasg.fInstructions': 'آنچه از یادگیرنده خواسته می‌شود',
    'tasg.fPoints': 'امتیازهایی که کار از آن تصحیح می‌شود (اختیاری)',
    'tasg.fPointsHint': 'اگر خالی بماند، کار بازخورد نوشتاری می‌گیرد و نمره‌ای ندارد.',
    'tasg.fLate': 'کاری را که پس از مهلت تحویل می‌شود بپذیر و تصحیح کن',
    'tasg.fLateHint': 'اگر تیک نخورد، کاری که پس از مهلت برسد رد می‌شود.',
    'tasg.create': 'ساختن پیش‌نویس',
    'tasg.saveDraft': 'ذخیره کردن پیش‌نویس',
    'tasg.stopEditing': 'دست کشیدن از تغییر',
    'tasg.filesNote':
      'یادگیرنده می‌تواند نوشته تحویل دهد و، هر جا ذخیره‌سازی فایل راه‌اندازی شده باشد، فایل. فایل‌ها در حال حاضر برای بدافزار بررسی نمی‌شوند.',
    'tasg.none': 'هنوز تکلیفی نیست.',
    'tasg.stDraft': 'پیش‌نویس، هنوز باز نشده',
    'tasg.stOpen': 'باز برای یادگیرندگان',
    'tasg.stClosed': 'بسته به روی کار تازه',
    'tasg.stCancelled': 'تکلیف لغو شده',
    'tasg.dueDays': 'روزها از ثبت‌نام تا مهلت: {count}',
    'tasg.lateRefused': 'کار با تأخیر رد می‌شود',
    'tasg.revOnce': 'یک بار تصحیح، بدون بازنگری',
    'tasg.revNoLimit': 'بازنگری مجاز است، بدون سقف',
    'tasg.revLimit': 'نسخه‌هایی که یادگیرنده می‌تواند تحویل دهد: {count}',
    'tasg.edit': 'تغییر پیش‌نویس',
    'tasg.editShut':
      'این پیش‌نویس برای کلاسی است که باز نیست، یا کلاس‌های تاریخ‌دار خاموش‌اند، پس نمی‌توان آن را تغییر داد یا باز کرد. می‌توان آن را لغو کرد.',
    'tasg.open': 'باز کردن برای یادگیرندگان',
    'tasg.close': 'دیگر کار نپذیر',
    'tasg.closeSure':
      'پذیرفتن کار برای این تکلیف متوقف شود؟ دیگر چیزی نمی‌توان تحویل داد، و نمی‌توان آن را دوباره باز کرد. کاری را که پیش‌تر تحویل شده هنوز می‌توان تصحیح کرد.',
    'tasg.cancel': 'لغو تکلیف',
    'tasg.cancelSure': 'این تکلیف لغو شود؟ تکلیف لغوشده را نمی‌توان دوباره باز کرد.',
    'tasg.revTitle': 'بازنگری پس از تصحیح',
    'tasg.revAllow': 'بگذار یادگیرنده پس از تصحیح شما کار را بازنگری کند',
    'tasg.revCount': 'نسخه‌های مجاز، با شمردن نخستین',
    'tasg.revCountHint': 'اگر خالی بماند، یادگیرنده هر چند بار که بخواهد می‌تواند بازنگری کند.',
    'tasg.revSave': 'ذخیرهٔ قاعدهٔ بازنگری',
    'tasg.revHint':
      'بازنگری کار را دوباره به‌صورت پیش‌نویس باز می‌کند و نسخه‌ای را که تصحیح کرده‌اید نگه می‌دارد. پس از مهلت، یادگیرنده فقط وقتی می‌تواند بازنگری کند که کار با تأخیر پذیرفته شود.',
    'tasg.workTitle': 'کارهای یادگیرندگان',
    'tasg.workNone': 'هنوز هیچ یادگیرنده‌ای این کار را آغاز نکرده است.',
    'tasg.work': 'کار: {code}',
    'tasg.handedIn': 'تحویل شد: {date}',
    'tasg.unscanned': 'این فایل‌ها برای بدافزار بررسی نشده‌اند. هنگام باز کردن هر یک مراقب باشید.',
    'tasg.fileClear': 'بازبینی این فایل ثبت شده است',
    'tasg.fileClearOn': 'بازبینی این فایل ثبت شد: {date}',
    'tasg.fileConcern': 'دربارهٔ این فایل یک نگرانی یادداشت شد',
    'tasg.fileConcernOn': 'دربارهٔ این فایل نگرانی یادداشت شد: {date}',
    'tasg.fileNoReview': 'بازبینی‌ای برای این فایل ثبت نشده است',
    'tasg.fScore': 'نمره، از مجموع {points}',
    'tasg.fFeedback': 'بازخورد، برای این یادگیرنده و نه برای کلاس',
    'tasg.mark': 'تصحیح کن و پس بفرست',
    'tasg.markHint':
      'پس از پس فرستادن نمی‌توانید تصحیح را تغییر دهید. اگر بازنگری مجاز باشد، یادگیرنده می‌تواند نسخهٔ تازه‌ای تحویل دهد تا تصحیحش کنید.',
    'tasg.drafting': 'یادگیرنده هنوز این را تحویل نداده است.',
    'tasg.nMade': 'پیش‌نویس ساخته شد. تا بازش نکنید هیچ یادگیرنده‌ای آن را نمی‌بیند.',
    'tasg.nEdited': 'پیش‌نویس ذخیره شد.',
    'tasg.nOpened': 'تکلیف برای یادگیرندگان باز است.',
    'tasg.nClosed': 'تکلیف دیگر کاری نمی‌پذیرد.',
    'tasg.nCancelled': 'تکلیف لغو شد.',
    'tasg.nPolicy': 'قاعدهٔ بازنگری ذخیره شد.',
    'tasg.nMarked': 'تصحیح ثبت شد و کار نزد یادگیرنده برگشت.',
    'tasg.eOff':
      'تکلیف‌ها هم‌اکنون در این سایت خاموش‌اند، پس نمی‌توان تکلیفی ساخت یا باز کرد. چیزی تغییر نکرد.',
    'tasg.eClassesOff':
      'کلاس‌های تاریخ‌دار هم‌اکنون در این سایت خاموش‌اند، پس نمی‌توان برای کلاسی تکلیف ساخت، تغییرش داد یا بازش کرد. چیزی تغییر نکرد.',
    'tasg.eVersion': 'تکلیف به دوره‌ای فعال و نسخه‌ای منتشرشده از آن نیاز دارد. چیزی تغییر نکرد.',
    'tasg.eClassShut':
      'آن کلاس باز نیست، و تکلیفِ یک کلاس به کلاسی باز نیاز دارد. چیزی تغییر نکرد.',
    'tasg.eTitle': 'به تکلیف عنوانی بدهید، در حداکثر {max} نویسه.',
    'tasg.eInstructions': 'آنچه از یادگیرنده خواسته می‌شود را در حداکثر {max} نویسه نگه دارید.',
    'tasg.eDays': 'روزها عددی صحیح است، یک یا بیشتر. برای نبودن مهلت خالی‌اش بگذارید.',
    'tasg.eDueRange': 'مهلت باید میان آغاز کلاس و پایان آن باشد. چیزی تغییر نکرد.',
    'tasg.ePastDue':
      'مهلت این تکلیف گذشته است و کار با تأخیر رد می‌شود، پس نمی‌توان آن را باز کرد. چیزی تغییر نکرد.',
    'tasg.ePoints': 'امتیازها عددی بزرگ‌تر از صفر است. برای بازخورد بدون نمره خالی‌اش بگذارید.',
    'tasg.eMoved':
      'این تکلیف دیگر آن‌گونه نیست که این صفحه نشان داد. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tasg.eLimit': 'نسخه‌های مجاز عددی صحیح است، یک یا بیشتر. برای نبودن سقف خالی‌اش بگذارید.',
    'tasg.eNotWaiting':
      'این کار دیگر در انتظار تصحیح نیست. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tasg.eScore': 'نمره عددی است از صفر تا امتیازهایی که کار از آن تصحیح می‌شود.',
    'tasg.eEmptyMark': 'پیش از پس فرستادن، نمره‌ای بدهید یا بازخوردی بنویسید.',
    'tasg.eFeedback': 'بازخورد را در حداکثر {max} نویسه نگه دارید.',
    'tasg.eInactive': 'حساب شما فعال نیست، پس نمی‌توانید کار تصحیح کنید. چیزی تغییر نکرد.',
  },
  'fa-af': {
    'tasg.lede':
      'کاری که آموزنده تسلیم می‌کند و شما تصحیح می‌کنید، جدا از آزمونک‌ها. هر کار خانگی به یک نسخهٔ نشرشدهٔ این دوره تعلق دارد.',
    'tasg.unread':
      'کارهای خانگی این دوره همین حالا خوانده نشد. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tasg.workUnread':
      'کارهای تسلیم‌شده همین حالا خوانده نشد، پس هیچ‌کدام نشان داده نمی‌شود. این به آن معنا نیست که چیزی تسلیم نشده است. صفحه را دوباره باز کنید.',
    'tasg.earlierUnread': 'نسخه‌های پیشین این کار همین حالا خوانده نشد.',
    'tasg.off':
      'کارهای خانگی همین حالا در این سایت خاموش‌اند. نمی‌توان کار خانگی ساخت یا باز کرد. آن را که باز است هنوز می‌توان بست یا لغو کرد، و کاری را که تسلیم شده هنوز می‌توان تصحیح کرد.',
    'tasg.newTitle': 'ساختن کار خانگی',
    'tasg.editTitle': 'تغییر این پیش‌نویس',
    'tasg.newLede':
      'به شکل پیش‌نویسی ساخته می‌شود که هیچ آموزنده‌ای آن را نمی‌بیند. وقتی آماده شد بازش کنید: پس از باز شدن، متن و مهلت و امتیازهای آن دیگر تغییر نمی‌کند.',
    'tasg.noPublished': 'کار خانگی به یک نسخهٔ نشرشده نیاز دارد، و این دوره هنوز هیچ ندارد.',
    'tasg.fFor': 'برای کی است',
    'tasg.forAll': 'هر کسی که این نسخه را به سرعت خودش می‌خواند',
    'tasg.fDueAt': 'مهلت برای تمام صنف (اختیاری)',
    'tasg.fDueDays': 'روزهایی که آموزنده از روز ثبت‌نامش فرصت دارد (اختیاری)',
    'tasg.fDueHint': 'اگر خالی بماند، مهلتی نیست.',
    'tasg.fTitle': 'عنوان کار خانگی',
    'tasg.fInstructions': 'آنچه از آموزنده خواسته می‌شود',
    'tasg.fPoints': 'امتیازهایی که کار از آن تصحیح می‌شود (اختیاری)',
    'tasg.fPointsHint': 'اگر خالی بماند، کار نظر نوشتاری استاد را می‌گیرد و نمره‌ای ندارد.',
    'tasg.fLate': 'کاری را که پس از مهلت تسلیم می‌شود بپذیر و تصحیح کن',
    'tasg.fLateHint': 'اگر نشانی نشود، کاری که پس از مهلت برسد رد می‌شود.',
    'tasg.create': 'ساختن پیش‌نویس',
    'tasg.saveDraft': 'ذخیره کردن پیش‌نویس',
    'tasg.stopEditing': 'دست کشیدن از تغییر',
    'tasg.filesNote':
      'آموزنده می‌تواند نوشته تسلیم کند و، هر جا ذخیره‌گاه فایل آماده باشد، فایل. فایل‌ها فعلاً برای بدافزار بررسی نمی‌شوند.',
    'tasg.none': 'هنوز کار خانگی نیست.',
    'tasg.stDraft': 'پیش‌نویس، هنوز باز نشده',
    'tasg.stOpen': 'باز برای آموزندگان',
    'tasg.stClosed': 'بسته به روی کار تازه',
    'tasg.stCancelled': 'کار خانگی لغو شده',
    'tasg.dueDays': 'روزها از ثبت‌نام تا مهلت: {count}',
    'tasg.lateRefused': 'کار با تأخیر رد می‌شود',
    'tasg.revOnce': 'یک بار تصحیح، بدون بازنگری',
    'tasg.revNoLimit': 'بازنگری اجازه است، بدون حد',
    'tasg.revLimit': 'نسخه‌هایی که آموزنده می‌تواند تسلیم کند: {count}',
    'tasg.edit': 'تغییر پیش‌نویس',
    'tasg.editShut':
      'این پیش‌نویس برای صنفی است که باز نیست، یا صنف‌های تاریخ‌دار خاموش‌اند، پس نمی‌توان آن را تغییر داد یا باز کرد. می‌توان آن را لغو کرد.',
    'tasg.open': 'باز کردن برای آموزندگان',
    'tasg.close': 'دیگر کار نپذیر',
    'tasg.closeSure':
      'پذیرفتن کار برای این کار خانگی بس شود؟ دیگر چیزی تسلیم شده نمی‌تواند، و نمی‌توان آن را دوباره باز کرد. کاری را که پیش‌تر تسلیم شده هنوز می‌توان تصحیح کرد.',
    'tasg.cancel': 'لغو کار خانگی',
    'tasg.cancelSure': 'این کار خانگی لغو شود؟ کار خانگی لغوشده را نمی‌توان دوباره باز کرد.',
    'tasg.revTitle': 'بازنگری پس از تصحیح',
    'tasg.revAllow': 'بگذار آموزنده پس از تصحیح شما کار را بازنگری کند',
    'tasg.revCount': 'نسخه‌های اجازه‌شده، با شمردن اولی',
    'tasg.revCountHint': 'اگر خالی بماند، آموزنده هر چند بار که بخواهد می‌تواند بازنگری کند.',
    'tasg.revSave': 'ذخیرهٔ قاعدهٔ بازنگری',
    'tasg.revHint':
      'بازنگری کار را دوباره به شکل پیش‌نویس باز می‌کند و نسخه‌ای را که تصحیح کرده‌اید نگه می‌دارد. پس از مهلت، آموزنده تنها وقتی می‌تواند بازنگری کند که کار با تأخیر پذیرفته شود.',
    'tasg.workTitle': 'کارهای آموزندگان',
    'tasg.workNone': 'هنوز هیچ آموزنده‌ای این کار را شروع نکرده است.',
    'tasg.work': 'کار: {code}',
    'tasg.handedIn': 'تسلیم شد: {date}',
    'tasg.unscanned':
      'این فایل‌ها برای بدافزار بررسی نشده‌اند. هنگام باز کردن هر کدام احتیاط کنید.',
    'tasg.fileClear': 'بازبینی این فایل ثبت شده است',
    'tasg.fileClearOn': 'بازبینی این فایل ثبت شد: {date}',
    'tasg.fileConcern': 'دربارهٔ این فایل یک نگرانی یادداشت شد',
    'tasg.fileConcernOn': 'دربارهٔ این فایل نگرانی یادداشت شد: {date}',
    'tasg.fileNoReview': 'بازبینی‌ای برای این فایل ثبت نشده است',
    'tasg.fScore': 'نمره، از مجموع {points}',
    'tasg.fFeedback': 'نظر استاد، برای این آموزنده و نه برای صنف',
    'tasg.mark': 'تصحیح کن و پس بفرست',
    'tasg.markHint':
      'پس از پس فرستادن نمی‌توانید تصحیح را تغییر دهید. اگر بازنگری اجازه باشد، آموزنده می‌تواند نسخهٔ تازه‌ای تسلیم کند تا تصحیحش کنید.',
    'tasg.drafting': 'آموزنده هنوز این را تسلیم نکرده است.',
    'tasg.nMade': 'پیش‌نویس ساخته شد. تا بازش نکنید هیچ آموزنده‌ای آن را نمی‌بیند.',
    'tasg.nEdited': 'پیش‌نویس ذخیره شد.',
    'tasg.nOpened': 'کار خانگی برای آموزندگان باز است.',
    'tasg.nClosed': 'کار خانگی دیگر کاری نمی‌پذیرد.',
    'tasg.nCancelled': 'کار خانگی لغو شد.',
    'tasg.nPolicy': 'قاعدهٔ بازنگری ذخیره شد.',
    'tasg.nMarked': 'تصحیح ثبت شد و کار نزد آموزنده برگشت.',
    'tasg.eOff':
      'کارهای خانگی همین حالا در این سایت خاموش‌اند، پس نمی‌توان کار خانگی ساخت یا باز کرد. چیزی تغییر نکرد.',
    'tasg.eClassesOff':
      'صنف‌های تاریخ‌دار همین حالا در این سایت خاموش‌اند، پس نمی‌توان برای صنفی کار خانگی ساخت، تغییرش داد یا بازش کرد. چیزی تغییر نکرد.',
    'tasg.eVersion': 'کار خانگی به دوره‌ای فعال و نسخه‌ای نشرشده از آن نیاز دارد. چیزی تغییر نکرد.',
    'tasg.eClassShut':
      'آن صنف باز نیست، و کار خانگیِ یک صنف به صنفی باز نیاز دارد. چیزی تغییر نکرد.',
    'tasg.eTitle': 'به کار خانگی عنوانی بدهید، در حداکثر {max} حرف.',
    'tasg.eInstructions': 'آنچه از آموزنده خواسته می‌شود را در حداکثر {max} حرف نگه دارید.',
    'tasg.eDays': 'روزها عددی صحیح است، یک یا بیشتر. برای نبودن مهلت خالی‌اش بگذارید.',
    'tasg.eDueRange': 'مهلت باید میان شروع صنف و پایان آن باشد. چیزی تغییر نکرد.',
    'tasg.ePastDue':
      'مهلت این کار خانگی گذشته است و کار با تأخیر رد می‌شود، پس نمی‌توان آن را باز کرد. چیزی تغییر نکرد.',
    'tasg.ePoints': 'امتیازها عددی بزرگ‌تر از صفر است. برای نظر بدون نمره خالی‌اش بگذارید.',
    'tasg.eMoved':
      'این کار خانگی دیگر آن‌طور نیست که این صفحه نشان داد. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tasg.eLimit': 'نسخه‌های اجازه‌شده عددی صحیح است، یک یا بیشتر. برای نبودن حد خالی‌اش بگذارید.',
    'tasg.eNotWaiting': 'این کار دیگر منتظر تصحیح نیست. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tasg.eScore': 'نمره عددی است از صفر تا امتیازهایی که کار از آن تصحیح می‌شود.',
    'tasg.eEmptyMark': 'پیش از پس فرستادن، نمره‌ای بدهید یا نظری بنویسید.',
    'tasg.eFeedback': 'نظر را در حداکثر {max} حرف نگه دارید.',
    'tasg.eInactive': 'حساب شما فعال نیست، پس نمی‌توانید کار تصحیح کنید. چیزی تغییر نکرد.',
  },
  tr: {
    'tasg.lede':
      'Öğrenenin teslim ettiği ve sizin notlandırdığınız, kısa sınavların dışındaki çalışmalar. Her ödev bu kursun yayımlanmış tek bir sürümüne aittir.',
    'tasg.unread':
      'Bu kursun ödevleri şu anda okunamadı. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tasg.workUnread':
      'Teslim edilen çalışmalar şu anda okunamadı, bu yüzden hiçbiri gösterilmiyor. Bu, hiçbir şey teslim edilmedi demek değildir. Sayfayı yeniden yükleyin.',
    'tasg.earlierUnread': 'Bu çalışmanın önceki sürümleri şu anda okunamadı.',
    'tasg.off':
      'Ödevler şu anda bu sitede kapalı. Ödev oluşturulamaz ve açılamaz. Açık olan bir ödev yine de kapatılabilir veya iptal edilebilir, teslim edilmiş çalışmalar da yine notlandırılabilir.',
    'tasg.newTitle': 'Ödev oluştur',
    'tasg.editTitle': 'Bu taslağı değiştir',
    'tasg.newLede':
      'Hiçbir öğrenenin görmediği bir taslak olarak oluşturulur. Hazır olunca açın: açıldıktan sonra metni, son teslim tarihi ve puanı artık değiştirilemez.',
    'tasg.noPublished':
      'Bir ödev için yayımlanmış bir sürüm gerekir ve bu kursun henüz yayımlanmış sürümü yok.',
    'tasg.fFor': 'Kimin için',
    'tasg.forAll': 'Bu sürümü kendi hızında çalışan herkes',
    'tasg.fDueAt': 'Bütün sınıf için son teslim tarihi (isteğe bağlı)',
    'tasg.fDueDays':
      'Öğrenenin kaydolduğu günden başlayarak sahip olduğu gün sayısı (isteğe bağlı)',
    'tasg.fDueHint': 'Boş bırakılırsa son teslim tarihi olmaz.',
    'tasg.fTitle': 'Ödevin başlığı',
    'tasg.fInstructions': 'Öğrenenden ne yapması isteniyor',
    'tasg.fPoints': 'Üzerinden notlandırılacağı toplam puan (isteğe bağlı)',
    'tasg.fPointsHint': 'Boş bırakılırsa çalışma yazılı geri bildirim alır, puan almaz.',
    'tasg.fLate': 'Son teslim tarihinden sonra teslim edilen çalışmayı kabul et ve notlandır',
    'tasg.fLateHint': 'İşaretlenmezse son teslim tarihinden sonra gelen çalışma reddedilir.',
    'tasg.create': 'Taslağı oluştur',
    'tasg.saveDraft': 'Taslağı sakla',
    'tasg.stopEditing': 'Değiştirmeyi bırak',
    'tasg.filesNote':
      'Öğrenen yazı teslim edebilir, dosya depolama kuruluysa dosya da teslim edebilir. Dosyalar şu anda kötü amaçlı yazılımlara karşı taranmıyor.',
    'tasg.none': 'Henüz ödev yok.',
    'tasg.stDraft': 'Taslak, henüz açılmadı',
    'tasg.stOpen': 'Öğrenenlere açık',
    'tasg.stClosed': 'Yeni çalışmaya kapalı',
    'tasg.stCancelled': 'Ödev iptal edildi',
    'tasg.dueDays': 'Kayıttan son teslim tarihine kadar gün sayısı: {count}',
    'tasg.lateRefused': 'Geç teslim reddedilir',
    'tasg.revOnce': 'Bir kez notlandırılır, düzeltme yok',
    'tasg.revNoLimit': 'Düzeltmeye izin var, sınır yok',
    'tasg.revLimit': 'Öğrenenin teslim edebileceği sürüm sayısı: {count}',
    'tasg.edit': 'Taslağı değiştir',
    'tasg.editShut':
      'Bu taslak açık olmayan bir sınıf için ya da tarihli sınıflar kapalı, bu yüzden değiştirilemez ve açılamaz. İptal edilebilir.',
    'tasg.open': 'Öğrenenlere aç',
    'tasg.close': 'Çalışma almayı durdur',
    'tasg.closeSure':
      'Bu ödev için çalışma almak durdurulsun mu? Artık hiçbir şey teslim edilemez ve ödev yeniden açılamaz. Önceden teslim edilmiş çalışmalar yine notlandırılabilir.',
    'tasg.cancel': 'Ödevi iptal et',
    'tasg.cancelSure': 'Bu ödev iptal edilsin mi? İptal edilen ödev yeniden açılamaz.',
    'tasg.revTitle': 'Nottan sonra düzeltme',
    'tasg.revAllow': 'Siz notlandırdıktan sonra öğrenenin çalışmayı düzeltmesine izin ver',
    'tasg.revCount': 'İlki dahil izin verilen sürüm sayısı',
    'tasg.revCountHint': 'Boş bırakılırsa öğrenen istediği kadar düzeltebilir.',
    'tasg.revSave': 'Düzeltme kuralını kaydet',
    'tasg.revHint':
      'Düzeltme, çalışmayı yeniden taslak olarak açar ve notlandırdığınız sürümü saklar. Son teslim tarihinden sonra öğrenen ancak geç teslim kabul ediliyorsa düzeltebilir.',
    'tasg.workTitle': 'Öğrenenlerin çalışmaları',
    'tasg.workNone': 'Henüz hiçbir öğrenen bu çalışmaya başlamadı.',
    'tasg.work': 'Çalışma: {code}',
    'tasg.handedIn': 'Teslim edildi: {date}',
    'tasg.unscanned':
      'Bu dosyalar kötü amaçlı yazılımlara karşı taranmadı. Birini açarken dikkatli olun.',
    'tasg.fileClear': 'Bu dosyanın incelendiği kayıtlı',
    'tasg.fileClearOn': 'Bu dosyanın incelendiği kaydedildi: {date}',
    'tasg.fileConcern': 'Bu dosyayla ilgili bir endişe not edildi',
    'tasg.fileConcernOn': 'Bu dosyayla ilgili endişe not edildi: {date}',
    'tasg.fileNoReview': 'Bu dosya için kayıtlı bir inceleme yok',
    'tasg.fScore': 'Puan, toplam puan: {points}',
    'tasg.fFeedback': 'Sınıf için değil, bu öğrenen için geri bildirim',
    'tasg.mark': 'Notlandır ve geri gönder',
    'tasg.markHint':
      'Geri gönderdikten sonra notu değiştiremezsiniz. Düzeltmeye izin varsa öğrenen notlandırmanız için yeni bir sürüm teslim edebilir.',
    'tasg.drafting': 'Öğrenen bunu henüz teslim etmedi.',
    'tasg.nMade': 'Taslak oluşturuldu. Siz açana kadar hiçbir öğrenen onu görmez.',
    'tasg.nEdited': 'Taslak kaydedildi.',
    'tasg.nOpened': 'Ödev öğrenenlere açık.',
    'tasg.nClosed': 'Ödev artık çalışma almıyor.',
    'tasg.nCancelled': 'Ödev iptal edildi.',
    'tasg.nPolicy': 'Düzeltme kuralı kaydedildi.',
    'tasg.nMarked': 'Not kaydedildi ve çalışma öğrenene geri döndü.',
    'tasg.eOff':
      'Ödevler şu anda bu sitede kapalı, bu yüzden ödev oluşturulamaz ve açılamaz. Hiçbir şey değişmedi.',
    'tasg.eClassesOff':
      'Tarihli sınıflar şu anda bu sitede kapalı, bu yüzden bir sınıf için ödev oluşturulamaz, değiştirilemez ve açılamaz. Hiçbir şey değişmedi.',
    'tasg.eVersion':
      'Bir ödev için etkin bir kurs ve onun yayımlanmış bir sürümü gerekir. Hiçbir şey değişmedi.',
    'tasg.eClassShut':
      'O sınıf açık değil, bir sınıfın ödevi için ise açık bir sınıf gerekir. Hiçbir şey değişmedi.',
    'tasg.eTitle': 'Ödeve en fazla {max} karakterlik bir başlık verin.',
    'tasg.eInstructions': 'Öğrenenden istenen şeyi en fazla {max} karakterde tutun.',
    'tasg.eDays':
      'Gün sayısı bir veya daha büyük bir tam sayıdır. Son teslim tarihi olmasın diye boş bırakın.',
    'tasg.eDueRange':
      'Son teslim tarihi sınıfın başlangıcı ile bitişi arasında olmalıdır. Hiçbir şey değişmedi.',
    'tasg.ePastDue':
      'Bu ödevin son teslim tarihi geçti ve geç teslim reddediliyor, bu yüzden açılamaz. Hiçbir şey değişmedi.',
    'tasg.ePoints':
      'Toplam puan sıfırdan büyük bir sayıdır. Puansız geri bildirim için boş bırakın.',
    'tasg.eMoved':
      'Bu ödev artık bu sayfanın gösterdiği gibi değil. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tasg.eLimit':
      'İzin verilen sürüm sayısı bir veya daha büyük bir tam sayıdır. Sınır olmasın diye boş bırakın.',
    'tasg.eNotWaiting':
      'Bu çalışma artık notlandırılmayı beklemiyor. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tasg.eScore': 'Puan, sıfırdan çalışmanın toplam puanına kadar bir sayıdır.',
    'tasg.eEmptyMark': 'Geri göndermeden önce bir puan verin veya geri bildirim yazın.',
    'tasg.eFeedback': 'Geri bildirimi en fazla {max} karakterde tutun.',
    'tasg.eInactive':
      'Hesabınız etkin değil, bu yüzden çalışma notlandıramazsınız. Hiçbir şey değişmedi.',
  },
  id: {
    'tasg.lede':
      'Pekerjaan yang dikumpulkan pelajar dan Anda nilai, di luar kuis. Setiap tugas menjadi bagian dari satu versi kursus ini yang diterbitkan.',
    'tasg.unread':
      'Tugas kursus ini tidak dapat dibaca saat ini. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tasg.workUnread':
      'Pekerjaan yang dikumpulkan tidak dapat dibaca saat ini, jadi tidak ada yang ditampilkan. Itu tidak berarti tidak ada yang dikumpulkan. Muat ulang halaman ini.',
    'tasg.earlierUnread': 'Versi sebelumnya dari pekerjaan ini tidak dapat dibaca saat ini.',
    'tasg.off':
      'Tugas sedang dimatikan di situs ini. Tugas tidak dapat dibuat atau dibuka. Tugas yang terbuka masih dapat ditutup atau dibatalkan, dan pekerjaan yang sudah dikumpulkan masih dapat dinilai.',
    'tasg.newTitle': 'Buat tugas',
    'tasg.editTitle': 'Ubah draf ini',
    'tasg.newLede':
      'Tugas dibuat sebagai draf yang tidak dilihat pelajar mana pun. Buka jika sudah siap: setelah dibuka, isi, batas waktu, dan poinnya tidak dapat diubah lagi.',
    'tasg.noPublished':
      'Tugas memerlukan versi yang diterbitkan, dan kursus ini belum memilikinya.',
    'tasg.fFor': 'Untuk siapa',
    'tasg.forAll': 'Semua orang yang mempelajari versi ini secara mandiri',
    'tasg.fDueAt': 'Batas waktu untuk seluruh kelas (opsional)',
    'tasg.fDueDays': 'Jumlah hari yang dimiliki pelajar sejak hari mendaftar (opsional)',
    'tasg.fDueHint': 'Jika dikosongkan, tidak ada batas waktu.',
    'tasg.fTitle': 'Judul tugas',
    'tasg.fInstructions': 'Apa yang diminta dari pelajar',
    'tasg.fPoints': 'Poin maksimal untuk penilaian (opsional)',
    'tasg.fPointsHint': 'Jika dikosongkan, pekerjaan mendapat umpan balik tertulis tanpa nilai.',
    'tasg.fLate': 'Terima pekerjaan yang dikumpulkan setelah batas waktu, dan nilai',
    'tasg.fLateHint': 'Jika tidak dicentang, pekerjaan yang datang setelah batas waktu ditolak.',
    'tasg.create': 'Buat draf',
    'tasg.saveDraft': 'Simpan draf ini',
    'tasg.stopEditing': 'Berhenti mengubah',
    'tasg.filesNote':
      'Pelajar dapat mengumpulkan tulisan dan, jika penyimpanan berkas sudah disiapkan, berkas. Berkas saat ini tidak dipindai dari perangkat lunak berbahaya.',
    'tasg.none': 'Belum ada tugas.',
    'tasg.stDraft': 'Draf, belum dibuka',
    'tasg.stOpen': 'Terbuka bagi pelajar',
    'tasg.stClosed': 'Tertutup bagi pekerjaan baru',
    'tasg.stCancelled': 'Tugas dibatalkan',
    'tasg.dueDays': 'Jumlah hari dari pendaftaran hingga batas waktu: {count}',
    'tasg.lateRefused': 'Tugas terlambat ditolak',
    'tasg.revOnce': 'Dinilai satu kali, tanpa revisi',
    'tasg.revNoLimit': 'Revisi diizinkan, tanpa batas',
    'tasg.revLimit': 'Jumlah versi yang boleh dikumpulkan pelajar: {count}',
    'tasg.edit': 'Ubah draf',
    'tasg.editShut':
      'Draf ini untuk kelas yang tidak terbuka, atau kelas bertanggal sedang dimatikan, jadi tidak dapat diubah atau dibuka. Draf ini dapat dibatalkan.',
    'tasg.open': 'Buka bagi pelajar',
    'tasg.close': 'Berhenti menerima pekerjaan',
    'tasg.closeSure':
      'Berhenti menerima pekerjaan untuk tugas ini? Tidak ada lagi yang dapat dikumpulkan, dan tugas ini tidak dapat dibuka lagi. Pekerjaan yang sudah dikumpulkan masih dapat dinilai.',
    'tasg.cancel': 'Batalkan tugas',
    'tasg.cancelSure': 'Batalkan tugas ini? Tugas yang dibatalkan tidak dapat dibuka lagi.',
    'tasg.revTitle': 'Revisi setelah dinilai',
    'tasg.revAllow': 'Izinkan pelajar merevisi pekerjaan setelah Anda menilainya',
    'tasg.revCount': 'Jumlah versi yang diizinkan, termasuk yang pertama',
    'tasg.revCountHint': 'Jika dikosongkan, pelajar boleh merevisi sesering yang ia mau.',
    'tasg.revSave': 'Simpan aturan revisi',
    'tasg.revHint':
      'Revisi membuka kembali pekerjaan sebagai draf dan menyimpan versi yang Anda nilai. Setelah batas waktu, pelajar hanya dapat merevisi jika tugas terlambat diterima.',
    'tasg.workTitle': 'Pekerjaan dari pelajar',
    'tasg.workNone': 'Belum ada pelajar yang memulai pekerjaan ini.',
    'tasg.work': 'Pekerjaan: {code}',
    'tasg.handedIn': 'Dikumpulkan: {date}',
    'tasg.unscanned':
      'Berkas ini belum dipindai dari perangkat lunak berbahaya. Berhati-hatilah saat membukanya.',
    'tasg.fileClear': 'Peninjauan berkas ini tercatat',
    'tasg.fileClearOn': 'Peninjauan berkas ini dicatat: {date}',
    'tasg.fileConcern': 'Ada kekhawatiran yang dicatat tentang berkas ini',
    'tasg.fileConcernOn': 'Kekhawatiran tentang berkas ini dicatat: {date}',
    'tasg.fileNoReview': 'Tidak ada peninjauan berkas ini yang tercatat',
    'tasg.fScore': 'Nilai, dari poin maksimal {points}',
    'tasg.fFeedback': 'Umpan balik, untuk pelajar ini dan bukan untuk kelas',
    'tasg.mark': 'Nilai dan kembalikan',
    'tasg.markHint':
      'Setelah dikembalikan, Anda tidak dapat mengubah nilainya. Jika revisi diizinkan, pelajar dapat mengumpulkan versi baru untuk Anda nilai.',
    'tasg.drafting': 'Pelajar belum mengumpulkan pekerjaan ini.',
    'tasg.nMade': 'Draf sudah dibuat. Tidak ada pelajar yang melihatnya sampai Anda membukanya.',
    'tasg.nEdited': 'Draf sudah disimpan.',
    'tasg.nOpened': 'Tugas terbuka bagi pelajar.',
    'tasg.nClosed': 'Tugas tidak menerima pekerjaan lagi.',
    'tasg.nCancelled': 'Tugas dibatalkan.',
    'tasg.nPolicy': 'Aturan revisi sudah disimpan.',
    'tasg.nMarked': 'Nilai tercatat dan pekerjaan kembali kepada pelajar.',
    'tasg.eOff':
      'Tugas sedang dimatikan di situs ini, jadi tugas tidak dapat dibuat atau dibuka. Tidak ada yang berubah.',
    'tasg.eClassesOff':
      'Kelas bertanggal sedang dimatikan di situs ini, jadi tugas untuk kelas tidak dapat dibuat, diubah, atau dibuka. Tidak ada yang berubah.',
    'tasg.eVersion':
      'Tugas memerlukan kursus yang aktif dan versinya yang diterbitkan. Tidak ada yang berubah.',
    'tasg.eClassShut':
      'Kelas itu tidak terbuka, dan tugas untuk kelas memerlukan kelas yang terbuka. Tidak ada yang berubah.',
    'tasg.eTitle': 'Beri tugas ini judul, paling banyak {max} karakter.',
    'tasg.eInstructions': 'Jaga agar hal yang diminta dari pelajar paling banyak {max} karakter.',
    'tasg.eDays':
      'Jumlah hari adalah bilangan bulat, satu atau lebih. Kosongkan jika tidak ada batas waktu.',
    'tasg.eDueRange':
      'Batas waktu harus berada di antara awal kelas dan akhirnya. Tidak ada yang berubah.',
    'tasg.ePastDue':
      'Batas waktu tugas ini sudah lewat dan tugas terlambat ditolak, jadi tidak dapat dibuka. Tidak ada yang berubah.',
    'tasg.ePoints':
      'Poin adalah angka yang lebih besar dari nol. Kosongkan untuk umpan balik tanpa nilai.',
    'tasg.eMoved':
      'Tugas ini sudah tidak seperti yang ditampilkan halaman ini. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tasg.eLimit':
      'Jumlah versi yang diizinkan adalah bilangan bulat, satu atau lebih. Kosongkan jika tidak ada batas.',
    'tasg.eNotWaiting':
      'Pekerjaan ini sudah tidak menunggu penilaian. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tasg.eScore': 'Nilai adalah angka dari nol sampai poin maksimal pekerjaan itu.',
    'tasg.eEmptyMark': 'Beri nilai atau tulis umpan balik sebelum mengembalikannya.',
    'tasg.eFeedback': 'Jaga agar umpan balik paling banyak {max} karakter.',
    'tasg.eInactive':
      'Akun Anda tidak aktif, jadi Anda tidak dapat menilai pekerjaan. Tidak ada yang berubah.',
  },
  ms: {
    'tasg.lede':
      'Kerja yang dihantar oleh pelajar dan anda semak, selain kuiz. Setiap tugasan tergolong dalam satu versi kursus ini yang diterbitkan.',
    'tasg.unread':
      'Tugasan kursus ini tidak dapat dibaca buat masa ini. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tasg.workUnread':
      'Kerja yang dihantar tidak dapat dibaca buat masa ini, jadi tiada satu pun ditunjukkan. Itu tidak bermakna tiada apa-apa yang dihantar. Muatkan halaman ini semula.',
    'tasg.earlierUnread': 'Versi terdahulu kerja ini tidak dapat dibaca buat masa ini.',
    'tasg.off':
      'Tugasan dimatikan di laman ini buat masa ini. Tugasan tidak boleh dibuat atau dibuka. Tugasan yang terbuka masih boleh ditutup atau dibatalkan, dan kerja yang telah dihantar masih boleh disemak.',
    'tasg.newTitle': 'Buat tugasan',
    'tasg.editTitle': 'Ubah draf ini',
    'tasg.newLede':
      'Tugasan dibuat sebagai draf yang tidak dilihat oleh mana-mana pelajar. Buka apabila sudah sedia: selepas dibuka, kandungan, tarikh akhir dan markah penuhnya tidak boleh diubah lagi.',
    'tasg.noPublished':
      'Tugasan memerlukan versi yang diterbitkan, dan kursus ini belum ada satu pun.',
    'tasg.fFor': 'Untuk siapa',
    'tasg.forAll': 'Semua orang yang mempelajari versi ini mengikut rentak sendiri',
    'tasg.fDueAt': 'Tarikh akhir untuk seluruh kelas (pilihan)',
    'tasg.fDueDays': 'Bilangan hari yang diberi kepada pelajar dari hari mendaftar (pilihan)',
    'tasg.fDueHint': 'Jika dibiarkan kosong, tiada tarikh akhir.',
    'tasg.fTitle': 'Tajuk tugasan',
    'tasg.fInstructions': 'Apa yang diminta daripada pelajar',
    'tasg.fPoints': 'Markah penuh untuk semakan (pilihan)',
    'tasg.fPointsHint':
      'Jika dibiarkan kosong, kerja itu mendapat maklum balas bertulis tanpa markah.',
    'tasg.fLate': 'Terima kerja yang dihantar selepas tarikh akhir, dan semak',
    'tasg.fLateHint': 'Jika tidak ditanda, kerja yang tiba selepas tarikh akhir ditolak.',
    'tasg.create': 'Buat draf',
    'tasg.saveDraft': 'Simpan draf ini',
    'tasg.stopEditing': 'Berhenti mengubah',
    'tasg.filesNote':
      'Pelajar boleh menghantar tulisan dan, jika storan fail telah disediakan, fail. Fail tidak diimbas untuk perisian hasad buat masa ini.',
    'tasg.none': 'Belum ada tugasan.',
    'tasg.stDraft': 'Draf, belum dibuka',
    'tasg.stOpen': 'Terbuka kepada pelajar',
    'tasg.stClosed': 'Ditutup kepada kerja baharu',
    'tasg.stCancelled': 'Tugasan dibatalkan',
    'tasg.dueDays': 'Bilangan hari dari pendaftaran hingga tarikh akhir: {count}',
    'tasg.lateRefused': 'Kerja lewat ditolak',
    'tasg.revOnce': 'Disemak sekali, tanpa semakan semula',
    'tasg.revNoLimit': 'Semakan semula dibenarkan, tanpa had',
    'tasg.revLimit': 'Bilangan versi yang boleh dihantar oleh pelajar: {count}',
    'tasg.edit': 'Ubah draf',
    'tasg.editShut':
      'Draf ini untuk kelas yang tidak terbuka, atau kelas bertarikh dimatikan, jadi ia tidak boleh diubah atau dibuka. Ia boleh dibatalkan.',
    'tasg.open': 'Buka kepada pelajar',
    'tasg.close': 'Berhenti menerima kerja',
    'tasg.closeSure':
      'Berhenti menerima kerja untuk tugasan ini? Tiada apa-apa lagi boleh dihantar, dan ia tidak boleh dibuka lagi. Kerja yang telah dihantar masih boleh disemak.',
    'tasg.cancel': 'Batalkan tugasan',
    'tasg.cancelSure': 'Batalkan tugasan ini? Tugasan yang dibatalkan tidak boleh dibuka lagi.',
    'tasg.revTitle': 'Semakan semula selepas disemak',
    'tasg.revAllow': 'Benarkan pelajar menyemak semula kerja selepas anda menyemaknya',
    'tasg.revCount': 'Bilangan versi yang dibenarkan, termasuk yang pertama',
    'tasg.revCountHint':
      'Jika dibiarkan kosong, pelajar boleh menyemak semula sekerap yang dia mahu.',
    'tasg.revSave': 'Simpan peraturan semakan semula',
    'tasg.revHint':
      'Semakan semula membuka kerja itu semula sebagai draf dan menyimpan versi yang anda semak. Selepas tarikh akhir, pelajar hanya boleh menyemak semula jika kerja lewat diterima.',
    'tasg.workTitle': 'Kerja daripada pelajar',
    'tasg.workNone': 'Belum ada pelajar yang memulakan kerja ini.',
    'tasg.work': 'Kerja: {code}',
    'tasg.handedIn': 'Dihantar: {date}',
    'tasg.unscanned':
      'Fail ini belum diimbas untuk perisian hasad. Berhati-hati apabila membukanya.',
    'tasg.fileClear': 'Tinjauan fail ini ada direkodkan',
    'tasg.fileClearOn': 'Tinjauan fail ini direkodkan: {date}',
    'tasg.fileConcern': 'Satu kebimbangan tentang fail ini telah dicatat',
    'tasg.fileConcernOn': 'Kebimbangan tentang fail ini dicatat: {date}',
    'tasg.fileNoReview': 'Tiada tinjauan fail ini direkodkan',
    'tasg.fScore': 'Markah, daripada markah penuh {points}',
    'tasg.fFeedback': 'Maklum balas, untuk pelajar ini dan bukan untuk kelas',
    'tasg.mark': 'Semak dan pulangkan',
    'tasg.markHint':
      'Selepas dipulangkan, anda tidak boleh mengubah markahnya. Jika semakan semula dibenarkan, pelajar boleh menghantar versi baharu untuk anda semak.',
    'tasg.drafting': 'Pelajar belum menghantar kerja ini.',
    'tasg.nMade': 'Draf telah dibuat. Tiada pelajar melihatnya sehingga anda membukanya.',
    'tasg.nEdited': 'Draf telah disimpan.',
    'tasg.nOpened': 'Tugasan terbuka kepada pelajar.',
    'tasg.nClosed': 'Tugasan tidak lagi menerima kerja.',
    'tasg.nCancelled': 'Tugasan dibatalkan.',
    'tasg.nPolicy': 'Peraturan semakan semula telah disimpan.',
    'tasg.nMarked': 'Markah direkodkan dan kerja itu kembali kepada pelajar.',
    'tasg.eOff':
      'Tugasan dimatikan di laman ini buat masa ini, jadi tugasan tidak boleh dibuat atau dibuka. Tiada apa-apa yang berubah.',
    'tasg.eClassesOff':
      'Kelas bertarikh dimatikan di laman ini buat masa ini, jadi tugasan untuk kelas tidak boleh dibuat, diubah atau dibuka. Tiada apa-apa yang berubah.',
    'tasg.eVersion':
      'Tugasan memerlukan kursus yang aktif dan versinya yang diterbitkan. Tiada apa-apa yang berubah.',
    'tasg.eClassShut':
      'Kelas itu tidak terbuka, dan tugasan untuk kelas memerlukan kelas yang terbuka. Tiada apa-apa yang berubah.',
    'tasg.eTitle': 'Beri tugasan ini tajuk, tidak lebih daripada {max} aksara.',
    'tasg.eInstructions':
      'Pastikan apa yang diminta daripada pelajar tidak lebih daripada {max} aksara.',
    'tasg.eDays':
      'Bilangan hari ialah nombor bulat, satu atau lebih. Biarkan kosong jika tiada tarikh akhir.',
    'tasg.eDueRange':
      'Tarikh akhir mesti berada di antara permulaan kelas dan penghujungnya. Tiada apa-apa yang berubah.',
    'tasg.ePastDue':
      'Tarikh akhir tugasan ini telah berlalu dan kerja lewat ditolak, jadi ia tidak boleh dibuka. Tiada apa-apa yang berubah.',
    'tasg.ePoints':
      'Markah penuh ialah nombor yang lebih besar daripada sifar. Biarkan kosong untuk maklum balas tanpa markah.',
    'tasg.eMoved':
      'Tugasan ini tidak lagi seperti yang ditunjukkan oleh halaman ini. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tasg.eLimit':
      'Bilangan versi yang dibenarkan ialah nombor bulat, satu atau lebih. Biarkan kosong jika tiada had.',
    'tasg.eNotWaiting':
      'Kerja ini tidak lagi menunggu semakan. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tasg.eScore': 'Markah ialah nombor dari sifar hingga markah penuh kerja itu.',
    'tasg.eEmptyMark': 'Beri markah atau tulis maklum balas sebelum memulangkannya.',
    'tasg.eFeedback': 'Pastikan maklum balas tidak lebih daripada {max} aksara.',
    'tasg.eInactive':
      'Akaun anda tidak aktif, jadi anda tidak boleh menyemak kerja. Tiada apa-apa yang berubah.',
  },
  bn: {
    'tasg.lede':
      'যে কাজ শিক্ষার্থী জমা দেয় এবং আপনি মূল্যায়ন করেন, কুইজের বাইরে। প্রতিটি অ্যাসাইনমেন্ট এই কোর্সের একটি প্রকাশিত সংস্করণের সঙ্গে যুক্ত।',
    'tasg.unread':
      'এই কোর্সের অ্যাসাইনমেন্টগুলো এখন পড়া যায়নি। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tasg.workUnread':
      'জমা দেওয়া কাজ এখন পড়া যায়নি, তাই তার কিছুই দেখানো হচ্ছে না। এর মানে এই নয় যে কিছু জমা পড়েনি। পাতাটি আবার লোড করুন।',
    'tasg.earlierUnread': 'এই কাজের আগের সংস্করণগুলো এখন পড়া যায়নি।',
    'tasg.off':
      'এই সাইটে অ্যাসাইনমেন্ট এখন বন্ধ আছে। কোনো অ্যাসাইনমেন্ট তৈরি করা বা খোলা যায় না। যেটি খোলা আছে সেটি এখনও বন্ধ বা বাতিল করা যায়, আর জমা পড়া কাজ এখনও মূল্যায়ন করা যায়।',
    'tasg.newTitle': 'অ্যাসাইনমেন্ট তৈরি করুন',
    'tasg.editTitle': 'এই খসড়া বদলান',
    'tasg.newLede':
      'এটি এমন খসড়া হিসেবে তৈরি হয় যা কোনো শিক্ষার্থী দেখে না। তৈরি হলে খুলুন: খোলার পর এর লেখা, শেষ সময় ও পূর্ণ নম্বর আর বদলানো যায় না।',
    'tasg.noPublished':
      'অ্যাসাইনমেন্টের জন্য একটি প্রকাশিত সংস্করণ লাগে, আর এই কোর্সের এখনও একটিও নেই।',
    'tasg.fFor': 'এটি কার জন্য',
    'tasg.forAll': 'যারা এই সংস্করণ নিজের গতিতে পড়ছে তারা সবাই',
    'tasg.fDueAt': 'পুরো ক্লাসের জন্য শেষ সময় (ঐচ্ছিক)',
    'tasg.fDueDays': 'ভর্তির দিন থেকে শিক্ষার্থী যত দিন পায় (ঐচ্ছিক)',
    'tasg.fDueHint': 'ফাঁকা রাখলে কোনো শেষ সময় থাকে না।',
    'tasg.fTitle': 'অ্যাসাইনমেন্টের শিরোনাম',
    'tasg.fInstructions': 'শিক্ষার্থীকে যা করতে বলা হচ্ছে',
    'tasg.fPoints': 'যে পূর্ণ নম্বরে মূল্যায়ন হবে (ঐচ্ছিক)',
    'tasg.fPointsHint': 'ফাঁকা রাখলে কাজটি লিখিত মতামত পায়, কোনো নম্বর পায় না।',
    'tasg.fLate': 'শেষ সময়ের পরে জমা পড়া কাজ গ্রহণ করুন এবং মূল্যায়ন করুন',
    'tasg.fLateHint': 'টিক না দিলে শেষ সময়ের পরে আসা কাজ প্রত্যাখ্যান করা হয়।',
    'tasg.create': 'খসড়া তৈরি করুন',
    'tasg.saveDraft': 'খসড়াটি সংরক্ষণ করুন',
    'tasg.stopEditing': 'বদলানো থামান',
    'tasg.filesNote':
      'শিক্ষার্থী লেখা জমা দিতে পারে, আর ফাইল রাখার ব্যবস্থা চালু থাকলে ফাইলও। ফাইলগুলো এখন ম্যালওয়্যারের জন্য স্ক্যান করা হয় না।',
    'tasg.none': 'এখনও কোনো অ্যাসাইনমেন্ট নেই।',
    'tasg.stDraft': 'খসড়া, এখনও খোলা হয়নি',
    'tasg.stOpen': 'শিক্ষার্থীদের জন্য খোলা',
    'tasg.stClosed': 'নতুন কাজের জন্য বন্ধ',
    'tasg.stCancelled': 'অ্যাসাইনমেন্ট বাতিল',
    'tasg.dueDays': 'ভর্তি থেকে শেষ সময় পর্যন্ত দিন: {count}',
    'tasg.lateRefused': 'দেরিতে জমা প্রত্যাখ্যান করা হয়',
    'tasg.revOnce': 'একবার মূল্যায়ন, সংশোধন ছাড়া',
    'tasg.revNoLimit': 'সংশোধনের অনুমতি আছে, কোনো সীমা ছাড়া',
    'tasg.revLimit': 'শিক্ষার্থী যত সংস্করণ জমা দিতে পারে: {count}',
    'tasg.edit': 'খসড়া বদলান',
    'tasg.editShut':
      'এই খসড়া এমন ক্লাসের জন্য যা খোলা নেই, অথবা তারিখ-নির্ধারিত ক্লাস বন্ধ আছে, তাই এটি বদলানো বা খোলা যায় না। এটি বাতিল করা যায়।',
    'tasg.open': 'শিক্ষার্থীদের জন্য খুলুন',
    'tasg.close': 'কাজ নেওয়া বন্ধ করুন',
    'tasg.closeSure':
      'এই অ্যাসাইনমেন্টের জন্য কাজ নেওয়া বন্ধ করবেন? আর কিছু জমা দেওয়া যাবে না, এবং এটি আবার খোলা যাবে না। আগে জমা পড়া কাজ এখনও মূল্যায়ন করা যাবে।',
    'tasg.cancel': 'অ্যাসাইনমেন্ট বাতিল করুন',
    'tasg.cancelSure': 'এই অ্যাসাইনমেন্ট বাতিল করবেন? বাতিল করা অ্যাসাইনমেন্ট আবার খোলা যায় না।',
    'tasg.revTitle': 'মূল্যায়নের পরে সংশোধন',
    'tasg.revAllow': 'আপনি মূল্যায়ন করার পরে শিক্ষার্থীকে কাজটি সংশোধন করতে দিন',
    'tasg.revCount': 'অনুমোদিত সংস্করণ, প্রথমটি ধরে',
    'tasg.revCountHint': 'ফাঁকা রাখলে শিক্ষার্থী যতবার ইচ্ছা সংশোধন করতে পারে।',
    'tasg.revSave': 'সংশোধনের নিয়ম সংরক্ষণ করুন',
    'tasg.revHint':
      'সংশোধন কাজটিকে আবার খসড়া হিসেবে খোলে এবং আপনার মূল্যায়ন করা সংস্করণটি রেখে দেয়। শেষ সময়ের পরে শিক্ষার্থী কেবল তখনই সংশোধন করতে পারে যখন দেরিতে জমা গ্রহণ করা হয়।',
    'tasg.workTitle': 'শিক্ষার্থীদের কাজ',
    'tasg.workNone': 'এখনও কোনো শিক্ষার্থী এই কাজ শুরু করেনি।',
    'tasg.work': 'কাজ: {code}',
    'tasg.handedIn': 'জমা পড়েছে: {date}',
    'tasg.unscanned':
      'এই ফাইলগুলো ম্যালওয়্যারের জন্য স্ক্যান করা হয়নি। কোনোটি খোলার সময় সাবধান থাকুন।',
    'tasg.fileClear': 'এই ফাইলের পর্যালোচনা নথিভুক্ত আছে',
    'tasg.fileClearOn': 'এই ফাইলের পর্যালোচনা নথিভুক্ত হয়েছে: {date}',
    'tasg.fileConcern': 'এই ফাইল নিয়ে একটি উদ্বেগ লেখা হয়েছে',
    'tasg.fileConcernOn': 'এই ফাইল নিয়ে উদ্বেগ লেখা হয়েছে: {date}',
    'tasg.fileNoReview': 'এই ফাইলের কোনো পর্যালোচনা নথিভুক্ত নেই',
    'tasg.fScore': 'নম্বর, পূর্ণ নম্বর: {points}',
    'tasg.fFeedback': 'মতামত, এই শিক্ষার্থীর জন্য, ক্লাসের জন্য নয়',
    'tasg.mark': 'মূল্যায়ন করে ফেরত পাঠান',
    'tasg.markHint':
      'ফেরত পাঠানোর পরে আপনি মূল্যায়ন বদলাতে পারবেন না। সংশোধনের অনুমতি থাকলে শিক্ষার্থী নতুন সংস্করণ জমা দিতে পারে, যাতে আপনি মূল্যায়ন করেন।',
    'tasg.drafting': 'শিক্ষার্থী এখনও এটি জমা দেয়নি।',
    'tasg.nMade': 'খসড়া তৈরি হয়েছে। আপনি না খোলা পর্যন্ত কোনো শিক্ষার্থী এটি দেখে না।',
    'tasg.nEdited': 'খসড়া সংরক্ষিত হয়েছে।',
    'tasg.nOpened': 'অ্যাসাইনমেন্ট শিক্ষার্থীদের জন্য খোলা আছে।',
    'tasg.nClosed': 'অ্যাসাইনমেন্ট আর কাজ নেয় না।',
    'tasg.nCancelled': 'অ্যাসাইনমেন্ট বাতিল হয়েছে।',
    'tasg.nPolicy': 'সংশোধনের নিয়ম সংরক্ষিত হয়েছে।',
    'tasg.nMarked': 'মূল্যায়ন নথিভুক্ত হয়েছে এবং কাজটি শিক্ষার্থীর কাছে ফিরে গেছে।',
    'tasg.eOff':
      'এই সাইটে অ্যাসাইনমেন্ট এখন বন্ধ আছে, তাই কোনো অ্যাসাইনমেন্ট তৈরি করা বা খোলা যায় না। কিছুই বদলায়নি।',
    'tasg.eClassesOff':
      'এই সাইটে তারিখ-নির্ধারিত ক্লাস এখন বন্ধ আছে, তাই কোনো ক্লাসের জন্য অ্যাসাইনমেন্ট তৈরি করা, বদলানো বা খোলা যায় না। কিছুই বদলায়নি।',
    'tasg.eVersion':
      'অ্যাসাইনমেন্টের জন্য একটি সক্রিয় কোর্স এবং তার একটি প্রকাশিত সংস্করণ লাগে। কিছুই বদলায়নি।',
    'tasg.eClassShut':
      'ওই ক্লাস খোলা নেই, আর ক্লাসের অ্যাসাইনমেন্টের জন্য খোলা ক্লাস লাগে। কিছুই বদলায়নি।',
    'tasg.eTitle': 'অ্যাসাইনমেন্টের একটি শিরোনাম দিন, সর্বোচ্চ {max} অক্ষরে।',
    'tasg.eInstructions': 'শিক্ষার্থীকে যা করতে বলা হচ্ছে তা সর্বোচ্চ {max} অক্ষরে রাখুন।',
    'tasg.eDays': 'দিন একটি পূর্ণসংখ্যা, এক বা তার বেশি। শেষ সময় না থাকলে ফাঁকা রাখুন।',
    'tasg.eDueRange': 'শেষ সময় ক্লাসের শুরু ও শেষের মাঝখানে হতে হবে। কিছুই বদলায়নি।',
    'tasg.ePastDue':
      'এই অ্যাসাইনমেন্টের শেষ সময় পেরিয়ে গেছে এবং দেরিতে জমা প্রত্যাখ্যান করা হয়, তাই এটি খোলা যায় না। কিছুই বদলায়নি।',
    'tasg.ePoints':
      'পূর্ণ নম্বর শূন্যের চেয়ে বড় একটি সংখ্যা। নম্বর ছাড়া মতামতের জন্য ফাঁকা রাখুন।',
    'tasg.eMoved':
      'এই অ্যাসাইনমেন্ট আর তেমন নেই যেমন এই পাতা দেখিয়েছিল। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tasg.eLimit': 'অনুমোদিত সংস্করণ একটি পূর্ণসংখ্যা, এক বা তার বেশি। সীমা না থাকলে ফাঁকা রাখুন।',
    'tasg.eNotWaiting':
      'এই কাজ আর মূল্যায়নের অপেক্ষায় নেই। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tasg.eScore': 'নম্বর হলো শূন্য থেকে কাজটির পূর্ণ নম্বর পর্যন্ত একটি সংখ্যা।',
    'tasg.eEmptyMark': 'ফেরত পাঠানোর আগে নম্বর দিন অথবা মতামত লিখুন।',
    'tasg.eFeedback': 'মতামত সর্বোচ্চ {max} অক্ষরে রাখুন।',
    'tasg.eInactive':
      'আপনার অ্যাকাউন্ট সক্রিয় নয়, তাই আপনি কাজ মূল্যায়ন করতে পারবেন না। কিছুই বদলায়নি।',
  },
  hi: {
    'tasg.lede':
      'वह काम जो शिक्षार्थी जमा करता है और आप जाँचते हैं, क्विज़ से अलग। हर असाइनमेंट इस कोर्स के एक प्रकाशित संस्करण से जुड़ा होता है।',
    'tasg.unread':
      'इस कोर्स के असाइनमेंट अभी पढ़े नहीं जा सके। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tasg.workUnread':
      'जमा किया गया काम अभी पढ़ा नहीं जा सका, इसलिए उसमें से कुछ नहीं दिखाया गया है। इसका मतलब यह नहीं कि कुछ जमा नहीं हुआ। पृष्ठ फिर से लोड करें।',
    'tasg.earlierUnread': 'इस काम के पिछले संस्करण अभी पढ़े नहीं जा सके।',
    'tasg.off':
      'इस साइट पर असाइनमेंट अभी बंद हैं। कोई असाइनमेंट बनाया या खोला नहीं जा सकता। जो खुला है उसे अब भी बंद या रद्द किया जा सकता है, और जो काम जमा हो चुका है उसे अब भी जाँचा जा सकता है।',
    'tasg.newTitle': 'असाइनमेंट बनाएँ',
    'tasg.editTitle': 'यह ड्राफ़्ट बदलें',
    'tasg.newLede':
      'यह ऐसे ड्राफ़्ट के रूप में बनता है जिसे कोई शिक्षार्थी नहीं देखता। तैयार होने पर इसे खोलें: खुलने के बाद इसके शब्द, इसकी अंतिम तिथि और इसके पूर्णांक बदले नहीं जा सकते।',
    'tasg.noPublished':
      'असाइनमेंट के लिए एक प्रकाशित संस्करण चाहिए, और इस कोर्स का अभी कोई नहीं है।',
    'tasg.fFor': 'यह किसके लिए है',
    'tasg.forAll': 'हर वह व्यक्ति जो यह संस्करण अपनी गति से पढ़ रहा है',
    'tasg.fDueAt': 'पूरी कक्षा के लिए अंतिम तिथि (वैकल्पिक)',
    'tasg.fDueDays': 'नामांकन के दिन से शिक्षार्थी को मिलने वाले दिन (वैकल्पिक)',
    'tasg.fDueHint': 'ख़ाली छोड़ने पर कोई अंतिम तिथि नहीं होती।',
    'tasg.fTitle': 'असाइनमेंट का शीर्षक',
    'tasg.fInstructions': 'शिक्षार्थी से क्या करने को कहा गया है',
    'tasg.fPoints': 'पूर्णांक जिनमें से जाँच होगी (वैकल्पिक)',
    'tasg.fPointsHint': 'ख़ाली छोड़ने पर काम को लिखित टिप्पणी मिलती है और कोई अंक नहीं।',
    'tasg.fLate': 'अंतिम तिथि के बाद जमा किया गया काम स्वीकार करें और उसे जाँचें',
    'tasg.fLateHint': 'सही का निशान न लगाने पर अंतिम तिथि के बाद आया काम अस्वीकार कर दिया जाता है।',
    'tasg.create': 'ड्राफ़्ट बनाएँ',
    'tasg.saveDraft': 'ड्राफ़्ट सहेज लें',
    'tasg.stopEditing': 'इसे बदलना छोड़ें',
    'tasg.filesNote':
      'शिक्षार्थी लिखा हुआ काम जमा कर सकता है, और जहाँ फ़ाइलों का स्टोरेज तैयार है वहाँ फ़ाइलें भी। फ़ाइलों को फ़िलहाल मैलवेयर के लिए स्कैन नहीं किया जाता।',
    'tasg.none': 'अभी कोई असाइनमेंट नहीं है।',
    'tasg.stDraft': 'ड्राफ़्ट, अभी खुला नहीं',
    'tasg.stOpen': 'शिक्षार्थियों के लिए खुला',
    'tasg.stClosed': 'नए काम के लिए बंद',
    'tasg.stCancelled': 'असाइनमेंट रद्द है',
    'tasg.dueDays': 'नामांकन से अंतिम तिथि तक के दिन: {count}',
    'tasg.lateRefused': 'देर से जमा किया काम अस्वीकार होता है',
    'tasg.revOnce': 'एक बार जाँच, बिना संशोधन के',
    'tasg.revNoLimit': 'संशोधन की अनुमति है, बिना किसी सीमा के',
    'tasg.revLimit': 'संस्करण जो शिक्षार्थी जमा कर सकता है: {count}',
    'tasg.edit': 'ड्राफ़्ट बदलें',
    'tasg.editShut':
      'यह ड्राफ़्ट ऐसी कक्षा के लिए है जो खुली नहीं है, या तारीख़ वाली कक्षाएँ बंद हैं, इसलिए इसे बदला या खोला नहीं जा सकता। इसे रद्द किया जा सकता है।',
    'tasg.open': 'इसे शिक्षार्थियों के लिए खोलें',
    'tasg.close': 'काम लेना बंद करें',
    'tasg.closeSure':
      'क्या इस असाइनमेंट के लिए काम लेना बंद करना है? इसके बाद कुछ जमा नहीं हो सकेगा, और इसे दोबारा खोला नहीं जा सकता। जो काम जमा हो चुका है उसे अब भी जाँचा जा सकता है।',
    'tasg.cancel': 'असाइनमेंट रद्द करें',
    'tasg.cancelSure':
      'क्या यह असाइनमेंट रद्द करना है? रद्द किया गया असाइनमेंट दोबारा नहीं खोला जा सकता।',
    'tasg.revTitle': 'जाँच के बाद संशोधन',
    'tasg.revAllow': 'आपके जाँचने के बाद शिक्षार्थी को काम संशोधित करने दें',
    'tasg.revCount': 'अनुमत संस्करण, पहले को गिनकर',
    'tasg.revCountHint': 'ख़ाली छोड़ने पर शिक्षार्थी जितनी बार चाहे संशोधन कर सकता है।',
    'tasg.revSave': 'संशोधन का नियम सहेजें',
    'tasg.revHint':
      'संशोधन काम को फिर से ड्राफ़्ट के रूप में खोलता है और वह संस्करण रखता है जिसे आपने जाँचा। अंतिम तिथि के बाद शिक्षार्थी तभी संशोधन कर सकता है जब देर से जमा किया काम स्वीकार हो।',
    'tasg.workTitle': 'शिक्षार्थियों का काम',
    'tasg.workNone': 'अभी किसी शिक्षार्थी ने यह काम शुरू नहीं किया है।',
    'tasg.work': 'काम: {code}',
    'tasg.handedIn': 'जमा हुआ: {date}',
    'tasg.unscanned':
      'इन फ़ाइलों को मैलवेयर के लिए स्कैन नहीं किया गया है। कोई फ़ाइल खोलते समय सावधान रहें।',
    'tasg.fileClear': 'इस फ़ाइल की समीक्षा दर्ज है',
    'tasg.fileClearOn': 'इस फ़ाइल की समीक्षा दर्ज हुई: {date}',
    'tasg.fileConcern': 'इस फ़ाइल के बारे में एक चिंता दर्ज की गई',
    'tasg.fileConcernOn': 'इस फ़ाइल के बारे में चिंता दर्ज की गई: {date}',
    'tasg.fileNoReview': 'इस फ़ाइल की कोई समीक्षा दर्ज नहीं है',
    'tasg.fScore': 'अंक, पूर्णांक: {points}',
    'tasg.fFeedback': 'टिप्पणी, इस शिक्षार्थी के लिए, कक्षा के लिए नहीं',
    'tasg.mark': 'जाँचकर वापस भेजें',
    'tasg.markHint':
      'वापस भेजने के बाद आप जाँच नहीं बदल सकते। अगर संशोधन की अनुमति है तो शिक्षार्थी नया संस्करण जमा कर सकता है ताकि आप उसे जाँचें।',
    'tasg.drafting': 'शिक्षार्थी ने इसे अभी जमा नहीं किया है।',
    'tasg.nMade': 'ड्राफ़्ट बन गया। जब तक आप इसे नहीं खोलते, कोई शिक्षार्थी इसे नहीं देखता।',
    'tasg.nEdited': 'ड्राफ़्ट सहेज लिया गया।',
    'tasg.nOpened': 'असाइनमेंट शिक्षार्थियों के लिए खुला है।',
    'tasg.nClosed': 'असाइनमेंट अब और काम नहीं लेता।',
    'tasg.nCancelled': 'असाइनमेंट रद्द हो गया।',
    'tasg.nPolicy': 'संशोधन का नियम सहेज लिया गया।',
    'tasg.nMarked': 'जाँच दर्ज हो गई और काम शिक्षार्थी के पास वापस है।',
    'tasg.eOff':
      'इस साइट पर असाइनमेंट अभी बंद हैं, इसलिए कोई असाइनमेंट बनाया या खोला नहीं जा सकता। कुछ नहीं बदला।',
    'tasg.eClassesOff':
      'इस साइट पर तारीख़ वाली कक्षाएँ अभी बंद हैं, इसलिए किसी कक्षा के लिए असाइनमेंट बनाया, बदला या खोला नहीं जा सकता। कुछ नहीं बदला।',
    'tasg.eVersion':
      'असाइनमेंट के लिए एक सक्रिय कोर्स और उसका प्रकाशित संस्करण चाहिए। कुछ नहीं बदला।',
    'tasg.eClassShut':
      'वह कक्षा खुली नहीं है, और कक्षा के असाइनमेंट के लिए खुली कक्षा चाहिए। कुछ नहीं बदला।',
    'tasg.eTitle': 'असाइनमेंट को एक शीर्षक दें, अधिकतम {max} अक्षरों में।',
    'tasg.eInstructions': 'शिक्षार्थी से जो करने को कहा गया है उसे अधिकतम {max} अक्षरों में रखें।',
    'tasg.eDays':
      'दिन एक पूर्ण संख्या होते हैं, एक या अधिक। अंतिम तिथि न हो तो इसे ख़ाली छोड़ दें।',
    'tasg.eDueRange': 'अंतिम तिथि कक्षा के आरंभ और उसके अंत के बीच होनी चाहिए। कुछ नहीं बदला।',
    'tasg.ePastDue':
      'इस असाइनमेंट की अंतिम तिथि बीत चुकी है और देर से जमा किया काम अस्वीकार होता है, इसलिए इसे खोला नहीं जा सकता। कुछ नहीं बदला।',
    'tasg.ePoints':
      'पूर्णांक शून्य से बड़ी संख्या होते हैं। बिना अंक की टिप्पणी के लिए इसे ख़ाली छोड़ दें।',
    'tasg.eMoved':
      'यह असाइनमेंट अब वैसा नहीं है जैसा इस पृष्ठ ने दिखाया था। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tasg.eLimit':
      'अनुमत संस्करण एक पूर्ण संख्या होते हैं, एक या अधिक। सीमा न हो तो इसे ख़ाली छोड़ दें।',
    'tasg.eNotWaiting':
      'यह काम अब जाँच की प्रतीक्षा में नहीं है। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tasg.eScore': 'अंक शून्य से लेकर काम के पूर्णांक तक की एक संख्या होते हैं।',
    'tasg.eEmptyMark': 'वापस भेजने से पहले अंक दें या टिप्पणी लिखें।',
    'tasg.eFeedback': 'टिप्पणी को अधिकतम {max} अक्षरों में रखें।',
    'tasg.eInactive': 'आपका खाता सक्रिय नहीं है, इसलिए आप काम नहीं जाँच सकते। कुछ नहीं बदला।',
  },
  fr: {
    'tasg.lede':
      'Un travail que l’apprenant remet et que vous corrigez, en dehors des quiz. Chaque devoir appartient à une seule version publiée de ce cours.',
    'tasg.unread':
      'Les devoirs de ce cours n’ont pas pu être lus pour l’instant. Rien n’a été modifié. Rechargez la page.',
    'tasg.workUnread':
      'Les travaux remis n’ont pas pu être lus pour l’instant, aucun n’est donc affiché. Cela ne veut pas dire que rien n’a été remis. Rechargez la page.',
    'tasg.earlierUnread':
      'Les versions précédentes de ce travail n’ont pas pu être lues pour l’instant.',
    'tasg.off':
      'Les devoirs sont désactivés sur ce site en ce moment. Un devoir ne peut être ni créé ni ouvert. Un devoir ouvert peut encore être fermé ou annulé, et un travail déjà remis peut encore être corrigé.',
    'tasg.newTitle': 'Créer un devoir',
    'tasg.editTitle': 'Modifier ce brouillon',
    'tasg.newLede':
      'Il est créé comme un brouillon qu’aucun apprenant ne voit. Ouvrez-le quand il est prêt : une fois ouvert, son texte, sa date limite et ses points ne peuvent plus être modifiés.',
    'tasg.noPublished': 'Un devoir a besoin d’une version publiée, et ce cours n’en a pas encore.',
    'tasg.fFor': 'À qui il s’adresse',
    'tasg.forAll': 'Tous ceux qui étudient cette version à leur rythme',
    'tasg.fDueAt': 'Date limite pour toute la classe (facultatif)',
    'tasg.fDueDays':
      'Nombre de jours dont dispose l’apprenant à partir de son inscription (facultatif)',
    'tasg.fDueHint': 'Laissé vide, il n’y a pas de date limite.',
    'tasg.fTitle': 'Titre du devoir',
    'tasg.fInstructions': 'Ce qui est demandé à l’apprenant',
    'tasg.fPoints': 'Nombre de points sur lequel il est noté (facultatif)',
    'tasg.fPointsHint': 'Laissé vide, le travail reçoit un commentaire écrit et pas de note.',
    'tasg.fLate': 'Accepter le travail remis après la date limite, et le corriger',
    'tasg.fLateHint':
      'Si la case n’est pas cochée, le travail qui arrive après la date limite est refusé.',
    'tasg.create': 'Créer le brouillon',
    'tasg.saveDraft': 'Enregistrer ce brouillon',
    'tasg.stopEditing': 'Arrêter de le modifier',
    'tasg.filesNote':
      'Un apprenant peut remettre un texte et, là où le stockage de fichiers est en place, des fichiers. Les fichiers ne sont pas analysés actuellement à la recherche de logiciels malveillants.',
    'tasg.none': 'Aucun devoir pour l’instant.',
    'tasg.stDraft': 'Brouillon, pas encore ouvert',
    'tasg.stOpen': 'Ouvert aux apprenants',
    'tasg.stClosed': 'Fermé aux nouveaux travaux',
    'tasg.stCancelled': 'Devoir annulé',
    'tasg.dueDays': 'Jours entre l’inscription et la date limite : {count}',
    'tasg.lateRefused': 'Travail en retard refusé',
    'tasg.revOnce': 'Corrigé une seule fois, sans révision',
    'tasg.revNoLimit': 'Révision autorisée, sans limite',
    'tasg.revLimit': 'Versions qu’un apprenant peut remettre : {count}',
    'tasg.edit': 'Modifier le brouillon',
    'tasg.editShut':
      'Ce brouillon est destiné à une classe qui n’est pas ouverte, ou bien les classes à dates fixes sont désactivées, il ne peut donc être ni modifié ni ouvert. Il peut être annulé.',
    'tasg.open': 'L’ouvrir aux apprenants',
    'tasg.close': 'Ne plus accepter de travaux',
    'tasg.closeSure':
      'Ne plus accepter de travaux pour ce devoir ? Plus rien ne pourra être remis, et il ne pourra pas être rouvert. Les travaux déjà remis pourront encore être corrigés.',
    'tasg.cancel': 'Annuler le devoir',
    'tasg.cancelSure': 'Annuler ce devoir ? Un devoir annulé ne peut pas être rouvert.',
    'tasg.revTitle': 'Révision après la correction',
    'tasg.revAllow': 'Laisser l’apprenant réviser le travail après votre correction',
    'tasg.revCount': 'Versions autorisées, en comptant la première',
    'tasg.revCountHint': 'Laissé vide, l’apprenant peut réviser aussi souvent qu’il le souhaite.',
    'tasg.revSave': 'Enregistrer la règle de révision',
    'tasg.revHint':
      'La révision rouvre le travail comme brouillon et conserve la version que vous avez corrigée. Après la date limite, un apprenant ne peut réviser que si le travail en retard est accepté.',
    'tasg.workTitle': 'Travaux des apprenants',
    'tasg.workNone': 'Aucun apprenant n’a encore commencé ce travail.',
    'tasg.work': 'Travail : {code}',
    'tasg.handedIn': 'Remis le : {date}',
    'tasg.unscanned':
      'Ces fichiers n’ont pas été analysés à la recherche de logiciels malveillants. Soyez prudent en les ouvrant.',
    'tasg.fileClear': 'Un examen de ce fichier est enregistré',
    'tasg.fileClearOn': 'Un examen de ce fichier a été enregistré le : {date}',
    'tasg.fileConcern': 'Une inquiétude a été notée au sujet de ce fichier',
    'tasg.fileConcernOn': 'Une inquiétude au sujet de ce fichier a été notée le : {date}',
    'tasg.fileNoReview': 'Aucun examen de ce fichier n’est enregistré',
    'tasg.fScore': 'Note, sur un total de {points}',
    'tasg.fFeedback': 'Commentaire, pour cet apprenant et non pour la classe',
    'tasg.mark': 'Corriger et renvoyer',
    'tasg.markHint':
      'Une fois le travail renvoyé, vous ne pouvez plus modifier la correction. Si la révision est autorisée, l’apprenant peut remettre une nouvelle version que vous corrigerez.',
    'tasg.drafting': 'L’apprenant n’a pas encore remis ce travail.',
    'tasg.nMade':
      'Le brouillon est créé. Aucun apprenant ne le voit tant que vous ne l’ouvrez pas.',
    'tasg.nEdited': 'Le brouillon est enregistré.',
    'tasg.nOpened': 'Le devoir est ouvert aux apprenants.',
    'tasg.nClosed': 'Le devoir n’accepte plus de travaux.',
    'tasg.nCancelled': 'Le devoir est annulé.',
    'tasg.nPolicy': 'La règle de révision est enregistrée.',
    'tasg.nMarked': 'La correction est enregistrée et le travail est revenu à l’apprenant.',
    'tasg.eOff':
      'Les devoirs sont désactivés sur ce site en ce moment, un devoir ne peut donc être ni créé ni ouvert. Rien n’a été modifié.',
    'tasg.eClassesOff':
      'Les classes à dates fixes sont désactivées sur ce site en ce moment, un devoir destiné à une classe ne peut donc être ni créé, ni modifié, ni ouvert. Rien n’a été modifié.',
    'tasg.eVersion':
      'Un devoir a besoin d’un cours actif et d’une version publiée de ce cours. Rien n’a été modifié.',
    'tasg.eClassShut':
      'Cette classe n’est pas ouverte, et un devoir destiné à une classe a besoin d’une classe ouverte. Rien n’a été modifié.',
    'tasg.eTitle': 'Donnez un titre au devoir, en {max} caractères au plus.',
    'tasg.eInstructions': 'Limitez ce qui est demandé à l’apprenant à {max} caractères au plus.',
    'tasg.eDays':
      'Les jours sont un nombre entier, un ou plus. Laissez vide s’il n’y a pas de date limite.',
    'tasg.eDueRange':
      'La date limite doit se situer entre le début de la classe et sa fin. Rien n’a été modifié.',
    'tasg.ePastDue':
      'La date limite de ce devoir est passée et le travail en retard est refusé, il ne peut donc pas être ouvert. Rien n’a été modifié.',
    'tasg.ePoints':
      'Les points sont un nombre supérieur à zéro. Laissez vide pour un commentaire sans note.',
    'tasg.eMoved':
      'Ce devoir n’est plus tel que cette page le montrait. Rien n’a été modifié. Rechargez la page.',
    'tasg.eLimit':
      'Les versions autorisées sont un nombre entier, un ou plus. Laissez vide s’il n’y a pas de limite.',
    'tasg.eNotWaiting':
      'Ce travail n’attend plus de correction. Rien n’a été modifié. Rechargez la page.',
    'tasg.eScore':
      'La note est un nombre compris entre zéro et le nombre de points sur lequel le travail est noté.',
    'tasg.eEmptyMark': 'Donnez une note ou écrivez un commentaire avant de le renvoyer.',
    'tasg.eFeedback': 'Limitez le commentaire à {max} caractères au plus.',
    'tasg.eInactive':
      'Votre compte n’est pas actif, vous ne pouvez donc pas corriger de travaux. Rien n’a été modifié.',
  },
  es: {
    'tasg.lede':
      'Trabajo que el estudiante entrega y usted califica, aparte de los cuestionarios. Cada tarea pertenece a una sola versión publicada de este curso.',
    'tasg.unread':
      'Las tareas de este curso no se pudieron leer ahora mismo. No se cambió nada. Vuelva a cargar la página.',
    'tasg.workUnread':
      'Los trabajos entregados no se pudieron leer ahora mismo, así que no se muestra ninguno. Eso no significa que no se haya entregado nada. Vuelva a cargar la página.',
    'tasg.earlierUnread':
      'Las versiones anteriores de este trabajo no se pudieron leer ahora mismo.',
    'tasg.off':
      'Las tareas están desactivadas en este sitio ahora mismo. No se puede crear ni abrir una tarea. Una que esté abierta todavía puede cerrarse o cancelarse, y el trabajo ya entregado todavía puede calificarse.',
    'tasg.newTitle': 'Crear una tarea',
    'tasg.editTitle': 'Cambiar este borrador',
    'tasg.newLede':
      'Se crea como un borrador que ningún estudiante ve. Ábrala cuando esté lista: una vez abierta, su texto, su fecha de entrega y sus puntos ya no pueden cambiarse.',
    'tasg.noPublished':
      'Una tarea necesita una versión publicada, y este curso aún no tiene ninguna.',
    'tasg.fFor': 'Para quién es',
    'tasg.forAll': 'Todos los que estudian esta versión a su ritmo',
    'tasg.fDueAt': 'Fecha de entrega para toda la clase (opcional)',
    'tasg.fDueDays': 'Días que tiene el estudiante desde el día en que se inscribe (opcional)',
    'tasg.fDueHint': 'Si se deja vacío, no hay fecha de entrega.',
    'tasg.fTitle': 'Título de la tarea',
    'tasg.fInstructions': 'Lo que se le pide al estudiante',
    'tasg.fPoints': 'Puntos sobre los que se califica (opcional)',
    'tasg.fPointsHint':
      'Si se deja vacío, el trabajo recibe comentarios escritos y ninguna puntuación.',
    'tasg.fLate': 'Aceptar el trabajo que se entrega después de la fecha de entrega, y calificarlo',
    'tasg.fLateHint':
      'Si no se marca, el trabajo que llega después de la fecha de entrega se rechaza.',
    'tasg.create': 'Crear el borrador',
    'tasg.saveDraft': 'Guardar este borrador',
    'tasg.stopEditing': 'Dejar de cambiarlo',
    'tasg.filesNote':
      'Un estudiante puede entregar un texto y, donde el almacenamiento de archivos esté configurado, archivos. Actualmente los archivos no se analizan en busca de software malicioso.',
    'tasg.none': 'Todavía no hay tareas.',
    'tasg.stDraft': 'Borrador, aún sin abrir',
    'tasg.stOpen': 'Abierta a los estudiantes',
    'tasg.stClosed': 'Cerrada a trabajos nuevos',
    'tasg.stCancelled': 'Tarea cancelada',
    'tasg.dueDays': 'Días desde la inscripción hasta la fecha de entrega: {count}',
    'tasg.lateRefused': 'Se rechaza el trabajo tardío',
    'tasg.revOnce': 'Se califica una vez, sin revisión',
    'tasg.revNoLimit': 'Revisión permitida, sin límite',
    'tasg.revLimit': 'Versiones que un estudiante puede entregar: {count}',
    'tasg.edit': 'Cambiar el borrador',
    'tasg.editShut':
      'Este borrador es para una clase que no está abierta, o las clases con fecha están desactivadas, así que no puede cambiarse ni abrirse. Puede cancelarse.',
    'tasg.open': 'Abrirla a los estudiantes',
    'tasg.close': 'Dejar de recibir trabajos',
    'tasg.closeSure':
      '¿Dejar de recibir trabajos para esta tarea? No podrá entregarse nada más, y no podrá volver a abrirse. El trabajo ya entregado todavía podrá calificarse.',
    'tasg.cancel': 'Cancelar la tarea',
    'tasg.cancelSure': '¿Cancelar esta tarea? Una tarea cancelada no puede volver a abrirse.',
    'tasg.revTitle': 'Revisión después de calificar',
    'tasg.revAllow':
      'Permitir que el estudiante revise el trabajo después de que usted lo califique',
    'tasg.revCount': 'Versiones permitidas, contando la primera',
    'tasg.revCountHint': 'Si se deja vacío, el estudiante puede revisar tantas veces como quiera.',
    'tasg.revSave': 'Guardar la regla de revisión',
    'tasg.revHint':
      'La revisión vuelve a abrir el trabajo como borrador y conserva la versión que usted calificó. Después de la fecha de entrega, un estudiante solo puede revisar si se acepta trabajo tardío.',
    'tasg.workTitle': 'Trabajos de los estudiantes',
    'tasg.workNone': 'Ningún estudiante ha empezado este trabajo todavía.',
    'tasg.work': 'Trabajo: {code}',
    'tasg.handedIn': 'Entregado: {date}',
    'tasg.unscanned':
      'Estos archivos no se han analizado en busca de software malicioso. Tenga cuidado al abrir uno.',
    'tasg.fileClear': 'Hay registrado un examen de este archivo',
    'tasg.fileClearOn': 'Se registró un examen de este archivo: {date}',
    'tasg.fileConcern': 'Se anotó una inquietud sobre este archivo',
    'tasg.fileConcernOn': 'Se anotó una inquietud sobre este archivo: {date}',
    'tasg.fileNoReview': 'No hay registrado ningún examen de este archivo',
    'tasg.fScore': 'Puntuación, sobre un total de {points}',
    'tasg.fFeedback': 'Comentarios, para este estudiante y no para la clase',
    'tasg.mark': 'Calificar y devolver',
    'tasg.markHint':
      'Una vez devuelto, usted no puede cambiar la calificación. Si la revisión está permitida, el estudiante puede entregar una versión nueva para que usted la califique.',
    'tasg.drafting': 'El estudiante todavía no ha entregado esto.',
    'tasg.nMade': 'El borrador está creado. Ningún estudiante lo ve hasta que usted lo abra.',
    'tasg.nEdited': 'El borrador está guardado.',
    'tasg.nOpened': 'La tarea está abierta a los estudiantes.',
    'tasg.nClosed': 'La tarea ya no recibe trabajos.',
    'tasg.nCancelled': 'La tarea está cancelada.',
    'tasg.nPolicy': 'La regla de revisión está guardada.',
    'tasg.nMarked': 'La calificación quedó registrada y el trabajo volvió al estudiante.',
    'tasg.eOff':
      'Las tareas están desactivadas en este sitio ahora mismo, así que no se puede crear ni abrir una. No se cambió nada.',
    'tasg.eClassesOff':
      'Las clases con fecha están desactivadas en este sitio ahora mismo, así que una tarea para una clase no puede crearse, cambiarse ni abrirse. No se cambió nada.',
    'tasg.eVersion':
      'Una tarea necesita un curso activo y una versión publicada de ese curso. No se cambió nada.',
    'tasg.eClassShut':
      'Esa clase no está abierta, y una tarea para una clase necesita una clase abierta. No se cambió nada.',
    'tasg.eTitle': 'Dé un título a la tarea, con un máximo de {max} caracteres.',
    'tasg.eInstructions':
      'Mantenga lo que se le pide al estudiante en un máximo de {max} caracteres.',
    'tasg.eDays':
      'Los días son un número entero, uno o más. Déjelo vacío si no hay fecha de entrega.',
    'tasg.eDueRange':
      'La fecha de entrega tiene que estar entre el inicio de la clase y su final. No se cambió nada.',
    'tasg.ePastDue':
      'La fecha de entrega de esta tarea ya pasó y el trabajo tardío se rechaza, así que no puede abrirse. No se cambió nada.',
    'tasg.ePoints':
      'Los puntos son un número mayor que cero. Déjelo vacío para comentarios sin puntuación.',
    'tasg.eMoved':
      'Esta tarea ya no está como la mostraba esta página. No se cambió nada. Vuelva a cargar la página.',
    'tasg.eLimit':
      'Las versiones permitidas son un número entero, uno o más. Déjelo vacío si no hay límite.',
    'tasg.eNotWaiting':
      'Este trabajo ya no está en espera de calificación. No se cambió nada. Vuelva a cargar la página.',
    'tasg.eScore':
      'La puntuación es un número desde cero hasta los puntos sobre los que se califica el trabajo.',
    'tasg.eEmptyMark': 'Dé una puntuación o escriba comentarios antes de devolverlo.',
    'tasg.eFeedback': 'Mantenga los comentarios en un máximo de {max} caracteres.',
    'tasg.eInactive':
      'Su cuenta no está activa, así que no puede calificar trabajos. No se cambió nada.',
  },
  pt: {
    'tasg.lede':
      'Trabalho que o aprendente entrega e que o professor corrige, à parte dos questionários. Cada tarefa pertence a uma única versão publicada deste curso.',
    'tasg.unread':
      'Não foi possível ler agora as tarefas deste curso. Nada foi alterado. Volte a carregar a página.',
    'tasg.workUnread':
      'Não foi possível ler agora os trabalhos entregues, por isso nenhum é mostrado. Isso não quer dizer que nada tenha sido entregue. Volte a carregar a página.',
    'tasg.earlierUnread': 'Não foi possível ler agora as versões anteriores deste trabalho.',
    'tasg.off':
      'As tarefas estão desligadas neste site neste momento. Não é possível criar nem abrir uma tarefa. Uma tarefa aberta ainda pode ser fechada ou cancelada, e o trabalho já entregue ainda pode ser corrigido.',
    'tasg.newTitle': 'Criar uma tarefa',
    'tasg.editTitle': 'Alterar este rascunho',
    'tasg.newLede':
      'É criada como um rascunho que nenhum aprendente vê. Abra-a quando estiver pronta: depois de aberta, o texto, o prazo e os pontos já não podem ser alterados.',
    'tasg.noPublished':
      'Uma tarefa precisa de uma versão publicada, e este curso ainda não tem nenhuma.',
    'tasg.fFor': 'Para quem é',
    'tasg.forAll': 'Todos os que estudam esta versão ao seu ritmo',
    'tasg.fDueAt': 'Prazo para toda a turma (opcional)',
    'tasg.fDueDays': 'Dias que o aprendente tem a partir do dia em que se inscreve (opcional)',
    'tasg.fDueHint': 'Se ficar vazio, não há prazo.',
    'tasg.fTitle': 'Título da tarefa',
    'tasg.fInstructions': 'O que se pede ao aprendente',
    'tasg.fPoints': 'Pontos sobre os quais é corrigida (opcional)',
    'tasg.fPointsHint': 'Se ficar vazio, o trabalho recebe comentários escritos e nenhuma nota.',
    'tasg.fLate': 'Aceitar o trabalho entregue depois do prazo, e corrigi-lo',
    'tasg.fLateHint': 'Se não for assinalado, o trabalho que chega depois do prazo é recusado.',
    'tasg.create': 'Criar o rascunho',
    'tasg.saveDraft': 'Guardar este rascunho',
    'tasg.stopEditing': 'Parar de o alterar',
    'tasg.filesNote':
      'Um aprendente pode entregar um texto e, onde o armazenamento de ficheiros estiver configurado, ficheiros. De momento os ficheiros não são analisados à procura de software malicioso.',
    'tasg.none': 'Ainda não há tarefas.',
    'tasg.stDraft': 'Rascunho, ainda não aberto',
    'tasg.stOpen': 'Aberta aos aprendentes',
    'tasg.stClosed': 'Fechada a novos trabalhos',
    'tasg.stCancelled': 'Tarefa cancelada',
    'tasg.dueDays': 'Dias desde a inscrição até ao prazo: {count}',
    'tasg.lateRefused': 'Trabalho atrasado recusado',
    'tasg.revOnce': 'Corrigido uma só vez, sem revisão',
    'tasg.revNoLimit': 'Revisão permitida, sem limite',
    'tasg.revLimit': 'Versões que um aprendente pode entregar: {count}',
    'tasg.edit': 'Alterar o rascunho',
    'tasg.editShut':
      'Este rascunho é para uma turma que não está aberta, ou as turmas com datas estão desligadas, por isso não pode ser alterado nem aberto. Pode ser cancelado.',
    'tasg.open': 'Abri-la aos aprendentes',
    'tasg.close': 'Deixar de receber trabalhos',
    'tasg.closeSure':
      'Deixar de receber trabalhos para esta tarefa? Nada mais poderá ser entregue, e ela não poderá voltar a ser aberta. O trabalho já entregue ainda poderá ser corrigido.',
    'tasg.cancel': 'Cancelar a tarefa',
    'tasg.cancelSure': 'Cancelar esta tarefa? Uma tarefa cancelada não pode voltar a ser aberta.',
    'tasg.revTitle': 'Revisão depois da correção',
    'tasg.revAllow': 'Permitir que o aprendente reveja o trabalho depois de o corrigir',
    'tasg.revCount': 'Versões permitidas, contando com a primeira',
    'tasg.revCountHint': 'Se ficar vazio, o aprendente pode rever as vezes que quiser.',
    'tasg.revSave': 'Guardar a regra de revisão',
    'tasg.revHint':
      'A revisão volta a abrir o trabalho como rascunho e conserva a versão que corrigiu. Depois do prazo, um aprendente só pode rever se o trabalho atrasado for aceite.',
    'tasg.workTitle': 'Trabalhos dos aprendentes',
    'tasg.workNone': 'Nenhum aprendente começou ainda este trabalho.',
    'tasg.work': 'Trabalho: {code}',
    'tasg.handedIn': 'Entregue: {date}',
    'tasg.unscanned':
      'Estes ficheiros não foram analisados à procura de software malicioso. Tenha cuidado ao abrir algum.',
    'tasg.fileClear': 'Está registada uma análise deste ficheiro',
    'tasg.fileClearOn': 'Foi registada uma análise deste ficheiro: {date}',
    'tasg.fileConcern': 'Foi anotada uma preocupação sobre este ficheiro',
    'tasg.fileConcernOn': 'Foi anotada uma preocupação sobre este ficheiro: {date}',
    'tasg.fileNoReview': 'Não está registada nenhuma análise deste ficheiro',
    'tasg.fScore': 'Nota, num total de {points}',
    'tasg.fFeedback': 'Comentários, para este aprendente e não para a turma',
    'tasg.mark': 'Corrigir e devolver',
    'tasg.markHint':
      'Depois de devolvido, não pode alterar a correção. Se a revisão for permitida, o aprendente pode entregar uma versão nova para ser corrigida por si.',
    'tasg.drafting': 'O aprendente ainda não entregou isto.',
    'tasg.nMade': 'O rascunho está criado. Nenhum aprendente o vê até o abrir.',
    'tasg.nEdited': 'O rascunho está guardado.',
    'tasg.nOpened': 'A tarefa está aberta aos aprendentes.',
    'tasg.nClosed': 'A tarefa já não recebe trabalhos.',
    'tasg.nCancelled': 'A tarefa está cancelada.',
    'tasg.nPolicy': 'A regra de revisão está guardada.',
    'tasg.nMarked': 'A correção ficou registada e o trabalho voltou para o aprendente.',
    'tasg.eOff':
      'As tarefas estão desligadas neste site neste momento, por isso não é possível criar nem abrir uma. Nada foi alterado.',
    'tasg.eClassesOff':
      'As turmas com datas estão desligadas neste site neste momento, por isso não é possível criar, alterar nem abrir uma tarefa para uma turma. Nada foi alterado.',
    'tasg.eVersion':
      'Uma tarefa precisa de um curso ativo e de uma versão publicada desse curso. Nada foi alterado.',
    'tasg.eClassShut':
      'Essa turma não está aberta, e uma tarefa para uma turma precisa de uma turma aberta. Nada foi alterado.',
    'tasg.eTitle': 'Dê um título à tarefa, com {max} caracteres no máximo.',
    'tasg.eInstructions': 'Mantenha o que se pede ao aprendente em {max} caracteres no máximo.',
    'tasg.eDays': 'Os dias são um número inteiro, um ou mais. Deixe vazio se não houver prazo.',
    'tasg.eDueRange':
      'O prazo tem de ficar entre o início da turma e o seu fim. Nada foi alterado.',
    'tasg.ePastDue':
      'O prazo desta tarefa já passou e o trabalho atrasado é recusado, por isso ela não pode ser aberta. Nada foi alterado.',
    'tasg.ePoints':
      'Os pontos são um número maior do que zero. Deixe vazio para comentários sem nota.',
    'tasg.eMoved':
      'Esta tarefa já não está como esta página a mostrava. Nada foi alterado. Volte a carregar a página.',
    'tasg.eLimit':
      'As versões permitidas são um número inteiro, um ou mais. Deixe vazio se não houver limite.',
    'tasg.eNotWaiting':
      'Este trabalho já não está a aguardar correção. Nada foi alterado. Volte a carregar a página.',
    'tasg.eScore':
      'A nota é um número de zero até aos pontos sobre os quais o trabalho é corrigido.',
    'tasg.eEmptyMark': 'Dê uma nota ou escreva comentários antes de o devolver.',
    'tasg.eFeedback': 'Mantenha os comentários em {max} caracteres no máximo.',
    'tasg.eInactive':
      'A sua conta não está ativa, por isso não pode corrigir trabalhos. Nada foi alterado.',
  },
  sw: {
    'tasg.lede':
      'Kazi ambayo mwanafunzi huwasilisha na wewe husahihisha, mbali na majaribio. Kila zoezi ni la toleo moja lililochapishwa la kozi hii.',
    'tasg.unread':
      'Mazoezi ya kozi hii hayakuweza kusomwa kwa sasa. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tasg.workUnread':
      'Kazi zilizowasilishwa hazikuweza kusomwa kwa sasa, kwa hiyo hakuna inayoonyeshwa. Hiyo haimaanishi kwamba hakuna kilichowasilishwa. Pakia ukurasa upya.',
    'tasg.earlierUnread': 'Matoleo ya awali ya kazi hii hayakuweza kusomwa kwa sasa.',
    'tasg.off':
      'Mazoezi yamezimwa kwenye tovuti hii kwa sasa. Zoezi haliwezi kuundwa wala kufunguliwa. Lililo wazi bado linaweza kufungwa au kughairiwa, na kazi iliyowasilishwa bado inaweza kusahihishwa.',
    'tasg.newTitle': 'Unda zoezi',
    'tasg.editTitle': 'Badilisha rasimu hii',
    'tasg.newLede':
      'Linaundwa kama rasimu ambayo hakuna mwanafunzi anayeiona. Lifungue likiwa tayari: likishafunguliwa, maneno yake, muda wake wa mwisho na pointi zake haviwezi kubadilishwa tena.',
    'tasg.noPublished': 'Zoezi linahitaji toleo lililochapishwa, na kozi hii bado haina.',
    'tasg.fFor': 'Ni kwa ajili ya nani',
    'tasg.forAll': 'Kila anayesoma toleo hili kwa kasi yake mwenyewe',
    'tasg.fDueAt': 'Muda wa mwisho kwa darasa zima (si lazima)',
    'tasg.fDueDays': 'Siku ambazo mwanafunzi anazo tangu siku anayojiandikisha (si lazima)',
    'tasg.fDueHint': 'Likiachwa tupu, hakuna muda wa mwisho.',
    'tasg.fTitle': 'Kichwa cha zoezi',
    'tasg.fInstructions': 'Mwanafunzi anachoombwa kufanya',
    'tasg.fPoints': 'Pointi ambazo kazi husahihishwa kati yake (si lazima)',
    'tasg.fPointsHint': 'Likiachwa tupu, kazi hupata maoni yaliyoandikwa bila alama.',
    'tasg.fLate': 'Pokea kazi inayowasilishwa baada ya muda wa mwisho, na uisahihishe',
    'tasg.fLateHint': 'Lisipowekwa tiki, kazi inayofika baada ya muda wa mwisho hukataliwa.',
    'tasg.create': 'Unda rasimu',
    'tasg.saveDraft': 'Hifadhi rasimu hii',
    'tasg.stopEditing': 'Acha kuibadilisha',
    'tasg.filesNote':
      'Mwanafunzi anaweza kuwasilisha maandishi na, pale hifadhi ya faili ilipowekwa, faili. Kwa sasa faili hazikaguliwi kwa programu hasidi.',
    'tasg.none': 'Bado hakuna mazoezi.',
    'tasg.stDraft': 'Rasimu, bado haijafunguliwa',
    'tasg.stOpen': 'Wazi kwa wanafunzi',
    'tasg.stClosed': 'Limefungwa kwa kazi mpya',
    'tasg.stCancelled': 'Zoezi limeghairiwa',
    'tasg.dueDays': 'Siku kutoka kujiandikisha hadi muda wa mwisho: {count}',
    'tasg.lateRefused': 'Kazi iliyochelewa inakataliwa',
    'tasg.revOnce': 'Husahihishwa mara moja, bila marekebisho',
    'tasg.revNoLimit': 'Marekebisho yanaruhusiwa, bila kikomo',
    'tasg.revLimit': 'Matoleo ambayo mwanafunzi anaweza kuwasilisha: {count}',
    'tasg.edit': 'Badilisha rasimu',
    'tasg.editShut':
      'Rasimu hii ni ya darasa lisilo wazi, au madarasa yenye tarehe yamezimwa, kwa hiyo haiwezi kubadilishwa wala kufunguliwa. Inaweza kughairiwa.',
    'tasg.open': 'Lifungue kwa wanafunzi',
    'tasg.close': 'Acha kupokea kazi',
    'tasg.closeSure':
      'Uache kupokea kazi za zoezi hili? Hakuna kingine kitakachoweza kuwasilishwa, na haliwezi kufunguliwa tena. Kazi iliyokwisha kuwasilishwa bado inaweza kusahihishwa.',
    'tasg.cancel': 'Ghairi zoezi',
    'tasg.cancelSure': 'Ughairi zoezi hili? Zoezi lililoghairiwa haliwezi kufunguliwa tena.',
    'tasg.revTitle': 'Marekebisho baada ya kusahihishwa',
    'tasg.revAllow': 'Mruhusu mwanafunzi kurekebisha kazi baada ya wewe kuisahihisha',
    'tasg.revCount': 'Matoleo yanayoruhusiwa, pamoja na la kwanza',
    'tasg.revCountHint': 'Likiachwa tupu, mwanafunzi anaweza kurekebisha mara nyingi apendavyo.',
    'tasg.revSave': 'Hifadhi kanuni ya marekebisho',
    'tasg.revHint':
      'Kurekebisha hufungua kazi tena kama rasimu na huhifadhi toleo ulilosahihisha. Baada ya muda wa mwisho mwanafunzi anaweza kurekebisha tu ikiwa kazi iliyochelewa inakubaliwa.',
    'tasg.workTitle': 'Kazi za wanafunzi',
    'tasg.workNone': 'Bado hakuna mwanafunzi aliyeanza kazi hii.',
    'tasg.work': 'Kazi: {code}',
    'tasg.handedIn': 'Imewasilishwa: {date}',
    'tasg.unscanned':
      'Faili hizi hazijakaguliwa kwa programu hasidi. Kuwa mwangalifu unapofungua yoyote.',
    'tasg.fileClear': 'Ukaguzi wa faili hii umerekodiwa',
    'tasg.fileClearOn': 'Ukaguzi wa faili hii ulirekodiwa: {date}',
    'tasg.fileConcern': 'Wasiwasi kuhusu faili hii uliandikwa',
    'tasg.fileConcernOn': 'Wasiwasi kuhusu faili hii uliandikwa: {date}',
    'tasg.fileNoReview': 'Hakuna ukaguzi wa faili hii uliorekodiwa',
    'tasg.fScore': 'Alama, kati ya pointi {points}',
    'tasg.fFeedback': 'Maoni, kwa mwanafunzi huyu na si kwa darasa',
    'tasg.mark': 'Sahihisha na uirudishe',
    'tasg.markHint':
      'Ikisharudishwa huwezi kubadilisha usahihishaji. Ikiwa marekebisho yanaruhusiwa, mwanafunzi anaweza kuwasilisha toleo jipya ili ulisahihishe.',
    'tasg.drafting': 'Mwanafunzi bado hajawasilisha kazi hii.',
    'tasg.nMade': 'Rasimu imeundwa. Hakuna mwanafunzi anayeiona hadi uifungue.',
    'tasg.nEdited': 'Rasimu imehifadhiwa.',
    'tasg.nOpened': 'Zoezi liko wazi kwa wanafunzi.',
    'tasg.nClosed': 'Zoezi halipokei kazi tena.',
    'tasg.nCancelled': 'Zoezi limeghairiwa.',
    'tasg.nPolicy': 'Kanuni ya marekebisho imehifadhiwa.',
    'tasg.nMarked': 'Usahihishaji umerekodiwa na kazi imerudi kwa mwanafunzi.',
    'tasg.eOff':
      'Mazoezi yamezimwa kwenye tovuti hii kwa sasa, kwa hiyo zoezi haliwezi kuundwa wala kufunguliwa. Hakuna kilichobadilishwa.',
    'tasg.eClassesOff':
      'Madarasa yenye tarehe yamezimwa kwenye tovuti hii kwa sasa, kwa hiyo zoezi la darasa haliwezi kuundwa, kubadilishwa wala kufunguliwa. Hakuna kilichobadilishwa.',
    'tasg.eVersion':
      'Zoezi linahitaji kozi iliyo hai na toleo lake lililochapishwa. Hakuna kilichobadilishwa.',
    'tasg.eClassShut':
      'Darasa hilo haliko wazi, na zoezi la darasa linahitaji darasa lililo wazi. Hakuna kilichobadilishwa.',
    'tasg.eTitle': 'Lipe zoezi kichwa, kwa herufi zisizozidi {max}.',
    'tasg.eInstructions':
      'Weka kile mwanafunzi anachoombwa kufanya katika herufi zisizozidi {max}.',
    'tasg.eDays': 'Siku ni namba kamili, moja au zaidi. Acha tupu ikiwa hakuna muda wa mwisho.',
    'tasg.eDueRange':
      'Muda wa mwisho lazima uwe kati ya mwanzo wa darasa na mwisho wake. Hakuna kilichobadilishwa.',
    'tasg.ePastDue':
      'Muda wa mwisho wa zoezi hili umepita na kazi iliyochelewa inakataliwa, kwa hiyo haliwezi kufunguliwa. Hakuna kilichobadilishwa.',
    'tasg.ePoints': 'Pointi ni namba iliyo kubwa kuliko sifuri. Acha tupu kwa maoni bila alama.',
    'tasg.eMoved':
      'Zoezi hili haliko tena kama ukurasa huu ulivyolionyesha. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tasg.eLimit':
      'Matoleo yanayoruhusiwa ni namba kamili, moja au zaidi. Acha tupu ikiwa hakuna kikomo.',
    'tasg.eNotWaiting':
      'Kazi hii haisubiri tena kusahihishwa. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tasg.eScore': 'Alama ni namba kuanzia sifuri hadi pointi ambazo kazi husahihishwa kati yake.',
    'tasg.eEmptyMark': 'Toa alama au andika maoni kabla ya kuirudisha.',
    'tasg.eFeedback': 'Weka maoni katika herufi zisizozidi {max}.',
    'tasg.eInactive':
      'Akaunti yako haiko hai, kwa hiyo huwezi kusahihisha kazi. Hakuna kilichobadilishwa.',
  },
  af: {
    'tasg.lede':
      'Werk wat ’n leerder indien en wat jy nasien, afgesien van die vasvrae. Elke opdrag behoort aan een gepubliseerde weergawe van hierdie kursus.',
    'tasg.unread':
      'Die opdragte van hierdie kursus kon nie nou gelees word nie. Niks is verander nie. Laai die bladsy weer.',
    'tasg.workUnread':
      'Die werk wat ingedien is, kon nie nou gelees word nie, dus word niks daarvan gewys nie. Dit beteken nie dat niks ingedien is nie. Laai die bladsy weer.',
    'tasg.earlierUnread': 'Die vorige weergawes van hierdie werk kon nie nou gelees word nie.',
    'tasg.off':
      'Opdragte is tans op hierdie werf afgeskakel. ’n Opdrag kan nie gemaak of oopgemaak word nie. Een wat oop is, kan steeds gesluit of gekanselleer word, en werk wat ingedien is, kan steeds nagesien word.',
    'tasg.newTitle': 'Maak ’n opdrag',
    'tasg.editTitle': 'Verander hierdie konsep',
    'tasg.newLede':
      'Dit word gemaak as ’n konsep wat geen leerder sien nie. Maak dit oop wanneer dit gereed is: sodra dit oop is, kan die bewoording, die sperdatum en die punte nie meer verander word nie.',
    'tasg.noPublished':
      '’n Opdrag het ’n gepubliseerde weergawe nodig, en hierdie kursus het nog nie een nie.',
    'tasg.fFor': 'Vir wie dit is',
    'tasg.forAll': 'Almal wat hierdie weergawe teen hul eie pas bestudeer',
    'tasg.fDueAt': 'Sperdatum vir die hele klas (opsioneel)',
    'tasg.fDueDays': 'Dae wat ’n leerder het van die dag van inskrywing af (opsioneel)',
    'tasg.fDueHint': 'As dit leeg gelaat word, is daar geen sperdatum nie.',
    'tasg.fTitle': 'Titel van die opdrag',
    'tasg.fInstructions': 'Wat die leerder gevra word om te doen',
    'tasg.fPoints': 'Punte waaruit dit nagesien word (opsioneel)',
    'tasg.fPointsHint':
      'As dit leeg gelaat word, kry die werk geskrewe terugvoer en geen punt nie.',
    'tasg.fLate': 'Aanvaar werk wat ná die sperdatum ingedien word, en sien dit na',
    'tasg.fLateHint': 'As dit nie gemerk is nie, word werk wat ná die sperdatum kom, geweier.',
    'tasg.create': 'Maak die konsep',
    'tasg.saveDraft': 'Stoor hierdie konsep',
    'tasg.stopEditing': 'Hou op om dit te verander',
    'tasg.filesNote':
      '’n Leerder kan skryfwerk indien en, waar lêerberging opgestel is, lêers. Lêers word tans nie vir wanware geskandeer nie.',
    'tasg.none': 'Nog geen opdragte nie.',
    'tasg.stDraft': 'Konsep, nog nie oop nie',
    'tasg.stOpen': 'Oop vir leerders',
    'tasg.stClosed': 'Gesluit vir nuwe werk',
    'tasg.stCancelled': 'Opdrag gekanselleer',
    'tasg.dueDays': 'Dae van inskrywing tot die sperdatum: {count}',
    'tasg.lateRefused': 'Laat werk word geweier',
    'tasg.revOnce': 'Een keer nagesien, sonder hersiening',
    'tasg.revNoLimit': 'Hersiening toegelaat, sonder limiet',
    'tasg.revLimit': 'Weergawes wat ’n leerder mag indien: {count}',
    'tasg.edit': 'Verander die konsep',
    'tasg.editShut':
      'Hierdie konsep is vir ’n klas wat nie oop is nie, of klasse met datums is afgeskakel, dus kan dit nie verander of oopgemaak word nie. Dit kan gekanselleer word.',
    'tasg.open': 'Maak dit oop vir leerders',
    'tasg.close': 'Hou op om werk te ontvang',
    'tasg.closeSure':
      'Hou op om werk vir hierdie opdrag te ontvang? Niks kan daarna meer ingedien word nie, en dit kan nie weer oopgemaak word nie. Werk wat reeds ingedien is, kan steeds nagesien word.',
    'tasg.cancel': 'Kanselleer die opdrag',
    'tasg.cancelSure':
      'Kanselleer hierdie opdrag? ’n Gekanselleerde opdrag kan nie weer oopgemaak word nie.',
    'tasg.revTitle': 'Hersiening ná die nasien',
    'tasg.revAllow': 'Laat ’n leerder die werk hersien nadat jy dit nagesien het',
    'tasg.revCount': 'Weergawes toegelaat, die eerste ingesluit',
    'tasg.revCountHint':
      'As dit leeg gelaat word, mag ’n leerder so dikwels hersien as wat hy wil.',
    'tasg.revSave': 'Stoor die reël vir hersiening',
    'tasg.revHint':
      'Hersiening maak die werk weer as ’n konsep oop en hou die weergawe wat jy nagesien het. Ná die sperdatum kan ’n leerder net hersien as laat werk aanvaar word.',
    'tasg.workTitle': 'Werk van leerders',
    'tasg.workNone': 'Geen leerder het nog met hierdie werk begin nie.',
    'tasg.work': 'Werkstuk: {code}',
    'tasg.handedIn': 'Ingedien op: {date}',
    'tasg.unscanned':
      'Hierdie lêers is nie vir wanware geskandeer nie. Wees versigtig wanneer jy een oopmaak.',
    'tasg.fileClear': '’n Beoordeling van hierdie lêer is aangeteken',
    'tasg.fileClearOn': '’n Beoordeling van hierdie lêer is aangeteken op: {date}',
    'tasg.fileConcern': '’n Kommer oor hierdie lêer is aangeteken',
    'tasg.fileConcernOn': '’n Kommer oor hierdie lêer is aangeteken op: {date}',
    'tasg.fileNoReview': 'Geen beoordeling van hierdie lêer is aangeteken nie',
    'tasg.fScore': 'Punt, uit ’n totaal van {points}',
    'tasg.fFeedback': 'Terugvoer, vir hierdie leerder en nie vir die klas nie',
    'tasg.mark': 'Sien dit na en stuur dit terug',
    'tasg.markHint':
      'Sodra dit teruggestuur is, kan jy nie die nasien verander nie. As hersiening toegelaat word, kan die leerder ’n nuwe weergawe indien wat jy kan nasien.',
    'tasg.drafting': 'Die leerder het dit nog nie ingedien nie.',
    'tasg.nMade': 'Die konsep is gemaak. Geen leerder sien dit totdat jy dit oopmaak nie.',
    'tasg.nEdited': 'Die konsep is gestoor.',
    'tasg.nOpened': 'Die opdrag is oop vir leerders.',
    'tasg.nClosed': 'Die opdrag ontvang nie meer werk nie.',
    'tasg.nCancelled': 'Die opdrag is gekanselleer.',
    'tasg.nPolicy': 'Die reël vir hersiening is gestoor.',
    'tasg.nMarked': 'Die nasien is aangeteken en die werk is terug by die leerder.',
    'tasg.eOff':
      'Opdragte is tans op hierdie werf afgeskakel, dus kan een nie gemaak of oopgemaak word nie. Niks is verander nie.',
    'tasg.eClassesOff':
      'Klasse met datums is tans op hierdie werf afgeskakel, dus kan ’n opdrag vir ’n klas nie gemaak, verander of oopgemaak word nie. Niks is verander nie.',
    'tasg.eVersion':
      '’n Opdrag het ’n aktiewe kursus en ’n gepubliseerde weergawe daarvan nodig. Niks is verander nie.',
    'tasg.eClassShut':
      'Daardie klas is nie oop nie, en ’n opdrag vir ’n klas het ’n oop klas nodig. Niks is verander nie.',
    'tasg.eTitle': 'Gee die opdrag ’n titel, in hoogstens {max} karakters.',
    'tasg.eInstructions': 'Hou wat die leerder gevra word om te doen by hoogstens {max} karakters.',
    'tasg.eDays': 'Dae is ’n heelgetal, een of meer. Laat dit leeg as daar geen sperdatum is nie.',
    'tasg.eDueRange':
      'Die sperdatum moet tussen die begin van die klas en die einde daarvan val. Niks is verander nie.',
    'tasg.ePastDue':
      'Die sperdatum van hierdie opdrag is verby en laat werk word geweier, dus kan dit nie oopgemaak word nie. Niks is verander nie.',
    'tasg.ePoints': 'Punte is ’n getal groter as nul. Laat dit leeg vir terugvoer sonder ’n punt.',
    'tasg.eMoved':
      'Hierdie opdrag is nie meer soos hierdie bladsy dit gewys het nie. Niks is verander nie. Laai die bladsy weer.',
    'tasg.eLimit':
      'Weergawes toegelaat is ’n heelgetal, een of meer. Laat dit leeg as daar geen limiet is nie.',
    'tasg.eNotWaiting':
      'Hierdie werk wag nie meer om nagesien te word nie. Niks is verander nie. Laai die bladsy weer.',
    'tasg.eScore': 'Die punt is ’n getal van nul tot by die punte waaruit die werk nagesien word.',
    'tasg.eEmptyMark': 'Gee ’n punt of skryf terugvoer voordat jy dit terugstuur.',
    'tasg.eFeedback': 'Hou die terugvoer by hoogstens {max} karakters.',
    'tasg.eInactive':
      'Jou rekening is nie aktief nie, dus kan jy nie werk nasien nie. Niks is verander nie.',
  },
  'zh-hans': {
    'tasg.lede': '学习者交上来、由你批改的作业，不包括小测验。每份作业都属于本课程的一个已发布版本。',
    'tasg.unread': '本课程的作业暂时读取不到。没有任何更改。请重新加载页面。',
    'tasg.workUnread': '交上来的作业暂时读取不到，所以一份也没有显示。这并不表示没有人交作业。请重新加载页面。',
    'tasg.earlierUnread': '这份作业之前的各版暂时读取不到。',
    'tasg.off': '本站目前关闭了作业功能。不能创建或开放作业。已开放的作业仍然可以关闭或取消，已交上来的作业仍然可以批改。',
    'tasg.newTitle': '创建作业',
    'tasg.editTitle': '修改这份草稿',
    'tasg.newLede': '作业创建后是草稿，学习者都看不到。准备好了再开放：一旦开放，它的内容、截止时间和总分就不能再改。',
    'tasg.noPublished': '作业需要一个已发布的版本，而本课程还没有。',
    'tasg.fFor': '布置给谁',
    'tasg.forAll': '所有按自己的进度学习这个版本的人',
    'tasg.fDueAt': '全班的截止时间（可选）',
    'tasg.fDueDays': '学习者从报名那天起可用的天数（可选）',
    'tasg.fDueHint': '留空表示没有截止时间。',
    'tasg.fTitle': '作业标题',
    'tasg.fInstructions': '要求学习者做什么',
    'tasg.fPoints': '批改时的总分（可选）',
    'tasg.fPointsHint': '留空表示这份作业只有文字反馈，没有得分。',
    'tasg.fLate': '接受截止时间之后交上来的作业，并予以批改',
    'tasg.fLateHint': '不勾选时，截止时间之后交来的作业会被拒收。',
    'tasg.create': '创建草稿',
    'tasg.saveDraft': '保存这份草稿',
    'tasg.stopEditing': '停止修改',
    'tasg.filesNote': '学习者可以交文字，在已配置文件存储的地方还可以交文件。目前不会对文件进行恶意软件扫描。',
    'tasg.none': '还没有作业。',
    'tasg.stDraft': '草稿，尚未开放',
    'tasg.stOpen': '已向学习者开放',
    'tasg.stClosed': '不再接收新作业',
    'tasg.stCancelled': '作业已取消',
    'tasg.dueDays': '从报名到截止时间的天数：{count}',
    'tasg.lateRefused': '拒收迟交',
    'tasg.revOnce': '只批改一次，不允许修改',
    'tasg.revNoLimit': '允许修改，没有上限',
    'tasg.revLimit': '学习者可以交的版数：{count}',
    'tasg.edit': '修改草稿',
    'tasg.editShut': '这份草稿是布置给一个未开放的班级的，或者定期班级已关闭，所以不能修改或开放。可以取消它。',
    'tasg.open': '向学习者开放',
    'tasg.close': '停止接收作业',
    'tasg.closeSure': '要停止接收这份作业吗？之后不能再交任何东西，也不能重新开放。已经交上来的作业仍然可以批改。',
    'tasg.cancel': '取消作业',
    'tasg.cancelSure': '要取消这份作业吗？已取消的作业不能重新开放。',
    'tasg.revTitle': '批改后的修改',
    'tasg.revAllow': '允许学习者在你批改之后修改作业',
    'tasg.revCount': '允许的版数，包括第一版',
    'tasg.revCountHint': '留空表示学习者想修改多少次都可以。',
    'tasg.revSave': '保存修改规则',
    'tasg.revHint': '修改会把作业重新作为草稿打开，并保留你批改过的那一版。截止时间之后，只有在接受迟交的情况下学习者才能修改。',
    'tasg.workTitle': '学习者交的作业',
    'tasg.workNone': '还没有学习者开始做这份作业。',
    'tasg.work': '作业编号：{code}',
    'tasg.handedIn': '提交时间：{date}',
    'tasg.unscanned': '这些文件尚未经过恶意软件扫描。打开时请小心。',
    'tasg.fileClear': '已记录对此文件的审查',
    'tasg.fileClearOn': '已记录对此文件的审查：{date}',
    'tasg.fileConcern': '有人对此文件提出了疑虑',
    'tasg.fileConcernOn': '对此文件的疑虑记录于：{date}',
    'tasg.fileNoReview': '没有对此文件的审查记录',
    'tasg.fScore': '得分，总分为 {points}',
    'tasg.fFeedback': '反馈，只给这位学习者，不给全班',
    'tasg.mark': '批改并发回',
    'tasg.markHint': '发回之后你就不能更改批改结果。如果允许修改，学习者可以交一份新版本让你批改。',
    'tasg.drafting': '学习者还没有交这份作业。',
    'tasg.nMade': '草稿已创建。在你开放之前，学习者都看不到它。',
    'tasg.nEdited': '草稿已保存。',
    'tasg.nOpened': '作业已向学习者开放。',
    'tasg.nClosed': '作业不再接收提交。',
    'tasg.nCancelled': '作业已取消。',
    'tasg.nPolicy': '修改规则已保存。',
    'tasg.nMarked': '批改结果已记录，作业已回到学习者手中。',
    'tasg.eOff': '本站目前关闭了作业功能，所以不能创建或开放作业。没有任何更改。',
    'tasg.eClassesOff': '本站目前关闭了定期班级，所以不能创建、修改或开放布置给班级的作业。没有任何更改。',
    'tasg.eVersion': '作业需要一门有效的课程和它的一个已发布版本。没有任何更改。',
    'tasg.eClassShut': '那个班级没有开放，而布置给班级的作业需要一个开放的班级。没有任何更改。',
    'tasg.eTitle': '请给作业起个标题，最多 {max} 个字符。',
    'tasg.eInstructions': '请把对学习者的要求控制在 {max} 个字符以内。',
    'tasg.eDays': '天数是一个整数，至少为一。没有截止时间就留空。',
    'tasg.eDueRange': '截止时间必须在班级的开始和结束之间。没有任何更改。',
    'tasg.ePastDue': '这份作业的截止时间已过，而且拒收迟交，所以不能开放。没有任何更改。',
    'tasg.ePoints': '总分是一个大于零的数。只给反馈不给分就留空。',
    'tasg.eMoved': '这份作业已经不是本页显示的样子了。没有任何更改。请重新加载页面。',
    'tasg.eLimit': '允许的版数是一个整数，至少为一。没有上限就留空。',
    'tasg.eNotWaiting': '这份作业已经不在等待批改了。没有任何更改。请重新加载页面。',
    'tasg.eScore': '得分是一个从零到这份作业总分之间的数。',
    'tasg.eEmptyMark': '发回之前请先给分或写下反馈。',
    'tasg.eFeedback': '请把反馈控制在 {max} 个字符以内。',
    'tasg.eInactive': '你的账号不在有效状态，所以不能批改作业。没有任何更改。',
  },
  'zh-hant': {
    'tasg.lede': '學習者交上來、由你批改的作業，不包括小測驗。每份作業都屬於本課程的一個已發布版本。',
    'tasg.unread': '本課程的作業暫時讀取不到。沒有任何變更。請重新載入頁面。',
    'tasg.workUnread': '交上來的作業暫時讀取不到，所以一份也沒有顯示。這並不表示沒有人交作業。請重新載入頁面。',
    'tasg.earlierUnread': '這份作業之前的各版暫時讀取不到。',
    'tasg.off': '本站目前關閉了作業功能。不能建立或開放作業。已開放的作業仍然可以關閉或取消，已交上來的作業仍然可以批改。',
    'tasg.newTitle': '建立作業',
    'tasg.editTitle': '修改這份草稿',
    'tasg.newLede': '作業建立後是草稿，學習者都看不到。準備好了再開放：一旦開放，它的內容、截止時間和總分就不能再改。',
    'tasg.noPublished': '作業需要一個已發布的版本，而本課程還沒有。',
    'tasg.fFor': '指派給誰',
    'tasg.forAll': '所有按自己的進度學習這個版本的人',
    'tasg.fDueAt': '全班的截止時間（選填）',
    'tasg.fDueDays': '學習者從報名那天起可用的天數（選填）',
    'tasg.fDueHint': '留空表示沒有截止時間。',
    'tasg.fTitle': '作業標題',
    'tasg.fInstructions': '要求學習者做什麼',
    'tasg.fPoints': '批改時的總分（選填）',
    'tasg.fPointsHint': '留空表示這份作業只有文字回饋，沒有得分。',
    'tasg.fLate': '接受截止時間之後交上來的作業，並予以批改',
    'tasg.fLateHint': '不勾選時，截止時間之後交來的作業會被拒收。',
    'tasg.create': '建立草稿',
    'tasg.saveDraft': '儲存這份草稿',
    'tasg.stopEditing': '停止修改',
    'tasg.filesNote': '學習者可以交文字，在已設定檔案儲存的地方還可以交檔案。目前不會對檔案進行惡意軟體掃描。',
    'tasg.none': '還沒有作業。',
    'tasg.stDraft': '草稿，尚未開放',
    'tasg.stOpen': '已向學習者開放',
    'tasg.stClosed': '不再接收新作業',
    'tasg.stCancelled': '作業已取消',
    'tasg.dueDays': '從報名到截止時間的天數：{count}',
    'tasg.lateRefused': '拒收遲交',
    'tasg.revOnce': '只批改一次，不允許修改',
    'tasg.revNoLimit': '允許修改，沒有上限',
    'tasg.revLimit': '學習者可以交的版數：{count}',
    'tasg.edit': '修改草稿',
    'tasg.editShut': '這份草稿是指派給一個未開放的班級的，或者定期班級已關閉，所以不能修改或開放。可以取消它。',
    'tasg.open': '向學習者開放',
    'tasg.close': '停止接收作業',
    'tasg.closeSure': '要停止接收這份作業嗎？之後不能再交任何東西，也不能重新開放。已經交上來的作業仍然可以批改。',
    'tasg.cancel': '取消作業',
    'tasg.cancelSure': '要取消這份作業嗎？已取消的作業不能重新開放。',
    'tasg.revTitle': '批改後的修改',
    'tasg.revAllow': '允許學習者在你批改之後修改作業',
    'tasg.revCount': '允許的版數，包括第一版',
    'tasg.revCountHint': '留空表示學習者想修改多少次都可以。',
    'tasg.revSave': '儲存修改規則',
    'tasg.revHint': '修改會把作業重新作為草稿打開，並保留你批改過的那一版。截止時間之後，只有在接受遲交的情況下學習者才能修改。',
    'tasg.workTitle': '學習者交的作業',
    'tasg.workNone': '還沒有學習者開始做這份作業。',
    'tasg.work': '作業編號：{code}',
    'tasg.handedIn': '提交時間：{date}',
    'tasg.unscanned': '這些檔案尚未經過惡意軟體掃描。打開時請小心。',
    'tasg.fileClear': '已記錄對此檔案的審查',
    'tasg.fileClearOn': '已記錄對此檔案的審查：{date}',
    'tasg.fileConcern': '有人對此檔案提出了疑慮',
    'tasg.fileConcernOn': '對此檔案的疑慮記錄於：{date}',
    'tasg.fileNoReview': '沒有對此檔案的審查記錄',
    'tasg.fScore': '得分，總分為 {points}',
    'tasg.fFeedback': '回饋，只給這位學習者，不給全班',
    'tasg.mark': '批改並發回',
    'tasg.markHint': '發回之後你就不能更改批改結果。如果允許修改，學習者可以交一份新版本讓你批改。',
    'tasg.drafting': '學習者還沒有交這份作業。',
    'tasg.nMade': '草稿已建立。在你開放之前，學習者都看不到它。',
    'tasg.nEdited': '草稿已儲存。',
    'tasg.nOpened': '作業已向學習者開放。',
    'tasg.nClosed': '作業不再接收提交。',
    'tasg.nCancelled': '作業已取消。',
    'tasg.nPolicy': '修改規則已儲存。',
    'tasg.nMarked': '批改結果已記錄，作業已回到學習者手中。',
    'tasg.eOff': '本站目前關閉了作業功能，所以不能建立或開放作業。沒有任何變更。',
    'tasg.eClassesOff': '本站目前關閉了定期班級，所以不能建立、修改或開放指派給班級的作業。沒有任何變更。',
    'tasg.eVersion': '作業需要一門有效的課程和它的一個已發布版本。沒有任何變更。',
    'tasg.eClassShut': '那個班級沒有開放，而指派給班級的作業需要一個開放的班級。沒有任何變更。',
    'tasg.eTitle': '請給作業取個標題，最多 {max} 個字元。',
    'tasg.eInstructions': '請把對學習者的要求控制在 {max} 個字元以內。',
    'tasg.eDays': '天數是一個整數，至少為一。沒有截止時間就留空。',
    'tasg.eDueRange': '截止時間必須在班級的開始和結束之間。沒有任何變更。',
    'tasg.ePastDue': '這份作業的截止時間已過，而且拒收遲交，所以不能開放。沒有任何變更。',
    'tasg.ePoints': '總分是一個大於零的數。只給回饋不給分就留空。',
    'tasg.eMoved': '這份作業已經不是本頁顯示的樣子了。沒有任何變更。請重新載入頁面。',
    'tasg.eLimit': '允許的版數是一個整數，至少為一。沒有上限就留空。',
    'tasg.eNotWaiting': '這份作業已經不在等待批改了。沒有任何變更。請重新載入頁面。',
    'tasg.eScore': '得分是一個從零到這份作業總分之間的數。',
    'tasg.eEmptyMark': '發回之前請先給分或寫下回饋。',
    'tasg.eFeedback': '請把回饋控制在 {max} 個字元以內。',
    'tasg.eInactive': '你的帳號不在有效狀態，所以不能批改作業。沒有任何變更。',
  },
  vi: {
    'tasg.lede':
      'Bài làm mà người học nộp và bạn chấm, ngoài các bài kiểm tra ngắn. Mỗi bài tập thuộc về một phiên bản đã xuất bản của khoá học này.',
    'tasg.unread':
      'Hiện không đọc được các bài tập của khoá học này. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tasg.workUnread':
      'Hiện không đọc được các bài đã nộp, nên không bài nào được hiển thị. Điều đó không có nghĩa là chưa có gì được nộp. Hãy tải lại trang.',
    'tasg.earlierUnread': 'Hiện không đọc được các phiên bản trước của bài làm này.',
    'tasg.off':
      'Bài tập hiện đang tắt trên trang này. Không thể tạo hay mở bài tập. Bài tập đang mở vẫn có thể đóng hoặc huỷ, và bài đã nộp vẫn có thể chấm.',
    'tasg.newTitle': 'Tạo bài tập',
    'tasg.editTitle': 'Sửa bản nháp này',
    'tasg.newLede':
      'Bài tập được tạo dưới dạng bản nháp mà không người học nào thấy. Hãy mở khi đã sẵn sàng: một khi đã mở, nội dung, hạn nộp và điểm tối đa của nó không thể sửa nữa.',
    'tasg.noPublished':
      'Bài tập cần một phiên bản đã xuất bản, và khoá học này chưa có phiên bản nào.',
    'tasg.fFor': 'Dành cho ai',
    'tasg.forAll': 'Tất cả những ai học phiên bản này theo nhịp riêng',
    'tasg.fDueAt': 'Hạn nộp cho cả lớp (không bắt buộc)',
    'tasg.fDueDays': 'Số ngày người học có kể từ ngày ghi danh (không bắt buộc)',
    'tasg.fDueHint': 'Nếu để trống, không có hạn nộp.',
    'tasg.fTitle': 'Tiêu đề bài tập',
    'tasg.fInstructions': 'Người học được yêu cầu làm gì',
    'tasg.fPoints': 'Điểm tối đa khi chấm (không bắt buộc)',
    'tasg.fPointsHint': 'Nếu để trống, bài làm nhận nhận xét bằng chữ và không có điểm.',
    'tasg.fLate': 'Nhận bài nộp sau hạn nộp, và chấm bài đó',
    'tasg.fLateHint': 'Nếu không đánh dấu, bài đến sau hạn nộp sẽ bị từ chối.',
    'tasg.create': 'Tạo bản nháp',
    'tasg.saveDraft': 'Lưu bản nháp này',
    'tasg.stopEditing': 'Thôi không sửa nữa',
    'tasg.filesNote':
      'Người học có thể nộp bài viết và, ở nơi đã thiết lập kho lưu tệp, cả tệp. Hiện các tệp không được quét phần mềm độc hại.',
    'tasg.none': 'Chưa có bài tập nào.',
    'tasg.stDraft': 'Bản nháp, chưa mở',
    'tasg.stOpen': 'Đang mở cho người học',
    'tasg.stClosed': 'Đã đóng với bài mới',
    'tasg.stCancelled': 'Bài tập đã huỷ',
    'tasg.dueDays': 'Số ngày từ lúc ghi danh đến hạn nộp: {count}',
    'tasg.lateRefused': 'Từ chối nộp muộn',
    'tasg.revOnce': 'Chấm một lần, không sửa lại',
    'tasg.revNoLimit': 'Cho phép sửa lại, không giới hạn',
    'tasg.revLimit': 'Số phiên bản người học được nộp: {count}',
    'tasg.edit': 'Sửa bản nháp',
    'tasg.editShut':
      'Bản nháp này dành cho một lớp chưa mở, hoặc các lớp có lịch cố định đang tắt, nên không thể sửa hay mở. Có thể huỷ nó.',
    'tasg.open': 'Mở cho người học',
    'tasg.close': 'Ngừng nhận bài',
    'tasg.closeSure':
      'Ngừng nhận bài cho bài tập này? Sẽ không nộp thêm được gì nữa, và không thể mở lại. Bài đã nộp vẫn có thể chấm.',
    'tasg.cancel': 'Huỷ bài tập',
    'tasg.cancelSure': 'Huỷ bài tập này? Bài tập đã huỷ không thể mở lại.',
    'tasg.revTitle': 'Sửa lại sau khi chấm',
    'tasg.revAllow': 'Cho người học sửa lại bài sau khi bạn chấm',
    'tasg.revCount': 'Số phiên bản được phép, tính cả bản đầu tiên',
    'tasg.revCountHint': 'Nếu để trống, người học được sửa lại bao nhiêu lần tuỳ ý.',
    'tasg.revSave': 'Lưu quy tắc sửa lại',
    'tasg.revHint':
      'Sửa lại sẽ mở bài làm trở lại dưới dạng bản nháp và giữ phiên bản bạn đã chấm. Sau hạn nộp, người học chỉ sửa lại được nếu chấp nhận nộp muộn.',
    'tasg.workTitle': 'Bài làm của người học',
    'tasg.workNone': 'Chưa có người học nào bắt đầu bài này.',
    'tasg.work': 'Bài làm: {code}',
    'tasg.handedIn': 'Đã nộp lúc: {date}',
    'tasg.unscanned': 'Các tệp này chưa được quét phần mềm độc hại. Hãy cẩn thận khi mở.',
    'tasg.fileClear': 'Đã có ghi nhận về việc xem xét tệp này',
    'tasg.fileClearOn': 'Việc xem xét tệp này được ghi nhận lúc: {date}',
    'tasg.fileConcern': 'Đã có một mối lo ngại được ghi lại về tệp này',
    'tasg.fileConcernOn': 'Mối lo ngại về tệp này được ghi lại lúc: {date}',
    'tasg.fileNoReview': 'Chưa có ghi nhận nào về việc xem xét tệp này',
    'tasg.fScore': 'Điểm, trên điểm tối đa {points}',
    'tasg.fFeedback': 'Nhận xét, dành cho người học này chứ không cho cả lớp',
    'tasg.mark': 'Chấm và gửi trả',
    'tasg.markHint':
      'Một khi đã gửi trả, bạn không thể sửa kết quả chấm. Nếu cho phép sửa lại, người học có thể nộp phiên bản mới để bạn chấm.',
    'tasg.drafting': 'Người học chưa nộp bài này.',
    'tasg.nMade': 'Đã tạo bản nháp. Không người học nào thấy nó cho đến khi bạn mở.',
    'tasg.nEdited': 'Đã lưu bản nháp.',
    'tasg.nOpened': 'Bài tập đang mở cho người học.',
    'tasg.nClosed': 'Bài tập không còn nhận bài.',
    'tasg.nCancelled': 'Bài tập đã bị huỷ.',
    'tasg.nPolicy': 'Đã lưu quy tắc sửa lại.',
    'tasg.nMarked': 'Kết quả chấm đã được ghi lại và bài đã trở về với người học.',
    'tasg.eOff':
      'Bài tập hiện đang tắt trên trang này, nên không thể tạo hay mở bài tập. Không có gì bị thay đổi.',
    'tasg.eClassesOff':
      'Các lớp có lịch cố định hiện đang tắt trên trang này, nên không thể tạo, sửa hay mở bài tập dành cho một lớp. Không có gì bị thay đổi.',
    'tasg.eVersion':
      'Bài tập cần một khoá học đang hoạt động và một phiên bản đã xuất bản của khoá học đó. Không có gì bị thay đổi.',
    'tasg.eClassShut':
      'Lớp đó chưa mở, mà bài tập dành cho một lớp thì cần lớp đang mở. Không có gì bị thay đổi.',
    'tasg.eTitle': 'Hãy đặt tiêu đề cho bài tập, tối đa {max} ký tự.',
    'tasg.eInstructions': 'Hãy giữ phần yêu cầu đối với người học trong tối đa {max} ký tự.',
    'tasg.eDays': 'Số ngày là một số nguyên, từ một trở lên. Hãy để trống nếu không có hạn nộp.',
    'tasg.eDueRange':
      'Hạn nộp phải nằm giữa lúc lớp bắt đầu và lúc lớp kết thúc. Không có gì bị thay đổi.',
    'tasg.ePastDue':
      'Hạn nộp của bài tập này đã qua và nộp muộn bị từ chối, nên không thể mở. Không có gì bị thay đổi.',
    'tasg.ePoints':
      'Điểm tối đa là một số lớn hơn không. Hãy để trống nếu chỉ nhận xét mà không cho điểm.',
    'tasg.eMoved':
      'Bài tập này không còn như trang này đã hiển thị. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tasg.eLimit':
      'Số phiên bản được phép là một số nguyên, từ một trở lên. Hãy để trống nếu không giới hạn.',
    'tasg.eNotWaiting':
      'Bài này không còn chờ chấm nữa. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tasg.eScore': 'Điểm là một số từ không đến điểm tối đa của bài làm.',
    'tasg.eEmptyMark': 'Hãy cho điểm hoặc viết nhận xét trước khi gửi trả.',
    'tasg.eFeedback': 'Hãy giữ nhận xét trong tối đa {max} ký tự.',
    'tasg.eInactive':
      'Tài khoản của bạn không hoạt động, nên bạn không thể chấm bài. Không có gì bị thay đổi.',
  },
  th: {
    'tasg.lede':
      'งานที่ผู้เรียนส่งและคุณเป็นผู้ตรวจ นอกเหนือจากแบบทดสอบ งานที่มอบหมายแต่ละชิ้นเป็นของฉบับที่เผยแพร่แล้วฉบับหนึ่งของหลักสูตรนี้',
    'tasg.unread':
      'อ่านงานที่มอบหมายของหลักสูตรนี้ไม่ได้ในขณะนี้ ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tasg.workUnread':
      'อ่านงานที่ส่งมาไม่ได้ในขณะนี้ จึงไม่แสดงงานใดเลย นั่นไม่ได้หมายความว่าไม่มีการส่งงาน โปรดโหลดหน้านี้ใหม่',
    'tasg.earlierUnread': 'อ่านฉบับก่อนหน้าของงานนี้ไม่ได้ในขณะนี้',
    'tasg.off':
      'งานที่มอบหมายถูกปิดอยู่บนเว็บไซต์นี้ในขณะนี้ สร้างหรือเปิดงานที่มอบหมายไม่ได้ งานที่เปิดอยู่ยังปิดรับหรือยกเลิกได้ และงานที่ส่งมาแล้วยังตรวจได้',
    'tasg.newTitle': 'สร้างงานที่มอบหมาย',
    'tasg.editTitle': 'แก้ฉบับร่างนี้',
    'tasg.newLede':
      'งานถูกสร้างเป็นฉบับร่างที่ผู้เรียนคนใดก็มองไม่เห็น เปิดเมื่อพร้อมแล้ว เมื่อเปิดแล้วจะแก้ข้อความ กำหนดส่ง และคะแนนเต็มของงานไม่ได้อีก',
    'tasg.noPublished': 'งานที่มอบหมายต้องมีฉบับที่เผยแพร่แล้ว และหลักสูตรนี้ยังไม่มี',
    'tasg.fFor': 'มอบหมายให้ใคร',
    'tasg.forAll': 'ทุกคนที่เรียนฉบับนี้ตามจังหวะของตนเอง',
    'tasg.fDueAt': 'กำหนดส่งสำหรับทั้งชั้นเรียน (ไม่บังคับ)',
    'tasg.fDueDays': 'จำนวนวันที่ผู้เรียนมีนับจากวันที่ลงทะเบียน (ไม่บังคับ)',
    'tasg.fDueHint': 'ถ้าเว้นว่างไว้ จะไม่มีกำหนดส่ง',
    'tasg.fTitle': 'ชื่องานที่มอบหมาย',
    'tasg.fInstructions': 'สิ่งที่ขอให้ผู้เรียนทำ',
    'tasg.fPoints': 'คะแนนเต็มที่ใช้ตรวจ (ไม่บังคับ)',
    'tasg.fPointsHint': 'ถ้าเว้นว่างไว้ งานจะได้รับความคิดเห็นเป็นลายลักษณ์อักษรและไม่มีคะแนน',
    'tasg.fLate': 'รับงานที่ส่งหลังกำหนดส่ง และตรวจงานนั้น',
    'tasg.fLateHint': 'ถ้าไม่ทำเครื่องหมาย งานที่มาหลังกำหนดส่งจะถูกปฏิเสธ',
    'tasg.create': 'สร้างฉบับร่าง',
    'tasg.saveDraft': 'บันทึกฉบับร่างนี้',
    'tasg.stopEditing': 'เลิกแก้',
    'tasg.filesNote':
      'ผู้เรียนส่งข้อเขียนได้ และส่งไฟล์ได้ในที่ที่ตั้งค่าที่จัดเก็บไฟล์ไว้แล้ว ขณะนี้ยังไม่มีการสแกนไฟล์หามัลแวร์',
    'tasg.none': 'ยังไม่มีงานที่มอบหมาย',
    'tasg.stDraft': 'ฉบับร่าง ยังไม่ได้เปิด',
    'tasg.stOpen': 'เปิดให้ผู้เรียนแล้ว',
    'tasg.stClosed': 'ปิดรับงานใหม่แล้ว',
    'tasg.stCancelled': 'งานที่มอบหมายถูกยกเลิก',
    'tasg.dueDays': 'จำนวนวันจากการลงทะเบียนถึงกำหนดส่ง: {count}',
    'tasg.lateRefused': 'ไม่รับงานที่ส่งช้า',
    'tasg.revOnce': 'ตรวจครั้งเดียว ไม่มีการแก้ไข',
    'tasg.revNoLimit': 'อนุญาตให้แก้ไข ไม่จำกัดจำนวน',
    'tasg.revLimit': 'จำนวนฉบับที่ผู้เรียนส่งได้: {count}',
    'tasg.edit': 'แก้ฉบับร่าง',
    'tasg.editShut':
      'ฉบับร่างนี้เป็นของชั้นเรียนที่ไม่ได้เปิดอยู่ หรือชั้นเรียนตามกำหนดวันถูกปิดอยู่ จึงแก้หรือเปิดไม่ได้ แต่ยกเลิกได้',
    'tasg.open': 'เปิดให้ผู้เรียน',
    'tasg.close': 'หยุดรับงาน',
    'tasg.closeSure':
      'หยุดรับงานสำหรับงานที่มอบหมายนี้หรือไม่ จะส่งอะไรเพิ่มไม่ได้อีก และเปิดใหม่ไม่ได้ งานที่ส่งมาแล้วยังตรวจได้',
    'tasg.cancel': 'ยกเลิกงานที่มอบหมาย',
    'tasg.cancelSure': 'ยกเลิกงานที่มอบหมายนี้หรือไม่ งานที่ยกเลิกแล้วเปิดใหม่ไม่ได้',
    'tasg.revTitle': 'การแก้ไขหลังการตรวจ',
    'tasg.revAllow': 'ให้ผู้เรียนแก้ไขงานได้หลังจากคุณตรวจแล้ว',
    'tasg.revCount': 'จำนวนฉบับที่อนุญาต นับรวมฉบับแรก',
    'tasg.revCountHint': 'ถ้าเว้นว่างไว้ ผู้เรียนแก้ไขได้บ่อยเท่าที่ต้องการ',
    'tasg.revSave': 'บันทึกกฎการแก้ไข',
    'tasg.revHint':
      'การแก้ไขจะเปิดงานใหม่เป็นฉบับร่างและเก็บฉบับที่คุณตรวจไว้ หลังกำหนดส่ง ผู้เรียนแก้ไขได้ก็ต่อเมื่อรับงานที่ส่งช้า',
    'tasg.workTitle': 'งานจากผู้เรียน',
    'tasg.workNone': 'ยังไม่มีผู้เรียนคนใดเริ่มงานนี้',
    'tasg.work': 'ชิ้นงาน: {code}',
    'tasg.handedIn': 'ส่งเมื่อ: {date}',
    'tasg.unscanned': 'ไฟล์เหล่านี้ยังไม่ได้สแกนหามัลแวร์ โปรดระวังเมื่อเปิดไฟล์',
    'tasg.fileClear': 'มีบันทึกการตรวจสอบไฟล์นี้',
    'tasg.fileClearOn': 'บันทึกการตรวจสอบไฟล์นี้เมื่อ: {date}',
    'tasg.fileConcern': 'มีการบันทึกข้อกังวลเกี่ยวกับไฟล์นี้',
    'tasg.fileConcernOn': 'บันทึกข้อกังวลเกี่ยวกับไฟล์นี้เมื่อ: {date}',
    'tasg.fileNoReview': 'ไม่มีบันทึกการตรวจสอบไฟล์นี้',
    'tasg.fScore': 'คะแนน จากคะแนนเต็ม {points}',
    'tasg.fFeedback': 'ความคิดเห็น สำหรับผู้เรียนคนนี้ ไม่ใช่สำหรับชั้นเรียน',
    'tasg.mark': 'ตรวจแล้วส่งคืน',
    'tasg.markHint':
      'เมื่อส่งคืนแล้วคุณจะแก้ผลการตรวจไม่ได้ ถ้าอนุญาตให้แก้ไข ผู้เรียนส่งฉบับใหม่ให้คุณตรวจได้',
    'tasg.drafting': 'ผู้เรียนยังไม่ได้ส่งงานนี้',
    'tasg.nMade': 'สร้างฉบับร่างแล้ว ไม่มีผู้เรียนคนใดเห็นจนกว่าคุณจะเปิด',
    'tasg.nEdited': 'บันทึกฉบับร่างแล้ว',
    'tasg.nOpened': 'งานที่มอบหมายเปิดให้ผู้เรียนแล้ว',
    'tasg.nClosed': 'งานที่มอบหมายไม่รับงานอีกแล้ว',
    'tasg.nCancelled': 'งานที่มอบหมายถูกยกเลิกแล้ว',
    'tasg.nPolicy': 'บันทึกกฎการแก้ไขแล้ว',
    'tasg.nMarked': 'บันทึกผลการตรวจแล้ว และงานกลับไปอยู่กับผู้เรียน',
    'tasg.eOff':
      'งานที่มอบหมายถูกปิดอยู่บนเว็บไซต์นี้ในขณะนี้ จึงสร้างหรือเปิดงานไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
    'tasg.eClassesOff':
      'ชั้นเรียนตามกำหนดวันถูกปิดอยู่บนเว็บไซต์นี้ในขณะนี้ จึงสร้าง แก้ หรือเปิดงานที่มอบหมายให้ชั้นเรียนไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
    'tasg.eVersion':
      'งานที่มอบหมายต้องมีหลักสูตรที่ใช้งานอยู่และฉบับที่เผยแพร่แล้วของหลักสูตรนั้น ไม่มีอะไรถูกเปลี่ยน',
    'tasg.eClassShut':
      'ชั้นเรียนนั้นไม่ได้เปิดอยู่ และงานที่มอบหมายให้ชั้นเรียนต้องมีชั้นเรียนที่เปิดอยู่ ไม่มีอะไรถูกเปลี่ยน',
    'tasg.eTitle': 'โปรดตั้งชื่องานที่มอบหมาย ไม่เกิน {max} อักขระ',
    'tasg.eInstructions': 'โปรดให้สิ่งที่ขอให้ผู้เรียนทำยาวไม่เกิน {max} อักขระ',
    'tasg.eDays': 'จำนวนวันเป็นจำนวนเต็ม ตั้งแต่หนึ่งขึ้นไป เว้นว่างไว้ถ้าไม่มีกำหนดส่ง',
    'tasg.eDueRange': 'กำหนดส่งต้องอยู่ระหว่างวันเริ่มชั้นเรียนกับวันสิ้นสุด ไม่มีอะไรถูกเปลี่ยน',
    'tasg.ePastDue':
      'กำหนดส่งของงานนี้ผ่านไปแล้วและไม่รับงานที่ส่งช้า จึงเปิดไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
    'tasg.ePoints':
      'คะแนนเต็มเป็นตัวเลขที่มากกว่าศูนย์ เว้นว่างไว้ถ้าต้องการให้ความคิดเห็นโดยไม่มีคะแนน',
    'tasg.eMoved':
      'งานที่มอบหมายนี้ไม่ได้เป็นอย่างที่หน้านี้แสดงไว้แล้ว ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tasg.eLimit': 'จำนวนฉบับที่อนุญาตเป็นจำนวนเต็ม ตั้งแต่หนึ่งขึ้นไป เว้นว่างไว้ถ้าไม่จำกัด',
    'tasg.eNotWaiting': 'งานนี้ไม่ได้รอการตรวจอยู่แล้ว ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tasg.eScore': 'คะแนนเป็นตัวเลขตั้งแต่ศูนย์ถึงคะแนนเต็มของงาน',
    'tasg.eEmptyMark': 'โปรดให้คะแนนหรือเขียนความคิดเห็นก่อนส่งคืน',
    'tasg.eFeedback': 'โปรดให้ความคิดเห็นยาวไม่เกิน {max} อักขระ',
    'tasg.eInactive': 'บัญชีของคุณไม่ได้ใช้งานอยู่ คุณจึงตรวจงานไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
  },
  fil: {
    'tasg.lede':
      'Gawang ipinapasa ng mag-aaral at minamarkahan mo, bukod sa mga maikling pagsusulit. Bawat takdang-aralin ay kabilang sa isang nailathalang bersyon ng kursong ito.',
    'tasg.unread':
      'Hindi mabasa ngayon ang mga takdang-aralin ng kursong ito. Walang nabago. I-load muli ang pahina.',
    'tasg.workUnread':
      'Hindi mabasa ngayon ang mga gawang ipinasa, kaya walang ipinapakita sa mga ito. Hindi ibig sabihin niyon na walang ipinasa. I-load muli ang pahina.',
    'tasg.earlierUnread': 'Hindi mabasa ngayon ang mga naunang bersyon ng gawang ito.',
    'tasg.off':
      'Naka-off ngayon ang mga takdang-aralin sa site na ito. Hindi makakagawa o makapagbubukas ng takdang-aralin. Maisasara o makakansela pa rin ang bukas na, at mamamarkahan pa rin ang gawang naipasa na.',
    'tasg.newTitle': 'Gumawa ng takdang-aralin',
    'tasg.editTitle': 'Baguhin ang draft na ito',
    'tasg.newLede':
      'Ginagawa ito bilang draft na walang mag-aaral na nakakakita. Buksan kapag handa na: kapag bukas na, hindi na mababago ang mga salita nito, ang takdang petsa nito at ang kabuuang puntos nito.',
    'tasg.noPublished':
      'Kailangan ng takdang-aralin ng nailathalang bersyon, at wala pa nito ang kursong ito.',
    'tasg.fFor': 'Para kanino ito',
    'tasg.forAll': 'Lahat ng nag-aaral ng bersyong ito sa sarili nilang bilis',
    'tasg.fDueAt': 'Takdang petsa para sa buong klase (opsiyonal)',
    'tasg.fDueDays': 'Mga araw na mayroon ang mag-aaral mula sa araw ng pag-enrol (opsiyonal)',
    'tasg.fDueHint': 'Kapag iniwang blangko, walang takdang petsa.',
    'tasg.fTitle': 'Pamagat ng takdang-aralin',
    'tasg.fInstructions': 'Ang ipinagagawa sa mag-aaral',
    'tasg.fPoints': 'Kabuuang puntos na pagbabatayan ng marka (opsiyonal)',
    'tasg.fPointsHint':
      'Kapag iniwang blangko, nakasulat na puna ang makukuha ng gawa at walang marka.',
    'tasg.fLate': 'Tanggapin ang gawang ipinasa pagkalipas ng takdang petsa, at markahan ito',
    'tasg.fLateHint':
      'Kapag walang tsek, tinatanggihan ang gawang dumating pagkalipas ng takdang petsa.',
    'tasg.create': 'Gawin ang draft',
    'tasg.saveDraft': 'I-save ang draft na ito',
    'tasg.stopEditing': 'Itigil ang pagbabago',
    'tasg.filesNote':
      'Makapagpapasa ang mag-aaral ng sulatin at, kung saan naka-set up ang storage ng file, ng mga file. Hindi sa ngayon sina-scan ang mga file para sa malware.',
    'tasg.none': 'Wala pang takdang-aralin.',
    'tasg.stDraft': 'Draft, hindi pa bukas',
    'tasg.stOpen': 'Bukas sa mga mag-aaral',
    'tasg.stClosed': 'Sarado na sa bagong gawa',
    'tasg.stCancelled': 'Kinansela ang takdang-aralin',
    'tasg.dueDays': 'Mga araw mula sa pag-enrol hanggang sa takdang petsa: {count}',
    'tasg.lateRefused': 'Tinatanggihan ang huling pasa',
    'tasg.revOnce': 'Isang beses minamarkahan, walang rebisyon',
    'tasg.revNoLimit': 'Pinapayagan ang rebisyon, walang limitasyon',
    'tasg.revLimit': 'Mga bersyong maipapasa ng mag-aaral: {count}',
    'tasg.edit': 'Baguhin ang draft',
    'tasg.editShut':
      'Para sa klaseng hindi bukas ang draft na ito, o naka-off ang mga klaseng may petsa, kaya hindi ito mababago o mabubuksan. Maaari itong kanselahin.',
    'tasg.open': 'Buksan sa mga mag-aaral',
    'tasg.close': 'Itigil ang pagtanggap ng gawa',
    'tasg.closeSure':
      'Itigil ang pagtanggap ng gawa para sa takdang-araling ito? Wala nang maipapasa pa, at hindi na ito mabubuksang muli. Mamamarkahan pa rin ang gawang naipasa na.',
    'tasg.cancel': 'Kanselahin ang takdang-aralin',
    'tasg.cancelSure':
      'Kanselahin ang takdang-araling ito? Hindi na mabubuksang muli ang takdang-araling kinansela.',
    'tasg.revTitle': 'Rebisyon pagkatapos markahan',
    'tasg.revAllow': 'Payagan ang mag-aaral na rebisahin ang gawa pagkatapos mo itong markahan',
    'tasg.revCount': 'Mga bersyong pinapayagan, kasama ang una',
    'tasg.revCountHint':
      'Kapag iniwang blangko, makapagrerebisa ang mag-aaral nang kasindalas ng gusto niya.',
    'tasg.revSave': 'I-save ang tuntunin sa rebisyon',
    'tasg.revHint':
      'Binubuksang muli ng rebisyon ang gawa bilang draft at itinatago ang bersyong minarkahan mo. Pagkalipas ng takdang petsa, makapagrerebisa lang ang mag-aaral kung tinatanggap ang huling pasa.',
    'tasg.workTitle': 'Mga gawa ng mga mag-aaral',
    'tasg.workNone': 'Wala pang mag-aaral na nagsimula ng gawang ito.',
    'tasg.work': 'Gawa: {code}',
    'tasg.handedIn': 'Ipinasa noong: {date}',
    'tasg.unscanned':
      'Hindi pa na-scan ang mga file na ito para sa malware. Mag-ingat sa pagbukas ng alinman.',
    'tasg.fileClear': 'May nakatalang pagsusuri sa file na ito',
    'tasg.fileClearOn': 'Naitala ang pagsusuri sa file na ito noong: {date}',
    'tasg.fileConcern': 'May naitalang alalahanin tungkol sa file na ito',
    'tasg.fileConcernOn': 'Naitala ang alalahanin tungkol sa file na ito noong: {date}',
    'tasg.fileNoReview': 'Walang nakatalang pagsusuri sa file na ito',
    'tasg.fScore': 'Marka, mula sa kabuuang puntos na {points}',
    'tasg.fFeedback': 'Puna, para sa mag-aaral na ito at hindi para sa klase',
    'tasg.mark': 'Markahan at ibalik',
    'tasg.markHint':
      'Kapag naibalik na, hindi mo na mababago ang marka. Kung pinapayagan ang rebisyon, makapagpapasa ang mag-aaral ng bagong bersyon para markahan mo.',
    'tasg.drafting': 'Hindi pa ito ipinapasa ng mag-aaral.',
    'tasg.nMade':
      'Nagawa na ang draft. Walang mag-aaral na makakakita nito hangga’t hindi mo binubuksan.',
    'tasg.nEdited': 'Na-save na ang draft.',
    'tasg.nOpened': 'Bukas na ang takdang-aralin sa mga mag-aaral.',
    'tasg.nClosed': 'Hindi na tumatanggap ng gawa ang takdang-aralin.',
    'tasg.nCancelled': 'Kinansela na ang takdang-aralin.',
    'tasg.nPolicy': 'Na-save na ang tuntunin sa rebisyon.',
    'tasg.nMarked': 'Naitala ang marka at nasa mag-aaral na ulit ang gawa.',
    'tasg.eOff':
      'Naka-off ngayon ang mga takdang-aralin sa site na ito, kaya hindi makakagawa o makapagbubukas ng isa. Walang nabago.',
    'tasg.eClassesOff':
      'Naka-off ngayon ang mga klaseng may petsa sa site na ito, kaya hindi magagawa, mababago o mabubuksan ang takdang-aralin para sa isang klase. Walang nabago.',
    'tasg.eVersion':
      'Kailangan ng takdang-aralin ng aktibong kurso at ng nailathalang bersyon nito. Walang nabago.',
    'tasg.eClassShut':
      'Hindi bukas ang klaseng iyon, at kailangan ng bukas na klase ang takdang-aralin para sa isang klase. Walang nabago.',
    'tasg.eTitle': 'Bigyan ng pamagat ang takdang-aralin, sa hindi hihigit sa {max} character.',
    'tasg.eInstructions':
      'Panatilihin ang ipinagagawa sa mag-aaral sa hindi hihigit sa {max} character.',
    'tasg.eDays':
      'Buong bilang ang mga araw, isa o higit pa. Iwanang blangko kung walang takdang petsa.',
    'tasg.eDueRange':
      'Dapat nasa pagitan ng simula ng klase at ng katapusan nito ang takdang petsa. Walang nabago.',
    'tasg.ePastDue':
      'Lumipas na ang takdang petsa ng takdang-araling ito at tinatanggihan ang huling pasa, kaya hindi ito mabubuksan. Walang nabago.',
    'tasg.ePoints':
      'Bilang na mas malaki sa sero ang kabuuang puntos. Iwanang blangko para sa punang walang marka.',
    'tasg.eMoved':
      'Hindi na ganito ang takdang-araling ito gaya ng ipinakita ng pahinang ito. Walang nabago. I-load muli ang pahina.',
    'tasg.eLimit':
      'Buong bilang ang mga bersyong pinapayagan, isa o higit pa. Iwanang blangko kung walang limitasyon.',
    'tasg.eNotWaiting':
      'Hindi na naghihintay ng pagmamarka ang gawang ito. Walang nabago. I-load muli ang pahina.',
    'tasg.eScore': 'Bilang mula sero hanggang sa kabuuang puntos ng gawa ang marka.',
    'tasg.eEmptyMark': 'Magbigay ng marka o sumulat ng puna bago ito ibalik.',
    'tasg.eFeedback': 'Panatilihin ang puna sa hindi hihigit sa {max} character.',
    'tasg.eInactive':
      'Hindi aktibo ang account mo, kaya hindi ka makapagmamarka ng gawa. Walang nabago.',
  },
  uz: {
    'tasg.lede':
      'Oʻquvchi topshiradigan va siz baholaydigan ish, qisqa testlardan tashqari. Har bir topshiriq bu kursning bitta nashr etilgan versiyasiga tegishli.',
    'tasg.unread':
      'Bu kursning topshiriqlarini hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tasg.workUnread':
      'Topshirilgan ishlarni hozir oʻqib boʻlmadi, shuning uchun ularning hech biri koʻrsatilmayapti. Bu hech narsa topshirilmagan degani emas. Sahifani qayta yuklang.',
    'tasg.earlierUnread': 'Bu ishning oldingi versiyalarini hozir oʻqib boʻlmadi.',
    'tasg.off':
      'Topshiriqlar hozir bu saytda oʻchirilgan. Topshiriq yaratib ham, ochib ham boʻlmaydi. Ochiq topshiriqni hali ham yopish yoki bekor qilish mumkin, topshirilgan ishni esa hali ham baholash mumkin.',
    'tasg.newTitle': 'Topshiriq yaratish',
    'tasg.editTitle': 'Bu qoralamani oʻzgartirish',
    'tasg.newLede':
      'U hech bir oʻquvchi koʻrmaydigan qoralama sifatida yaratiladi. Tayyor boʻlganda oching: ochilgach, uning matni, muddati va jami balini endi oʻzgartirib boʻlmaydi.',
    'tasg.noPublished':
      'Topshiriq uchun nashr etilgan versiya kerak, bu kursda esa hali bittasi ham yoʻq.',
    'tasg.fFor': 'Kim uchun',
    'tasg.forAll': 'Bu versiyani oʻz surʼatida oʻrganayotgan har bir kishi',
    'tasg.fDueAt': 'Butun sinf uchun muddat (ixtiyoriy)',
    'tasg.fDueDays': 'Oʻquvchiga yozilgan kunidan boshlab beriladigan kunlar (ixtiyoriy)',
    'tasg.fDueHint': 'Boʻsh qoldirilsa, muddat boʻlmaydi.',
    'tasg.fTitle': 'Topshiriq sarlavhasi',
    'tasg.fInstructions': 'Oʻquvchidan nima qilish soʻraladi',
    'tasg.fPoints': 'Baholashdagi jami ball (ixtiyoriy)',
    'tasg.fPointsHint': 'Boʻsh qoldirilsa, ish yozma fikr-mulohaza oladi, ball olmaydi.',
    'tasg.fLate': 'Muddatdan keyin topshirilgan ishni qabul qilish va baholash',
    'tasg.fLateHint': 'Belgilanmasa, muddatdan keyin kelgan ish rad etiladi.',
    'tasg.create': 'Qoralama yaratish',
    'tasg.saveDraft': 'Shu qoralamani saqlash',
    'tasg.stopEditing': 'Oʻzgartirishni toʻxtatish',
    'tasg.filesNote':
      'Oʻquvchi yozma ish topshirishi mumkin, fayllar xotirasi sozlangan joyda esa fayllar ham. Fayllar hozircha zararli dasturlarga tekshirilmaydi.',
    'tasg.none': 'Hali topshiriq yoʻq.',
    'tasg.stDraft': 'Qoralama, hali ochilmagan',
    'tasg.stOpen': 'Oʻquvchilarga ochiq',
    'tasg.stClosed': 'Yangi ishlarga yopiq',
    'tasg.stCancelled': 'Topshiriq bekor qilingan',
    'tasg.dueDays': 'Yozilishdan muddatgacha boʻlgan kunlar: {count}',
    'tasg.lateRefused': 'Kechikkan ish rad etiladi',
    'tasg.revOnce': 'Bir marta baholanadi, qayta ishlashsiz',
    'tasg.revNoLimit': 'Qayta ishlashga ruxsat bor, chegarasiz',
    'tasg.revLimit': 'Oʻquvchi topshirishi mumkin boʻlgan versiyalar: {count}',
    'tasg.edit': 'Qoralamani oʻzgartirish',
    'tasg.editShut':
      'Bu qoralama ochiq boʻlmagan sinf uchun, yoki sanali sinflar oʻchirilgan, shuning uchun uni oʻzgartirib ham, ochib ham boʻlmaydi. Uni bekor qilish mumkin.',
    'tasg.open': 'Oʻquvchilarga ochish',
    'tasg.close': 'Ish qabul qilishni toʻxtatish',
    'tasg.closeSure':
      'Bu topshiriq uchun ish qabul qilish toʻxtatilsinmi? Boshqa hech narsa topshirib boʻlmaydi va uni qayta ochib boʻlmaydi. Allaqachon topshirilgan ishni hali ham baholash mumkin.',
    'tasg.cancel': 'Topshiriqni bekor qilish',
    'tasg.cancelSure':
      'Bu topshiriq bekor qilinsinmi? Bekor qilingan topshiriqni qayta ochib boʻlmaydi.',
    'tasg.revTitle': 'Baholashdan keyin qayta ishlash',
    'tasg.revAllow': 'Siz baholaganingizdan keyin oʻquvchiga ishni qayta ishlashga ruxsat berish',
    'tasg.revCount': 'Ruxsat etilgan versiyalar, birinchisi bilan birga',
    'tasg.revCountHint': 'Boʻsh qoldirilsa, oʻquvchi xohlagancha qayta ishlashi mumkin.',
    'tasg.revSave': 'Qayta ishlash qoidasini saqlash',
    'tasg.revHint':
      'Qayta ishlash ishni yana qoralama sifatida ochadi va siz baholagan versiyani saqlab qoladi. Muddatdan keyin oʻquvchi faqat kechikkan ish qabul qilinsagina qayta ishlay oladi.',
    'tasg.workTitle': 'Oʻquvchilarning ishlari',
    'tasg.workNone': 'Hali hech bir oʻquvchi bu ishni boshlamagan.',
    'tasg.work': 'Ish: {code}',
    'tasg.handedIn': 'Topshirilgan vaqti: {date}',
    'tasg.unscanned':
      'Bu fayllar zararli dasturlarga tekshirilmagan. Birortasini ochayotganda ehtiyot boʻling.',
    'tasg.fileClear': 'Bu faylning koʻrib chiqilgani qayd etilgan',
    'tasg.fileClearOn': 'Bu faylning koʻrib chiqilgani qayd etildi: {date}',
    'tasg.fileConcern': 'Bu fayl haqida xavotir yozib qoʻyilgan',
    'tasg.fileConcernOn': 'Bu fayl haqidagi xavotir yozib qoʻyildi: {date}',
    'tasg.fileNoReview': 'Bu faylning koʻrib chiqilgani qayd etilmagan',
    'tasg.fScore': 'Ball, jami ball: {points}',
    'tasg.fFeedback': 'Fikr-mulohaza, sinf uchun emas, shu oʻquvchi uchun',
    'tasg.mark': 'Baholab, qaytarib yuborish',
    'tasg.markHint':
      'Qaytarib yuborilgach, bahoni oʻzgartira olmaysiz. Qayta ishlashga ruxsat boʻlsa, oʻquvchi siz baholashingiz uchun yangi versiya topshirishi mumkin.',
    'tasg.drafting': 'Oʻquvchi buni hali topshirmagan.',
    'tasg.nMade': 'Qoralama yaratildi. Siz ochmaguningizcha hech bir oʻquvchi uni koʻrmaydi.',
    'tasg.nEdited': 'Qoralama saqlandi.',
    'tasg.nOpened': 'Topshiriq oʻquvchilarga ochiq.',
    'tasg.nClosed': 'Topshiriq endi ish qabul qilmaydi.',
    'tasg.nCancelled': 'Topshiriq bekor qilindi.',
    'tasg.nPolicy': 'Qayta ishlash qoidasi saqlandi.',
    'tasg.nMarked': 'Baho qayd etildi va ish oʻquvchiga qaytdi.',
    'tasg.eOff':
      'Topshiriqlar hozir bu saytda oʻchirilgan, shuning uchun topshiriq yaratib ham, ochib ham boʻlmaydi. Hech narsa oʻzgarmadi.',
    'tasg.eClassesOff':
      'Sanali sinflar hozir bu saytda oʻchirilgan, shuning uchun sinf uchun topshiriq yaratib ham, oʻzgartirib ham, ochib ham boʻlmaydi. Hech narsa oʻzgarmadi.',
    'tasg.eVersion':
      'Topshiriq uchun faol kurs va uning nashr etilgan versiyasi kerak. Hech narsa oʻzgarmadi.',
    'tasg.eClassShut':
      'U sinf ochiq emas, sinf uchun topshiriqqa esa ochiq sinf kerak. Hech narsa oʻzgarmadi.',
    'tasg.eTitle': 'Topshiriqqa koʻpi bilan {max} ta belgidan iborat sarlavha bering.',
    'tasg.eInstructions': 'Oʻquvchidan soʻralgan narsani koʻpi bilan {max} ta belgida saqlang.',
    'tasg.eDays': 'Kunlar butun son, bir yoki undan koʻp. Muddat boʻlmasa, boʻsh qoldiring.',
    'tasg.eDueRange':
      'Muddat sinfning boshlanishi bilan tugashi orasida boʻlishi kerak. Hech narsa oʻzgarmadi.',
    'tasg.ePastDue':
      'Bu topshiriqning muddati oʻtib ketgan va kechikkan ish rad etiladi, shuning uchun uni ochib boʻlmaydi. Hech narsa oʻzgarmadi.',
    'tasg.ePoints': 'Jami ball noldan katta son. Ballsiz fikr-mulohaza uchun boʻsh qoldiring.',
    'tasg.eMoved':
      'Bu topshiriq endi bu sahifa koʻrsatgandek emas. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tasg.eLimit':
      'Ruxsat etilgan versiyalar butun son, bir yoki undan koʻp. Chegara boʻlmasa, boʻsh qoldiring.',
    'tasg.eNotWaiting':
      'Bu ish endi baholanishni kutmayapti. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tasg.eScore': 'Ball noldan ishning jami baligacha boʻlgan son.',
    'tasg.eEmptyMark': 'Qaytarib yuborishdan oldin ball qoʻying yoki fikr-mulohaza yozing.',
    'tasg.eFeedback': 'Fikr-mulohazani koʻpi bilan {max} ta belgida saqlang.',
    'tasg.eInactive':
      'Hisobingiz faol emas, shuning uchun ish baholay olmaysiz. Hech narsa oʻzgarmadi.',
  },
  kk: {
    'tasg.lede':
      'Оқушы тапсыратын және сіз бағалайтын жұмыс, қысқа тесттерден бөлек. Әр тапсырма осы курстың бір жарияланған нұсқасына тиесілі.',
    'tasg.unread':
      'Бұл курстың тапсырмаларын қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tasg.workUnread':
      'Тапсырылған жұмыстарды қазір оқу мүмкін болмады, сондықтан олардың ешқайсысы көрсетілмейді. Бұл ештеңе тапсырылмады деген сөз емес. Бетті қайта жүктеңіз.',
    'tasg.earlierUnread': 'Бұл жұмыстың алдыңғы нұсқаларын қазір оқу мүмкін болмады.',
    'tasg.off':
      'Тапсырмалар қазір бұл сайтта өшірулі. Тапсырманы жасауға да, ашуға да болмайды. Ашық тапсырманы әлі де жабуға немесе одан бас тартуға болады, ал тапсырылған жұмысты әлі де бағалауға болады.',
    'tasg.newTitle': 'Тапсырма жасау',
    'tasg.editTitle': 'Бұл жобаны өзгерту',
    'tasg.newLede':
      'Ол ешбір оқушы көрмейтін жоба ретінде жасалады. Дайын болғанда ашыңыз: ашылғаннан кейін оның мәтінін, мерзімін және жалпы ұпайын өзгерту мүмкін емес.',
    'tasg.noPublished': 'Тапсырмаға жарияланған нұсқа керек, ал бұл курста әлі біреуі де жоқ.',
    'tasg.fFor': 'Кімге арналған',
    'tasg.forAll': 'Осы нұсқаны өз қарқынымен оқып жүргендердің бәрі',
    'tasg.fDueAt': 'Бүкіл сынып үшін мерзім (міндетті емес)',
    'tasg.fDueDays': 'Оқушыға тіркелген күнінен бастап берілетін күндер (міндетті емес)',
    'tasg.fDueHint': 'Бос қалдырылса, мерзім болмайды.',
    'tasg.fTitle': 'Тапсырманың тақырыбы',
    'tasg.fInstructions': 'Оқушыдан не істеу сұралады',
    'tasg.fPoints': 'Бағалаудағы жалпы ұпай (міндетті емес)',
    'tasg.fPointsHint': 'Бос қалдырылса, жұмыс жазбаша пікір алады, ұпай алмайды.',
    'tasg.fLate': 'Мерзімнен кейін тапсырылған жұмысты қабылдап, бағалау',
    'tasg.fLateHint': 'Белгіленбесе, мерзімнен кейін келген жұмыс қабылданбайды.',
    'tasg.create': 'Жоба жасау',
    'tasg.saveDraft': 'Осы жобаны сақтау',
    'tasg.stopEditing': 'Өзгертуді тоқтату',
    'tasg.filesNote':
      'Оқушы жазбаша жұмыс тапсыра алады, ал файл қоймасы бапталған жерде файлдар да тапсыра алады. Файлдар әзірге зиянды бағдарламаларға тексерілмейді.',
    'tasg.none': 'Әлі тапсырма жоқ.',
    'tasg.stDraft': 'Жоба, әлі ашылмаған',
    'tasg.stOpen': 'Оқушыларға ашық',
    'tasg.stClosed': 'Жаңа жұмысқа жабық',
    'tasg.stCancelled': 'Тапсырмадан бас тартылған',
    'tasg.dueDays': 'Тіркелуден мерзімге дейінгі күндер: {count}',
    'tasg.lateRefused': 'Кешіккен жұмыс қабылданбайды',
    'tasg.revOnce': 'Бір рет бағаланады, түзетусіз',
    'tasg.revNoLimit': 'Түзетуге рұқсат бар, шексіз',
    'tasg.revLimit': 'Оқушы тапсыра алатын нұсқалар: {count}',
    'tasg.edit': 'Жобаны өзгерту',
    'tasg.editShut':
      'Бұл жоба ашық емес сыныпқа арналған, немесе күні белгіленген сыныптар өшірулі, сондықтан оны өзгертуге де, ашуға да болмайды. Одан бас тартуға болады.',
    'tasg.open': 'Оқушыларға ашу',
    'tasg.close': 'Жұмыс қабылдауды тоқтату',
    'tasg.closeSure':
      'Бұл тапсырма бойынша жұмыс қабылдау тоқтатылсын ба? Бұдан былай ештеңе тапсыру мүмкін болмайды және оны қайта ашу мүмкін емес. Бұрын тапсырылған жұмысты әлі де бағалауға болады.',
    'tasg.cancel': 'Тапсырмадан бас тарту',
    'tasg.cancelSure':
      'Бұл тапсырмадан бас тартылсын ба? Бас тартылған тапсырманы қайта ашу мүмкін емес.',
    'tasg.revTitle': 'Бағалаудан кейінгі түзету',
    'tasg.revAllow': 'Сіз бағалағаннан кейін оқушыға жұмысты түзетуге рұқсат беру',
    'tasg.revCount': 'Рұқсат етілген нұсқалар, біріншісін қоса есептегенде',
    'tasg.revCountHint': 'Бос қалдырылса, оқушы қалағанынша түзете алады.',
    'tasg.revSave': 'Түзету ережесін сақтау',
    'tasg.revHint':
      'Түзету жұмысты қайтадан жоба ретінде ашады және сіз бағалаған нұсқаны сақтайды. Мерзімнен кейін оқушы тек кешіккен жұмыс қабылданса ғана түзете алады.',
    'tasg.workTitle': 'Оқушылардың жұмыстары',
    'tasg.workNone': 'Әлі ешбір оқушы бұл жұмысты бастаған жоқ.',
    'tasg.work': 'Жұмыс: {code}',
    'tasg.handedIn': 'Тапсырылған уақыты: {date}',
    'tasg.unscanned':
      'Бұл файлдар зиянды бағдарламаларға тексерілмеген. Біреуін ашқанда абай болыңыз.',
    'tasg.fileClear': 'Бұл файлдың қаралғаны жазылған',
    'tasg.fileClearOn': 'Бұл файлдың қаралғаны жазылды: {date}',
    'tasg.fileConcern': 'Бұл файл туралы алаңдаушылық жазылған',
    'tasg.fileConcernOn': 'Бұл файл туралы алаңдаушылық жазылды: {date}',
    'tasg.fileNoReview': 'Бұл файлдың қаралғаны жазылмаған',
    'tasg.fScore': 'Ұпай, жалпы ұпай: {points}',
    'tasg.fFeedback': 'Пікір, сыныпқа емес, осы оқушыға арналған',
    'tasg.mark': 'Бағалап, қайтарып жіберу',
    'tasg.markHint':
      'Қайтарып жібергеннен кейін бағаны өзгерте алмайсыз. Түзетуге рұқсат болса, оқушы сіз бағалауыңыз үшін жаңа нұсқа тапсыра алады.',
    'tasg.drafting': 'Оқушы мұны әлі тапсырған жоқ.',
    'tasg.nMade': 'Жоба жасалды. Сіз ашқанша оны ешбір оқушы көрмейді.',
    'tasg.nEdited': 'Жоба сақталды.',
    'tasg.nOpened': 'Тапсырма оқушыларға ашық.',
    'tasg.nClosed': 'Тапсырма енді жұмыс қабылдамайды.',
    'tasg.nCancelled': 'Тапсырмадан бас тартылды.',
    'tasg.nPolicy': 'Түзету ережесі сақталды.',
    'tasg.nMarked': 'Баға жазылды және жұмыс оқушыға қайтарылды.',
    'tasg.eOff':
      'Тапсырмалар қазір бұл сайтта өшірулі, сондықтан тапсырманы жасауға да, ашуға да болмайды. Ештеңе өзгерген жоқ.',
    'tasg.eClassesOff':
      'Күні белгіленген сыныптар қазір бұл сайтта өшірулі, сондықтан сыныпқа арналған тапсырманы жасауға да, өзгертуге де, ашуға да болмайды. Ештеңе өзгерген жоқ.',
    'tasg.eVersion':
      'Тапсырмаға белсенді курс пен оның жарияланған нұсқасы керек. Ештеңе өзгерген жоқ.',
    'tasg.eClassShut':
      'Ол сынып ашық емес, ал сыныпқа арналған тапсырмаға ашық сынып керек. Ештеңе өзгерген жоқ.',
    'tasg.eTitle': 'Тапсырмаға ең көбі {max} таңбадан тұратын тақырып беріңіз.',
    'tasg.eInstructions': 'Оқушыдан сұралатын нәрсені ең көбі {max} таңбада ұстаңыз.',
    'tasg.eDays': 'Күндер — бүтін сан, бір немесе одан көп. Мерзім болмаса, бос қалдырыңыз.',
    'tasg.eDueRange':
      'Мерзім сыныптың басталуы мен аяқталуының арасында болуы керек. Ештеңе өзгерген жоқ.',
    'tasg.ePastDue':
      'Бұл тапсырманың мерзімі өтіп кеткен және кешіккен жұмыс қабылданбайды, сондықтан оны ашуға болмайды. Ештеңе өзгерген жоқ.',
    'tasg.ePoints': 'Жалпы ұпай — нөлден үлкен сан. Ұпайсыз пікір үшін бос қалдырыңыз.',
    'tasg.eMoved':
      'Бұл тапсырма енді осы бет көрсеткендей емес. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tasg.eLimit':
      'Рұқсат етілген нұсқалар — бүтін сан, бір немесе одан көп. Шек болмаса, бос қалдырыңыз.',
    'tasg.eNotWaiting':
      'Бұл жұмыс енді бағалануын күтіп тұрған жоқ. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tasg.eScore': 'Ұпай — нөлден жұмыстың жалпы ұпайына дейінгі сан.',
    'tasg.eEmptyMark': 'Қайтарып жібермес бұрын ұпай қойыңыз немесе пікір жазыңыз.',
    'tasg.eFeedback': 'Пікірді ең көбі {max} таңбада ұстаңыз.',
    'tasg.eInactive':
      'Тіркелгіңіз белсенді емес, сондықтан жұмыс бағалай алмайсыз. Ештеңе өзгерген жоқ.',
  },
  az: {
    'tasg.lede':
      'Öyrənənin təhvil verdiyi və sizin qiymətləndirdiyiniz iş, qısa testlərdən başqa. Hər tapşırıq bu kursun dərc olunmuş bir versiyasına aiddir.',
    'tasg.unread':
      'Bu kursun tapşırıqlarını hazırda oxumaq olmadı. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tasg.workUnread':
      'Təhvil verilmiş işləri hazırda oxumaq olmadı, ona görə onların heç biri göstərilmir. Bu, heç nə təhvil verilməyib demək deyil. Səhifəni yenidən yükləyin.',
    'tasg.earlierUnread': 'Bu işin əvvəlki versiyalarını hazırda oxumaq olmadı.',
    'tasg.off':
      'Tapşırıqlar hazırda bu saytda söndürülüb. Tapşırıq yaratmaq və ya açmaq olmur. Açıq olan tapşırığı hələ də bağlamaq və ya ləğv etmək olar, təhvil verilmiş işi isə hələ də qiymətləndirmək olar.',
    'tasg.newTitle': 'Tapşırıq yarat',
    'tasg.editTitle': 'Bu qaralamanı dəyiş',
    'tasg.newLede':
      'O, heç bir öyrənənin görmədiyi qaralama kimi yaradılır. Hazır olanda açın: açıldıqdan sonra onun mətnini, son tarixini və ümumi balını daha dəyişmək olmur.',
    'tasg.noPublished':
      'Tapşırığa dərc olunmuş versiya lazımdır, bu kursda isə hələ biri də yoxdur.',
    'tasg.fFor': 'Kimin üçündür',
    'tasg.forAll': 'Bu versiyanı öz tempi ilə öyrənən hər kəs',
    'tasg.fDueAt': 'Bütün sinif üçün son tarix (istəyə bağlı)',
    'tasg.fDueDays': 'Öyrənənə qeydiyyatdan keçdiyi gündən verilən günlər (istəyə bağlı)',
    'tasg.fDueHint': 'Boş saxlanılsa, son tarix olmur.',
    'tasg.fTitle': 'Tapşırığın başlığı',
    'tasg.fInstructions': 'Öyrənəndən nə etmək istənilir',
    'tasg.fPoints': 'Qiymətləndirmədə ümumi bal (istəyə bağlı)',
    'tasg.fPointsHint': 'Boş saxlanılsa, iş yazılı rəy alır, bal almır.',
    'tasg.fLate': 'Son tarixdən sonra təhvil verilən işi qəbul et və qiymətləndir',
    'tasg.fLateHint': 'İşarələnməsə, son tarixdən sonra gələn iş rədd edilir.',
    'tasg.create': 'Qaralama yarat',
    'tasg.saveDraft': 'Bu qaralamanı saxla',
    'tasg.stopEditing': 'Dəyişməyi dayandır',
    'tasg.filesNote':
      'Öyrənən yazı təhvil verə bilər, fayl yaddaşı qurulan yerdə isə fayllar da. Fayllar hazırda zərərli proqramlara görə yoxlanılmır.',
    'tasg.none': 'Hələ tapşırıq yoxdur.',
    'tasg.stDraft': 'Qaralama, hələ açılmayıb',
    'tasg.stOpen': 'Öyrənənlərə açıqdır',
    'tasg.stClosed': 'Yeni işə bağlıdır',
    'tasg.stCancelled': 'Tapşırıq ləğv edilib',
    'tasg.dueDays': 'Qeydiyyatdan son tarixə qədər günlər: {count}',
    'tasg.lateRefused': 'Gecikmiş iş rədd edilir',
    'tasg.revOnce': 'Bir dəfə qiymətləndirilir, düzəlişsiz',
    'tasg.revNoLimit': 'Düzəlişə icazə var, həddsiz',
    'tasg.revLimit': 'Öyrənənin təhvil verə biləcəyi versiyalar: {count}',
    'tasg.edit': 'Qaralamanı dəyiş',
    'tasg.editShut':
      'Bu qaralama açıq olmayan sinif üçündür, ya da tarixli siniflər söndürülüb, ona görə onu dəyişmək və ya açmaq olmur. Onu ləğv etmək olar.',
    'tasg.open': 'Öyrənənlərə aç',
    'tasg.close': 'İş qəbulunu dayandır',
    'tasg.closeSure':
      'Bu tapşırıq üçün iş qəbulu dayandırılsın? Daha heç nə təhvil vermək olmayacaq və onu yenidən açmaq olmur. Artıq təhvil verilmiş işi hələ də qiymətləndirmək olar.',
    'tasg.cancel': 'Tapşırığı ləğv et',
    'tasg.cancelSure': 'Bu tapşırıq ləğv edilsin? Ləğv edilmiş tapşırığı yenidən açmaq olmur.',
    'tasg.revTitle': 'Qiymətləndirmədən sonra düzəliş',
    'tasg.revAllow': 'Siz qiymətləndirdikdən sonra öyrənənə işə düzəliş etməyə icazə ver',
    'tasg.revCount': 'İcazə verilən versiyalar, birincisi daxil olmaqla',
    'tasg.revCountHint': 'Boş saxlanılsa, öyrənən istədiyi qədər düzəliş edə bilər.',
    'tasg.revSave': 'Düzəliş qaydasını yadda saxla',
    'tasg.revHint':
      'Düzəliş işi yenidən qaralama kimi açır və sizin qiymətləndirdiyiniz versiyanı saxlayır. Son tarixdən sonra öyrənən yalnız gecikmiş iş qəbul olunursa düzəliş edə bilər.',
    'tasg.workTitle': 'Öyrənənlərin işləri',
    'tasg.workNone': 'Hələ heç bir öyrənən bu işə başlamayıb.',
    'tasg.work': 'İş: {code}',
    'tasg.handedIn': 'Təhvil verilib: {date}',
    'tasg.unscanned':
      'Bu fayllar zərərli proqramlara görə yoxlanılmayıb. Birini açanda ehtiyatlı olun.',
    'tasg.fileClear': 'Bu fayla baxıldığı qeydə alınıb',
    'tasg.fileClearOn': 'Bu fayla baxıldığı qeydə alındı: {date}',
    'tasg.fileConcern': 'Bu faylla bağlı narahatlıq qeyd edilib',
    'tasg.fileConcernOn': 'Bu faylla bağlı narahatlıq qeyd edildi: {date}',
    'tasg.fileNoReview': 'Bu fayla baxıldığı qeydə alınmayıb',
    'tasg.fScore': 'Bal, ümumi bal: {points}',
    'tasg.fFeedback': 'Rəy, sinif üçün yox, bu öyrənən üçün',
    'tasg.mark': 'Qiymətləndir və geri göndər',
    'tasg.markHint':
      'Geri göndərdikdən sonra qiyməti dəyişə bilməzsiniz. Düzəlişə icazə varsa, öyrənən sizin qiymətləndirməyiniz üçün yeni versiya təhvil verə bilər.',
    'tasg.drafting': 'Öyrənən bunu hələ təhvil verməyib.',
    'tasg.nMade': 'Qaralama yaradıldı. Siz açana qədər heç bir öyrənən onu görmür.',
    'tasg.nEdited': 'Qaralama yadda saxlanıldı.',
    'tasg.nOpened': 'Tapşırıq öyrənənlərə açıqdır.',
    'tasg.nClosed': 'Tapşırıq daha iş qəbul etmir.',
    'tasg.nCancelled': 'Tapşırıq ləğv edildi.',
    'tasg.nPolicy': 'Düzəliş qaydası yadda saxlanıldı.',
    'tasg.nMarked': 'Qiymət qeydə alındı və iş öyrənənə qayıtdı.',
    'tasg.eOff':
      'Tapşırıqlar hazırda bu saytda söndürülüb, ona görə tapşırıq yaratmaq və ya açmaq olmur. Heç nə dəyişmədi.',
    'tasg.eClassesOff':
      'Tarixli siniflər hazırda bu saytda söndürülüb, ona görə sinif üçün tapşırıq yaratmaq, dəyişmək və ya açmaq olmur. Heç nə dəyişmədi.',
    'tasg.eVersion':
      'Tapşırığa aktiv kurs və onun dərc olunmuş versiyası lazımdır. Heç nə dəyişmədi.',
    'tasg.eClassShut':
      'O sinif açıq deyil, sinif üçün tapşırığa isə açıq sinif lazımdır. Heç nə dəyişmədi.',
    'tasg.eTitle': 'Tapşırığa ən çoxu {max} simvoldan ibarət başlıq verin.',
    'tasg.eInstructions': 'Öyrənəndən istənilən şeyi ən çoxu {max} simvolda saxlayın.',
    'tasg.eDays': 'Günlər tam ədəddir, bir və ya daha çox. Son tarix yoxdursa, boş saxlayın.',
    'tasg.eDueRange': 'Son tarix sinfin başlanğıcı ilə sonu arasında olmalıdır. Heç nə dəyişmədi.',
    'tasg.ePastDue':
      'Bu tapşırığın son tarixi keçib və gecikmiş iş rədd edilir, ona görə onu açmaq olmur. Heç nə dəyişmədi.',
    'tasg.ePoints': 'Ümumi bal sıfırdan böyük ədəddir. Balsız rəy üçün boş saxlayın.',
    'tasg.eMoved':
      'Bu tapşırıq artıq bu səhifənin göstərdiyi kimi deyil. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tasg.eLimit':
      'İcazə verilən versiyalar tam ədəddir, bir və ya daha çox. Hədd yoxdursa, boş saxlayın.',
    'tasg.eNotWaiting':
      'Bu iş artıq qiymətləndirilməni gözləmir. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tasg.eScore': 'Bal sıfırdan işin ümumi balına qədər olan ədəddir.',
    'tasg.eEmptyMark': 'Geri göndərməzdən əvvəl bal verin və ya rəy yazın.',
    'tasg.eFeedback': 'Rəyi ən çoxu {max} simvolda saxlayın.',
    'tasg.eInactive':
      'Hesabınız aktiv deyil, ona görə iş qiymətləndirə bilməzsiniz. Heç nə dəyişmədi.',
  },
  tg: {
    'tasg.lede':
      'Коре, ки омӯзанда месупорад ва шумо баҳо мегузоред, ғайр аз санҷишҳои кӯтоҳ. Ҳар супориш ба як нусхаи нашршудаи ин курс тааллуқ дорад.',
    'tasg.unread':
      'Супоришҳои ин курсро ҳоло хондан муяссар нашуд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tasg.workUnread':
      'Корҳои супурдашударо ҳоло хондан муяссар нашуд, бинобар ин ҳеҷ кадоми онҳо нишон дода намешавад. Ин маънои онро надорад, ки чизе супурда нашудааст. Саҳифаро аз нав бор кунед.',
    'tasg.earlierUnread': 'Нусхаҳои пештараи ин корро ҳоло хондан муяссар нашуд.',
    'tasg.off':
      'Супоришҳо ҳоло дар ин сомона хомӯшанд. Супоришро сохтан ё кушодан мумкин нест. Супориши кушодаро ҳанӯз бастан ё бекор кардан мумкин аст, ва ба кори супурдашуда ҳанӯз баҳо гузоштан мумкин аст.',
    'tasg.newTitle': 'Сохтани супориш',
    'tasg.editTitle': 'Тағйир додани ин сиёҳнавис',
    'tasg.newLede':
      'Он ҳамчун сиёҳнависе сохта мешавад, ки ҳеҷ омӯзанда намебинад. Вақте тайёр шуд, кушоед: пас аз кушодан матн, мӯҳлат ва холи умумии онро дигар тағйир додан мумкин нест.',
    'tasg.noPublished':
      'Ба супориш нусхаи нашршуда лозим аст, ва ин курс ҳанӯз ягонтои онро надорад.',
    'tasg.fFor': 'Барои кӣ аст',
    'tasg.forAll': 'Ҳар касе, ки ин нусхаро бо суръати худ меомӯзад',
    'tasg.fDueAt': 'Мӯҳлат барои тамоми синф (ихтиёрӣ)',
    'tasg.fDueDays': 'Рӯзҳое, ки омӯзанда аз рӯзи сабти номаш дорад (ихтиёрӣ)',
    'tasg.fDueHint': 'Агар холӣ монад, мӯҳлат нест.',
    'tasg.fTitle': 'Сарлавҳаи супориш',
    'tasg.fInstructions': 'Аз омӯзанда чӣ кор талаб мешавад',
    'tasg.fPoints': 'Холи умумие, ки кор аз он баҳо мегирад (ихтиёрӣ)',
    'tasg.fPointsHint': 'Агар холӣ монад, кор шарҳи хаттӣ мегирад ва хол намегирад.',
    'tasg.fLate': 'Кореро, ки пас аз мӯҳлат супурда мешавад, қабул кунед ва баҳо гузоред',
    'tasg.fLateHint': 'Агар ишора нашавад, коре, ки пас аз мӯҳлат меояд, рад мешавад.',
    'tasg.create': 'Сохтани сиёҳнавис',
    'tasg.saveDraft': 'Сабти ҳамин сиёҳнавис',
    'tasg.stopEditing': 'Бас кардани тағйирдиҳӣ',
    'tasg.filesNote':
      'Омӯзанда метавонад навишта супорад ва, дар ҷое ки анбори файлҳо танзим шудааст, файлҳо низ. Файлҳо ҳоло барои барномаҳои зараровар санҷида намешаванд.',
    'tasg.none': 'Ҳанӯз супорише нест.',
    'tasg.stDraft': 'Сиёҳнавис, ҳанӯз кушода нашудааст',
    'tasg.stOpen': 'Барои омӯзандагон кушода аст',
    'tasg.stClosed': 'Барои кори нав баста аст',
    'tasg.stCancelled': 'Супориш бекор шудааст',
    'tasg.dueDays': 'Рӯзҳо аз сабти ном то мӯҳлат: {count}',
    'tasg.lateRefused': 'Кори дермонда рад мешавад',
    'tasg.revOnce': 'Як маротиба баҳо мегирад, бе ислоҳ',
    'tasg.revNoLimit': 'Ислоҳ иҷозат аст, бе ҳад',
    'tasg.revLimit': 'Нусхаҳое, ки омӯзанда метавонад супорад: {count}',
    'tasg.edit': 'Тағйир додани сиёҳнавис',
    'tasg.editShut':
      'Ин сиёҳнавис барои синфест, ки кушода нест, ё синфҳои санадор хомӯшанд, бинобар ин онро тағйир додан ё кушодан мумкин нест. Онро бекор кардан мумкин аст.',
    'tasg.open': 'Кушодан барои омӯзандагон',
    'tasg.close': 'Бас кардани қабули кор',
    'tasg.closeSure':
      'Қабули кор барои ин супориш бас карда шавад? Дигар чизе супурдан мумкин намешавад, ва онро дубора кушодан мумкин нест. Ба кори аллакай супурдашуда ҳанӯз баҳо гузоштан мумкин аст.',
    'tasg.cancel': 'Бекор кардани супориш',
    'tasg.cancelSure':
      'Ин супориш бекор карда шавад? Супориши бекоршударо дубора кушодан мумкин нест.',
    'tasg.revTitle': 'Ислоҳ пас аз баҳогузорӣ',
    'tasg.revAllow': 'Ба омӯзанда иҷозат диҳед, ки пас аз баҳогузории шумо корро ислоҳ кунад',
    'tasg.revCount': 'Нусхаҳои иҷозатшуда, бо ҳисоби якум',
    'tasg.revCountHint': 'Агар холӣ монад, омӯзанда метавонад ҳар қадар хоҳад ислоҳ кунад.',
    'tasg.revSave': 'Сабти қоидаи ислоҳ',
    'tasg.revHint':
      'Ислоҳ корро дубора ҳамчун сиёҳнавис мекушояд ва нусхаеро, ки шумо баҳо гузоштед, нигоҳ медорад. Пас аз мӯҳлат омӯзанда танҳо дар сурате ислоҳ карда метавонад, ки кори дермонда қабул шавад.',
    'tasg.workTitle': 'Корҳои омӯзандагон',
    'tasg.workNone': 'Ҳанӯз ҳеҷ омӯзанда ин корро оғоз накардааст.',
    'tasg.work': 'Кор: {code}',
    'tasg.handedIn': 'Супурда шуд: {date}',
    'tasg.unscanned':
      'Ин файлҳо барои барномаҳои зараровар санҷида нашудаанд. Ҳангоми кушодани яке аз онҳо эҳтиёт кунед.',
    'tasg.fileClear': 'Баррасии ин файл сабт шудааст',
    'tasg.fileClearOn': 'Баррасии ин файл сабт шуд: {date}',
    'tasg.fileConcern': 'Дар бораи ин файл нигаронӣ қайд шудааст',
    'tasg.fileConcernOn': 'Нигаронӣ дар бораи ин файл қайд шуд: {date}',
    'tasg.fileNoReview': 'Баррасии ин файл сабт нашудааст',
    'tasg.fScore': 'Хол, аз холи умумии {points}',
    'tasg.fFeedback': 'Шарҳ, барои ин омӯзанда, на барои синф',
    'tasg.mark': 'Баҳо гузоред ва баргардонед',
    'tasg.markHint':
      'Пас аз баргардондан шумо баҳоро тағйир дода наметавонед. Агар ислоҳ иҷозат бошад, омӯзанда метавонад нусхаи нав супорад, то шумо баҳо гузоред.',
    'tasg.drafting': 'Омӯзанда инро ҳанӯз насупурдааст.',
    'tasg.nMade': 'Сиёҳнавис сохта шуд. То шумо накушоед, ҳеҷ омӯзанда онро намебинад.',
    'tasg.nEdited': 'Сиёҳнавис сабт шуд.',
    'tasg.nOpened': 'Супориш барои омӯзандагон кушода аст.',
    'tasg.nClosed': 'Супориш дигар кор қабул намекунад.',
    'tasg.nCancelled': 'Супориш бекор шуд.',
    'tasg.nPolicy': 'Қоидаи ислоҳ сабт шуд.',
    'tasg.nMarked': 'Баҳо сабт шуд ва кор ба омӯзанда баргашт.',
    'tasg.eOff':
      'Супоришҳо ҳоло дар ин сомона хомӯшанд, бинобар ин супоришро сохтан ё кушодан мумкин нест. Чизе тағйир наёфт.',
    'tasg.eClassesOff':
      'Синфҳои санадор ҳоло дар ин сомона хомӯшанд, бинобар ин супориши синфро сохтан, тағйир додан ё кушодан мумкин нест. Чизе тағйир наёфт.',
    'tasg.eVersion': 'Ба супориш курси фаъол ва нусхаи нашршудаи он лозим аст. Чизе тағйир наёфт.',
    'tasg.eClassShut':
      'Он синф кушода нест, ва ба супориши синф синфи кушода лозим аст. Чизе тағйир наёфт.',
    'tasg.eTitle': 'Ба супориш сарлавҳа диҳед, на бештар аз {max} аломат.',
    'tasg.eInstructions':
      'Он чиро, ки аз омӯзанда талаб мешавад, на бештар аз {max} аломат нигоҳ доред.',
    'tasg.eDays': 'Рӯзҳо адади бутунанд, як ё бештар. Агар мӯҳлат набошад, холӣ гузоред.',
    'tasg.eDueRange': 'Мӯҳлат бояд дар байни оғози синф ва анҷоми он бошад. Чизе тағйир наёфт.',
    'tasg.ePastDue':
      'Мӯҳлати ин супориш гузаштааст ва кори дермонда рад мешавад, бинобар ин онро кушодан мумкин нест. Чизе тағйир наёфт.',
    'tasg.ePoints': 'Холи умумӣ ададест аз сифр калонтар. Барои шарҳи бе хол холӣ гузоред.',
    'tasg.eMoved':
      'Ин супориш дигар он тавр нест, ки ин саҳифа нишон дода буд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tasg.eLimit':
      'Нусхаҳои иҷозатшуда адади бутунанд, як ё бештар. Агар ҳад набошад, холӣ гузоред.',
    'tasg.eNotWaiting':
      'Ин кор дигар мунтазири баҳогузорӣ нест. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tasg.eScore': 'Хол ададест аз сифр то холи умумии кор.',
    'tasg.eEmptyMark': 'Пеш аз баргардондан хол гузоред ё шарҳ нависед.',
    'tasg.eFeedback': 'Шарҳро на бештар аз {max} аломат нигоҳ доред.',
    'tasg.eInactive':
      'Ҳисоби шумо фаъол нест, бинобар ин шумо ба кор баҳо гузошта наметавонед. Чизе тағйир наёфт.',
  },
  ky: {
    'tasg.lede':
      'Окуучу тапшырган жана сиз баалаган иш, кыска тесттерден тышкары. Ар бир тапшырма бул курстун бир жарыяланган версиясына таандык.',
    'tasg.unread':
      'Бул курстун тапшырмаларын азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tasg.workUnread':
      'Тапшырылган иштерди азыр окуу мүмкүн болгон жок, ошондуктан алардын эч бири көрсөтүлгөн жок. Бул эч нерсе тапшырылган эмес дегенди билдирбейт. Баракты кайра жүктөңүз.',
    'tasg.earlierUnread': 'Бул иштин мурунку версияларын азыр окуу мүмкүн болгон жок.',
    'tasg.off':
      'Тапшырмалар азыр бул сайтта өчүрүлгөн. Тапшырманы түзүүгө да, ачууга да болбойт. Ачык тапшырманы дагы эле жабууга же жокко чыгарууга болот, ал эми тапшырылган ишти дагы эле баалоого болот.',
    'tasg.newTitle': 'Тапшырма түзүү',
    'tasg.editTitle': 'Бул караламаны өзгөртүү',
    'tasg.newLede':
      'Ал эч бир окуучу көрбөгөн каралама катары түзүлөт. Даяр болгондо ачыңыз: ачылгандан кийин анын текстин, мөөнөтүн жана жалпы упайын өзгөртүүгө болбойт.',
    'tasg.noPublished':
      'Тапшырмага жарыяланган версия керек, ал эми бул курста азырынча бирөө да жок.',
    'tasg.fFor': 'Кимге арналган',
    'tasg.forAll': 'Бул версияны өз темпи менен окуп жаткандардын баары',
    'tasg.fDueAt': 'Бүт класс үчүн мөөнөт (милдеттүү эмес)',
    'tasg.fDueDays': 'Окуучуга катталган күнүнөн тартып берилген күндөр (милдеттүү эмес)',
    'tasg.fDueHint': 'Бош калтырылса, мөөнөт болбойт.',
    'tasg.fTitle': 'Тапшырманын аталышы',
    'tasg.fInstructions': 'Окуучудан эмне кылуу суралат',
    'tasg.fPoints': 'Баалоодогу жалпы упай (милдеттүү эмес)',
    'tasg.fPointsHint': 'Бош калтырылса, иш жазуу түрүндөгү пикир алат, упай албайт.',
    'tasg.fLate': 'Мөөнөттөн кийин тапшырылган ишти кабыл алып, баалоо',
    'tasg.fLateHint': 'Белгиленбесе, мөөнөттөн кийин келген иш четке кагылат.',
    'tasg.create': 'Каралама түзүү',
    'tasg.saveDraft': 'Ушул караламаны сактоо',
    'tasg.stopEditing': 'Өзгөртүүнү токтотуу',
    'tasg.filesNote':
      'Окуучу жазуу ишин тапшыра алат, ал эми файл сактагычы орнотулган жерде файлдарды да тапшыра алат. Файлдар азырынча зыяндуу программаларга текшерилбейт.',
    'tasg.none': 'Азырынча тапшырма жок.',
    'tasg.stDraft': 'Каралама, азырынча ачыла элек',
    'tasg.stOpen': 'Окуучуларга ачык',
    'tasg.stClosed': 'Жаңы ишке жабык',
    'tasg.stCancelled': 'Тапшырма жокко чыгарылган',
    'tasg.dueDays': 'Каттоодон мөөнөткө чейинки күндөр: {count}',
    'tasg.lateRefused': 'Кечиккен иш четке кагылат',
    'tasg.revOnce': 'Бир жолу бааланат, оңдоосуз',
    'tasg.revNoLimit': 'Оңдоого уруксат бар, чексиз',
    'tasg.revLimit': 'Окуучу тапшыра ала турган версиялар: {count}',
    'tasg.edit': 'Караламаны өзгөртүү',
    'tasg.editShut':
      'Бул каралама ачык эмес класс үчүн, же датасы белгиленген класстар өчүрүлгөн, ошондуктан аны өзгөртүүгө да, ачууга да болбойт. Аны жокко чыгарууга болот.',
    'tasg.open': 'Окуучуларга ачуу',
    'tasg.close': 'Иш кабыл алууну токтотуу',
    'tasg.closeSure':
      'Бул тапшырма боюнча иш кабыл алуу токтотулсунбу? Мындан ары эч нерсе тапшырууга болбойт жана аны кайра ачууга болбойт. Мурун тапшырылган ишти дагы эле баалоого болот.',
    'tasg.cancel': 'Тапшырманы жокко чыгаруу',
    'tasg.cancelSure':
      'Бул тапшырма жокко чыгарылсынбы? Жокко чыгарылган тапшырманы кайра ачууга болбойт.',
    'tasg.revTitle': 'Баалоодон кийинки оңдоо',
    'tasg.revAllow': 'Сиз баалагандан кийин окуучуга ишти оңдоого уруксат берүү',
    'tasg.revCount': 'Уруксат берилген версиялар, биринчисин кошо эсептегенде',
    'tasg.revCountHint': 'Бош калтырылса, окуучу каалашынча оңдой алат.',
    'tasg.revSave': 'Оңдоо эрежесин сактоо',
    'tasg.revHint':
      'Оңдоо ишти кайрадан каралама катары ачат жана сиз баалаган версияны сактап калат. Мөөнөттөн кийин окуучу кечиккен иш кабыл алынса гана оңдой алат.',
    'tasg.workTitle': 'Окуучулардын иштери',
    'tasg.workNone': 'Азырынча эч бир окуучу бул ишти баштай элек.',
    'tasg.work': 'Иш: {code}',
    'tasg.handedIn': 'Тапшырылган убагы: {date}',
    'tasg.unscanned':
      'Бул файлдар зыяндуу программаларга текшерилген эмес. Бирин ачканда этият болуңуз.',
    'tasg.fileClear': 'Бул файлдын каралганы жазылган',
    'tasg.fileClearOn': 'Бул файлдын каралганы жазылды: {date}',
    'tasg.fileConcern': 'Бул файл боюнча тынчсыздануу жазылган',
    'tasg.fileConcernOn': 'Бул файл боюнча тынчсыздануу жазылды: {date}',
    'tasg.fileNoReview': 'Бул файлдын каралганы жазылган эмес',
    'tasg.fScore': 'Упай, жалпы упай: {points}',
    'tasg.fFeedback': 'Пикир, класска эмес, ушул окуучуга арналган',
    'tasg.mark': 'Баалап, кайтарып жиберүү',
    'tasg.markHint':
      'Кайтарып жибергенден кийин бааны өзгөртө албайсыз. Оңдоого уруксат болсо, окуучу сиз баалашыңыз үчүн жаңы версия тапшыра алат.',
    'tasg.drafting': 'Окуучу муну азырынча тапшыра элек.',
    'tasg.nMade': 'Каралама түзүлдү. Сиз ачмайынча аны эч бир окуучу көрбөйт.',
    'tasg.nEdited': 'Каралама сакталды.',
    'tasg.nOpened': 'Тапшырма окуучуларга ачык.',
    'tasg.nClosed': 'Тапшырма мындан ары иш кабыл албайт.',
    'tasg.nCancelled': 'Тапшырма жокко чыгарылды.',
    'tasg.nPolicy': 'Оңдоо эрежеси сакталды.',
    'tasg.nMarked': 'Баа жазылды жана иш окуучуга кайтарылды.',
    'tasg.eOff':
      'Тапшырмалар азыр бул сайтта өчүрүлгөн, ошондуктан тапшырманы түзүүгө да, ачууга да болбойт. Эч нерсе өзгөргөн жок.',
    'tasg.eClassesOff':
      'Датасы белгиленген класстар азыр бул сайтта өчүрүлгөн, ошондуктан класс үчүн тапшырманы түзүүгө да, өзгөртүүгө да, ачууга да болбойт. Эч нерсе өзгөргөн жок.',
    'tasg.eVersion':
      'Тапшырмага активдүү курс жана анын жарыяланган версиясы керек. Эч нерсе өзгөргөн жок.',
    'tasg.eClassShut':
      'Ал класс ачык эмес, ал эми класс үчүн тапшырмага ачык класс керек. Эч нерсе өзгөргөн жок.',
    'tasg.eTitle': 'Тапшырмага эң көп дегенде {max} белгиден турган аталыш бериңиз.',
    'tasg.eInstructions': 'Окуучудан суралган нерсени эң көп дегенде {max} белгиде кармаңыз.',
    'tasg.eDays': 'Күндөр — бүтүн сан, бир же андан көп. Мөөнөт болбосо, бош калтырыңыз.',
    'tasg.eDueRange':
      'Мөөнөт класстын башталышы менен аягынын ортосунда болушу керек. Эч нерсе өзгөргөн жок.',
    'tasg.ePastDue':
      'Бул тапшырманын мөөнөтү өтүп кеткен жана кечиккен иш четке кагылат, ошондуктан аны ачууга болбойт. Эч нерсе өзгөргөн жок.',
    'tasg.ePoints': 'Жалпы упай — нөлдөн чоң сан. Упайсыз пикир үчүн бош калтырыңыз.',
    'tasg.eMoved':
      'Бул тапшырма эми ушул барак көрсөткөндөй эмес. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tasg.eLimit':
      'Уруксат берилген версиялар — бүтүн сан, бир же андан көп. Чек болбосо, бош калтырыңыз.',
    'tasg.eNotWaiting':
      'Бул иш эми бааланышын күтүп турган жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tasg.eScore': 'Упай — нөлдөн иштин жалпы упайына чейинки сан.',
    'tasg.eEmptyMark': 'Кайтарып жиберерден мурун упай коюңуз же пикир жазыңыз.',
    'tasg.eFeedback': 'Пикирди эң көп дегенде {max} белгиде кармаңыз.',
    'tasg.eInactive':
      'Аккаунтуңуз активдүү эмес, ошондуктан иш баалай албайсыз. Эч нерсе өзгөргөн жок.',
  },
  tk: {
    'tasg.lede':
      'Öwrenijiniň tabşyrýan we siziň bahalandyrýan işiňiz, gysga synaglardan başga. Her ýumuş bu kursuň çap edilen bir wersiýasyna degişli.',
    'tasg.unread':
      'Bu kursuň ýumuşlaryny häzir okap bolmady. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tasg.workUnread':
      'Tabşyrylan işleri häzir okap bolmady, şonuň üçin olaryň hiç biri görkezilmeýär. Bu hiç zat tabşyrylmady diýmek däl. Sahypany täzeden ýükläň.',
    'tasg.earlierUnread': 'Bu işiň öňki wersiýalaryny häzir okap bolmady.',
    'tasg.off':
      'Ýumuşlar häzir bu saýtda öçürilen. Ýumuş döredip hem, açyp hem bolmaýar. Açyk ýumşy henizem ýapyp ýa-da ýatyryp bolýar, tabşyrylan işi bolsa henizem bahalandyryp bolýar.',
    'tasg.newTitle': 'Ýumuş döretmek',
    'tasg.editTitle': 'Bu garalamany üýtgetmek',
    'tasg.newLede':
      'Ol hiç bir öwrenijiniň görmeýän garalamasy hökmünde döredilýär. Taýýar bolanda açyň: açylandan soň onuň tekstini, möhletini we jemi balyny indi üýtgedip bolmaýar.',
    'tasg.noPublished': 'Ýumuş üçin çap edilen wersiýa gerek, bu kursda bolsa entek biri hem ýok.',
    'tasg.fFor': 'Kim üçin',
    'tasg.forAll': 'Bu wersiýany öz depgininde öwrenýänleriň hemmesi',
    'tasg.fDueAt': 'Tutuş synp üçin möhlet (hökmany däl)',
    'tasg.fDueDays': 'Öwrenijä ýazylan gününden başlap berilýän günler (hökmany däl)',
    'tasg.fDueHint': 'Boş goýulsa, möhlet bolmaýar.',
    'tasg.fTitle': 'Ýumşuň ady',
    'tasg.fInstructions': 'Öwrenijiden näme etmek soralýar',
    'tasg.fPoints': 'Bahalandyrmadaky jemi bal (hökmany däl)',
    'tasg.fPointsHint': 'Boş goýulsa, iş ýazmaça syn alýar, bal almaýar.',
    'tasg.fLate': 'Möhletden soň tabşyrylan işi kabul et we bahalandyr',
    'tasg.fLateHint': 'Bellenmese, möhletden soň gelen iş ret edilýär.',
    'tasg.create': 'Garalama döretmek',
    'tasg.saveDraft': 'Şu garalamany sakla',
    'tasg.stopEditing': 'Üýtgetmegi bes et',
    'tasg.filesNote':
      'Öwreniji ýazgy tabşyryp bilýär, faýl ammary gurlan ýerde bolsa faýllary hem. Faýllar häzirlikçe zyýanly programmalara barlanmaýar.',
    'tasg.none': 'Entek ýumuş ýok.',
    'tasg.stDraft': 'Garalama, entek açylmadyk',
    'tasg.stOpen': 'Öwrenijilere açyk',
    'tasg.stClosed': 'Täze işe ýapyk',
    'tasg.stCancelled': 'Ýumuş ýatyrylan',
    'tasg.dueDays': 'Ýazylmakdan möhlete çenli günler: {count}',
    'tasg.lateRefused': 'Gijä galan iş ret edilýär',
    'tasg.revOnce': 'Bir gezek bahalandyrylýar, düzedişsiz',
    'tasg.revNoLimit': 'Düzedişe rugsat bar, çäksiz',
    'tasg.revLimit': 'Öwrenijiniň tabşyryp biljek wersiýalary: {count}',
    'tasg.edit': 'Garalamany üýtgetmek',
    'tasg.editShut':
      'Bu garalama açyk däl synp üçin, ýa-da senesi bellenen synplar öçürilen, şonuň üçin ony üýtgedip hem, açyp hem bolmaýar. Ony ýatyryp bolýar.',
    'tasg.open': 'Öwrenijilere açmak',
    'tasg.close': 'Iş kabul etmegi bes et',
    'tasg.closeSure':
      'Bu ýumuş üçin iş kabul etmek bes edilsinmi? Mundan beýläk hiç zat tabşyryp bolmaz we ony täzeden açyp bolmaýar. Öň tabşyrylan işi henizem bahalandyryp bolýar.',
    'tasg.cancel': 'Ýumşy ýatyrmak',
    'tasg.cancelSure': 'Bu ýumuş ýatyrylsynmy? Ýatyrylan ýumşy täzeden açyp bolmaýar.',
    'tasg.revTitle': 'Bahalandyrmadan soňky düzediş',
    'tasg.revAllow': 'Siz bahalandyranyňyzdan soň öwrenijä işi düzetmäge rugsat ber',
    'tasg.revCount': 'Rugsat edilen wersiýalar, birinjisini hem goşmak bilen',
    'tasg.revCountHint': 'Boş goýulsa, öwreniji isledigiçe düzedip bilýär.',
    'tasg.revSave': 'Düzediş düzgünini sakla',
    'tasg.revHint':
      'Düzediş işi täzeden garalama hökmünde açýar we siziň bahalandyran wersiýaňyzy saklaýar. Möhletden soň öwreniji diňe gijä galan iş kabul edilýän bolsa düzedip bilýär.',
    'tasg.workTitle': 'Öwrenijileriň işleri',
    'tasg.workNone': 'Entek hiç bir öwreniji bu işe başlamady.',
    'tasg.work': 'Iş: {code}',
    'tasg.handedIn': 'Tabşyrylan wagty: {date}',
    'tasg.unscanned':
      'Bu faýllar zyýanly programmalara barlanmady. Birini açanyňyzda seresap boluň.',
    'tasg.fileClear': 'Bu faýla seredilendigi ýazylan',
    'tasg.fileClearOn': 'Bu faýla seredilendigi ýazyldy: {date}',
    'tasg.fileConcern': 'Bu faýl barada alada bellenen',
    'tasg.fileConcernOn': 'Bu faýl barada alada bellendi: {date}',
    'tasg.fileNoReview': 'Bu faýla seredilendigi ýazylmadyk',
    'tasg.fScore': 'Bal, jemi bal: {points}',
    'tasg.fFeedback': 'Syn, synp üçin däl-de, şu öwreniji üçin',
    'tasg.mark': 'Bahalandyr we yzyna iber',
    'tasg.markHint':
      'Yzyna iberilenden soň bahany üýtgedip bilmersiňiz. Düzedişe rugsat bar bolsa, öwreniji siziň bahalandyrmagyňyz üçin täze wersiýa tabşyryp bilýär.',
    'tasg.drafting': 'Öwreniji muny entek tabşyrmady.',
    'tasg.nMade': 'Garalama döredildi. Siz açýançaňyz ony hiç bir öwreniji görmeýär.',
    'tasg.nEdited': 'Garalama saklandy.',
    'tasg.nOpened': 'Ýumuş öwrenijilere açyk.',
    'tasg.nClosed': 'Ýumuş indi iş kabul etmeýär.',
    'tasg.nCancelled': 'Ýumuş ýatyryldy.',
    'tasg.nPolicy': 'Düzediş düzgüni saklandy.',
    'tasg.nMarked': 'Baha ýazyldy we iş öwrenijä gaýdyp geldi.',
    'tasg.eOff':
      'Ýumuşlar häzir bu saýtda öçürilen, şonuň üçin ýumuş döredip hem, açyp hem bolmaýar. Hiç zat üýtgemedi.',
    'tasg.eClassesOff':
      'Senesi bellenen synplar häzir bu saýtda öçürilen, şonuň üçin synp üçin ýumuş döredip hem, üýtgedip hem, açyp hem bolmaýar. Hiç zat üýtgemedi.',
    'tasg.eVersion': 'Ýumuş üçin işjeň kurs we onuň çap edilen wersiýasy gerek. Hiç zat üýtgemedi.',
    'tasg.eClassShut':
      'Ol synp açyk däl, synp üçin ýumşa bolsa açyk synp gerek. Hiç zat üýtgemedi.',
    'tasg.eTitle': 'Ýumşa iň köp {max} nyşandan ybarat at beriň.',
    'tasg.eInstructions': 'Öwrenijiden soralýan zady iň köp {max} nyşanda saklaň.',
    'tasg.eDays': 'Günler bitin san, bir ýa-da ondan köp. Möhlet ýok bolsa, boş goýuň.',
    'tasg.eDueRange':
      'Möhlet synpyň başlanýan wagty bilen gutarýan wagtynyň arasynda bolmaly. Hiç zat üýtgemedi.',
    'tasg.ePastDue':
      'Bu ýumşuň möhleti geçdi we gijä galan iş ret edilýär, şonuň üçin ony açyp bolmaýar. Hiç zat üýtgemedi.',
    'tasg.ePoints': 'Jemi bal noldan uly san. Balsyz syn üçin boş goýuň.',
    'tasg.eMoved':
      'Bu ýumuş indi şu sahypanyň görkezişi ýaly däl. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tasg.eLimit':
      'Rugsat edilen wersiýalar bitin san, bir ýa-da ondan köp. Çäk ýok bolsa, boş goýuň.',
    'tasg.eNotWaiting':
      'Bu iş indi bahalandyrylmagyna garaşmaýar. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tasg.eScore': 'Bal noldan işiň jemi balyna çenli san.',
    'tasg.eEmptyMark': 'Yzyna ibermezden öň bal goýuň ýa-da syn ýazyň.',
    'tasg.eFeedback': 'Syny iň köp {max} nyşanda saklaň.',
    'tasg.eInactive':
      'Hasabyňyz işjeň däl, şonuň üçin iş bahalandyryp bilmersiňiz. Hiç zat üýtgemedi.',
  },
  ta: {
    'tasg.lede':
      'கற்பவர் சமர்ப்பிக்கும், நீங்கள் மதிப்பிடும் பணி; வினாடி வினாக்கள் இதில் சேராது. ஒவ்வொரு ஒப்படைப்பும் இந்தப் பாடநெறியின் வெளியிடப்பட்ட ஒரு பதிப்பைச் சேர்ந்தது.',
    'tasg.unread':
      'இந்தப் பாடநெறியின் ஒப்படைப்புகளை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tasg.workUnread':
      'சமர்ப்பிக்கப்பட்ட பணிகளை இப்போது படிக்க முடியவில்லை, எனவே அவற்றில் எதுவும் காட்டப்படவில்லை. எதுவும் சமர்ப்பிக்கப்படவில்லை என்று அதற்குப் பொருள் இல்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tasg.earlierUnread': 'இந்தப் பணியின் முந்தைய பதிப்புகளை இப்போது படிக்க முடியவில்லை.',
    'tasg.off':
      'ஒப்படைப்புகள் இப்போது இந்தத் தளத்தில் அணைக்கப்பட்டுள்ளன. ஒப்படைப்பை உருவாக்கவோ திறக்கவோ முடியாது. திறந்திருக்கும் ஒன்றை இன்னும் மூடலாம் அல்லது ரத்து செய்யலாம்; சமர்ப்பிக்கப்பட்ட பணியை இன்னும் மதிப்பிடலாம்.',
    'tasg.newTitle': 'ஒப்படைப்பை உருவாக்கு',
    'tasg.editTitle': 'இந்த வரைவை மாற்று',
    'tasg.newLede':
      'இது எந்தக் கற்பவரும் பார்க்காத வரைவாக உருவாக்கப்படுகிறது. தயாரானதும் திறக்கவும்: திறந்த பிறகு அதன் உரை, கடைசி நேரம், மொத்த மதிப்பெண் ஆகியவற்றை இனி மாற்ற முடியாது.',
    'tasg.noPublished':
      'ஒப்படைப்புக்கு வெளியிடப்பட்ட பதிப்பு தேவை; இந்தப் பாடநெறிக்கு இன்னும் ஒன்றும் இல்லை.',
    'tasg.fFor': 'இது யாருக்கு',
    'tasg.forAll': 'இந்தப் பதிப்பைத் தம் வேகத்தில் படிக்கும் அனைவரும்',
    'tasg.fDueAt': 'முழு வகுப்புக்குமான கடைசி நேரம் (விருப்பத்தேர்வு)',
    'tasg.fDueDays': 'சேர்ந்த நாளிலிருந்து கற்பவருக்கு உள்ள நாட்கள் (விருப்பத்தேர்வு)',
    'tasg.fDueHint': 'காலியாக விட்டால், கடைசி நேரம் இல்லை.',
    'tasg.fTitle': 'ஒப்படைப்பின் தலைப்பு',
    'tasg.fInstructions': 'கற்பவரிடம் என்ன செய்யக் கேட்கப்படுகிறது',
    'tasg.fPoints': 'மதிப்பிடுவதற்கான மொத்த மதிப்பெண் (விருப்பத்தேர்வு)',
    'tasg.fPointsHint':
      'காலியாக விட்டால், பணிக்கு எழுத்துவடிவக் கருத்து கிடைக்கும், மதிப்பெண் கிடையாது.',
    'tasg.fLate': 'கடைசி நேரத்துக்குப் பிறகு சமர்ப்பிக்கப்படும் பணியை ஏற்று மதிப்பிடு',
    'tasg.fLateHint': 'தேர்வு செய்யாவிட்டால், கடைசி நேரத்துக்குப் பிறகு வரும் பணி மறுக்கப்படும்.',
    'tasg.create': 'வரைவை உருவாக்கு',
    'tasg.saveDraft': 'இந்த வரைவைச் சேமி',
    'tasg.stopEditing': 'மாற்றுவதை நிறுத்து',
    'tasg.filesNote':
      'கற்பவர் எழுத்துப் பணியைச் சமர்ப்பிக்கலாம்; கோப்புச் சேமிப்பகம் அமைக்கப்பட்ட இடத்தில் கோப்புகளையும் சமர்ப்பிக்கலாம். கோப்புகள் தற்போது தீம்பொருளுக்காக ஸ்கேன் செய்யப்படுவதில்லை.',
    'tasg.none': 'இன்னும் ஒப்படைப்புகள் இல்லை.',
    'tasg.stDraft': 'வரைவு, இன்னும் திறக்கப்படவில்லை',
    'tasg.stOpen': 'கற்பவர்களுக்குத் திறந்துள்ளது',
    'tasg.stClosed': 'புதிய பணிக்கு மூடப்பட்டுள்ளது',
    'tasg.stCancelled': 'ஒப்படைப்பு ரத்து செய்யப்பட்டது',
    'tasg.dueDays': 'சேர்ந்ததிலிருந்து கடைசி நேரம் வரையிலான நாட்கள்: {count}',
    'tasg.lateRefused': 'தாமதமான பணி மறுக்கப்படும்',
    'tasg.revOnce': 'ஒருமுறை மதிப்பிடப்படும், திருத்தம் இல்லை',
    'tasg.revNoLimit': 'திருத்தம் அனுமதிக்கப்படுகிறது, வரம்பு இல்லை',
    'tasg.revLimit': 'கற்பவர் சமர்ப்பிக்கக்கூடிய பதிப்புகள்: {count}',
    'tasg.edit': 'வரைவை மாற்று',
    'tasg.editShut':
      'இந்த வரைவு திறக்கப்படாத வகுப்புக்கானது, அல்லது தேதியிட்ட வகுப்புகள் அணைக்கப்பட்டுள்ளன; எனவே இதை மாற்றவோ திறக்கவோ முடியாது. இதை ரத்து செய்யலாம்.',
    'tasg.open': 'கற்பவர்களுக்குத் திற',
    'tasg.close': 'பணி ஏற்பதை நிறுத்து',
    'tasg.closeSure':
      'இந்த ஒப்படைப்புக்குப் பணி ஏற்பதை நிறுத்தவா? இனி எதையும் சமர்ப்பிக்க முடியாது, இதை மீண்டும் திறக்கவும் முடியாது. ஏற்கெனவே சமர்ப்பிக்கப்பட்ட பணியை இன்னும் மதிப்பிடலாம்.',
    'tasg.cancel': 'ஒப்படைப்பை ரத்து செய்',
    'tasg.cancelSure':
      'இந்த ஒப்படைப்பை ரத்து செய்யவா? ரத்து செய்யப்பட்ட ஒப்படைப்பை மீண்டும் திறக்க முடியாது.',
    'tasg.revTitle': 'மதிப்பீட்டுக்குப் பிறகு திருத்தம்',
    'tasg.revAllow': 'நீங்கள் மதிப்பிட்ட பிறகு கற்பவர் பணியைத் திருத்த அனுமதி',
    'tasg.revCount': 'அனுமதிக்கப்படும் பதிப்புகள், முதலாவதையும் சேர்த்து',
    'tasg.revCountHint': 'காலியாக விட்டால், கற்பவர் விரும்பும் அளவுக்குத் திருத்தலாம்.',
    'tasg.revSave': 'திருத்த விதியைச் சேமி',
    'tasg.revHint':
      'திருத்தம் பணியை மீண்டும் வரைவாகத் திறந்து, நீங்கள் மதிப்பிட்ட பதிப்பை வைத்திருக்கும். கடைசி நேரத்துக்குப் பிறகு, தாமதமான பணி ஏற்கப்பட்டால் மட்டுமே கற்பவர் திருத்த முடியும்.',
    'tasg.workTitle': 'கற்பவர்களின் பணிகள்',
    'tasg.workNone': 'இன்னும் எந்தக் கற்பவரும் இந்தப் பணியைத் தொடங்கவில்லை.',
    'tasg.work': 'பணி: {code}',
    'tasg.handedIn': 'சமர்ப்பிக்கப்பட்ட நேரம்: {date}',
    'tasg.unscanned':
      'இந்தக் கோப்புகள் தீம்பொருளுக்காக ஸ்கேன் செய்யப்படவில்லை. ஒன்றைத் திறக்கும்போது கவனமாக இருங்கள்.',
    'tasg.fileClear': 'இந்தக் கோப்பின் மறுஆய்வு பதிவாகியுள்ளது',
    'tasg.fileClearOn': 'இந்தக் கோப்பின் மறுஆய்வு பதிவான நேரம்: {date}',
    'tasg.fileConcern': 'இந்தக் கோப்பு குறித்து ஒரு கவலை குறிக்கப்பட்டுள்ளது',
    'tasg.fileConcernOn': 'இந்தக் கோப்பு குறித்த கவலை குறிக்கப்பட்ட நேரம்: {date}',
    'tasg.fileNoReview': 'இந்தக் கோப்பின் மறுஆய்வு எதுவும் பதிவாகவில்லை',
    'tasg.fScore': 'மதிப்பெண், மொத்த மதிப்பெண்: {points}',
    'tasg.fFeedback': 'கருத்து, வகுப்புக்கு அல்ல, இந்தக் கற்பவருக்கு மட்டும்',
    'tasg.mark': 'மதிப்பிட்டுத் திருப்பி அனுப்பு',
    'tasg.markHint':
      'திருப்பி அனுப்பிய பிறகு மதிப்பீட்டை மாற்ற முடியாது. திருத்தம் அனுமதிக்கப்பட்டால், நீங்கள் மதிப்பிடுவதற்காகக் கற்பவர் புதிய பதிப்பைச் சமர்ப்பிக்கலாம்.',
    'tasg.drafting': 'கற்பவர் இதை இன்னும் சமர்ப்பிக்கவில்லை.',
    'tasg.nMade':
      'வரைவு உருவாக்கப்பட்டது. நீங்கள் திறக்கும் வரை எந்தக் கற்பவரும் அதைப் பார்க்க மாட்டார்.',
    'tasg.nEdited': 'வரைவு சேமிக்கப்பட்டது.',
    'tasg.nOpened': 'ஒப்படைப்பு கற்பவர்களுக்குத் திறந்துள்ளது.',
    'tasg.nClosed': 'ஒப்படைப்பு இனி பணியை ஏற்காது.',
    'tasg.nCancelled': 'ஒப்படைப்பு ரத்து செய்யப்பட்டது.',
    'tasg.nPolicy': 'திருத்த விதி சேமிக்கப்பட்டது.',
    'tasg.nMarked': 'மதிப்பீடு பதிவானது; பணி கற்பவரிடம் திரும்பியது.',
    'tasg.eOff':
      'ஒப்படைப்புகள் இப்போது இந்தத் தளத்தில் அணைக்கப்பட்டுள்ளன, எனவே ஒப்படைப்பை உருவாக்கவோ திறக்கவோ முடியாது. எதுவும் மாற்றப்படவில்லை.',
    'tasg.eClassesOff':
      'தேதியிட்ட வகுப்புகள் இப்போது இந்தத் தளத்தில் அணைக்கப்பட்டுள்ளன, எனவே வகுப்புக்கான ஒப்படைப்பை உருவாக்கவோ மாற்றவோ திறக்கவோ முடியாது. எதுவும் மாற்றப்படவில்லை.',
    'tasg.eVersion':
      'ஒப்படைப்புக்குச் செயலில் உள்ள பாடநெறியும் அதன் வெளியிடப்பட்ட பதிப்பும் தேவை. எதுவும் மாற்றப்படவில்லை.',
    'tasg.eClassShut':
      'அந்த வகுப்பு திறந்திருக்கவில்லை; வகுப்புக்கான ஒப்படைப்புக்குத் திறந்த வகுப்பு தேவை. எதுவும் மாற்றப்படவில்லை.',
    'tasg.eTitle': 'ஒப்படைப்புக்கு ஒரு தலைப்பு கொடுங்கள், அதிகபட்சம் {max} எழுத்துகளில்.',
    'tasg.eInstructions': 'கற்பவரிடம் கேட்கப்படுவதை அதிகபட்சம் {max} எழுத்துகளுக்குள் வையுங்கள்.',
    'tasg.eDays':
      'நாட்கள் ஒரு முழு எண், ஒன்று அல்லது அதற்கு மேல். கடைசி நேரம் இல்லையெனில் காலியாக விடுங்கள்.',
    'tasg.eDueRange':
      'கடைசி நேரம் வகுப்பின் தொடக்கத்துக்கும் முடிவுக்கும் இடையில் இருக்க வேண்டும். எதுவும் மாற்றப்படவில்லை.',
    'tasg.ePastDue':
      'இந்த ஒப்படைப்பின் கடைசி நேரம் கடந்துவிட்டது, தாமதமான பணி மறுக்கப்படும்; எனவே இதைத் திறக்க முடியாது. எதுவும் மாற்றப்படவில்லை.',
    'tasg.ePoints':
      'மொத்த மதிப்பெண் பூஜ்ஜியத்தைவிடப் பெரிய எண். மதிப்பெண் இல்லாத கருத்துக்குக் காலியாக விடுங்கள்.',
    'tasg.eMoved':
      'இந்த ஒப்படைப்பு இனி இந்தப் பக்கம் காட்டியபடி இல்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tasg.eLimit':
      'அனுமதிக்கப்படும் பதிப்புகள் ஒரு முழு எண், ஒன்று அல்லது அதற்கு மேல். வரம்பு இல்லையெனில் காலியாக விடுங்கள்.',
    'tasg.eNotWaiting':
      'இந்தப் பணி இனி மதிப்பீட்டுக்காகக் காத்திருக்கவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tasg.eScore': 'மதிப்பெண் என்பது பூஜ்ஜியம் முதல் பணியின் மொத்த மதிப்பெண் வரையிலான ஓர் எண்.',
    'tasg.eEmptyMark': 'திருப்பி அனுப்பும் முன் மதிப்பெண் கொடுங்கள் அல்லது கருத்து எழுதுங்கள்.',
    'tasg.eFeedback': 'கருத்தை அதிகபட்சம் {max} எழுத்துகளுக்குள் வையுங்கள்.',
    'tasg.eInactive':
      'உங்கள் கணக்கு செயலில் இல்லை, எனவே நீங்கள் பணியை மதிப்பிட முடியாது. எதுவும் மாற்றப்படவில்லை.',
  },
  ne: {
    'tasg.lede':
      'सिकारुले बुझाउने र तपाईंले जाँच्ने काम, क्विजबाहेक। हरेक गृहकार्य यो कोर्सको एउटा प्रकाशित संस्करणको हुन्छ।',
    'tasg.unread':
      'यो कोर्सका गृहकार्यहरू अहिले पढ्न सकिएन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tasg.workUnread':
      'बुझाइएका कामहरू अहिले पढ्न सकिएन, त्यसैले तीमध्ये कुनै पनि देखाइएको छैन। यसको अर्थ केही बुझाइएको छैन भन्ने होइन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tasg.earlierUnread': 'यो कामका अघिल्ला संस्करणहरू अहिले पढ्न सकिएन।',
    'tasg.off':
      'गृहकार्यहरू अहिले यो साइटमा बन्द गरिएका छन्। गृहकार्य बनाउन वा खोल्न सकिँदैन। खुला रहेको गृहकार्य अझै बन्द वा रद्द गर्न सकिन्छ, र बुझाइसकिएको काम अझै जाँच्न सकिन्छ।',
    'tasg.newTitle': 'गृहकार्य बनाउनुहोस्',
    'tasg.editTitle': 'यो मस्यौदा फेर्नुहोस्',
    'tasg.newLede':
      'यो कुनै सिकारुले नदेख्ने मस्यौदाका रूपमा बन्छ। तयार भएपछि खोल्नुहोस्: खुलेपछि यसका शब्द, अन्तिम मिति र पूर्णाङ्क फेर्न सकिँदैन।',
    'tasg.noPublished': 'गृहकार्यलाई प्रकाशित संस्करण चाहिन्छ, र यो कोर्सको अझै एउटा पनि छैन।',
    'tasg.fFor': 'यो कसका लागि हो',
    'tasg.forAll': 'यो संस्करण आफ्नै गतिमा पढ्ने सबै जना',
    'tasg.fDueAt': 'पूरै कक्षाका लागि अन्तिम मिति (ऐच्छिक)',
    'tasg.fDueDays': 'भर्ना भएको दिनदेखि सिकारुले पाउने दिन (ऐच्छिक)',
    'tasg.fDueHint': 'खाली छोडिएमा कुनै अन्तिम मिति हुँदैन।',
    'tasg.fTitle': 'गृहकार्यको शीर्षक',
    'tasg.fInstructions': 'सिकारुलाई के गर्न भनिएको छ',
    'tasg.fPoints': 'जाँचको पूर्णाङ्क (ऐच्छिक)',
    'tasg.fPointsHint': 'खाली छोडिएमा कामले लिखित प्रतिक्रिया पाउँछ, अङ्क पाउँदैन।',
    'tasg.fLate': 'अन्तिम मितिपछि बुझाइएको काम स्वीकार गरी जाँच्नुहोस्',
    'tasg.fLateHint': 'चिह्न नलगाइएमा अन्तिम मितिपछि आएको काम अस्वीकार गरिन्छ।',
    'tasg.create': 'मस्यौदा बनाउनुहोस्',
    'tasg.saveDraft': 'यो मस्यौदा सुरक्षित गर्नुहोस्',
    'tasg.stopEditing': 'फेर्न छोड्नुहोस्',
    'tasg.filesNote':
      'सिकारुले लिखित काम बुझाउन सक्छ, र फाइल भण्डारण तयार भएको ठाउँमा फाइलहरू पनि। फाइलहरू अहिले मालवेयरका लागि स्क्यान गरिँदैनन्।',
    'tasg.none': 'अझै कुनै गृहकार्य छैन।',
    'tasg.stDraft': 'मस्यौदा, अझै खोलिएको छैन',
    'tasg.stOpen': 'सिकारुहरूका लागि खुला',
    'tasg.stClosed': 'नयाँ कामका लागि बन्द',
    'tasg.stCancelled': 'गृहकार्य रद्द गरिएको',
    'tasg.dueDays': 'भर्नादेखि अन्तिम मितिसम्मका दिन: {count}',
    'tasg.lateRefused': 'ढिलो बुझाएको काम अस्वीकार गरिन्छ',
    'tasg.revOnce': 'एक पटक जाँचिन्छ, सच्याउन पाइँदैन',
    'tasg.revNoLimit': 'सच्याउन पाइन्छ, कुनै सीमा छैन',
    'tasg.revLimit': 'सिकारुले बुझाउन पाउने संस्करण: {count}',
    'tasg.edit': 'मस्यौदा फेर्नुहोस्',
    'tasg.editShut':
      'यो मस्यौदा खुला नभएको कक्षाका लागि हो, वा मिति तोकिएका कक्षाहरू बन्द गरिएका छन्, त्यसैले यसलाई फेर्न वा खोल्न सकिँदैन। यसलाई रद्द गर्न सकिन्छ।',
    'tasg.open': 'सिकारुहरूका लागि खोल्नुहोस्',
    'tasg.close': 'काम लिन बन्द गर्नुहोस्',
    'tasg.closeSure':
      'यो गृहकार्यका लागि काम लिन बन्द गर्ने? अब थप केही बुझाउन सकिने छैन, र यसलाई फेरि खोल्न सकिँदैन। पहिले बुझाइएको काम अझै जाँच्न सकिन्छ।',
    'tasg.cancel': 'गृहकार्य रद्द गर्नुहोस्',
    'tasg.cancelSure': 'यो गृहकार्य रद्द गर्ने? रद्द गरिएको गृहकार्य फेरि खोल्न सकिँदैन।',
    'tasg.revTitle': 'जाँचपछि सच्याउने',
    'tasg.revAllow': 'तपाईंले जाँचेपछि सिकारुलाई काम सच्याउन दिनुहोस्',
    'tasg.revCount': 'अनुमति दिइएका संस्करण, पहिलो समेत गनेर',
    'tasg.revCountHint': 'खाली छोडिएमा सिकारुले चाहेजति पटक सच्याउन सक्छ।',
    'tasg.revSave': 'सच्याउने नियम सुरक्षित गर्नुहोस्',
    'tasg.revHint':
      'सच्याउँदा काम फेरि मस्यौदाका रूपमा खुल्छ र तपाईंले जाँचेको संस्करण राखिन्छ। अन्तिम मितिपछि ढिलो बुझाएको काम स्वीकार गरिने भए मात्र सिकारुले सच्याउन सक्छ।',
    'tasg.workTitle': 'सिकारुहरूका काम',
    'tasg.workNone': 'अझै कुनै सिकारुले यो काम सुरु गरेको छैन।',
    'tasg.work': 'काम: {code}',
    'tasg.handedIn': 'बुझाइएको समय: {date}',
    'tasg.unscanned':
      'यी फाइलहरू मालवेयरका लागि स्क्यान गरिएका छैनन्। कुनै फाइल खोल्दा होसियार हुनुहोस्।',
    'tasg.fileClear': 'यो फाइलको समीक्षा अभिलेख गरिएको छ',
    'tasg.fileClearOn': 'यो फाइलको समीक्षा अभिलेख गरिएको समय: {date}',
    'tasg.fileConcern': 'यो फाइलबारे एउटा चिन्ता टिपिएको छ',
    'tasg.fileConcernOn': 'यो फाइलबारे चिन्ता टिपिएको समय: {date}',
    'tasg.fileNoReview': 'यो फाइलको कुनै समीक्षा अभिलेख गरिएको छैन',
    'tasg.fScore': 'अङ्क, पूर्णाङ्क: {points}',
    'tasg.fFeedback': 'प्रतिक्रिया, कक्षाका लागि होइन, यो सिकारुका लागि',
    'tasg.mark': 'जाँचेर फिर्ता पठाउनुहोस्',
    'tasg.markHint':
      'फिर्ता पठाएपछि तपाईंले जाँच फेर्न सक्नुहुन्न। सच्याउन पाइने भए सिकारुले तपाईंले जाँच्नका लागि नयाँ संस्करण बुझाउन सक्छ।',
    'tasg.drafting': 'सिकारुले यो अझै बुझाएको छैन।',
    'tasg.nMade': 'मस्यौदा बन्यो। तपाईंले नखोलेसम्म कुनै सिकारुले यो देख्दैन।',
    'tasg.nEdited': 'मस्यौदा सुरक्षित भयो।',
    'tasg.nOpened': 'गृहकार्य सिकारुहरूका लागि खुला छ।',
    'tasg.nClosed': 'गृहकार्यले अब काम लिँदैन।',
    'tasg.nCancelled': 'गृहकार्य रद्द भयो।',
    'tasg.nPolicy': 'सच्याउने नियम सुरक्षित भयो।',
    'tasg.nMarked': 'जाँच अभिलेख भयो र काम सिकारुकहाँ फर्कियो।',
    'tasg.eOff':
      'गृहकार्यहरू अहिले यो साइटमा बन्द गरिएका छन्, त्यसैले गृहकार्य बनाउन वा खोल्न सकिँदैन। केही फेरिएन।',
    'tasg.eClassesOff':
      'मिति तोकिएका कक्षाहरू अहिले यो साइटमा बन्द गरिएका छन्, त्यसैले कक्षाका लागि गृहकार्य बनाउन, फेर्न वा खोल्न सकिँदैन। केही फेरिएन।',
    'tasg.eVersion': 'गृहकार्यलाई सक्रिय कोर्स र त्यसको प्रकाशित संस्करण चाहिन्छ। केही फेरिएन।',
    'tasg.eClassShut':
      'त्यो कक्षा खुला छैन, र कक्षाका लागि गृहकार्यलाई खुला कक्षा चाहिन्छ। केही फेरिएन।',
    'tasg.eTitle': 'गृहकार्यलाई एउटा शीर्षक दिनुहोस्, बढीमा {max} अक्षरमा।',
    'tasg.eInstructions': 'सिकारुलाई गर्न भनिएको कुरा बढीमा {max} अक्षरमा राख्नुहोस्।',
    'tasg.eDays': 'दिन एउटा पूर्ण सङ्ख्या हो, एक वा बढी। अन्तिम मिति नभए खाली छोड्नुहोस्।',
    'tasg.eDueRange': 'अन्तिम मिति कक्षा सुरु हुने र सकिने समयको बीचमा हुनुपर्छ। केही फेरिएन।',
    'tasg.ePastDue':
      'यो गृहकार्यको अन्तिम मिति बितिसकेको छ र ढिलो बुझाएको काम अस्वीकार गरिन्छ, त्यसैले यसलाई खोल्न सकिँदैन। केही फेरिएन।',
    'tasg.ePoints':
      'पूर्णाङ्क शून्यभन्दा ठूलो सङ्ख्या हो। अङ्कबिनाको प्रतिक्रियाका लागि खाली छोड्नुहोस्।',
    'tasg.eMoved':
      'यो गृहकार्य अब यो पृष्ठले देखाएजस्तो छैन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tasg.eLimit':
      'अनुमति दिइएका संस्करण एउटा पूर्ण सङ्ख्या हो, एक वा बढी। सीमा नभए खाली छोड्नुहोस्।',
    'tasg.eNotWaiting': 'यो काम अब जाँचको प्रतीक्षामा छैन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tasg.eScore': 'अङ्क शून्यदेखि कामको पूर्णाङ्कसम्मको सङ्ख्या हो।',
    'tasg.eEmptyMark': 'फिर्ता पठाउनुअघि अङ्क दिनुहोस् वा प्रतिक्रिया लेख्नुहोस्।',
    'tasg.eFeedback': 'प्रतिक्रिया बढीमा {max} अक्षरमा राख्नुहोस्।',
    'tasg.eInactive': 'तपाईंको खाता सक्रिय छैन, त्यसैले तपाईं काम जाँच्न सक्नुहुन्न। केही फेरिएन।',
  },
};
