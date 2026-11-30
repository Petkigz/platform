import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * A teacher's page for one course, `/teach/[courseId]`: who the course is
 * for, the language it is taught in, the subjects it is found under, whether
 * finishing a version earns a certificate, the versions that were rejected
 * with what the reviewer wrote and the form that appeals one, and the links
 * at the foot. Every refusal of one of those is said by name.
 *
 * Written on 2026-11-30, in the same twenty-seven languages as the rest of
 * the teacher's side (`teach.ts`, `tmon.ts`). **Written by the people who
 * built the site and read by no speaker.** Several sentences say what a
 * teacher can rely on: that a subject is how a course is found, that a
 * certificate cannot be edited once issued and can be checked by anybody
 * holding its number, that a version which is no longer a draft cannot be
 * changed here, that somebody other than the reviewer who rejected a version
 * decides an appeal, and what to do when nobody can say whether something
 * was saved. A wrong one of those has a teacher waiting for something that
 * will not happen, or saving twice. Nothing here enforces any of it: the
 * database decides, whatever the sentence says. `tcrs.rejLede`,
 * `tcrs.apLede`, `tcrs.certLede`, `tcrs.eLocked` and `tcrs.eUnsure` are the
 * ones a speaker should read first.
 *
 * Thirteen of the ninety-four sentences say in English exactly what an older
 * sentence says ("Teaching", the version's number, "Saving…", the two
 * audiences, "Language", "Cancel", two of the refusals, the two kinds of
 * review, "Assignments" and "Live classes"), and are that sentence's
 * translation copied, so that one thing keeps one name across the pages. The
 * other eighty-one were written here, with the words the older pages use:
 * `rasg.ts` for a reviewer, `vpan.ts` for a review, `teach.ts` for a draft,
 * `policy.versionNo` for a version, `rreg.ts` for a subject, the
 * certificates pages for a certificate, `staff.ts` for an appeal. "Cohorts"
 * and "Reports" had no older sentence and were named here.
 *
 * A sentence that ends in a count, a date, a kind of review or what a
 * reviewer wrote ends with it in every language, so that no language needs
 * it in the middle of a clause whose grammar depends on it. The two age
 * limits (`tcrs.audChildHint`, `tcrs.audAdultHint`) and the two length
 * limits (`tcrs.eDesign`, `tcrs.eReason`) are the exceptions: a number that
 * the code fixes and that does not change with what is counted.
 *
 * Not here: the course's title, a subject's name, a language's own name,
 * the name of a certificate's design, what a reviewer wrote when rejecting a
 * version and what a teacher writes when appealing, which are somebody's own
 * words in whatever language they were typed. Nothing the database says in
 * its own words is here either: a refusal reaches the reader as one of the
 * `tcrs.e…` sentences or not at all. The sentence the route sends beside a
 * refusal's name is English and is for whoever reads the network log; the
 * page does not show it. The curriculum, the import, the quiz drafts and the
 * assessments lower on the same page are still English only, and
 * `tcrs.english` says so above them.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/tcrs.txt`.
 */
export const TCRS: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'tcrs.eyebrow': 'التدريس',
    'tcrs.versions': 'عدد الإصدارات: {count}',
    'tcrs.unread': 'تعذّرت قراءة هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tcrs.versionsUnread':
      'تعذّرت قراءة إصدارات هذه الدورة الآن، فلا يُعرض منها شيء. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tcrs.noVersion': 'ليس لهذه الدورة إصدار بعد، فليس فيها مكان يحمل المحتوى.',
    'tcrs.noDraft':
      'لا يوجد إصدار مسودة. إنشاء واحد هو طريقتك لإجراء التغييرات دون المساس بما يدرسه المتعلّمون الآن.',
    'tcrs.rehearse': 'جرّب الإصدار كله',
    'tcrs.rehearseNote':
      'كل درس كما يلقاه المتعلّم: ما هو فارغ، وما ليس فيه شيء يُشغَّل. هذه ملاحظات لا حاجز؛ والإرسال ما زال يتم من هذه الصفحة.',
    'tcrs.english':
      'المنهج والاستيراد ومسودات الاختبارات والتقييمات أدناه ما زالت مكتوبة بالإنجليزية فقط.',
    'tcrs.editorUnread':
      'تعذّرت قراءة المنهج والتقييمات الآن، فلا تُعرض. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tcrs.beforeTitle': 'قبل أن يُنشر هذا',
    'tcrs.beforeUnread':
      'تعذّرت الآن قراءة ما يحتاجه هذا الإصدار قبل أن يُنشر. حمّل الصفحة من جديد.',
    'tcrs.version': 'الإصدار: {number}',
    'tcrs.saving': 'جارٍ الحفظ…',
    'tcrs.audTitle': 'لمن هذه الدورة',
    'tcrs.audLede':
      'على أي رفّ تقف الدورة، والأعمار التي تشملها. كل تغيير يُسجَّل باسمك، فجواب «من قرّر هذا؟» شخص دائمًا.',
    'tcrs.audChild': 'متعلّمون صغار',
    'tcrs.audChildHint': 'دون {max}. تظهر خلف باب المتعلّمين الصغار.',
    'tcrs.audAdult': 'بالغون',
    'tcrs.audAdultHint': '{min} فما فوق. تظهر خلف باب البالغين.',
    'tcrs.audBoth': 'كلاهما',
    'tcrs.audBothHint': 'كُتبت لتُدرَّس لأيٍّ منهما. تظهر خلف البابين.',
    'tcrs.audAges': 'الأعمار',
    'tcrs.audAllAges':
      'عدم اختيار شيء يعني كل الأعمار التي يسمح بها هذا الجمهور، وهو ما كانت تعنيه كل دورة قبل أن يُطرح هذا السؤال.',
    'tcrs.audSave': 'احفظ لمن هي',
    'tcrs.lngTitle': 'بأي لغة تُدرَّس',
    'tcrs.lngLede':
      'لغة واحدة للدورة كلها. تظهر في صفحة الدورة وفي تصفية قائمة الدورات. لا تترجم شيئًا: تبقى الدورة باللغة التي تدرّسها بها.',
    'tcrs.lngField': 'اللغة',
    'tcrs.lngRtl':
      'هذا الخط يُقرأ من اليمين إلى اليسار. العناوين والأوصاف تُرتَّب بحسب النص نفسه، فتظهر في اتجاهها الصحيح دون أن تغيّر شيئًا.',
    'tcrs.lngSave': 'احفظ اللغة',
    'tcrs.lngUnread':
      'تعذّرت قراءة قائمة اللغات الآن، فلا يمكن تغيير اللغة هنا. حمّل الصفحة من جديد.',
    'tcrs.subTitle': 'المواد',
    'tcrs.subLede':
      'هكذا يجد المتعلّمون الدورة. اختر مادة واحدة على الأقل: الدورة التي بلا مادة لا تظهر تحت أي مادة.',
    'tcrs.subGroup': 'الفروع',
    'tcrs.subSave': 'احفظ المواد',
    'tcrs.subFixed': 'هذه ثابتة، لأن هذا الإصدار لم يعد مسودة. المواد المصنَّف تحتها: {count}',
    'tcrs.subFixedNone':
      'هذا الإصدار بلا مواد ولم يعد مسودة، فلا يمكن تصنيفه تحت أي مادة. إصدار جديد هو ما يصلح ذلك.',
    'tcrs.subUnread': 'تعذّرت قراءة المواد الآن. حمّل الصفحة من جديد.',
    'tcrs.certTitle': 'ماذا يعني إتمام هذا',
    'tcrs.certLede':
      'الشهادة سجلّ بأن متعلّمًا مسمًّى أتمّ هذا الإصدار من هذه الدورة. يصدرها فريق العمل مرة واحدة، ولا تُعدَّل بعدها، ويستطيع كل من يحمل رقمها أن يتحقق منها دون تسجيل الدخول.',
    'tcrs.certBox': 'المتعلّمون الذين يتمّون هذا الإصدار ينالون شهادة',
    'tcrs.certDesign': 'التصميم الذي تُطبع عليه',
    'tcrs.certDesignHint':
      'اسم يُحفظ مع الشهادة. يبيّن أي تصميم استُعمل، فلا يعيد تغيير التصميم لاحقًا كتابة شهادات مُنحت من قبل.',
    'tcrs.certPublished':
      'هذا الإصدار منشور ومجمَّد. إصدار جديد هو طريقتك لتغيير ما تعد به الدورة.',
    'tcrs.certInReview': 'أُرسل هذا الإصدار للمراجعة. ما يعد به جزء مما يُراجَع.',
    'tcrs.certRetired': 'هذا الإصدار متقاعد. لا يمكن تغيير ما يعد به.',
    'tcrs.certSave': 'احفظ ما يعد به',
    'tcrs.certUnread': 'تعذّرت الآن قراءة ما يعد به هذا الإصدار. حمّل الصفحة من جديد.',
    'tcrs.rejTitle': 'الإصدارات المرفوضة',
    'tcrs.rejLede':
      'الرفض ليس نهائيًا. إن فات المراجعة شيء فتظلّم منه: سيقرّر شخص غير المراجع الذي رفضه.',
    'tcrs.rejUnread': 'تعذّرت الآن قراءة هل رُفض إصدار. حمّل الصفحة من جديد.',
    'tcrs.rejNoNumber': 'إصدار لم يُسجَّل له رقم',
    'tcrs.rejScope': 'نوع المراجعة: {scope}',
    'tcrs.scopeTechnical': 'تقنية',
    'tcrs.scopeScholarly': 'علمية',
    'tcrs.rejOn': 'تاريخ القرار: {day}',
    'tcrs.rejWhy': 'ما كتبه المراجع: {reason}',
    'tcrs.rejAppealed': 'قُدّم تظلّم وهو ينتظر قرارًا.',
    'tcrs.apOpen': 'تظلّم من هذا الرفض',
    'tcrs.apTitle': 'التظلّم من الرفض',
    'tcrs.apLede': 'قل ما فات المراجعة. سيقرّر شخص غير المراجع الذي رفضه: لا أحد يحكم في قراره هو.',
    'tcrs.apField': 'مِمَّ تتظلّم؟',
    'tcrs.apExample': 'الاستشهاد في الحاشية الثانية؛ والصياغة مطابقة لطبعة المدينة',
    'tcrs.apFile': 'قدّم التظلّم',
    'tcrs.apCancel': 'إلغاء',
    'tcrs.nAudience': 'حُفظ. هذا ما يراه المتعلّمون حين يصلون إلى الدورة.',
    'tcrs.nLanguage': 'حُفظ. هذا ما يقرؤه المتعلّم قبل أن يفتح الدورة.',
    'tcrs.nSubjects': 'حُفظ. المواد المصنَّف تحتها: {count}',
    'tcrs.nCertOn': 'حُفظ. يمكن منح شهادة للمتعلّمين الذين يتمّون هذا الإصدار.',
    'tcrs.nCertOff': 'حُفظ. هذا الإصدار لم يعد يعد بشهادة.',
    'tcrs.nSame': 'لم يتغيّر شيء: كان يقول هذا من قبل.',
    'tcrs.nAppeal': 'قُدّم التظلّم. سيقرّر شخص غير المراجع الذي رفضه.',
    'tcrs.eSignedOut': 'سجّل الدخول من جديد أولًا.',
    'tcrs.eNotYours': 'لا يستطيع فعل ذلك إلا مؤلف هذه الدورة. لم يتغيّر شيء.',
    'tcrs.eGone': 'ذلك لم يعد موجودًا. حمّل الصفحة من جديد.',
    'tcrs.eLocked':
      'ذلك الإصدار لم يعد يمكن تغييره هنا، لأنه لم يعد مسودة. لم يتغيّر شيء. حمّل الصفحة من جديد لترى أين وصل.',
    'tcrs.eAudience': 'اختر المتعلّمين الصغار أو البالغين أو كليهما.',
    'tcrs.eBand':
      'أحد الأعمار المختارة ليس مما يمكن أن يكون لذلك الجمهور. ألغِ اختياره، أو غيّر لمن هي الدورة.',
    'tcrs.eLanguage':
      'اختر لغة من القائمة. إن كانت التي اخترتها قد زالت منها فحمّل الصفحة من جديد.',
    'tcrs.eSubjects': 'اختر مادة واحدة على الأقل، وإلا لن يُعثر على الدورة أبدًا.',
    'tcrs.eNoSubject': 'إحدى تلك المواد لم تعد في السجل. حمّل الصفحة من جديد واختر مما هو موجود.',
    'tcrs.eDesign': 'سمِّ التصميم الذي تُطبع عليه الشهادة، بما لا يزيد على {max} حرفًا.',
    'tcrs.eHeld':
      'هناك من يحمل شهادة من هذا الإصدار، فلا يمكنه أن يكفّ عن الوعد بها. لم يتغيّر شيء.',
    'tcrs.eReason': 'قل مِمَّ تتظلّم، بما لا يزيد على {max} حرفًا.',
    'tcrs.eNotRejected': 'ذلك القرار ليس رفضًا، فلا شيء يُتظلَّم منه. حمّل الصفحة من جديد.',
    'tcrs.eAppealed': 'هناك تظلّم مفتوح على هذا القرار من قبل.',
    'tcrs.eRefused': 'لم يُسجَّل ذلك. لم يتغيّر شيء.',
    'tcrs.eUnsure':
      'لا أحد يستطيع أن يقول هل حُفظ ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.',
    'tcrs.toPublic': 'اعرض الصفحة العامة',
    'tcrs.toAssignments': 'الواجبات',
    'tcrs.toCohorts': 'الأفواج',
    'tcrs.toLive': 'الحصص المباشرة',
    'tcrs.toReports': 'التقارير',
    'tcrs.back': 'العودة إلى دوراتي',
  },
  ur: {
    'tcrs.eyebrow': 'تدریس',
    'tcrs.versions': 'نسخوں کی تعداد: {count}',
    'tcrs.unread': 'یہ کورس ابھی پڑھا نہیں جا سکا۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.versionsUnread':
      'اس کورس کے نسخے ابھی پڑھے نہیں جا سکے، اس لیے اس کا کچھ بھی نہیں دکھایا جا رہا۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.noVersion': 'اس کورس کا ابھی کوئی نسخہ نہیں، اس لیے اس میں مواد رکھنے کی کوئی جگہ نہیں۔',
    'tcrs.noDraft':
      'کوئی مسودہ نسخہ موجود نہیں۔ ایک نیا بنانا ہی وہ طریقہ ہے جس سے آپ اس چیز کو چھیڑے بغیر تبدیلیاں کرتے ہیں جو سیکھنے والے پہلے سے پڑھ رہے ہیں۔',
    'tcrs.rehearse': 'پورے نسخے کی مشق کریں',
    'tcrs.rehearseNote':
      'ہر سبق ویسا جیسا سیکھنے والے کو ملتا ہے: کیا خالی ہے، اور کس میں چلانے کو کچھ نہیں۔ یہ نوٹس ہیں، رکاوٹ نہیں؛ جمع کرانا اب بھی اسی صفحے سے ہوتا ہے۔',
    'tcrs.english': 'نیچے نصاب، درآمد، کوئز کے مسودے اور جائزے ابھی صرف انگریزی میں لکھے ہیں۔',
    'tcrs.editorUnread':
      'نصاب اور جائزے ابھی پڑھے نہیں جا سکے، اس لیے نہیں دکھائے جا رہے۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.beforeTitle': 'اس کے شائع ہونے سے پہلے',
    'tcrs.beforeUnread':
      'شائع ہونے سے پہلے اس نسخے کو کیا درکار ہے، یہ ابھی پڑھا نہیں جا سکا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.version': 'نسخہ: {number}',
    'tcrs.saving': 'محفوظ ہو رہا ہے…',
    'tcrs.audTitle': 'یہ کس کے لیے ہے',
    'tcrs.audLede':
      'کورس کس شیلف پر کھڑا ہے، اور اس میں کون سی عمریں آتی ہیں۔ ہر تبدیلی آپ کے نام کے ساتھ درج ہوتی ہے، اس لیے ”یہ کس نے طے کیا؟“ کا جواب ہمیشہ ایک شخص ہوتا ہے۔',
    'tcrs.audChild': 'نوجوان سیکھنے والے',
    'tcrs.audChildHint': '{max} سے کم۔ نوجوان سیکھنے والوں کے دروازے کے پیچھے نظر آتا ہے۔',
    'tcrs.audAdult': 'بالغ افراد',
    'tcrs.audAdultHint': '{min} اور اس سے زیادہ۔ بالغوں کے دروازے کے پیچھے نظر آتا ہے۔',
    'tcrs.audBoth': 'دونوں',
    'tcrs.audBothHint':
      'دونوں میں سے کسی کو بھی پڑھانے کے لیے لکھا گیا۔ دونوں دروازوں کے پیچھے نظر آتا ہے۔',
    'tcrs.audAges': 'عمریں',
    'tcrs.audAllAges':
      'کچھ نہ چننے کا مطلب ہے ہر وہ عمر جس کی یہ سامعین اجازت دیتے ہیں، اور یہی ہر کورس کا مطلب تھا اس سوال کے پوچھے جانے سے پہلے۔',
    'tcrs.audSave': 'محفوظ کریں کہ یہ کس کے لیے ہے',
    'tcrs.lngTitle': 'یہ کس زبان میں پڑھایا جاتا ہے',
    'tcrs.lngLede':
      'پورے کورس کے لیے ایک زبان۔ یہ کورس کے صفحے پر اور کورسز کی فہرست کے فلٹر میں نظر آتی ہے۔ یہ کسی چیز کا ترجمہ نہیں کرتی: کورس اسی زبان میں رہتا ہے جس میں آپ اسے پڑھاتے ہیں۔',
    'tcrs.lngField': 'زبان',
    'tcrs.lngRtl':
      'یہ رسم الخط دائیں سے بائیں پڑھا جاتا ہے۔ عنوانات اور تفصیلات متن ہی کے مطابق ترتیب پاتی ہیں، اس لیے آپ کے کچھ بدلے بغیر درست سمت میں دکھائی دیتی ہیں۔',
    'tcrs.lngSave': 'زبان محفوظ کریں',
    'tcrs.lngUnread':
      'زبانوں کی فہرست ابھی پڑھی نہیں جا سکی، اس لیے یہاں زبان بدلی نہیں جا سکتی۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.subTitle': 'مضامین',
    'tcrs.subLede':
      'سیکھنے والے کورس کو اسی طرح ڈھونڈتے ہیں۔ کم از کم ایک چنیں: جس کورس کا کوئی مضمون نہ ہو وہ کسی مضمون کے تحت کبھی نظر نہیں آتا۔',
    'tcrs.subGroup': 'ذیلی شاخیں',
    'tcrs.subSave': 'مضامین محفوظ کریں',
    'tcrs.subFixed':
      'یہ طے شدہ ہیں، کیونکہ یہ نسخہ اب مسودہ نہیں رہا۔ جن مضامین کے تحت یہ درج ہے: {count}',
    'tcrs.subFixedNone':
      'اس نسخے کا کوئی مضمون نہیں اور یہ اب مسودہ نہیں رہا، اس لیے اسے کسی مضمون کے تحت درج نہیں کیا جا سکتا۔ اسے درست کرنے کا طریقہ ایک نیا نسخہ ہے۔',
    'tcrs.subUnread': 'مضامین ابھی پڑھے نہیں جا سکے۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.certTitle': 'اسے مکمل کرنے کا مطلب کیا ہے',
    'tcrs.certLede':
      'سند اس بات کا ریکارڈ ہے کہ ایک نامزد سیکھنے والے نے اس کورس کا یہ نسخہ مکمل کیا۔ اسے عملہ ایک بار جاری کرتا ہے، بعد میں اس میں ترمیم نہیں ہو سکتی، اور جس کے پاس اس کا نمبر ہو وہ سائن ان کیے بغیر اس کی تصدیق کر سکتا ہے۔',
    'tcrs.certBox': 'جو سیکھنے والے یہ نسخہ مکمل کریں انہیں سند ملتی ہے',
    'tcrs.certDesign': 'وہ ڈیزائن جس پر یہ چھپتی ہے',
    'tcrs.certDesignHint':
      'ایک نام، جو سند کے ساتھ محفوظ رہتا ہے۔ یہ بتاتا ہے کہ کون سا ڈیزائن استعمال ہوا، تاکہ بعد میں ڈیزائن بدلنے سے پہلے دی جا چکی اسناد دوبارہ نہ لکھی جائیں۔',
    'tcrs.certPublished':
      'یہ نسخہ شائع شدہ اور منجمد ہے۔ کورس جو وعدہ کرتا ہے اسے بدلنے کا طریقہ ایک نیا نسخہ ہے۔',
    'tcrs.certInReview':
      'یہ نسخہ جائزے کے لیے بھیجا جا چکا ہے۔ یہ جو وعدہ کرتا ہے وہ اسی کا حصہ ہے جس کا جائزہ لیا جا رہا ہے۔',
    'tcrs.certRetired': 'یہ نسخہ ریٹائر ہو چکا ہے۔ یہ جو وعدہ کرتا ہے وہ بدلا نہیں جا سکتا۔',
    'tcrs.certSave': 'محفوظ کریں کہ یہ کیا وعدہ کرتا ہے',
    'tcrs.certUnread': 'یہ نسخہ کیا وعدہ کرتا ہے، یہ ابھی پڑھا نہیں جا سکا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.rejTitle': 'مسترد شدہ نسخے',
    'tcrs.rejLede':
      'مسترد ہونا حتمی نہیں۔ اگر جائزے سے کچھ رہ گیا ہو تو اس کے خلاف اپیل کریں: فیصلہ اس جائزہ لینے والے کے سوا کوئی اور کرے گا جس نے اسے مسترد کیا۔',
    'tcrs.rejUnread':
      'کوئی نسخہ مسترد ہوا یا نہیں، یہ ابھی پڑھا نہیں جا سکا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.rejNoNumber': 'ایسا نسخہ جس کا نمبر درج نہیں',
    'tcrs.rejScope': 'جائزے کی قسم: {scope}',
    'tcrs.scopeTechnical': 'تکنیکی',
    'tcrs.scopeScholarly': 'علمی',
    'tcrs.rejOn': 'فیصلے کی تاریخ: {day}',
    'tcrs.rejWhy': 'جائزہ لینے والے نے جو لکھا: {reason}',
    'tcrs.rejAppealed': 'اپیل دائر ہو چکی ہے اور فیصلے کی منتظر ہے۔',
    'tcrs.apOpen': 'اس مسترد کیے جانے کے خلاف اپیل کریں',
    'tcrs.apTitle': 'مسترد کیے جانے کے خلاف اپیل',
    'tcrs.apLede':
      'بتائیں کہ جائزے سے کیا رہ گیا۔ فیصلہ اس جائزہ لینے والے کے سوا کوئی اور کرے گا جس نے اسے مسترد کیا: کوئی اپنے ہی فیصلے پر فیصلہ نہیں دیتا۔',
    'tcrs.apField': 'آپ کس بات پر اپیل کر رہے ہیں؟',
    'tcrs.apExample': 'حوالہ دوسرے حاشیے میں ہے؛ عبارت مدینہ کے نسخے کے مطابق ہے',
    'tcrs.apFile': 'اپیل دائر کریں',
    'tcrs.apCancel': 'منسوخ',
    'tcrs.nAudience': 'محفوظ ہو گیا۔ سیکھنے والے کورس پر پہنچ کر یہی دیکھتے ہیں۔',
    'tcrs.nLanguage': 'محفوظ ہو گیا۔ سیکھنے والا کورس کھولنے سے پہلے یہی پڑھتا ہے۔',
    'tcrs.nSubjects': 'محفوظ ہو گیا۔ جن مضامین کے تحت یہ درج ہے: {count}',
    'tcrs.nCertOn': 'محفوظ ہو گیا۔ جو سیکھنے والے یہ نسخہ مکمل کریں انہیں سند دی جا سکتی ہے۔',
    'tcrs.nCertOff': 'محفوظ ہو گیا۔ یہ نسخہ اب سند کا وعدہ نہیں کرتا۔',
    'tcrs.nSame': 'کچھ نہیں بدلا: یہ پہلے ہی یہی کہتا تھا۔',
    'tcrs.nAppeal':
      'اپیل دائر ہو گئی۔ فیصلہ اس جائزہ لینے والے کے سوا کوئی اور کرے گا جس نے اسے مسترد کیا۔',
    'tcrs.eSignedOut': 'پہلے دوبارہ سائن ان کریں۔',
    'tcrs.eNotYours': 'یہ صرف اس کورس کا مصنف کر سکتا ہے۔ کچھ نہیں بدلا۔',
    'tcrs.eGone': 'وہ اب موجود نہیں۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.eLocked':
      'وہ نسخہ اب یہاں بدلا نہیں جا سکتا، کیونکہ وہ اب مسودہ نہیں رہا۔ کچھ نہیں بدلا۔ یہ دیکھنے کے لیے کہ وہ کہاں کھڑا ہے صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.eAudience': 'نوجوان سیکھنے والے، بالغ افراد، یا دونوں میں سے چنیں۔',
    'tcrs.eBand':
      'چنی گئی عمروں میں سے ایک ایسی ہے جو ان سامعین کی نہیں ہو سکتی۔ اسے ہٹا دیں، یا بدلیں کہ کورس کس کے لیے ہے۔',
    'tcrs.eLanguage':
      'فہرست میں سے ایک زبان چنیں۔ اگر آپ کی چنی ہوئی زبان اس سے ہٹ چکی ہے تو صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.eSubjects': 'کم از کم ایک مضمون چنیں، ورنہ کورس کبھی نہیں ملے گا۔',
    'tcrs.eNoSubject':
      'ان مضامین میں سے ایک اب رجسٹر میں نہیں۔ صفحہ دوبارہ لوڈ کریں اور جو موجود ہے اس میں سے چنیں۔',
    'tcrs.eDesign': 'اس ڈیزائن کا نام لکھیں جس پر سند چھپتی ہے، زیادہ سے زیادہ {max} حروف میں۔',
    'tcrs.eHeld':
      'کسی کے پاس اس نسخے کی سند پہلے سے ہے، اس لیے یہ اس کا وعدہ کرنا بند نہیں کر سکتا۔ کچھ نہیں بدلا۔',
    'tcrs.eReason': 'بتائیں کہ آپ کس بات پر اپیل کر رہے ہیں، زیادہ سے زیادہ {max} حروف میں۔',
    'tcrs.eNotRejected':
      'وہ فیصلہ مسترد کرنے کا نہیں، اس لیے اپیل کے لیے کچھ نہیں۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcrs.eAppealed': 'اس فیصلے پر ایک اپیل پہلے سے کھلی ہے۔',
    'tcrs.eRefused': 'یہ درج نہیں ہوا۔ کچھ نہیں بدلا۔',
    'tcrs.eUnsure':
      'کوئی نہیں کہہ سکتا کہ وہ محفوظ ہوا یا نہیں۔ دوسری بار کرنے سے پہلے صفحہ دوبارہ لوڈ کریں اور دیکھیں کہ وہ کیا دکھاتا ہے۔',
    'tcrs.toPublic': 'عوامی صفحہ دیکھیں',
    'tcrs.toAssignments': 'اسائنمنٹس',
    'tcrs.toCohorts': 'گروہ',
    'tcrs.toLive': 'براہِ راست کلاسیں',
    'tcrs.toReports': 'رپورٹیں',
    'tcrs.back': 'میرے کورسز پر واپس',
  },
  fa: {
    'tcrs.eyebrow': 'تدریس',
    'tcrs.versions': 'شمار نسخه‌ها: {count}',
    'tcrs.unread': 'این دوره اکنون خوانده نشد. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tcrs.versionsUnread':
      'نسخه‌های این دوره اکنون خوانده نشد، پس چیزی از آن نشان داده نمی‌شود. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tcrs.noVersion': 'این دوره هنوز نسخه‌ای ندارد، پس جایی برای نگه داشتن محتوا ندارد.',
    'tcrs.noDraft':
      'نسخهٔ پیش‌نویسی وجود ندارد. ساختن یکی راهی است که با آن تغییر می‌دهید بی‌آنکه به آنچه آموزندگان هم‌اکنون می‌خوانند دست بزنید.',
    'tcrs.rehearse': 'تمرین کل نسخه',
    'tcrs.rehearseNote':
      'هر درس، همان‌گونه که آموزنده با آن روبه‌رو می‌شود: چه چیزی خالی است، و چه چیزی هیچ ندارد که پخش شود. این‌ها یادداشت‌اند نه مانع؛ ارسال همچنان در همین صفحه انجام می‌شود.',
    'tcrs.english':
      'برنامهٔ درسی، درون‌ریزی، پیش‌نویس آزمونک‌ها و آزمون‌های زیر هنوز فقط به انگلیسی نوشته شده‌اند.',
    'tcrs.editorUnread':
      'برنامهٔ درسی و آزمون‌ها اکنون خوانده نشد، پس نشان داده نمی‌شوند. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tcrs.beforeTitle': 'پیش از آنکه این منتشر شود',
    'tcrs.beforeUnread':
      'آنچه این نسخه پیش از انتشار نیاز دارد اکنون خوانده نشد. صفحه را دوباره بار کنید.',
    'tcrs.version': 'نسخه: {number}',
    'tcrs.saving': 'در حال ذخیره…',
    'tcrs.audTitle': 'این برای کیست',
    'tcrs.audLede':
      'دوره در کدام قفسه می‌ایستد، و چه سن‌هایی را در بر می‌گیرد. هر تغییر به نام شما ثبت می‌شود، پس پاسخ «چه کسی این را تصمیم گرفت؟» همیشه یک شخص است.',
    'tcrs.audChild': 'آموزندگان خردسال',
    'tcrs.audChildHint': 'زیر {max}. پشت درِ آموزندگان خردسال نمایان می‌شود.',
    'tcrs.audAdult': 'بزرگسالان',
    'tcrs.audAdultHint': '{min} و بالاتر. پشت درِ بزرگسالان نمایان می‌شود.',
    'tcrs.audBoth': 'هر دو',
    'tcrs.audBothHint': 'برای آموزش به هر یک از این دو نوشته شده است. پشت هر دو در نمایان می‌شود.',
    'tcrs.audAges': 'سنین',
    'tcrs.audAllAges':
      'اگر چیزی انتخاب نشود یعنی همهٔ سن‌هایی که این مخاطب اجازه می‌دهد، و این همان است که هر دوره پیش از پرسیده شدن این پرسش معنا می‌داد.',
    'tcrs.audSave': 'ذخیرهٔ اینکه برای کیست',
    'tcrs.lngTitle': 'به چه زبانی تدریس می‌شود',
    'tcrs.lngLede':
      'یک زبان برای کل دوره. در صفحهٔ دوره و در پالایهٔ فهرست دوره‌ها نمایان می‌شود. چیزی را ترجمه نمی‌کند: دوره به همان زبانی می‌ماند که آن را تدریس می‌کنید.',
    'tcrs.lngField': 'زبان',
    'tcrs.lngRtl':
      'این خط از راست به چپ خوانده می‌شود. عنوان‌ها و توضیح‌ها به پیروی از خودِ متن چیده می‌شوند، پس بی‌آنکه چیزی را تغییر دهید در جهت درست نمایش داده می‌شوند.',
    'tcrs.lngSave': 'ذخیرهٔ زبان',
    'tcrs.lngUnread':
      'فهرست زبان‌ها اکنون خوانده نشد، پس زبان را اینجا نمی‌توان تغییر داد. صفحه را دوباره بار کنید.',
    'tcrs.subTitle': 'موضوع‌ها',
    'tcrs.subLede':
      'آموزندگان دوره را این‌گونه پیدا می‌کنند. دست‌کم یکی را برگزینید: دوره‌ای که موضوعی ندارد زیر هیچ موضوعی نمایان نمی‌شود.',
    'tcrs.subGroup': 'زیرشاخه‌ها',
    'tcrs.subSave': 'ذخیرهٔ موضوع‌ها',
    'tcrs.subFixed':
      'این‌ها ثابت‌اند، چون این نسخه دیگر پیش‌نویس نیست. موضوع‌هایی که زیر آن‌ها ثبت شده: {count}',
    'tcrs.subFixedNone':
      'این نسخه موضوعی ندارد و دیگر پیش‌نویس نیست، پس نمی‌توان آن را زیر هیچ موضوعی ثبت کرد. راه درست کردنش یک نسخهٔ تازه است.',
    'tcrs.subUnread': 'موضوع‌ها اکنون خوانده نشد. صفحه را دوباره بار کنید.',
    'tcrs.certTitle': 'به پایان رساندن این چه معنایی دارد',
    'tcrs.certLede':
      'گواهی سندی است که می‌گوید آموزنده‌ای با نام مشخص این نسخه از این دوره را به پایان رساند. کارکنان آن را یک بار صادر می‌کنند، پس از آن ویرایش‌پذیر نیست، و هر کس شماره‌اش را داشته باشد می‌تواند بدون ورود آن را بررسی کند.',
    'tcrs.certBox': 'آموزندگانی که این نسخه را به پایان می‌رسانند گواهی می‌گیرند',
    'tcrs.certDesign': 'طرحی که روی آن چاپ می‌شود',
    'tcrs.certDesignHint':
      'یک نام، که همراه گواهی نگه داشته می‌شود. می‌گوید کدام طرح به کار رفته است، تا تغییر طرح در آینده گواهی‌های پیش‌تر داده‌شده را بازنویسی نکند.',
    'tcrs.certPublished':
      'این نسخه منتشرشده و ثابت است. راه تغییر دادن آنچه یک دوره وعده می‌دهد یک نسخهٔ تازه است.',
    'tcrs.certInReview':
      'این نسخه برای بازبینی فرستاده شده است. آنچه وعده می‌دهد بخشی از همان چیزی است که بازبینی می‌شود.',
    'tcrs.certRetired': 'این نسخه بازنشسته شده است. آنچه وعده می‌دهد را نمی‌توان تغییر داد.',
    'tcrs.certSave': 'ذخیرهٔ آنچه وعده می‌دهد',
    'tcrs.certUnread': 'آنچه این نسخه وعده می‌دهد اکنون خوانده نشد. صفحه را دوباره بار کنید.',
    'tcrs.rejTitle': 'نسخه‌های ردشده',
    'tcrs.rejLede':
      'رد شدن قطعی نیست. اگر چیزی از چشم بازبینی افتاده، به آن اعتراض کنید: کسی جز بازبینی که آن را رد کرد تصمیم خواهد گرفت.',
    'tcrs.rejUnread': 'اینکه نسخه‌ای رد شده یا نه اکنون خوانده نشد. صفحه را دوباره بار کنید.',
    'tcrs.rejNoNumber': 'نسخه‌ای که شماره‌ای برایش ثبت نشده',
    'tcrs.rejScope': 'نوع بازبینی: {scope}',
    'tcrs.scopeTechnical': 'فنی',
    'tcrs.scopeScholarly': 'علمی',
    'tcrs.rejOn': 'تاریخ تصمیم: {day}',
    'tcrs.rejWhy': 'آنچه بازبین نوشت: {reason}',
    'tcrs.rejAppealed': 'اعتراضی ثبت شده و در انتظار تصمیم است.',
    'tcrs.apOpen': 'اعتراض به این رد',
    'tcrs.apTitle': 'اعتراض به رد',
    'tcrs.apLede':
      'بگویید چه چیزی از چشم بازبینی افتاد. کسی جز بازبینی که آن را رد کرد تصمیم خواهد گرفت: هیچ‌کس دربارهٔ تصمیم خودش داوری نمی‌کند.',
    'tcrs.apField': 'به چه چیزی اعتراض دارید؟',
    'tcrs.apExample': 'ارجاع در پانوشت دوم است؛ عبارت با چاپ مدینه یکی است',
    'tcrs.apFile': 'ثبت اعتراض',
    'tcrs.apCancel': 'لغو',
    'tcrs.nAudience': 'ذخیره شد. این همان است که آموزندگان هنگام رسیدن به دوره می‌بینند.',
    'tcrs.nLanguage': 'ذخیره شد. این همان است که آموزنده پیش از باز کردن دوره می‌خواند.',
    'tcrs.nSubjects': 'ذخیره شد. موضوع‌هایی که زیر آن‌ها ثبت شده: {count}',
    'tcrs.nCertOn': 'ذخیره شد. به آموزندگانی که این نسخه را به پایان می‌رسانند می‌توان گواهی داد.',
    'tcrs.nCertOff': 'ذخیره شد. این نسخه دیگر گواهی وعده نمی‌دهد.',
    'tcrs.nSame': 'چیزی تغییر نکرد: پیش‌تر هم همین را می‌گفت.',
    'tcrs.nAppeal': 'اعتراض ثبت شد. کسی جز بازبینی که آن را رد کرد تصمیم خواهد گرفت.',
    'tcrs.eSignedOut': 'نخست دوباره وارد شوید.',
    'tcrs.eNotYours': 'فقط نویسندهٔ این دوره می‌تواند این کار را بکند. چیزی تغییر نکرد.',
    'tcrs.eGone': 'آن دیگر وجود ندارد. صفحه را دوباره بار کنید.',
    'tcrs.eLocked':
      'آن نسخه را دیگر نمی‌توان اینجا تغییر داد، چون دیگر پیش‌نویس نیست. چیزی تغییر نکرد. صفحه را دوباره بار کنید تا ببینید در چه وضعی است.',
    'tcrs.eAudience': 'آموزندگان خردسال، بزرگسالان، یا هر دو را برگزینید.',
    'tcrs.eBand':
      'یکی از سن‌های انتخاب‌شده از آنِ این مخاطب نمی‌تواند باشد. انتخابش را بردارید، یا تغییر دهید که دوره برای کیست.',
    'tcrs.eLanguage':
      'زبانی از فهرست برگزینید. اگر زبانی که برگزیدید از فهرست رفته است، صفحه را دوباره بار کنید.',
    'tcrs.eSubjects': 'دست‌کم یک موضوع برگزینید، وگرنه دوره هرگز پیدا نمی‌شود.',
    'tcrs.eNoSubject':
      'یکی از آن موضوع‌ها دیگر در دفتر ثبت نیست. صفحه را دوباره بار کنید و از آنچه هست برگزینید.',
    'tcrs.eDesign': 'نام طرحی را که گواهی روی آن چاپ می‌شود بنویسید، در حداکثر {max} نویسه.',
    'tcrs.eHeld':
      'کسی هم‌اکنون گواهی‌ای از این نسخه دارد، پس نمی‌تواند از وعدهٔ آن دست بکشد. چیزی تغییر نکرد.',
    'tcrs.eReason': 'بگویید به چه چیزی اعتراض دارید، در حداکثر {max} نویسه.',
    'tcrs.eNotRejected': 'آن تصمیم رد نیست، پس چیزی برای اعتراض نیست. صفحه را دوباره بار کنید.',
    'tcrs.eAppealed': 'اعتراضی بر این تصمیم از پیش باز است.',
    'tcrs.eRefused': 'ثبت نشد. چیزی تغییر نکرد.',
    'tcrs.eUnsure':
      'هیچ‌کس نمی‌تواند بگوید آن ذخیره شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره بار کنید و ببینید چه نشان می‌دهد.',
    'tcrs.toPublic': 'دیدن صفحهٔ عمومی',
    'tcrs.toAssignments': 'تکلیف‌ها',
    'tcrs.toCohorts': 'گروه‌ها',
    'tcrs.toLive': 'کلاس‌های زنده',
    'tcrs.toReports': 'گزارش‌ها',
    'tcrs.back': 'بازگشت به دوره‌های من',
  },
  'fa-af': {
    'tcrs.eyebrow': 'تدریس',
    'tcrs.versions': 'شمار نسخه‌ها: {count}',
    'tcrs.unread': 'این کورس حالا خوانده نشد. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tcrs.versionsUnread':
      'نسخه‌های این کورس حالا خوانده نشد، پس چیزی از آن نشان داده نمی‌شود. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tcrs.noVersion': 'این کورس هنوز نسخه‌ای ندارد، پس جایی برای نگه داشتن محتوا ندارد.',
    'tcrs.noDraft':
      'نسخهٔ پیش‌نویسی وجود ندارد. ساختن یکی راهی است که با آن تغییر می‌آورید بی‌آنکه به آنچه شاگردان همین حالا می‌خوانند دست بزنید.',
    'tcrs.rehearse': 'تمرین تمام نسخه',
    'tcrs.rehearseNote':
      'هر درس، همان‌طور که شاگرد با آن روبه‌رو می‌شود: چه چیزی خالی است، و چه چیزی هیچ ندارد که پخش شود. این‌ها یادداشت‌اند نه مانع؛ فرستادن هنوز هم در همین صفحه انجام می‌شود.',
    'tcrs.english':
      'نصاب درسی، وارد کردن، پیش‌نویس آزمونک‌ها و ارزیابی‌های زیر هنوز تنها به انگلیسی نوشته شده‌اند.',
    'tcrs.editorUnread':
      'نصاب درسی و ارزیابی‌ها حالا خوانده نشد، پس نشان داده نمی‌شوند. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tcrs.beforeTitle': 'پیش از آنکه این نشر شود',
    'tcrs.beforeUnread':
      'آنچه این نسخه پیش از نشر ضرورت دارد حالا خوانده نشد. صفحه را دوباره باز کنید.',
    'tcrs.version': 'نسخه: {number}',
    'tcrs.saving': 'در حال ذخیره…',
    'tcrs.audTitle': 'این برای کیست',
    'tcrs.audLede':
      'کورس در کدام قفسه می‌ایستد، و کدام سن‌ها را در بر می‌گیرد. هر تغییر به نام شما ثبت می‌شود، پس جواب «چه کسی این را تصمیم گرفت؟» همیشه یک شخص است.',
    'tcrs.audChild': 'شاگردان جوان',
    'tcrs.audChildHint': 'زیر {max}. پشت دروازهٔ شاگردان جوان دیده می‌شود.',
    'tcrs.audAdult': 'بزرگسالان',
    'tcrs.audAdultHint': '{min} و بالاتر. پشت دروازهٔ بزرگسالان دیده می‌شود.',
    'tcrs.audBoth': 'هر دو',
    'tcrs.audBothHint':
      'برای تدریس به هر یک از این دو نوشته شده است. پشت هر دو دروازه دیده می‌شود.',
    'tcrs.audAges': 'سنین',
    'tcrs.audAllAges':
      'اگر چیزی انتخاب نشود یعنی همه سن‌هایی که این مخاطب اجازه می‌دهد، و این همان است که هر کورس پیش از پرسیده شدن این پرسش معنا می‌داد.',
    'tcrs.audSave': 'ذخیرهٔ اینکه برای کیست',
    'tcrs.lngTitle': 'به کدام زبان تدریس می‌شود',
    'tcrs.lngLede':
      'یک زبان برای تمام کورس. در صفحهٔ کورس و در فلتر فهرست کورس‌ها دیده می‌شود. چیزی را ترجمه نمی‌کند: کورس به همان زبانی می‌ماند که آن را تدریس می‌کنید.',
    'tcrs.lngField': 'زبان',
    'tcrs.lngRtl':
      'این خط از راست به چپ خوانده می‌شود. عنوان‌ها و توضیحات به پیروی از خودِ متن چیده می‌شوند، پس بی‌آنکه چیزی را تغییر دهید در جهت درست نشان داده می‌شوند.',
    'tcrs.lngSave': 'ذخیرهٔ زبان',
    'tcrs.lngUnread':
      'فهرست زبان‌ها حالا خوانده نشد، پس زبان را اینجا نمی‌توان تغییر داد. صفحه را دوباره باز کنید.',
    'tcrs.subTitle': 'مضمون‌ها',
    'tcrs.subLede':
      'شاگردان کورس را همین‌طور پیدا می‌کنند. کم از کم یکی را انتخاب کنید: کورسی که مضمونی ندارد زیر هیچ مضمونی دیده نمی‌شود.',
    'tcrs.subGroup': 'زیرشاخه‌ها',
    'tcrs.subSave': 'ذخیرهٔ مضمون‌ها',
    'tcrs.subFixed':
      'این‌ها ثابت‌اند، چون این نسخه دیگر پیش‌نویس نیست. مضمون‌هایی که زیر آن‌ها ثبت شده: {count}',
    'tcrs.subFixedNone':
      'این نسخه مضمونی ندارد و دیگر پیش‌نویس نیست، پس نمی‌توان آن را زیر هیچ مضمونی ثبت کرد. راه درست کردنش یک نسخهٔ نو است.',
    'tcrs.subUnread': 'مضمون‌ها حالا خوانده نشد. صفحه را دوباره باز کنید.',
    'tcrs.certTitle': 'به پایان رساندن این چه معنا دارد',
    'tcrs.certLede':
      'تصدیق‌نامه سندی است که می‌گوید شاگردی با نام مشخص این نسخه از این کورس را به پایان رساند. کارمندان آن را یک بار صادر می‌کنند، پس از آن ویرایش نمی‌شود، و هر کس شماره‌اش را داشته باشد می‌تواند بدون داخل شدن آن را بررسی کند.',
    'tcrs.certBox': 'شاگردانی که این نسخه را به پایان می‌رسانند تصدیق‌نامه می‌گیرند',
    'tcrs.certDesign': 'طرحی که روی آن چاپ می‌شود',
    'tcrs.certDesignHint':
      'یک نام، که همراه تصدیق‌نامه نگه داشته می‌شود. می‌گوید کدام طرح به کار رفته است، تا تغییر طرح در آینده تصدیق‌نامه‌های پیش‌تر داده‌شده را دوباره‌نویسی نکند.',
    'tcrs.certPublished':
      'این نسخه نشرشده و ثابت است. راه تغییر دادن آنچه یک کورس وعده می‌دهد یک نسخهٔ نو است.',
    'tcrs.certInReview':
      'این نسخه برای بازبینی فرستاده شده است. آنچه وعده می‌دهد بخشی از همان چیزی است که بازبینی می‌شود.',
    'tcrs.certRetired': 'این نسخه بازنشسته شده است. آنچه وعده می‌دهد را نمی‌توان تغییر داد.',
    'tcrs.certSave': 'ذخیرهٔ آنچه وعده می‌دهد',
    'tcrs.certUnread': 'آنچه این نسخه وعده می‌دهد حالا خوانده نشد. صفحه را دوباره باز کنید.',
    'tcrs.rejTitle': 'نسخه‌های ردشده',
    'tcrs.rejLede':
      'رد شدن قطعی نیست. اگر چیزی از چشم بازبینی مانده، بر آن اعتراض کنید: کسی غیر از بازبینی که آن را رد کرد تصمیم خواهد گرفت.',
    'tcrs.rejUnread': 'اینکه نسخه‌ای رد شده یا نه حالا خوانده نشد. صفحه را دوباره باز کنید.',
    'tcrs.rejNoNumber': 'نسخه‌ای که شماره‌ای برایش ثبت نشده',
    'tcrs.rejScope': 'نوع بازبینی: {scope}',
    'tcrs.scopeTechnical': 'تخنیکی',
    'tcrs.scopeScholarly': 'علمی',
    'tcrs.rejOn': 'تاریخ تصمیم: {day}',
    'tcrs.rejWhy': 'آنچه بازبین نوشت: {reason}',
    'tcrs.rejAppealed': 'اعتراضی ثبت شده و منتظر تصمیم است.',
    'tcrs.apOpen': 'اعتراض بر این رد',
    'tcrs.apTitle': 'اعتراض بر رد',
    'tcrs.apLede':
      'بگویید چه چیزی از چشم بازبینی ماند. کسی غیر از بازبینی که آن را رد کرد تصمیم خواهد گرفت: هیچ‌کس دربارهٔ تصمیم خودش قضاوت نمی‌کند.',
    'tcrs.apField': 'بر چه چیزی اعتراض دارید؟',
    'tcrs.apExample': 'حواله در پاورقی دوم است؛ عبارت با چاپ مدینه یکی است',
    'tcrs.apFile': 'ثبت اعتراض',
    'tcrs.apCancel': 'لغو',
    'tcrs.nAudience': 'ذخیره شد. این همان است که شاگردان هنگام رسیدن به کورس می‌بینند.',
    'tcrs.nLanguage': 'ذخیره شد. این همان است که شاگرد پیش از باز کردن کورس می‌خواند.',
    'tcrs.nSubjects': 'ذخیره شد. مضمون‌هایی که زیر آن‌ها ثبت شده: {count}',
    'tcrs.nCertOn':
      'ذخیره شد. به شاگردانی که این نسخه را به پایان می‌رسانند می‌توان تصدیق‌نامه داد.',
    'tcrs.nCertOff': 'ذخیره شد. این نسخه دیگر تصدیق‌نامه وعده نمی‌دهد.',
    'tcrs.nSame': 'چیزی تغییر نکرد: پیش‌تر هم همین را می‌گفت.',
    'tcrs.nAppeal': 'اعتراض ثبت شد. کسی غیر از بازبینی که آن را رد کرد تصمیم خواهد گرفت.',
    'tcrs.eSignedOut': 'اول دوباره داخل شوید.',
    'tcrs.eNotYours': 'تنها نویسندهٔ این کورس می‌تواند این کار را بکند. چیزی تغییر نکرد.',
    'tcrs.eGone': 'آن دیگر وجود ندارد. صفحه را دوباره باز کنید.',
    'tcrs.eLocked':
      'آن نسخه را دیگر نمی‌توان اینجا تغییر داد، چون دیگر پیش‌نویس نیست. چیزی تغییر نکرد. صفحه را دوباره باز کنید تا ببینید در چه حال است.',
    'tcrs.eAudience': 'شاگردان جوان، بزرگسالان، یا هر دو را انتخاب کنید.',
    'tcrs.eBand':
      'یکی از سن‌های انتخاب‌شده از این مخاطب بوده نمی‌تواند. انتخابش را بردارید، یا تغییر دهید که کورس برای کیست.',
    'tcrs.eLanguage':
      'زبانی از فهرست انتخاب کنید. اگر زبانی که انتخاب کردید از فهرست رفته است، صفحه را دوباره باز کنید.',
    'tcrs.eSubjects': 'کم از کم یک مضمون انتخاب کنید، ورنه کورس هرگز پیدا نمی‌شود.',
    'tcrs.eNoSubject':
      'یکی از آن مضمون‌ها دیگر در دفتر ثبت نیست. صفحه را دوباره باز کنید و از آنچه هست انتخاب کنید.',
    'tcrs.eDesign': 'نام طرحی را که تصدیق‌نامه روی آن چاپ می‌شود بنویسید، در حداکثر {max} حرف.',
    'tcrs.eHeld':
      'کسی همین حالا تصدیق‌نامه‌ای از این نسخه دارد، پس نمی‌تواند از وعدهٔ آن دست بکشد. چیزی تغییر نکرد.',
    'tcrs.eReason': 'بگویید بر چه چیزی اعتراض دارید، در حداکثر {max} حرف.',
    'tcrs.eNotRejected': 'آن تصمیم رد نیست، پس چیزی برای اعتراض نیست. صفحه را دوباره باز کنید.',
    'tcrs.eAppealed': 'اعتراضی بر این تصمیم از پیش باز است.',
    'tcrs.eRefused': 'ثبت نشد. چیزی تغییر نکرد.',
    'tcrs.eUnsure':
      'هیچ‌کس گفته نمی‌تواند که آن ذخیره شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره باز کنید و ببینید چه نشان می‌دهد.',
    'tcrs.toPublic': 'دیدن صفحهٔ عمومی',
    'tcrs.toAssignments': 'کارهای خانگی',
    'tcrs.toCohorts': 'گروه‌ها',
    'tcrs.toLive': 'صنف‌های زنده',
    'tcrs.toReports': 'راپورها',
    'tcrs.back': 'برگشت به کورس‌های من',
  },
  tr: {
    'tcrs.eyebrow': 'Öğretim',
    'tcrs.versions': 'Sürüm sayısı: {count}',
    'tcrs.unread': 'Bu kurs şu anda okunamadı. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tcrs.versionsUnread':
      'Bu kursun sürümleri şu anda okunamadı, bu yüzden ondan hiçbir şey gösterilmiyor. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tcrs.noVersion': 'Bu kursun henüz bir sürümü yok, bu yüzden içerik koyacak bir yeri de yok.',
    'tcrs.noDraft':
      'Taslak sürüm yok. Bir taslak oluşturmak, öğrencilerin şu anda çalıştığı şeye dokunmadan değişiklik yapmanın yoludur.',
    'tcrs.rehearse': 'Sürümün tamamını prova edin',
    'tcrs.rehearseNote':
      'Her ders, öğrencinin karşılaştığı hâliyle: neyin boş olduğu ve nede oynatılacak bir şey bulunmadığı. Bunlar nottur, engel değil; gönderme yine bu sayfadan yapılır.',
    'tcrs.english':
      'Aşağıdaki müfredat, içe aktarma, kısa sınav taslakları ve değerlendirmeler hâlâ yalnızca İngilizce yazılıdır.',
    'tcrs.editorUnread':
      'Müfredat ve değerlendirmeler şu anda okunamadı, bu yüzden gösterilmiyor. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tcrs.beforeTitle': 'Bu yayımlanmadan önce',
    'tcrs.beforeUnread':
      'Bu sürümün yayımlanmadan önce neye ihtiyacı olduğu şu anda okunamadı. Sayfayı yeniden yükleyin.',
    'tcrs.version': 'Sürüm: {number}',
    'tcrs.saving': 'Kaydediliyor…',
    'tcrs.audTitle': 'Bu kimin için',
    'tcrs.audLede':
      'Kursun hangi rafta durduğu ve içindeki yaşlar. Her değişiklik sizin adınıza kaydedilir, böylece “buna kim karar verdi?” sorusunun yanıtı her zaman bir kişidir.',
    'tcrs.audChild': 'Genç öğrenciler',
    'tcrs.audChildHint': '{max} yaşın altı. Genç öğrencilerin kapısının ardında görünür.',
    'tcrs.audAdult': 'Yetişkinler',
    'tcrs.audAdultHint': '{min} yaş ve üzeri. Yetişkinlerin kapısının ardında görünür.',
    'tcrs.audBoth': 'İkisi de',
    'tcrs.audBothHint':
      'İkisinden herhangi birine öğretilmek üzere yazıldı. Her iki kapının ardında görünür.',
    'tcrs.audAges': 'Yaşlar',
    'tcrs.audAllAges':
      'Hiçbir şey işaretlenmemesi, bu kitlenin izin verdiği her yaş demektir; bu soru sorulmadan önce her kursun anlamı da buydu.',
    'tcrs.audSave': 'Kimin için olduğunu kaydet',
    'tcrs.lngTitle': 'Hangi dilde öğretiliyor',
    'tcrs.lngLede':
      'Kursun tamamı için tek dil. Kurs sayfasında ve katalog filtresinde görünür. Hiçbir şeyi çevirmez: kurs, onu öğrettiğiniz dilde kalır.',
    'tcrs.lngField': 'Dil',
    'tcrs.lngRtl':
      'Bu yazı sağdan sola okunur. Başlıklar ve açıklamalar metnin kendisine göre dizilir, böylece siz bir şey değiştirmeden doğru yönde görünür.',
    'tcrs.lngSave': 'Dili kaydet',
    'tcrs.lngUnread':
      'Dil listesi şu anda okunamadı, bu yüzden dil burada değiştirilemez. Sayfayı yeniden yükleyin.',
    'tcrs.subTitle': 'Konular',
    'tcrs.subLede':
      'Öğrenciler kursu böyle bulur. En az birini seçin: konusu olmayan bir kurs hiçbir konunun altında görünmez.',
    'tcrs.subGroup': 'Alt dallar',
    'tcrs.subSave': 'Konuları kaydet',
    'tcrs.subFixed':
      'Bunlar sabittir, çünkü bu sürüm artık taslak değil. Altında yer aldığı konular: {count}',
    'tcrs.subFixedNone':
      'Bu sürümün konusu yok ve artık taslak değil, bu yüzden hiçbir konunun altına yerleştirilemez. Bunu düzeltmenin yolu yeni bir sürümdür.',
    'tcrs.subUnread': 'Konular şu anda okunamadı. Sayfayı yeniden yükleyin.',
    'tcrs.certTitle': 'Bunu bitirmek ne anlama gelir',
    'tcrs.certLede':
      'Sertifika, adı belirtilen bir öğrencinin bu kursun bu sürümünü bitirdiğinin kaydıdır. Ekip tarafından bir kez düzenlenir, sonradan değiştirilemez ve numarasını elinde tutan herkes oturum açmadan onu doğrulayabilir.',
    'tcrs.certBox': 'Bu sürümü bitiren öğrenciler sertifika kazanır',
    'tcrs.certDesign': 'Üzerine basıldığı tasarım',
    'tcrs.certDesignHint':
      'Sertifikayla birlikte saklanan bir ad. Hangi tasarımın kullanıldığını söyler, böylece tasarımın sonradan değişmesi önceden verilmiş sertifikaları yeniden yazmaz.',
    'tcrs.certPublished':
      'Bu sürüm yayımlandı ve donduruldu. Bir kursun vaat ettiğini değiştirmenin yolu yeni bir sürümdür.',
    'tcrs.certInReview':
      'Bu sürüm değerlendirmeye gönderildi. Vaat ettiği şey, değerlendirilenin bir parçasıdır.',
    'tcrs.certRetired': 'Bu sürüm kullanımdan kaldırıldı. Vaat ettiği şey değiştirilemez.',
    'tcrs.certSave': 'Vaat ettiğini kaydet',
    'tcrs.certUnread': 'Bu sürümün ne vaat ettiği şu anda okunamadı. Sayfayı yeniden yükleyin.',
    'tcrs.rejTitle': 'Reddedilen sürümler',
    'tcrs.rejLede':
      'Ret kesin değildir. Değerlendirme bir şeyi gözden kaçırdıysa ona itiraz edin: kararı, onu reddeden değerlendiriciden başka biri verecek.',
    'tcrs.rejUnread':
      'Bir sürümün reddedilip reddedilmediği şu anda okunamadı. Sayfayı yeniden yükleyin.',
    'tcrs.rejNoNumber': 'Numarası kaydedilmemiş bir sürüm',
    'tcrs.rejScope': 'Değerlendirme türü: {scope}',
    'tcrs.scopeTechnical': 'Teknik',
    'tcrs.scopeScholarly': 'İlmî',
    'tcrs.rejOn': 'Karar tarihi: {day}',
    'tcrs.rejWhy': 'Değerlendiricinin yazdığı: {reason}',
    'tcrs.rejAppealed': 'Bir itiraz yapıldı ve karar bekliyor.',
    'tcrs.apOpen': 'Bu redde itiraz et',
    'tcrs.apTitle': 'Redde itiraz',
    'tcrs.apLede':
      'Değerlendirmenin neyi gözden kaçırdığını söyleyin. Kararı, onu reddeden değerlendiriciden başka biri verecek: kimse kendi kararı hakkında hüküm vermez.',
    'tcrs.apField': 'Neye itiraz ediyorsunuz?',
    'tcrs.apExample': 'Atıf ikinci dipnotta; ifade Medine baskısıyla aynı',
    'tcrs.apFile': 'İtirazı gönder',
    'tcrs.apCancel': 'İptal',
    'tcrs.nAudience': 'Kaydedildi. Öğrenciler kursa geldiklerinde bunu görür.',
    'tcrs.nLanguage': 'Kaydedildi. Öğrenci kursu açmadan önce bunu okur.',
    'tcrs.nSubjects': 'Kaydedildi. Altında yer aldığı konular: {count}',
    'tcrs.nCertOn': 'Kaydedildi. Bu sürümü bitiren öğrencilere sertifika verilebilir.',
    'tcrs.nCertOff': 'Kaydedildi. Bu sürüm artık sertifika vaat etmiyor.',
    'tcrs.nSame': 'Hiçbir şey değişmedi: zaten bunu söylüyordu.',
    'tcrs.nAppeal': 'İtiraz yapıldı. Kararı, onu reddeden değerlendiriciden başka biri verecek.',
    'tcrs.eSignedOut': 'Önce yeniden oturum açın.',
    'tcrs.eNotYours': 'Bunu yalnızca bu kursun yazarı yapabilir. Hiçbir şey değişmedi.',
    'tcrs.eGone': 'O artık yok. Sayfayı yeniden yükleyin.',
    'tcrs.eLocked':
      'O sürüm artık burada değiştirilemez, çünkü artık taslak değil. Hiçbir şey değişmedi. Ne durumda olduğunu görmek için sayfayı yeniden yükleyin.',
    'tcrs.eAudience': 'Genç öğrencileri, yetişkinleri ya da ikisini de seçin.',
    'tcrs.eBand':
      'İşaretlenen yaşlardan biri o kitlenin sahip olabileceği bir yaş değil. İşaretini kaldırın ya da kursun kimin için olduğunu değiştirin.',
    'tcrs.eLanguage':
      'Listeden bir dil seçin. Seçtiğiniz dil listeden çıktıysa sayfayı yeniden yükleyin.',
    'tcrs.eSubjects': 'En az bir konu seçin, yoksa kurs hiçbir zaman bulunamaz.',
    'tcrs.eNoSubject':
      'O konulardan biri artık kayıtta yok. Sayfayı yeniden yükleyin ve orada olanlardan seçin.',
    'tcrs.eDesign':
      'Sertifikanın üzerine basıldığı tasarımın adını en fazla {max} karakterle yazın.',
    'tcrs.eHeld':
      'Birinin elinde zaten bu sürümden bir sertifika var, bu yüzden sürüm onu vaat etmeyi bırakamaz. Hiçbir şey değişmedi.',
    'tcrs.eReason': 'Neye itiraz ettiğinizi en fazla {max} karakterle söyleyin.',
    'tcrs.eNotRejected':
      'O karar bir ret değil, bu yüzden itiraz edilecek bir şey yok. Sayfayı yeniden yükleyin.',
    'tcrs.eAppealed': 'Bu karar hakkında zaten açık bir itiraz var.',
    'tcrs.eRefused': 'Kaydedilmedi. Hiçbir şey değişmedi.',
    'tcrs.eUnsure':
      'Bunun kaydedilip kaydedilmediğini kimse söyleyemez. İkinci kez yapmadan önce sayfayı yeniden yükleyin ve ne gösterdiğine bakın.',
    'tcrs.toPublic': 'Herkese açık sayfayı gör',
    'tcrs.toAssignments': 'Ödevler',
    'tcrs.toCohorts': 'Gruplar',
    'tcrs.toLive': 'Canlı dersler',
    'tcrs.toReports': 'Raporlar',
    'tcrs.back': 'Kurslarıma dön',
  },
  id: {
    'tcrs.eyebrow': 'Pengajaran',
    'tcrs.versions': 'Jumlah versi: {count}',
    'tcrs.unread':
      'Kursus ini belum dapat dibaca saat ini. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tcrs.versionsUnread':
      'Versi-versi kursus ini belum dapat dibaca saat ini, jadi tidak ada bagiannya yang ditampilkan. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tcrs.noVersion': 'Kursus ini belum punya versi, jadi belum ada tempat untuk menampung isi.',
    'tcrs.noDraft':
      'Tidak ada versi draf. Membuat satu adalah cara Anda mengubah sesuatu tanpa menyentuh apa yang sedang dipelajari para pelajar.',
    'tcrs.rehearse': 'Geladi seluruh versi',
    'tcrs.rehearseNote':
      'Setiap pelajaran, sebagaimana pelajar menjumpainya: apa yang kosong, dan apa yang tidak punya apa pun untuk diputar. Ini catatan, bukan gerbang; pengajuan tetap dilakukan di halaman ini.',
    'tcrs.english':
      'Kurikulum, impor, draf kuis, dan penilaian di bawah ini masih ditulis dalam bahasa Inggris saja.',
    'tcrs.editorUnread':
      'Kurikulum dan penilaian belum dapat dibaca saat ini, jadi tidak ditampilkan. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tcrs.beforeTitle': 'Sebelum ini dapat diterbitkan',
    'tcrs.beforeUnread':
      'Apa yang dibutuhkan versi ini sebelum dapat diterbitkan belum dapat dibaca saat ini. Muat ulang halaman ini.',
    'tcrs.version': 'Versi: {number}',
    'tcrs.saving': 'Menyimpan…',
    'tcrs.audTitle': 'Untuk siapa ini',
    'tcrs.audLede':
      'Di rak mana kursus ini berdiri, dan usia di dalamnya. Setiap perubahan dicatat atas nama Anda, sehingga jawaban atas “siapa yang memutuskan ini?” selalu seseorang.',
    'tcrs.audChild': 'Pelajar muda',
    'tcrs.audChildHint': 'Di bawah {max}. Muncul di balik pintu pelajar muda.',
    'tcrs.audAdult': 'Dewasa',
    'tcrs.audAdultHint': '{min} ke atas. Muncul di balik pintu dewasa.',
    'tcrs.audBoth': 'Keduanya',
    'tcrs.audBothHint': 'Ditulis untuk diajarkan kepada keduanya. Muncul di balik kedua pintu.',
    'tcrs.audAges': 'Usia',
    'tcrs.audAllAges':
      'Tidak mencentang apa pun berarti setiap usia yang diizinkan audiens ini, dan itulah arti setiap kursus sebelum pertanyaan ini diajukan.',
    'tcrs.audSave': 'Simpan untuk siapa ini',
    'tcrs.lngTitle': 'Dalam bahasa apa ini diajarkan',
    'tcrs.lngLede':
      'Satu bahasa untuk seluruh kursus. Bahasa ini muncul di halaman kursus dan di filter katalog. Ia tidak menerjemahkan apa pun: kursus tetap dalam bahasa yang Anda pakai untuk mengajarkannya.',
    'tcrs.lngField': 'Bahasa',
    'tcrs.lngRtl':
      'Aksara ini dibaca dari kanan ke kiri. Judul dan deskripsi ditata mengikuti teksnya sendiri, sehingga tampil ke arah yang benar tanpa Anda mengubah apa pun.',
    'tcrs.lngSave': 'Simpan bahasa',
    'tcrs.lngUnread':
      'Daftar bahasa belum dapat dibaca saat ini, jadi bahasa tidak dapat diubah di sini. Muat ulang halaman ini.',
    'tcrs.subTitle': 'Bidang',
    'tcrs.subLede':
      'Begitulah pelajar menemukan kursus ini. Pilih setidaknya satu: kursus tanpa bidang tidak pernah muncul di bawah bidang mana pun.',
    'tcrs.subGroup': 'Cabang',
    'tcrs.subSave': 'Simpan bidang',
    'tcrs.subFixed':
      'Ini sudah tetap, karena versi ini bukan lagi draf. Bidang tempatnya digolongkan: {count}',
    'tcrs.subFixedNone':
      'Versi ini tidak punya bidang dan bukan lagi draf, jadi tidak dapat digolongkan di bawah bidang mana pun. Versi baru adalah cara memperbaikinya.',
    'tcrs.subUnread': 'Bidang belum dapat dibaca saat ini. Muat ulang halaman ini.',
    'tcrs.certTitle': 'Apa arti menyelesaikan ini',
    'tcrs.certLede':
      'Sertifikat adalah catatan bahwa seorang pelajar yang disebut namanya menyelesaikan versi ini dari kursus ini. Sertifikat diterbitkan staf satu kali, tidak dapat disunting sesudahnya, dan siapa pun yang memegang nomornya dapat memeriksanya tanpa masuk.',
    'tcrs.certBox': 'Pelajar yang menyelesaikan versi ini memperoleh sertifikat',
    'tcrs.certDesign': 'Desain tempat ia dicetak',
    'tcrs.certDesignHint':
      'Sebuah nama, disimpan bersama sertifikat. Nama itu menyebut desain mana yang dipakai, sehingga perubahan desain kelak tidak menulis ulang sertifikat yang sudah diberikan.',
    'tcrs.certPublished':
      'Versi ini sudah diterbitkan dan dibekukan. Versi baru adalah cara Anda mengubah apa yang dijanjikan sebuah kursus.',
    'tcrs.certInReview':
      'Versi ini telah dikirim untuk ditinjau. Apa yang dijanjikannya adalah bagian dari apa yang sedang ditinjau.',
    'tcrs.certRetired': 'Versi ini sudah dipensiunkan. Apa yang dijanjikannya tidak dapat diubah.',
    'tcrs.certSave': 'Simpan apa yang dijanjikannya',
    'tcrs.certUnread':
      'Apa yang dijanjikan versi ini belum dapat dibaca saat ini. Muat ulang halaman ini.',
    'tcrs.rejTitle': 'Versi yang ditolak',
    'tcrs.rejLede':
      'Penolakan belum final. Jika tinjauan melewatkan sesuatu, ajukan banding: orang lain selain peninjau yang menolaknya yang akan memutuskan.',
    'tcrs.rejUnread':
      'Apakah suatu versi ditolak belum dapat dibaca saat ini. Muat ulang halaman ini.',
    'tcrs.rejNoNumber': 'Versi yang nomornya tidak tercatat',
    'tcrs.rejScope': 'Jenis tinjauan: {scope}',
    'tcrs.scopeTechnical': 'Teknis',
    'tcrs.scopeScholarly': 'Keilmuan',
    'tcrs.rejOn': 'Diputuskan pada: {day}',
    'tcrs.rejWhy': 'Yang ditulis peninjau: {reason}',
    'tcrs.rejAppealed': 'Banding telah diajukan dan sedang menunggu keputusan.',
    'tcrs.apOpen': 'Ajukan banding atas penolakan ini',
    'tcrs.apTitle': 'Banding atas penolakan',
    'tcrs.apLede':
      'Katakan apa yang terlewat oleh tinjauan. Orang lain selain peninjau yang menolaknya yang akan memutuskan: tidak seorang pun memutus perkara keputusannya sendiri.',
    'tcrs.apField': 'Apa yang Anda bandingkan?',
    'tcrs.apExample': 'Kutipannya ada di catatan kaki kedua; redaksinya sama dengan edisi Madinah',
    'tcrs.apFile': 'Ajukan banding',
    'tcrs.apCancel': 'Batal',
    'tcrs.nAudience': 'Tersimpan. Inilah yang dilihat pelajar ketika tiba di kursus ini.',
    'tcrs.nLanguage': 'Tersimpan. Inilah yang dibaca pelajar sebelum membuka kursus ini.',
    'tcrs.nSubjects': 'Tersimpan. Bidang tempatnya digolongkan: {count}',
    'tcrs.nCertOn': 'Tersimpan. Pelajar yang menyelesaikan versi ini dapat diberi sertifikat.',
    'tcrs.nCertOff': 'Tersimpan. Versi ini tidak lagi menjanjikan sertifikat.',
    'tcrs.nSame': 'Tidak ada yang berubah: isinya sudah begitu.',
    'tcrs.nAppeal':
      'Banding telah diajukan. Orang lain selain peninjau yang menolaknya yang akan memutuskan.',
    'tcrs.eSignedOut': 'Masuk lagi terlebih dahulu.',
    'tcrs.eNotYours': 'Hanya penulis kursus ini yang dapat melakukan itu. Tidak ada yang berubah.',
    'tcrs.eGone': 'Itu sudah tidak ada. Muat ulang halaman ini.',
    'tcrs.eLocked':
      'Versi itu tidak dapat lagi diubah di sini, karena bukan lagi draf. Tidak ada yang berubah. Muat ulang halaman ini untuk melihat keadaannya.',
    'tcrs.eAudience': 'Pilih pelajar muda, dewasa, atau keduanya.',
    'tcrs.eBand':
      'Salah satu usia yang dicentang bukan usia yang dapat dimiliki audiens itu. Hapus centangnya, atau ubah untuk siapa kursus ini.',
    'tcrs.eLanguage':
      'Pilih bahasa dari daftar. Jika bahasa yang Anda pilih sudah hilang dari daftar, muat ulang halaman ini.',
    'tcrs.eSubjects': 'Pilih setidaknya satu bidang, atau kursus ini tidak akan pernah ditemukan.',
    'tcrs.eNoSubject':
      'Salah satu bidang itu sudah tidak ada dalam daftar induk. Muat ulang halaman ini dan pilih dari yang ada.',
    'tcrs.eDesign': 'Sebutkan nama desain tempat sertifikat dicetak, paling banyak {max} karakter.',
    'tcrs.eHeld':
      'Seseorang sudah memegang sertifikat dari versi ini, jadi versi ini tidak dapat berhenti menjanjikannya. Tidak ada yang berubah.',
    'tcrs.eReason': 'Katakan apa yang Anda bandingkan, paling banyak {max} karakter.',
    'tcrs.eNotRejected':
      'Keputusan itu bukan penolakan, jadi tidak ada yang dapat dibanding. Muat ulang halaman ini.',
    'tcrs.eAppealed': 'Banding atas keputusan ini sudah terbuka.',
    'tcrs.eRefused': 'Tidak tercatat. Tidak ada yang berubah.',
    'tcrs.eUnsure':
      'Tidak ada yang dapat mengatakan apakah itu tersimpan. Muat ulang halaman ini dan lihat apa yang ditampilkannya sebelum Anda melakukannya untuk kedua kali.',
    'tcrs.toPublic': 'Lihat halaman publik',
    'tcrs.toAssignments': 'Tugas',
    'tcrs.toCohorts': 'Kelompok',
    'tcrs.toLive': 'Kelas langsung',
    'tcrs.toReports': 'Laporan',
    'tcrs.back': 'Kembali ke kursus saya',
  },
  ms: {
    'tcrs.eyebrow': 'Pengajaran',
    'tcrs.versions': 'Bilangan versi: {count}',
    'tcrs.unread':
      'Kursus ini tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tcrs.versionsUnread':
      'Versi-versi kursus ini tidak dapat dibaca sekarang, jadi tiada bahagiannya yang dipaparkan. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tcrs.noVersion':
      'Kursus ini belum mempunyai versi, jadi ia tiada tempat untuk menyimpan kandungan.',
    'tcrs.noDraft':
      'Tiada versi draf. Mencipta satu ialah cara anda membuat perubahan tanpa menyentuh apa yang sedang dipelajari oleh pelajar.',
    'tcrs.rehearse': 'Raptai seluruh versi',
    'tcrs.rehearseNote':
      'Setiap pelajaran, sebagaimana pelajar menemuinya: apa yang kosong, dan apa yang tiada apa-apa untuk dimainkan. Ini catatan, bukan sekatan; penghantaran masih dibuat di halaman ini.',
    'tcrs.english':
      'Kurikulum, import, draf kuiz dan penilaian di bawah masih ditulis dalam bahasa Inggeris sahaja.',
    'tcrs.editorUnread':
      'Kurikulum dan penilaian tidak dapat dibaca sekarang, jadi ia tidak dipaparkan. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tcrs.beforeTitle': 'Sebelum ini boleh diterbitkan',
    'tcrs.beforeUnread':
      'Apa yang diperlukan oleh versi ini sebelum boleh diterbitkan tidak dapat dibaca sekarang. Muatkan halaman ini semula.',
    'tcrs.version': 'Versi: {number}',
    'tcrs.saving': 'Menyimpan…',
    'tcrs.audTitle': 'Untuk siapa ini',
    'tcrs.audLede':
      'Di rak mana kursus ini berdiri, dan umur di dalamnya. Setiap perubahan direkodkan atas nama anda, maka jawapan kepada “siapa yang memutuskan ini?” sentiasa seorang manusia.',
    'tcrs.audChild': 'Pelajar muda',
    'tcrs.audChildHint': 'Bawah {max}. Muncul di sebalik pintu pelajar muda.',
    'tcrs.audAdult': 'Dewasa',
    'tcrs.audAdultHint': '{min} dan ke atas. Muncul di sebalik pintu dewasa.',
    'tcrs.audBoth': 'Kedua-duanya',
    'tcrs.audBothHint':
      'Ditulis untuk diajar kepada mana-mana satu. Muncul di sebalik kedua-dua pintu.',
    'tcrs.audAges': 'Umur',
    'tcrs.audAllAges':
      'Tidak menanda apa-apa bermaksud setiap umur yang dibenarkan oleh khalayak ini, dan itulah maksud setiap kursus sebelum soalan ini ditanya.',
    'tcrs.audSave': 'Simpan untuk siapa ini',
    'tcrs.lngTitle': 'Dalam bahasa apa ia diajar',
    'tcrs.lngLede':
      'Satu bahasa untuk seluruh kursus. Ia muncul di halaman kursus dan dalam penapis katalog. Ia tidak menterjemah apa-apa: kursus kekal dalam bahasa yang anda gunakan untuk mengajarnya.',
    'tcrs.lngField': 'Bahasa',
    'tcrs.lngRtl':
      'Tulisan ini dibaca dari kanan ke kiri. Tajuk dan huraian disusun mengikut teks itu sendiri, maka ia dipaparkan pada arah yang betul tanpa anda mengubah apa-apa.',
    'tcrs.lngSave': 'Simpan bahasa',
    'tcrs.lngUnread':
      'Senarai bahasa tidak dapat dibaca sekarang, jadi bahasa tidak boleh diubah di sini. Muatkan halaman ini semula.',
    'tcrs.subTitle': 'Subjek',
    'tcrs.subLede':
      'Beginilah pelajar menemui kursus ini. Pilih sekurang-kurangnya satu: kursus tanpa subjek tidak pernah muncul di bawah mana-mana subjek.',
    'tcrs.subGroup': 'Pecahan',
    'tcrs.subSave': 'Simpan subjek',
    'tcrs.subFixed':
      'Ini sudah tetap, kerana versi ini bukan lagi draf. Subjek tempat ia difailkan: {count}',
    'tcrs.subFixedNone':
      'Versi ini tiada subjek dan bukan lagi draf, jadi ia tidak boleh difailkan di bawah mana-mana subjek. Versi baharu ialah cara membetulkannya.',
    'tcrs.subUnread': 'Subjek tidak dapat dibaca sekarang. Muatkan halaman ini semula.',
    'tcrs.certTitle': 'Apa maksud menamatkan ini',
    'tcrs.certLede':
      'Sijil ialah rekod bahawa seorang pelajar yang dinamakan telah menamatkan versi ini bagi kursus ini. Ia dikeluarkan oleh kakitangan sekali, tidak boleh disunting selepas itu, dan sesiapa yang memegang nombornya boleh menyemaknya tanpa log masuk.',
    'tcrs.certBox': 'Pelajar yang menamatkan versi ini memperoleh sijil',
    'tcrs.certDesign': 'Reka bentuk tempat ia dicetak',
    'tcrs.certDesignHint':
      'Satu nama, disimpan bersama sijil. Ia menyatakan reka bentuk mana yang digunakan, supaya perubahan reka bentuk kemudian tidak menulis semula sijil yang telah diberikan.',
    'tcrs.certPublished':
      'Versi ini telah diterbitkan dan dibekukan. Versi baharu ialah cara anda mengubah apa yang dijanjikan oleh sesebuah kursus.',
    'tcrs.certInReview':
      'Versi ini telah dihantar untuk semakan. Apa yang dijanjikannya ialah sebahagian daripada apa yang sedang disemak.',
    'tcrs.certRetired': 'Versi ini telah dibersarakan. Apa yang dijanjikannya tidak boleh diubah.',
    'tcrs.certSave': 'Simpan apa yang dijanjikannya',
    'tcrs.certUnread':
      'Apa yang dijanjikan oleh versi ini tidak dapat dibaca sekarang. Muatkan halaman ini semula.',
    'tcrs.rejTitle': 'Versi yang ditolak',
    'tcrs.rejLede':
      'Penolakan bukan muktamad. Jika semakan terlepas sesuatu, buat rayuan: orang lain selain penyemak yang menolaknya akan memutuskan.',
    'tcrs.rejUnread':
      'Sama ada sesuatu versi ditolak tidak dapat dibaca sekarang. Muatkan halaman ini semula.',
    'tcrs.rejNoNumber': 'Versi yang nombornya tidak direkodkan',
    'tcrs.rejScope': 'Jenis semakan: {scope}',
    'tcrs.scopeTechnical': 'Teknikal',
    'tcrs.scopeScholarly': 'Keilmuan',
    'tcrs.rejOn': 'Diputuskan pada: {day}',
    'tcrs.rejWhy': 'Apa yang ditulis oleh penyemak: {reason}',
    'tcrs.rejAppealed': 'Rayuan telah difailkan dan sedang menunggu keputusan.',
    'tcrs.apOpen': 'Rayu penolakan ini',
    'tcrs.apTitle': 'Rayuan terhadap penolakan',
    'tcrs.apLede':
      'Nyatakan apa yang terlepas oleh semakan. Orang lain selain penyemak yang menolaknya akan memutuskan: tiada sesiapa menghakimi keputusannya sendiri.',
    'tcrs.apField': 'Apa yang anda rayu?',
    'tcrs.apExample':
      'Petikan itu ada dalam nota kaki kedua; lafaznya sepadan dengan edisi Madinah',
    'tcrs.apFile': 'Failkan rayuan',
    'tcrs.apCancel': 'Batal',
    'tcrs.nAudience':
      'Disimpan. Inilah yang dilihat oleh pelajar apabila mereka tiba di kursus ini.',
    'tcrs.nLanguage': 'Disimpan. Inilah yang dibaca oleh pelajar sebelum membuka kursus ini.',
    'tcrs.nSubjects': 'Disimpan. Subjek tempat ia difailkan: {count}',
    'tcrs.nCertOn': 'Disimpan. Pelajar yang menamatkan versi ini boleh diberi sijil.',
    'tcrs.nCertOff': 'Disimpan. Versi ini tidak lagi menjanjikan sijil.',
    'tcrs.nSame': 'Tiada apa-apa yang berubah: ia sudah pun menyatakan ini.',
    'tcrs.nAppeal':
      'Rayuan telah difailkan. Orang lain selain penyemak yang menolaknya akan memutuskan.',
    'tcrs.eSignedOut': 'Log masuk semula dahulu.',
    'tcrs.eNotYours':
      'Hanya pengarang kursus ini boleh berbuat demikian. Tiada apa-apa yang berubah.',
    'tcrs.eGone': 'Itu sudah tiada. Muatkan halaman ini semula.',
    'tcrs.eLocked':
      'Versi itu tidak lagi boleh diubah di sini, kerana ia bukan lagi draf. Tiada apa-apa yang berubah. Muatkan halaman ini semula untuk melihat kedudukannya.',
    'tcrs.eAudience': 'Pilih pelajar muda, dewasa, atau kedua-duanya.',
    'tcrs.eBand':
      'Salah satu umur yang ditanda bukan umur yang boleh dimiliki oleh khalayak itu. Buang tandanya, atau ubah untuk siapa kursus ini.',
    'tcrs.eLanguage':
      'Pilih bahasa daripada senarai. Jika bahasa yang anda pilih sudah tiada dalam senarai, muatkan halaman ini semula.',
    'tcrs.eSubjects':
      'Pilih sekurang-kurangnya satu subjek, atau kursus ini tidak akan dapat ditemui.',
    'tcrs.eNoSubject':
      'Salah satu subjek itu sudah tiada dalam daftar. Muatkan halaman ini semula dan pilih daripada yang ada.',
    'tcrs.eDesign': 'Namakan reka bentuk tempat sijil dicetak, tidak lebih daripada {max} aksara.',
    'tcrs.eHeld':
      'Seseorang sudah memegang sijil daripada versi ini, jadi ia tidak boleh berhenti menjanjikannya. Tiada apa-apa yang berubah.',
    'tcrs.eReason': 'Nyatakan apa yang anda rayu, tidak lebih daripada {max} aksara.',
    'tcrs.eNotRejected':
      'Keputusan itu bukan penolakan, jadi tiada apa-apa untuk dirayu. Muatkan halaman ini semula.',
    'tcrs.eAppealed': 'Rayuan terhadap keputusan ini sudah pun terbuka.',
    'tcrs.eRefused': 'Itu tidak direkodkan. Tiada apa-apa yang berubah.',
    'tcrs.eUnsure':
      'Tiada sesiapa dapat mengatakan sama ada itu telah disimpan. Muatkan halaman ini semula dan lihat apa yang dipaparkannya sebelum anda melakukannya kali kedua.',
    'tcrs.toPublic': 'Lihat halaman awam',
    'tcrs.toAssignments': 'Tugasan',
    'tcrs.toCohorts': 'Kohort',
    'tcrs.toLive': 'Kelas langsung',
    'tcrs.toReports': 'Laporan',
    'tcrs.back': 'Kembali ke kursus saya',
  },
  bn: {
    'tcrs.eyebrow': 'শিক্ষাদান',
    'tcrs.versions': 'সংস্করণের সংখ্যা: {count}',
    'tcrs.unread': 'এই কোর্সটি এখন পড়া যায়নি। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.versionsUnread':
      'এই কোর্সের সংস্করণগুলো এখন পড়া যায়নি, তাই এর কিছুই দেখানো হচ্ছে না। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.noVersion': 'এই কোর্সের এখনো কোনো সংস্করণ নেই, তাই বিষয়বস্তু রাখার কোনো জায়গা নেই।',
    'tcrs.noDraft':
      'কোনো খসড়া সংস্করণ নেই। একটি তৈরি করাই হলো শিক্ষার্থীরা এখন যা পড়ছে তা না ছুঁয়ে পরিবর্তন করার উপায়।',
    'tcrs.rehearse': 'পুরো সংস্করণটি মহড়া দিন',
    'tcrs.rehearseNote':
      'প্রতিটি পাঠ, শিক্ষার্থী যেভাবে তা পায়: কোনটি ফাঁকা, আর কোনটিতে চালানোর মতো কিছু নেই। এগুলো টীকা, বাধা নয়; জমা দেওয়া এখনো এই পাতা থেকেই হয়।',
    'tcrs.english': 'নিচের পাঠ্যক্রম, আমদানি, কুইজের খসড়া ও মূল্যায়ন এখনো শুধু ইংরেজিতে লেখা।',
    'tcrs.editorUnread':
      'পাঠ্যক্রম ও মূল্যায়ন এখন পড়া যায়নি, তাই দেখানো হচ্ছে না। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.beforeTitle': 'এটি প্রকাশের আগে',
    'tcrs.beforeUnread':
      'প্রকাশের আগে এই সংস্করণের কী দরকার তা এখন পড়া যায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.version': 'সংস্করণ: {number}',
    'tcrs.saving': 'সংরক্ষণ করা হচ্ছে…',
    'tcrs.audTitle': 'এটি কার জন্য',
    'tcrs.audLede':
      'কোর্সটি কোন তাকে দাঁড়ায়, আর তার ভেতরের বয়সগুলো। প্রতিটি পরিবর্তন আপনার নামে নথিভুক্ত হয়, তাই “এটি কে ঠিক করল?” প্রশ্নের উত্তর সব সময় একজন মানুষ।',
    'tcrs.audChild': 'কিশোর শিক্ষার্থী',
    'tcrs.audChildHint': '{max}-এর নিচে। কিশোর শিক্ষার্থীদের দরজার পেছনে দেখা যায়।',
    'tcrs.audAdult': 'প্রাপ্তবয়স্ক',
    'tcrs.audAdultHint': '{min} ও তার বেশি। প্রাপ্তবয়স্কদের দরজার পেছনে দেখা যায়।',
    'tcrs.audBoth': 'উভয়',
    'tcrs.audBothHint': 'দুই দলের যেকোনোটিকে পড়ানোর জন্য লেখা। দুই দরজার পেছনেই দেখা যায়।',
    'tcrs.audAges': 'বয়স',
    'tcrs.audAllAges':
      'কিছু টিক না দেওয়ার মানে এই শ্রোতা যত বয়স অনুমোদন করে তার সবই, আর এই প্রশ্ন করার আগে প্রতিটি কোর্সের মানে এটাই ছিল।',
    'tcrs.audSave': 'এটি কার জন্য তা সংরক্ষণ করুন',
    'tcrs.lngTitle': 'এটি কোন ভাষায় পড়ানো হয়',
    'tcrs.lngLede':
      'পুরো কোর্সের জন্য একটি ভাষা। এটি কোর্সের পাতায় ও কোর্স তালিকার ফিল্টারে দেখা যায়। এটি কিছু অনুবাদ করে না: আপনি যে ভাষায় পড়ান কোর্সটি সেই ভাষাতেই থাকে।',
    'tcrs.lngField': 'ভাষা',
    'tcrs.lngRtl':
      'এই লিপি ডান থেকে বামে পড়া হয়। শিরোনাম ও বিবরণ লেখাটিকেই অনুসরণ করে সাজানো হয়, তাই আপনি কিছু না বদলালেও সেগুলো ঠিক দিকে দেখায়।',
    'tcrs.lngSave': 'ভাষা সংরক্ষণ করুন',
    'tcrs.lngUnread':
      'ভাষার তালিকা এখন পড়া যায়নি, তাই এখানে ভাষা বদলানো যাচ্ছে না। পাতাটি আবার লোড করুন।',
    'tcrs.subTitle': 'বিষয়সমূহ',
    'tcrs.subLede':
      'শিক্ষার্থীরা এভাবেই কোর্সটি খুঁজে পায়। অন্তত একটি বেছে নিন: বিষয়হীন কোর্স কোনো বিষয়ের নিচেই দেখা যায় না।',
    'tcrs.subGroup': 'উপবিভাগ',
    'tcrs.subSave': 'বিষয়গুলো সংরক্ষণ করুন',
    'tcrs.subFixed':
      'এগুলো স্থির, কারণ এই সংস্করণ আর খসড়া নয়। যত বিষয়ের নিচে এটি রাখা আছে: {count}',
    'tcrs.subFixedNone':
      'এই সংস্করণের কোনো বিষয় নেই এবং এটি আর খসড়া নয়, তাই একে কোনো বিষয়ের নিচে রাখা যায় না। এটি ঠিক করার উপায় একটি নতুন সংস্করণ।',
    'tcrs.subUnread': 'বিষয়গুলো এখন পড়া যায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.certTitle': 'এটি শেষ করার মানে কী',
    'tcrs.certLede':
      'সনদ হলো এই নথি যে নামোল্লিখিত একজন শিক্ষার্থী এই কোর্সের এই সংস্করণটি শেষ করেছেন। কর্মীরা এটি একবারই দেন, পরে এটি সম্পাদনা করা যায় না, আর যার কাছে এর নম্বর আছে তিনি সাইন ইন না করেই এটি যাচাই করতে পারেন।',
    'tcrs.certBox': 'যে শিক্ষার্থীরা এই সংস্করণ শেষ করেন তাঁরা সনদ পান',
    'tcrs.certDesign': 'যে নকশায় এটি ছাপা হয়',
    'tcrs.certDesignHint':
      'একটি নাম, যা সনদের সঙ্গে রাখা হয়। এটি বলে কোন নকশা ব্যবহার হয়েছিল, যাতে পরে নকশা বদলালে আগে দেওয়া সনদ নতুন করে লেখা না হয়।',
    'tcrs.certPublished':
      'এই সংস্করণ প্রকাশিত এবং স্থির। একটি কোর্স যা প্রতিশ্রুতি দেয় তা বদলানোর উপায় একটি নতুন সংস্করণ।',
    'tcrs.certInReview':
      'এই সংস্করণ পর্যালোচনার জন্য পাঠানো হয়েছে। এটি যা প্রতিশ্রুতি দেয় তা পর্যালোচনাধীন বিষয়েরই অংশ।',
    'tcrs.certRetired': 'এই সংস্করণ অবসরে গেছে। এটি যা প্রতিশ্রুতি দেয় তা বদলানো যায় না।',
    'tcrs.certSave': 'এটি যা প্রতিশ্রুতি দেয় তা সংরক্ষণ করুন',
    'tcrs.certUnread': 'এই সংস্করণ কী প্রতিশ্রুতি দেয় তা এখন পড়া যায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.rejTitle': 'প্রত্যাখ্যাত সংস্করণ',
    'tcrs.rejLede':
      'প্রত্যাখ্যান চূড়ান্ত নয়। পর্যালোচনায় কিছু বাদ পড়ে থাকলে এর বিরুদ্ধে আপিল করুন: যে পর্যালোচক এটি প্রত্যাখ্যান করেছেন তিনি ছাড়া অন্য কেউ সিদ্ধান্ত নেবেন।',
    'tcrs.rejUnread':
      'কোনো সংস্করণ প্রত্যাখ্যাত হয়েছে কি না তা এখন পড়া যায়নি। পাতাটি আবার লোড করুন।',
    'tcrs.rejNoNumber': 'এমন সংস্করণ যার নম্বর নথিভুক্ত নেই',
    'tcrs.rejScope': 'পর্যালোচনার ধরন: {scope}',
    'tcrs.scopeTechnical': 'কারিগরি',
    'tcrs.scopeScholarly': 'ইলমি',
    'tcrs.rejOn': 'সিদ্ধান্তের তারিখ: {day}',
    'tcrs.rejWhy': 'পর্যালোচক যা লিখেছেন: {reason}',
    'tcrs.rejAppealed': 'একটি আপিল দাখিল হয়েছে এবং সিদ্ধান্তের অপেক্ষায় আছে।',
    'tcrs.apOpen': 'এই প্রত্যাখ্যানের বিরুদ্ধে আপিল করুন',
    'tcrs.apTitle': 'প্রত্যাখ্যানের বিরুদ্ধে আপিল',
    'tcrs.apLede':
      'পর্যালোচনায় কী বাদ পড়েছে তা বলুন। যে পর্যালোচক এটি প্রত্যাখ্যান করেছেন তিনি ছাড়া অন্য কেউ সিদ্ধান্ত নেবেন: কেউ নিজের সিদ্ধান্তের বিচার করেন না।',
    'tcrs.apField': 'আপনি কিসের বিরুদ্ধে আপিল করছেন?',
    'tcrs.apExample': 'উদ্ধৃতিটি দ্বিতীয় পাদটীকায় আছে; শব্দচয়ন মদিনা সংস্করণের সঙ্গে মেলে',
    'tcrs.apFile': 'আপিল দাখিল করুন',
    'tcrs.apCancel': 'বাতিল',
    'tcrs.nAudience': 'সংরক্ষিত হয়েছে। শিক্ষার্থীরা কোর্সে এসে এটাই দেখেন।',
    'tcrs.nLanguage': 'সংরক্ষিত হয়েছে। শিক্ষার্থী কোর্স খোলার আগে এটাই পড়েন।',
    'tcrs.nSubjects': 'সংরক্ষিত হয়েছে। যত বিষয়ের নিচে এটি রাখা আছে: {count}',
    'tcrs.nCertOn': 'সংরক্ষিত হয়েছে। যে শিক্ষার্থীরা এই সংস্করণ শেষ করেন তাঁদের সনদ দেওয়া যাবে।',
    'tcrs.nCertOff': 'সংরক্ষিত হয়েছে। এই সংস্করণ আর সনদের প্রতিশ্রুতি দেয় না।',
    'tcrs.nSame': 'কিছুই বদলায়নি: এটি আগে থেকেই এ কথা বলছিল।',
    'tcrs.nAppeal':
      'আপিল দাখিল হয়েছে। যে পর্যালোচক এটি প্রত্যাখ্যান করেছেন তিনি ছাড়া অন্য কেউ সিদ্ধান্ত নেবেন।',
    'tcrs.eSignedOut': 'আগে আবার সাইন ইন করুন।',
    'tcrs.eNotYours': 'এটি কেবল এই কোর্সের লেখকই করতে পারেন। কিছুই বদলায়নি।',
    'tcrs.eGone': 'ওটি আর নেই। পাতাটি আবার লোড করুন।',
    'tcrs.eLocked':
      'ওই সংস্করণ এখানে আর বদলানো যায় না, কারণ এটি আর খসড়া নয়। কিছুই বদলায়নি। এটি কোন অবস্থায় আছে দেখতে পাতাটি আবার লোড করুন।',
    'tcrs.eAudience': 'কিশোর শিক্ষার্থী, প্রাপ্তবয়স্ক, অথবা উভয় বেছে নিন।',
    'tcrs.eBand':
      'টিক দেওয়া বয়সগুলোর একটি ওই শ্রোতার হতে পারে না। সেটির টিক তুলে দিন, অথবা কোর্সটি কার জন্য তা বদলান।',
    'tcrs.eLanguage':
      'তালিকা থেকে একটি ভাষা বেছে নিন। আপনার বেছে নেওয়া ভাষাটি তালিকা থেকে সরে গিয়ে থাকলে পাতাটি আবার লোড করুন।',
    'tcrs.eSubjects': 'অন্তত একটি বিষয় বেছে নিন, নইলে কোর্সটি কখনো খুঁজে পাওয়া যাবে না।',
    'tcrs.eNoSubject':
      'ওই বিষয়গুলোর একটি আর নিবন্ধনে নেই। পাতাটি আবার লোড করুন এবং যা আছে তা থেকে বেছে নিন।',
    'tcrs.eDesign': 'যে নকশায় সনদ ছাপা হয় তার নাম লিখুন, সর্বোচ্চ {max} অক্ষরে।',
    'tcrs.eHeld':
      'কারও কাছে এই সংস্করণের সনদ আগে থেকেই আছে, তাই এটি সনদের প্রতিশ্রুতি দেওয়া বন্ধ করতে পারে না। কিছুই বদলায়নি।',
    'tcrs.eReason': 'আপনি কিসের বিরুদ্ধে আপিল করছেন তা বলুন, সর্বোচ্চ {max} অক্ষরে।',
    'tcrs.eNotRejected':
      'ওই সিদ্ধান্ত প্রত্যাখ্যান নয়, তাই আপিল করার কিছু নেই। পাতাটি আবার লোড করুন।',
    'tcrs.eAppealed': 'এই সিদ্ধান্তের বিরুদ্ধে একটি আপিল আগে থেকেই খোলা আছে।',
    'tcrs.eRefused': 'এটি নথিভুক্ত হয়নি। কিছুই বদলায়নি।',
    'tcrs.eUnsure':
      'ওটি সংরক্ষিত হয়েছে কি না কেউ বলতে পারে না। দ্বিতীয়বার করার আগে পাতাটি আবার লোড করুন এবং এটি কী দেখায় তা দেখুন।',
    'tcrs.toPublic': 'সর্বজনীন পাতাটি দেখুন',
    'tcrs.toAssignments': 'অ্যাসাইনমেন্ট',
    'tcrs.toCohorts': 'দল',
    'tcrs.toLive': 'সরাসরি ক্লাস',
    'tcrs.toReports': 'প্রতিবেদন',
    'tcrs.back': 'আমার কোর্সে ফিরে যান',
  },
  hi: {
    'tcrs.eyebrow': 'अध्यापन',
    'tcrs.versions': 'संस्करणों की संख्या: {count}',
    'tcrs.unread': 'यह कोर्स अभी पढ़ा नहीं जा सका। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tcrs.versionsUnread':
      'इस कोर्स के संस्करण अभी पढ़े नहीं जा सके, इसलिए इसका कुछ भी नहीं दिखाया जा रहा। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tcrs.noVersion':
      'इस कोर्स का अभी कोई संस्करण नहीं है, इसलिए इसमें सामग्री रखने की कोई जगह नहीं है।',
    'tcrs.noDraft':
      'कोई ड्राफ़्ट संस्करण नहीं है। एक बनाना ही वह तरीका है जिससे आप उस चीज़ को छुए बिना बदलाव करते हैं जो शिक्षार्थी अभी पढ़ रहे हैं।',
    'tcrs.rehearse': 'पूरे संस्करण का पूर्वाभ्यास करें',
    'tcrs.rehearseNote':
      'हर पाठ, जैसा शिक्षार्थी को मिलता है: क्या खाली है, और किसमें चलाने को कुछ नहीं है। ये टिप्पणियाँ हैं, रोक नहीं; जमा करना अब भी इसी पृष्ठ से होता है।',
    'tcrs.english':
      'नीचे का पाठ्यक्रम, आयात, क्विज़ के ड्राफ़्ट और मूल्यांकन अभी केवल अंग्रेज़ी में लिखे हैं।',
    'tcrs.editorUnread':
      'पाठ्यक्रम और मूल्यांकन अभी पढ़े नहीं जा सके, इसलिए नहीं दिखाए जा रहे। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tcrs.beforeTitle': 'इसके प्रकाशित होने से पहले',
    'tcrs.beforeUnread':
      'प्रकाशित होने से पहले इस संस्करण को क्या चाहिए, यह अभी पढ़ा नहीं जा सका। पृष्ठ फिर से लोड करें।',
    'tcrs.version': 'संस्करण: {number}',
    'tcrs.saving': 'सहेजा जा रहा है…',
    'tcrs.audTitle': 'यह किसके लिए है',
    'tcrs.audLede':
      'कोर्स किस शेल्फ़ पर खड़ा है, और उसके भीतर की आयु। हर बदलाव आपके नाम के साथ दर्ज होता है, इसलिए “यह किसने तय किया?” का उत्तर हमेशा एक व्यक्ति होता है।',
    'tcrs.audChild': 'कम उम्र के शिक्षार्थी',
    'tcrs.audChildHint': '{max} से कम। कम उम्र के शिक्षार्थियों के दरवाज़े के पीछे दिखता है।',
    'tcrs.audAdult': 'वयस्क',
    'tcrs.audAdultHint': '{min} और उससे अधिक। वयस्कों के दरवाज़े के पीछे दिखता है।',
    'tcrs.audBoth': 'दोनों',
    'tcrs.audBothHint':
      'दोनों में से किसी को भी पढ़ाने के लिए लिखा गया। दोनों दरवाज़ों के पीछे दिखता है।',
    'tcrs.audAges': 'आयु',
    'tcrs.audAllAges':
      'कुछ न चुनने का अर्थ है हर वह आयु जिसकी यह दर्शक-वर्ग अनुमति देता है, और इस प्रश्न के पूछे जाने से पहले हर कोर्स का यही अर्थ था।',
    'tcrs.audSave': 'सहेजें कि यह किसके लिए है',
    'tcrs.lngTitle': 'यह किस भाषा में पढ़ाया जाता है',
    'tcrs.lngLede':
      'पूरे कोर्स के लिए एक भाषा। यह कोर्स के पृष्ठ पर और कैटलॉग के फ़िल्टर में दिखती है। यह किसी चीज़ का अनुवाद नहीं करती: कोर्स उसी भाषा में रहता है जिसमें आप उसे पढ़ाते हैं।',
    'tcrs.lngField': 'भाषा',
    'tcrs.lngRtl':
      'यह लिपि दाएँ से बाएँ पढ़ी जाती है। शीर्षक और विवरण पाठ के ही अनुसार सजाए जाते हैं, इसलिए आपके कुछ बदले बिना वे सही दिशा में दिखते हैं।',
    'tcrs.lngSave': 'भाषा सहेजें',
    'tcrs.lngUnread':
      'भाषाओं की सूची अभी पढ़ी नहीं जा सकी, इसलिए यहाँ भाषा बदली नहीं जा सकती। पृष्ठ फिर से लोड करें।',
    'tcrs.subTitle': 'विषय',
    'tcrs.subLede':
      'शिक्षार्थी कोर्स को इसी तरह ढूँढ़ते हैं। कम से कम एक चुनें: बिना विषय का कोर्स किसी विषय के नीचे कभी नहीं दिखता।',
    'tcrs.subGroup': 'उप-विभाग',
    'tcrs.subSave': 'विषय सहेजें',
    'tcrs.subFixed':
      'ये तय हैं, क्योंकि यह संस्करण अब ड्राफ़्ट नहीं है। जिन विषयों के नीचे यह दर्ज है: {count}',
    'tcrs.subFixedNone':
      'इस संस्करण का कोई विषय नहीं है और यह अब ड्राफ़्ट नहीं है, इसलिए इसे किसी विषय के नीचे दर्ज नहीं किया जा सकता। इसे ठीक करने का तरीका एक नया संस्करण है।',
    'tcrs.subUnread': 'विषय अभी पढ़े नहीं जा सके। पृष्ठ फिर से लोड करें।',
    'tcrs.certTitle': 'इसे पूरा करने का क्या अर्थ है',
    'tcrs.certLede':
      'प्रमाणपत्र इस बात का अभिलेख है कि एक नामित शिक्षार्थी ने इस कोर्स का यह संस्करण पूरा किया। इसे स्टाफ़ एक बार जारी करता है, बाद में इसे संपादित नहीं किया जा सकता, और जिसके पास इसका नंबर है वह साइन इन किए बिना इसे जाँच सकता है।',
    'tcrs.certBox': 'जो शिक्षार्थी यह संस्करण पूरा करते हैं उन्हें प्रमाणपत्र मिलता है',
    'tcrs.certDesign': 'वह डिज़ाइन जिस पर यह छपता है',
    'tcrs.certDesignHint':
      'एक नाम, जो प्रमाणपत्र के साथ रखा जाता है। यह बताता है कि कौन-सा डिज़ाइन इस्तेमाल हुआ, ताकि बाद में डिज़ाइन बदलने से पहले दिए जा चुके प्रमाणपत्र दोबारा न लिखे जाएँ।',
    'tcrs.certPublished':
      'यह संस्करण प्रकाशित और स्थिर है। कोर्स जो वादा करता है उसे बदलने का तरीका एक नया संस्करण है।',
    'tcrs.certInReview':
      'यह संस्करण समीक्षा के लिए भेजा जा चुका है। यह जो वादा करता है वह उसी का हिस्सा है जिसकी समीक्षा हो रही है।',
    'tcrs.certRetired': 'यह संस्करण सेवानिवृत्त है। यह जो वादा करता है उसे बदला नहीं जा सकता।',
    'tcrs.certSave': 'सहेजें कि यह क्या वादा करता है',
    'tcrs.certUnread':
      'यह संस्करण क्या वादा करता है, यह अभी पढ़ा नहीं जा सका। पृष्ठ फिर से लोड करें।',
    'tcrs.rejTitle': 'नामंज़ूर संस्करण',
    'tcrs.rejLede':
      'नामंज़ूरी अंतिम नहीं है। अगर समीक्षा से कुछ छूट गया हो तो उसके विरुद्ध अपील करें: निर्णय उस समीक्षक के अलावा कोई और करेगा जिसने इसे नामंज़ूर किया।',
    'tcrs.rejUnread':
      'कोई संस्करण नामंज़ूर हुआ या नहीं, यह अभी पढ़ा नहीं जा सका। पृष्ठ फिर से लोड करें।',
    'tcrs.rejNoNumber': 'ऐसा संस्करण जिसका नंबर दर्ज नहीं है',
    'tcrs.rejScope': 'समीक्षा का प्रकार: {scope}',
    'tcrs.scopeTechnical': 'तकनीकी',
    'tcrs.scopeScholarly': 'इल्मी',
    'tcrs.rejOn': 'निर्णय की तारीख़: {day}',
    'tcrs.rejWhy': 'समीक्षक ने जो लिखा: {reason}',
    'tcrs.rejAppealed': 'अपील दायर हो चुकी है और निर्णय की प्रतीक्षा में है।',
    'tcrs.apOpen': 'इस नामंज़ूरी के विरुद्ध अपील करें',
    'tcrs.apTitle': 'नामंज़ूरी के विरुद्ध अपील',
    'tcrs.apLede':
      'बताएँ कि समीक्षा से क्या छूट गया। निर्णय उस समीक्षक के अलावा कोई और करेगा जिसने इसे नामंज़ूर किया: कोई अपने ही निर्णय पर फ़ैसला नहीं देता।',
    'tcrs.apField': 'आप किस बात पर अपील कर रहे हैं?',
    'tcrs.apExample': 'हवाला दूसरे फ़ुटनोट में है; शब्द मदीना संस्करण से मेल खाते हैं',
    'tcrs.apFile': 'अपील दायर करें',
    'tcrs.apCancel': 'रद्द करें',
    'tcrs.nAudience': 'सहेजा गया। शिक्षार्थी कोर्स पर पहुँचकर यही देखते हैं।',
    'tcrs.nLanguage': 'सहेजा गया। शिक्षार्थी कोर्स खोलने से पहले यही पढ़ता है।',
    'tcrs.nSubjects': 'सहेजा गया। जिन विषयों के नीचे यह दर्ज है: {count}',
    'tcrs.nCertOn':
      'सहेजा गया। जो शिक्षार्थी यह संस्करण पूरा करते हैं उन्हें प्रमाणपत्र दिया जा सकता है।',
    'tcrs.nCertOff': 'सहेजा गया। यह संस्करण अब प्रमाणपत्र का वादा नहीं करता।',
    'tcrs.nSame': 'कुछ नहीं बदला: यह पहले से यही कहता था।',
    'tcrs.nAppeal':
      'अपील दायर हो गई। निर्णय उस समीक्षक के अलावा कोई और करेगा जिसने इसे नामंज़ूर किया।',
    'tcrs.eSignedOut': 'पहले दोबारा साइन इन करें।',
    'tcrs.eNotYours': 'यह केवल इस कोर्स का लेखक कर सकता है। कुछ नहीं बदला।',
    'tcrs.eGone': 'वह अब नहीं है। पृष्ठ फिर से लोड करें।',
    'tcrs.eLocked':
      'वह संस्करण अब यहाँ बदला नहीं जा सकता, क्योंकि वह अब ड्राफ़्ट नहीं है। कुछ नहीं बदला। वह किस स्थिति में है यह देखने के लिए पृष्ठ फिर से लोड करें।',
    'tcrs.eAudience': 'कम उम्र के शिक्षार्थी, वयस्क, या दोनों चुनें।',
    'tcrs.eBand':
      'चुनी गई आयु में से एक ऐसी है जो उस दर्शक-वर्ग की नहीं हो सकती। उसे हटाएँ, या बदलें कि कोर्स किसके लिए है।',
    'tcrs.eLanguage':
      'सूची में से एक भाषा चुनें। अगर आपकी चुनी हुई भाषा सूची से हट चुकी है तो पृष्ठ फिर से लोड करें।',
    'tcrs.eSubjects': 'कम से कम एक विषय चुनें, नहीं तो कोर्स कभी नहीं मिलेगा।',
    'tcrs.eNoSubject':
      'उन विषयों में से एक अब रजिस्टर में नहीं है। पृष्ठ फिर से लोड करें और जो मौजूद है उसमें से चुनें।',
    'tcrs.eDesign': 'उस डिज़ाइन का नाम लिखें जिस पर प्रमाणपत्र छपता है, अधिकतम {max} अक्षरों में।',
    'tcrs.eHeld':
      'किसी के पास इस संस्करण का प्रमाणपत्र पहले से है, इसलिए यह उसका वादा करना बंद नहीं कर सकता। कुछ नहीं बदला।',
    'tcrs.eReason': 'बताएँ कि आप किस बात पर अपील कर रहे हैं, अधिकतम {max} अक्षरों में।',
    'tcrs.eNotRejected':
      'वह निर्णय नामंज़ूरी नहीं है, इसलिए अपील के लिए कुछ नहीं है। पृष्ठ फिर से लोड करें।',
    'tcrs.eAppealed': 'इस निर्णय पर एक अपील पहले से खुली है।',
    'tcrs.eRefused': 'यह दर्ज नहीं हुआ। कुछ नहीं बदला।',
    'tcrs.eUnsure':
      'कोई नहीं कह सकता कि वह सहेजा गया या नहीं। दूसरी बार करने से पहले पृष्ठ फिर से लोड करें और देखें कि वह क्या दिखाता है।',
    'tcrs.toPublic': 'सार्वजनिक पृष्ठ देखें',
    'tcrs.toAssignments': 'असाइनमेंट',
    'tcrs.toCohorts': 'समूह',
    'tcrs.toLive': 'लाइव कक्षाएँ',
    'tcrs.toReports': 'रिपोर्टें',
    'tcrs.back': 'मेरे कोर्स पर वापस जाएँ',
  },
  fr: {
    'tcrs.eyebrow': 'Enseignement',
    'tcrs.versions': 'Nombre de versions : {count}',
    'tcrs.unread':
      'Ce cours n’a pas pu être lu pour l’instant. Rien n’a été modifié. Rechargez la page.',
    'tcrs.versionsUnread':
      'Les versions de ce cours n’ont pas pu être lues pour l’instant ; rien n’en est donc affiché. Rien n’a été modifié. Rechargez la page.',
    'tcrs.noVersion':
      'Ce cours n’a pas encore de version ; il n’a donc nulle part où accueillir du contenu.',
    'tcrs.noDraft':
      'Il n’y a pas de version brouillon. En créer une, c’est la façon de faire des changements sans toucher à ce que les apprenants étudient déjà.',
    'tcrs.rehearse': 'Répéter toute la version',
    'tcrs.rehearseNote':
      'Chaque leçon, telle qu’un apprenant la découvre : ce qui est vide, et ce qui n’a rien à lire. Ce sont des notes et non une barrière ; l’envoi se fait toujours depuis cette page.',
    'tcrs.english':
      'Le programme, l’import, les brouillons de quiz et les évaluations ci-dessous ne sont encore rédigés qu’en anglais.',
    'tcrs.editorUnread':
      'Le programme et les évaluations n’ont pas pu être lus pour l’instant ; ils ne sont donc pas affichés. Rien n’a été modifié. Rechargez la page.',
    'tcrs.beforeTitle': 'Avant que ceci puisse être publié',
    'tcrs.beforeUnread':
      'Ce dont cette version a besoin avant de pouvoir être publiée n’a pas pu être lu pour l’instant. Rechargez la page.',
    'tcrs.version': 'Version : {number}',
    'tcrs.saving': 'Enregistrement…',
    'tcrs.audTitle': 'À qui ce cours s’adresse',
    'tcrs.audLede':
      'Sur quelle étagère se tient le cours, et les âges qu’il couvre. Chaque changement est enregistré à votre nom : la réponse à « qui a décidé cela ? » est donc toujours une personne.',
    'tcrs.audChild': 'Jeunes apprenants',
    'tcrs.audChildHint': 'Moins de {max} ans. Apparaît derrière la porte des jeunes apprenants.',
    'tcrs.audAdult': 'Adultes',
    'tcrs.audAdultHint': '{min} ans et plus. Apparaît derrière la porte des adultes.',
    'tcrs.audBoth': 'Les deux',
    'tcrs.audBothHint':
      'Écrit pour être enseigné aux uns comme aux autres. Apparaît derrière les deux portes.',
    'tcrs.audAges': 'Âges',
    'tcrs.audAllAges':
      'Ne rien cocher signifie tous les âges que ce public permet, ce que chaque cours signifiait avant que cette question soit posée.',
    'tcrs.audSave': 'Enregistrer à qui il s’adresse',
    'tcrs.lngTitle': 'Dans quelle langue il est enseigné',
    'tcrs.lngLede':
      'Une seule langue pour tout le cours. Elle apparaît sur la page du cours et dans le filtre du catalogue. Elle ne traduit rien : le cours reste dans la langue dans laquelle vous l’enseignez.',
    'tcrs.lngField': 'Langue',
    'tcrs.lngRtl':
      'Cette écriture se lit de droite à gauche. Les titres et les descriptions sont disposés selon le texte lui-même ; ils s’affichent donc dans le bon sens sans que vous changiez quoi que ce soit.',
    'tcrs.lngSave': 'Enregistrer la langue',
    'tcrs.lngUnread':
      'La liste des langues n’a pas pu être lue pour l’instant ; la langue ne peut donc pas être changée ici. Rechargez la page.',
    'tcrs.subTitle': 'Matières',
    'tcrs.subLede':
      'C’est ainsi que les apprenants trouvent le cours. Choisissez-en au moins une : un cours sans matière n’apparaît sous aucune.',
    'tcrs.subGroup': 'Sous-matières',
    'tcrs.subSave': 'Enregistrer les matières',
    'tcrs.subFixed':
      'Elles sont fixées, car cette version n’est plus un brouillon. Matières sous lesquelles elle est classée : {count}',
    'tcrs.subFixedNone':
      'Cette version n’a pas de matière et n’est plus un brouillon ; elle ne peut donc être classée sous aucune. Une nouvelle version est la façon d’y remédier.',
    'tcrs.subUnread': 'Les matières n’ont pas pu être lues pour l’instant. Rechargez la page.',
    'tcrs.certTitle': 'Ce que signifie terminer ceci',
    'tcrs.certLede':
      'Un certificat atteste qu’un apprenant nommé a terminé cette version de ce cours. Il est délivré une seule fois par l’équipe, ne peut plus être modifié ensuite, et toute personne qui en détient le numéro peut le vérifier sans se connecter.',
    'tcrs.certBox': 'Les apprenants qui terminent cette version obtiennent un certificat',
    'tcrs.certDesign': 'Modèle sur lequel il est imprimé',
    'tcrs.certDesignHint':
      'Un nom, conservé avec le certificat. Il indique quel modèle a été utilisé : un changement de modèle ultérieur ne réécrit donc pas les certificats déjà remis.',
    'tcrs.certPublished':
      'Cette version est publiée et figée. Une nouvelle version est la façon de changer ce qu’un cours promet.',
    'tcrs.certInReview':
      'Cette version a été envoyée en relecture. Ce qu’elle promet fait partie de ce qui est relu.',
    'tcrs.certRetired': 'Cette version est retirée. Ce qu’elle promet ne peut plus changer.',
    'tcrs.certSave': 'Enregistrer ce qu’elle promet',
    'tcrs.certUnread':
      'Ce que cette version promet n’a pas pu être lu pour l’instant. Rechargez la page.',
    'tcrs.rejTitle': 'Versions rejetées',
    'tcrs.rejLede':
      'Un rejet n’est pas définitif. Si la relecture a manqué quelque chose, formez un recours : une autre personne que le relecteur qui l’a rejetée décidera.',
    'tcrs.rejUnread':
      'Il n’a pas été possible de lire pour l’instant si une version a été rejetée. Rechargez la page.',
    'tcrs.rejNoNumber': 'Une version sans numéro enregistré',
    'tcrs.rejScope': 'Type de relecture : {scope}',
    'tcrs.scopeTechnical': 'Technique',
    'tcrs.scopeScholarly': 'Savante',
    'tcrs.rejOn': 'Décidé le : {day}',
    'tcrs.rejWhy': 'Ce que le relecteur a écrit : {reason}',
    'tcrs.rejAppealed': 'Un recours a été déposé et attend une décision.',
    'tcrs.apOpen': 'Former un recours contre ce rejet',
    'tcrs.apTitle': 'Recours contre le rejet',
    'tcrs.apLede':
      'Dites ce que la relecture a manqué. Une autre personne que le relecteur qui l’a rejetée décidera : personne ne statue sur sa propre décision.',
    'tcrs.apField': 'Contre quoi formez-vous un recours ?',
    'tcrs.apExample':
      'La citation se trouve dans la deuxième note de bas de page ; la formulation correspond à l’édition de Médine',
    'tcrs.apFile': 'Déposer le recours',
    'tcrs.apCancel': 'Annuler',
    'tcrs.nAudience': 'Enregistré. C’est ce que voient les apprenants en arrivant sur le cours.',
    'tcrs.nLanguage': 'Enregistré. C’est ce que lit un apprenant avant d’ouvrir le cours.',
    'tcrs.nSubjects': 'Enregistré. Matières sous lesquelles elle est classée : {count}',
    'tcrs.nCertOn':
      'Enregistré. Les apprenants qui terminent cette version peuvent recevoir un certificat.',
    'tcrs.nCertOff': 'Enregistré. Cette version ne promet plus de certificat.',
    'tcrs.nSame': 'Rien n’a changé : cela disait déjà la même chose.',
    'tcrs.nAppeal':
      'Le recours est déposé. Une autre personne que le relecteur qui l’a rejetée décidera.',
    'tcrs.eSignedOut': 'Reconnectez-vous d’abord.',
    'tcrs.eNotYours': 'Seul l’auteur de ce cours peut faire cela. Rien n’a été modifié.',
    'tcrs.eGone': 'Cela n’existe plus. Rechargez la page.',
    'tcrs.eLocked':
      'Cette version ne peut plus être modifiée ici, car elle n’est plus un brouillon. Rien n’a été modifié. Rechargez la page pour voir où elle en est.',
    'tcrs.eAudience': 'Choisissez les jeunes apprenants, les adultes, ou les deux.',
    'tcrs.eBand':
      'L’un des âges cochés n’est pas un âge que ce public peut avoir. Décochez-le, ou changez à qui le cours s’adresse.',
    'tcrs.eLanguage':
      'Choisissez une langue dans la liste. Si celle que vous avez choisie en a disparu, rechargez la page.',
    'tcrs.eSubjects':
      'Choisissez au moins une matière, sinon le cours ne pourra jamais être trouvé.',
    'tcrs.eNoSubject':
      'L’une de ces matières n’est plus dans le registre. Rechargez la page et choisissez parmi celles qui s’y trouvent.',
    'tcrs.eDesign':
      'Nommez le modèle sur lequel le certificat est imprimé, en {max} caractères au plus.',
    'tcrs.eHeld':
      'Quelqu’un détient déjà un certificat de cette version ; elle ne peut donc pas cesser d’en promettre un. Rien n’a été modifié.',
    'tcrs.eReason': 'Dites contre quoi vous formez un recours, en {max} caractères au plus.',
    'tcrs.eNotRejected':
      'Cette décision n’est pas un rejet ; il n’y a donc rien à contester. Rechargez la page.',
    'tcrs.eAppealed': 'Un recours contre cette décision est déjà ouvert.',
    'tcrs.eRefused': 'Cela n’a pas été enregistré. Rien n’a été modifié.',
    'tcrs.eUnsure':
      'Personne ne peut dire si cela a été enregistré. Rechargez la page et regardez ce qu’elle affiche avant de le faire une seconde fois.',
    'tcrs.toPublic': 'Voir la page publique',
    'tcrs.toAssignments': 'Devoirs',
    'tcrs.toCohorts': 'Cohortes',
    'tcrs.toLive': 'Cours en direct',
    'tcrs.toReports': 'Rapports',
    'tcrs.back': 'Retour à mes cours',
  },
  es: {
    'tcrs.eyebrow': 'Enseñanza',
    'tcrs.versions': 'Número de versiones: {count}',
    'tcrs.unread':
      'Este curso no se ha podido leer ahora. No se cambió nada. Vuelva a cargar la página.',
    'tcrs.versionsUnread':
      'Las versiones de este curso no se han podido leer ahora, así que no se muestra nada de él. No se cambió nada. Vuelva a cargar la página.',
    'tcrs.noVersion':
      'Este curso aún no tiene ninguna versión, así que no tiene dónde guardar contenido.',
    'tcrs.noDraft':
      'No hay ninguna versión en borrador. Crear una es la manera de hacer cambios sin tocar lo que los estudiantes ya están estudiando.',
    'tcrs.rehearse': 'Ensayar toda la versión',
    'tcrs.rehearseNote':
      'Cada lección, tal como la encuentra un estudiante: lo que está vacío y lo que no tiene nada que reproducir. Son notas y no una barrera; el envío se sigue haciendo desde esta página.',
    'tcrs.english':
      'El plan de estudios, la importación, los borradores de cuestionarios y las evaluaciones de abajo siguen escritos solo en inglés.',
    'tcrs.editorUnread':
      'El plan de estudios y las evaluaciones no se han podido leer ahora, así que no se muestran. No se cambió nada. Vuelva a cargar la página.',
    'tcrs.beforeTitle': 'Antes de que esto pueda publicarse',
    'tcrs.beforeUnread':
      'Lo que esta versión necesita antes de poder publicarse no se ha podido leer ahora. Vuelva a cargar la página.',
    'tcrs.version': 'Versión: {number}',
    'tcrs.saving': 'Guardando…',
    'tcrs.audTitle': 'Para quién es',
    'tcrs.audLede':
      'En qué estante está el curso y las edades que abarca. Cada cambio se registra a su nombre, de modo que la respuesta a «¿quién decidió esto?» siempre es una persona.',
    'tcrs.audChild': 'Estudiantes jóvenes',
    'tcrs.audChildHint':
      'Menores de {max} años. Aparece tras la puerta de los estudiantes jóvenes.',
    'tcrs.audAdult': 'Adultos',
    'tcrs.audAdultHint': 'De {min} años en adelante. Aparece tras la puerta de los adultos.',
    'tcrs.audBoth': 'Ambos',
    'tcrs.audBothHint': 'Escrito para enseñarse a unos y a otros. Aparece tras ambas puertas.',
    'tcrs.audAges': 'Edades',
    'tcrs.audAllAges':
      'No marcar nada significa todas las edades que este público admite, que es lo que significaba cada curso antes de que se hiciera esta pregunta.',
    'tcrs.audSave': 'Guardar para quién es',
    'tcrs.lngTitle': 'En qué idioma se enseña',
    'tcrs.lngLede':
      'Un solo idioma para todo el curso. Aparece en la página del curso y en el filtro del catálogo. No traduce nada: el curso sigue en el idioma en que usted lo enseña.',
    'tcrs.lngField': 'Idioma',
    'tcrs.lngRtl':
      'Esta escritura se lee de derecha a izquierda. Los títulos y las descripciones se disponen según el propio texto, así que se muestran en el sentido correcto sin que usted cambie nada.',
    'tcrs.lngSave': 'Guardar el idioma',
    'tcrs.lngUnread':
      'La lista de idiomas no se ha podido leer ahora, así que el idioma no puede cambiarse aquí. Vuelva a cargar la página.',
    'tcrs.subTitle': 'Materias',
    'tcrs.subLede':
      'Así es como los estudiantes encuentran el curso. Elija al menos una: un curso sin materia no aparece bajo ninguna.',
    'tcrs.subGroup': 'Subdivisiones',
    'tcrs.subSave': 'Guardar las materias',
    'tcrs.subFixed':
      'Están fijadas, porque esta versión ya no es un borrador. Materias bajo las que está clasificada: {count}',
    'tcrs.subFixedNone':
      'Esta versión no tiene materias y ya no es un borrador, así que no puede clasificarse bajo ninguna. Una versión nueva es la manera de arreglarlo.',
    'tcrs.subUnread': 'Las materias no se han podido leer ahora. Vuelva a cargar la página.',
    'tcrs.certTitle': 'Qué significa terminar esto',
    'tcrs.certLede':
      'Un certificado es la constancia de que un estudiante con nombre terminó esta versión de este curso. Lo emite el personal una sola vez, no puede editarse después, y cualquiera que tenga su número puede comprobarlo sin iniciar sesión.',
    'tcrs.certBox': 'Los estudiantes que terminan esta versión obtienen un certificado',
    'tcrs.certDesign': 'Diseño en el que se imprime',
    'tcrs.certDesignHint':
      'Un nombre, que se guarda con el certificado. Dice qué diseño se usó, de modo que un cambio de diseño posterior no reescribe los certificados ya entregados.',
    'tcrs.certPublished':
      'Esta versión está publicada y congelada. Una versión nueva es la manera de cambiar lo que un curso promete.',
    'tcrs.certInReview':
      'Esta versión se ha enviado a revisión. Lo que promete forma parte de lo que se está revisando.',
    'tcrs.certRetired': 'Esta versión está retirada. Lo que promete ya no puede cambiar.',
    'tcrs.certSave': 'Guardar lo que promete',
    'tcrs.certUnread':
      'Lo que esta versión promete no se ha podido leer ahora. Vuelva a cargar la página.',
    'tcrs.rejTitle': 'Versiones rechazadas',
    'tcrs.rejLede':
      'Un rechazo no es definitivo. Si a la revisión se le escapó algo, recúrralo: decidirá alguien distinto del revisor que lo rechazó.',
    'tcrs.rejUnread':
      'No se ha podido leer ahora si se rechazó alguna versión. Vuelva a cargar la página.',
    'tcrs.rejNoNumber': 'Una versión sin número registrado',
    'tcrs.rejScope': 'Tipo de revisión: {scope}',
    'tcrs.scopeTechnical': 'Técnica',
    'tcrs.scopeScholarly': 'Erudita',
    'tcrs.rejOn': 'Decidido el: {day}',
    'tcrs.rejWhy': 'Lo que escribió el revisor: {reason}',
    'tcrs.rejAppealed': 'Se ha presentado un recurso y está a la espera de una decisión.',
    'tcrs.apOpen': 'Recurrir este rechazo',
    'tcrs.apTitle': 'Recurso contra el rechazo',
    'tcrs.apLede':
      'Diga qué se le escapó a la revisión. Decidirá alguien distinto del revisor que lo rechazó: nadie resuelve sobre su propia decisión.',
    'tcrs.apField': '¿Qué está recurriendo?',
    'tcrs.apExample':
      'La cita está en la segunda nota al pie; la redacción coincide con la edición de Medina',
    'tcrs.apFile': 'Presentar el recurso',
    'tcrs.apCancel': 'Cancelar',
    'tcrs.nAudience': 'Guardado. Esto es lo que ven los estudiantes al llegar al curso.',
    'tcrs.nLanguage': 'Guardado. Esto es lo que lee un estudiante antes de abrir el curso.',
    'tcrs.nSubjects': 'Guardado. Materias bajo las que está clasificada: {count}',
    'tcrs.nCertOn':
      'Guardado. A los estudiantes que terminan esta versión se les puede dar un certificado.',
    'tcrs.nCertOff': 'Guardado. Esta versión ya no promete un certificado.',
    'tcrs.nSame': 'No cambió nada: ya decía esto.',
    'tcrs.nAppeal':
      'El recurso está presentado. Decidirá alguien distinto del revisor que lo rechazó.',
    'tcrs.eSignedOut': 'Inicie sesión de nuevo primero.',
    'tcrs.eNotYours': 'Solo el autor de este curso puede hacer eso. No se cambió nada.',
    'tcrs.eGone': 'Eso ya no existe. Vuelva a cargar la página.',
    'tcrs.eLocked':
      'Esa versión ya no puede cambiarse aquí, porque ya no es un borrador. No se cambió nada. Vuelva a cargar la página para ver en qué estado está.',
    'tcrs.eAudience': 'Elija estudiantes jóvenes, adultos o ambos.',
    'tcrs.eBand':
      'Una de las edades marcadas no es una que ese público pueda tener. Desmárquela, o cambie para quién es el curso.',
    'tcrs.eLanguage':
      'Elija un idioma de la lista. Si el que eligió ya no está en ella, vuelva a cargar la página.',
    'tcrs.eSubjects': 'Elija al menos una materia, o el curso nunca podrá encontrarse.',
    'tcrs.eNoSubject':
      'Una de esas materias ya no está en el registro. Vuelva a cargar la página y elija entre las que hay.',
    'tcrs.eDesign':
      'Indique el nombre del diseño en el que se imprime el certificado, con un máximo de {max} caracteres.',
    'tcrs.eHeld':
      'Alguien ya tiene un certificado de esta versión, así que no puede dejar de prometerlo. No se cambió nada.',
    'tcrs.eReason': 'Diga qué está recurriendo, con un máximo de {max} caracteres.',
    'tcrs.eNotRejected':
      'Esa decisión no es un rechazo, así que no hay nada que recurrir. Vuelva a cargar la página.',
    'tcrs.eAppealed': 'Ya hay un recurso abierto sobre esta decisión.',
    'tcrs.eRefused': 'No se registró. No se cambió nada.',
    'tcrs.eUnsure':
      'Nadie puede decir si eso se guardó. Vuelva a cargar la página y mire lo que muestra antes de hacerlo por segunda vez.',
    'tcrs.toPublic': 'Ver la página pública',
    'tcrs.toAssignments': 'Tareas',
    'tcrs.toCohorts': 'Cohortes',
    'tcrs.toLive': 'Clases en directo',
    'tcrs.toReports': 'Informes',
    'tcrs.back': 'Volver a mis cursos',
  },
  pt: {
    'tcrs.eyebrow': 'Ensino',
    'tcrs.versions': 'Número de versões: {count}',
    'tcrs.unread':
      'Não foi possível ler este curso agora. Nada foi alterado. Volte a carregar a página.',
    'tcrs.versionsUnread':
      'Não foi possível ler as versões deste curso agora, pelo que nada dele é mostrado. Nada foi alterado. Volte a carregar a página.',
    'tcrs.noVersion':
      'Este curso ainda não tem nenhuma versão, pelo que não tem onde guardar conteúdo.',
    'tcrs.noDraft':
      'Não há nenhuma versão em rascunho. Criar uma é a forma de fazer alterações sem tocar no que os alunos já estão a estudar.',
    'tcrs.rehearse': 'Ensaiar a versão inteira',
    'tcrs.rehearseNote':
      'Cada lição, tal como um aluno a encontra: o que está vazio e o que não tem nada para reproduzir. São notas e não uma barreira; o envio continua a fazer-se nesta página.',
    'tcrs.english':
      'O currículo, a importação, os rascunhos de questionários e as avaliações abaixo ainda estão escritos apenas em inglês.',
    'tcrs.editorUnread':
      'Não foi possível ler o currículo e as avaliações agora, pelo que não são mostrados. Nada foi alterado. Volte a carregar a página.',
    'tcrs.beforeTitle': 'Antes de isto poder ser publicado',
    'tcrs.beforeUnread':
      'Não foi possível ler agora aquilo de que esta versão precisa antes de poder ser publicada. Volte a carregar a página.',
    'tcrs.version': 'Versão: {number}',
    'tcrs.saving': 'A guardar…',
    'tcrs.audTitle': 'Para quem é',
    'tcrs.audLede':
      'Em que prateleira o curso está e as idades que abrange. Cada alteração fica registada em seu nome, pelo que a resposta a «quem decidiu isto?» é sempre uma pessoa.',
    'tcrs.audChild': 'Alunos jovens',
    'tcrs.audChildHint': 'Menos de {max} anos. Aparece atrás da porta dos alunos jovens.',
    'tcrs.audAdult': 'Adultos',
    'tcrs.audAdultHint': 'A partir dos {min} anos. Aparece atrás da porta dos adultos.',
    'tcrs.audBoth': 'Ambos',
    'tcrs.audBothHint':
      'Escrito para ser ensinado a uns e a outros. Aparece atrás das duas portas.',
    'tcrs.audAges': 'Idades',
    'tcrs.audAllAges':
      'Não assinalar nada significa todas as idades que este público permite, que é o que cada curso significava antes de esta pergunta ser feita.',
    'tcrs.audSave': 'Guardar para quem é',
    'tcrs.lngTitle': 'Em que idioma é ensinado',
    'tcrs.lngLede':
      'Um só idioma para o curso inteiro. Aparece na página do curso e no filtro do catálogo. Não traduz nada: o curso mantém-se no idioma em que o ensina.',
    'tcrs.lngField': 'Idioma',
    'tcrs.lngRtl':
      'Esta escrita lê-se da direita para a esquerda. Os títulos e as descrições são dispostos de acordo com o próprio texto, pelo que aparecem no sentido certo sem que altere nada.',
    'tcrs.lngSave': 'Guardar o idioma',
    'tcrs.lngUnread':
      'Não foi possível ler a lista de idiomas agora, pelo que o idioma não pode ser alterado aqui. Volte a carregar a página.',
    'tcrs.subTitle': 'Matérias',
    'tcrs.subLede':
      'É assim que os alunos encontram o curso. Escolha pelo menos uma: um curso sem matéria não aparece em nenhuma.',
    'tcrs.subGroup': 'Subdivisões',
    'tcrs.subSave': 'Guardar as matérias',
    'tcrs.subFixed':
      'Estão fixas, porque esta versão já não é um rascunho. Matérias em que está classificada: {count}',
    'tcrs.subFixedNone':
      'Esta versão não tem matérias e já não é um rascunho, pelo que não pode ser classificada em nenhuma. Uma nova versão é a forma de o corrigir.',
    'tcrs.subUnread': 'Não foi possível ler as matérias agora. Volte a carregar a página.',
    'tcrs.certTitle': 'O que significa terminar isto',
    'tcrs.certLede':
      'Um certificado é o registo de que um aluno identificado pelo nome terminou esta versão deste curso. É emitido pela equipa uma única vez, não pode ser editado depois, e quem tiver o seu número pode verificá-lo sem iniciar sessão.',
    'tcrs.certBox': 'Os alunos que terminam esta versão obtêm um certificado',
    'tcrs.certDesign': 'Modelo em que é impresso',
    'tcrs.certDesignHint':
      'Um nome, guardado com o certificado. Diz que modelo foi usado, pelo que uma mudança de modelo mais tarde não reescreve os certificados já entregues.',
    'tcrs.certPublished':
      'Esta versão está publicada e congelada. Uma nova versão é a forma de alterar o que um curso promete.',
    'tcrs.certInReview':
      'Esta versão foi enviada para revisão. O que promete faz parte do que está a ser revisto.',
    'tcrs.certRetired': 'Esta versão está retirada. O que promete já não pode ser alterado.',
    'tcrs.certSave': 'Guardar o que promete',
    'tcrs.certUnread':
      'Não foi possível ler agora o que esta versão promete. Volte a carregar a página.',
    'tcrs.rejTitle': 'Versões rejeitadas',
    'tcrs.rejLede':
      'Uma rejeição não é definitiva. Se a revisão deixou escapar alguma coisa, recorra: decidirá alguém que não o revisor que a rejeitou.',
    'tcrs.rejUnread':
      'Não foi possível ler agora se alguma versão foi rejeitada. Volte a carregar a página.',
    'tcrs.rejNoNumber': 'Uma versão sem número registado',
    'tcrs.rejScope': 'Tipo de revisão: {scope}',
    'tcrs.scopeTechnical': 'Técnica',
    'tcrs.scopeScholarly': 'Erudita',
    'tcrs.rejOn': 'Decidido em: {day}',
    'tcrs.rejWhy': 'O que o revisor escreveu: {reason}',
    'tcrs.rejAppealed': 'Foi apresentado um recurso, que aguarda decisão.',
    'tcrs.apOpen': 'Recorrer desta rejeição',
    'tcrs.apTitle': 'Recurso da rejeição',
    'tcrs.apLede':
      'Diga o que a revisão deixou escapar. Decidirá alguém que não o revisor que a rejeitou: ninguém decide sobre a sua própria decisão.',
    'tcrs.apField': 'De que está a recorrer?',
    'tcrs.apExample':
      'A citação está na segunda nota de rodapé; a redação corresponde à edição de Medina',
    'tcrs.apFile': 'Apresentar o recurso',
    'tcrs.apCancel': 'Cancelar',
    'tcrs.nAudience': 'Guardado. É isto que os alunos veem ao chegar ao curso.',
    'tcrs.nLanguage': 'Guardado. É isto que um aluno lê antes de abrir o curso.',
    'tcrs.nSubjects': 'Guardado. Matérias em que está classificada: {count}',
    'tcrs.nCertOn': 'Guardado. Pode ser dado um certificado aos alunos que terminam esta versão.',
    'tcrs.nCertOff': 'Guardado. Esta versão já não promete um certificado.',
    'tcrs.nSame': 'Nada mudou: já dizia isto.',
    'tcrs.nAppeal': 'O recurso foi apresentado. Decidirá alguém que não o revisor que a rejeitou.',
    'tcrs.eSignedOut': 'Inicie sessão de novo primeiro.',
    'tcrs.eNotYours': 'Só o autor deste curso pode fazer isso. Nada foi alterado.',
    'tcrs.eGone': 'Isso já não existe. Volte a carregar a página.',
    'tcrs.eLocked':
      'Essa versão já não pode ser alterada aqui, porque já não é um rascunho. Nada foi alterado. Volte a carregar a página para ver em que ponto está.',
    'tcrs.eAudience': 'Escolha alunos jovens, adultos ou ambos.',
    'tcrs.eBand':
      'Uma das idades assinaladas não é uma que esse público possa ter. Retire a marca, ou altere para quem é o curso.',
    'tcrs.eLanguage':
      'Escolha um idioma da lista. Se o que escolheu já lá não estiver, volte a carregar a página.',
    'tcrs.eSubjects': 'Escolha pelo menos uma matéria, ou o curso nunca poderá ser encontrado.',
    'tcrs.eNoSubject':
      'Uma dessas matérias já não está no registo. Volte a carregar a página e escolha entre as que lá estão.',
    'tcrs.eDesign':
      'Indique o nome do modelo em que o certificado é impresso, com {max} caracteres no máximo.',
    'tcrs.eHeld':
      'Alguém já tem um certificado desta versão, pelo que ela não pode deixar de o prometer. Nada foi alterado.',
    'tcrs.eReason': 'Diga de que está a recorrer, com {max} caracteres no máximo.',
    'tcrs.eNotRejected':
      'Essa decisão não é uma rejeição, pelo que não há nada de que recorrer. Volte a carregar a página.',
    'tcrs.eAppealed': 'Já há um recurso aberto sobre esta decisão.',
    'tcrs.eRefused': 'Não foi registado. Nada foi alterado.',
    'tcrs.eUnsure':
      'Ninguém pode dizer se isso foi guardado. Volte a carregar a página e veja o que ela mostra antes de o fazer uma segunda vez.',
    'tcrs.toPublic': 'Ver a página pública',
    'tcrs.toAssignments': 'Tarefas',
    'tcrs.toCohorts': 'Turmas',
    'tcrs.toLive': 'Aulas em direto',
    'tcrs.toReports': 'Relatórios',
    'tcrs.back': 'Voltar aos meus cursos',
  },
  sw: {
    'tcrs.eyebrow': 'Ufundishaji',
    'tcrs.versions': 'Idadi ya matoleo: {count}',
    'tcrs.unread':
      'Kozi hii haikuweza kusomwa sasa hivi. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tcrs.versionsUnread':
      'Matoleo ya kozi hii hayakuweza kusomwa sasa hivi, kwa hiyo hakuna chochote chake kinachoonyeshwa. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tcrs.noVersion': 'Kozi hii bado haina toleo, kwa hiyo haina mahali pa kuweka maudhui.',
    'tcrs.noDraft':
      'Hakuna toleo la rasimu. Kuunda moja ndiyo njia ya kufanya mabadiliko bila kugusa kile ambacho wanafunzi tayari wanasoma.',
    'tcrs.rehearse': 'Fanya mazoezi ya toleo zima',
    'tcrs.rehearseNote':
      'Kila somo, jinsi mwanafunzi anavyolikuta: kilicho tupu, na kisicho na chochote cha kucheza. Haya ni maelezo, si kizuizi; kuwasilisha bado hufanyika kwenye ukurasa huu.',
    'tcrs.english':
      'Mtaala, uingizaji, rasimu za majaribio na tathmini zilizo hapa chini bado zimeandikwa kwa Kiingereza pekee.',
    'tcrs.editorUnread':
      'Mtaala na tathmini havikuweza kusomwa sasa hivi, kwa hiyo havionyeshwi. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tcrs.beforeTitle': 'Kabla hili halijachapishwa',
    'tcrs.beforeUnread':
      'Kile ambacho toleo hili linahitaji kabla ya kuchapishwa hakikuweza kusomwa sasa hivi. Pakia ukurasa upya.',
    'tcrs.version': 'Toleo: {number}',
    'tcrs.saving': 'Inahifadhi…',
    'tcrs.audTitle': 'Hii ni kwa ajili ya nani',
    'tcrs.audLede':
      'Kozi inasimama kwenye rafu ipi, na umri uliomo ndani yake. Kila badiliko hurekodiwa kwa jina lako, kwa hiyo jibu la “nani aliamua hili?” daima ni mtu.',
    'tcrs.audChild': 'Wanafunzi wadogo',
    'tcrs.audChildHint': 'Chini ya miaka {max}. Huonekana nyuma ya mlango wa wanafunzi wadogo.',
    'tcrs.audAdult': 'Watu wazima',
    'tcrs.audAdultHint': 'Miaka {min} na zaidi. Huonekana nyuma ya mlango wa watu wazima.',
    'tcrs.audBoth': 'Wote wawili',
    'tcrs.audBothHint':
      'Imeandikwa ifundishwe kwa yeyote kati yao. Huonekana nyuma ya milango yote miwili.',
    'tcrs.audAges': 'Umri',
    'tcrs.audAllAges':
      'Kutochagua chochote kunamaanisha kila umri ambao hadhira hii inaruhusu, na ndivyo kila kozi ilivyomaanisha kabla swali hili halijaulizwa.',
    'tcrs.audSave': 'Hifadhi ni kwa ajili ya nani',
    'tcrs.lngTitle': 'Inafundishwa kwa lugha gani',
    'tcrs.lngLede':
      'Lugha moja kwa kozi nzima. Huonekana kwenye ukurasa wa kozi na kwenye kichujio cha orodha ya kozi. Haitafsiri chochote: kozi hubaki katika lugha unayoifundishia.',
    'tcrs.lngField': 'Lugha',
    'tcrs.lngRtl':
      'Maandishi haya husomwa kutoka kulia kwenda kushoto. Vichwa na maelezo hupangwa kufuata maandishi yenyewe, kwa hiyo huonekana upande sahihi bila wewe kubadilisha chochote.',
    'tcrs.lngSave': 'Hifadhi lugha',
    'tcrs.lngUnread':
      'Orodha ya lugha haikuweza kusomwa sasa hivi, kwa hiyo lugha haiwezi kubadilishwa hapa. Pakia ukurasa upya.',
    'tcrs.subTitle': 'Masomo',
    'tcrs.subLede':
      'Hivi ndivyo wanafunzi wanavyoipata kozi. Chagua angalau moja: kozi isiyo na somo haionekani chini ya somo lolote.',
    'tcrs.subGroup': 'Vijitawi',
    'tcrs.subSave': 'Hifadhi masomo',
    'tcrs.subFixed':
      'Haya hayabadiliki, kwa sababu toleo hili si rasimu tena. Masomo ambayo limewekwa chini yake: {count}',
    'tcrs.subFixedNone':
      'Toleo hili halina masomo na si rasimu tena, kwa hiyo haliwezi kuwekwa chini ya somo lolote. Toleo jipya ndiyo njia ya kurekebisha hilo.',
    'tcrs.subUnread': 'Masomo hayakuweza kusomwa sasa hivi. Pakia ukurasa upya.',
    'tcrs.certTitle': 'Kumaliza hili kunamaanisha nini',
    'tcrs.certLede':
      'Cheti ni rekodi kwamba mwanafunzi aliyetajwa kwa jina alimaliza toleo hili la kozi hii. Hutolewa na wafanyakazi mara moja, hakiwezi kuhaririwa baadaye, na yeyote aliye na namba yake anaweza kukihakiki bila kuingia.',
    'tcrs.certBox': 'Wanafunzi wanaomaliza toleo hili hupata cheti',
    'tcrs.certDesign': 'Muundo ambao kinachapishwa juu yake',
    'tcrs.certDesignHint':
      'Jina, linalohifadhiwa pamoja na cheti. Linasema ni muundo upi uliotumika, ili badiliko la muundo baadaye lisiandike upya vyeti vilivyokwisha kutolewa.',
    'tcrs.certPublished':
      'Toleo hili limechapishwa na limefungwa. Toleo jipya ndiyo njia ya kubadilisha kile ambacho kozi inaahidi.',
    'tcrs.certInReview':
      'Toleo hili limetumwa kwa ukaguzi. Kile linachoahidi ni sehemu ya kinachokaguliwa.',
    'tcrs.certRetired': 'Toleo hili limestaafishwa. Kile linachoahidi hakiwezi kubadilishwa.',
    'tcrs.certSave': 'Hifadhi kile linachoahidi',
    'tcrs.certUnread':
      'Kile ambacho toleo hili linaahidi hakikuweza kusomwa sasa hivi. Pakia ukurasa upya.',
    'tcrs.rejTitle': 'Matoleo yaliyokataliwa',
    'tcrs.rejLede':
      'Kukataliwa si mwisho. Ikiwa ukaguzi ulikosa jambo, kata rufaa: mtu mwingine asiye mkaguzi aliyelikataa ndiye atakayeamua.',
    'tcrs.rejUnread': 'Kama toleo lilikataliwa hakukuweza kusomwa sasa hivi. Pakia ukurasa upya.',
    'tcrs.rejNoNumber': 'Toleo lisilo na namba iliyorekodiwa',
    'tcrs.rejScope': 'Aina ya ukaguzi: {scope}',
    'tcrs.scopeTechnical': 'Kiufundi',
    'tcrs.scopeScholarly': 'Kielimu',
    'tcrs.rejOn': 'Iliamuliwa tarehe: {day}',
    'tcrs.rejWhy': 'Alichoandika mkaguzi: {reason}',
    'tcrs.rejAppealed': 'Rufaa imewasilishwa na inasubiri uamuzi.',
    'tcrs.apOpen': 'Kata rufaa dhidi ya kukataliwa huku',
    'tcrs.apTitle': 'Rufaa dhidi ya kukataliwa',
    'tcrs.apLede':
      'Sema ukaguzi ulikosa nini. Mtu mwingine asiye mkaguzi aliyelikataa ndiye atakayeamua: hakuna anayehukumu uamuzi wake mwenyewe.',
    'tcrs.apField': 'Unakata rufaa kuhusu nini?',
    'tcrs.apExample': 'Nukuu iko kwenye tanbihi ya pili; maneno yanalingana na chapa ya Madina',
    'tcrs.apFile': 'Wasilisha rufaa',
    'tcrs.apCancel': 'Ghairi',
    'tcrs.nAudience': 'Imehifadhiwa. Hiki ndicho wanafunzi wanachoona wanapofika kwenye kozi.',
    'tcrs.nLanguage': 'Imehifadhiwa. Hiki ndicho mwanafunzi anachosoma kabla ya kufungua kozi.',
    'tcrs.nSubjects': 'Imehifadhiwa. Masomo ambayo limewekwa chini yake: {count}',
    'tcrs.nCertOn': 'Imehifadhiwa. Wanafunzi wanaomaliza toleo hili wanaweza kupewa cheti.',
    'tcrs.nCertOff': 'Imehifadhiwa. Toleo hili haliahidi cheti tena.',
    'tcrs.nSame': 'Hakuna kilichobadilika: tayari ilisema hivi.',
    'tcrs.nAppeal':
      'Rufaa imewasilishwa. Mtu mwingine asiye mkaguzi aliyelikataa ndiye atakayeamua.',
    'tcrs.eSignedOut': 'Ingia tena kwanza.',
    'tcrs.eNotYours':
      'Ni mwandishi wa kozi hii pekee anayeweza kufanya hivyo. Hakuna kilichobadilishwa.',
    'tcrs.eGone': 'Hicho hakipo tena. Pakia ukurasa upya.',
    'tcrs.eLocked':
      'Toleo hilo haliwezi kubadilishwa hapa tena, kwa sababu si rasimu tena. Hakuna kilichobadilishwa. Pakia ukurasa upya uone lilipofikia.',
    'tcrs.eAudience': 'Chagua wanafunzi wadogo, watu wazima, au wote wawili.',
    'tcrs.eBand':
      'Mojawapo ya umri uliochaguliwa si umri ambao hadhira hiyo inaweza kuwa nao. Uondoe, au badilisha kozi ni kwa ajili ya nani.',
    'tcrs.eLanguage':
      'Chagua lugha kutoka kwenye orodha. Ikiwa uliyochagua imeondoka humo, pakia ukurasa upya.',
    'tcrs.eSubjects': 'Chagua angalau somo moja, la sivyo kozi haitapatikana kamwe.',
    'tcrs.eNoSubject':
      'Mojawapo ya masomo hayo halipo tena kwenye rejista. Pakia ukurasa upya uchague kati ya yaliyopo.',
    'tcrs.eDesign': 'Taja muundo ambao cheti kinachapishwa juu yake, kwa herufi zisizozidi {max}.',
    'tcrs.eHeld':
      'Tayari kuna mtu aliye na cheti cha toleo hili, kwa hiyo haliwezi kuacha kukiahidi. Hakuna kilichobadilishwa.',
    'tcrs.eReason': 'Sema unakata rufaa kuhusu nini, kwa herufi zisizozidi {max}.',
    'tcrs.eNotRejected':
      'Uamuzi huo si wa kukataa, kwa hiyo hakuna cha kukatia rufaa. Pakia ukurasa upya.',
    'tcrs.eAppealed': 'Tayari kuna rufaa iliyo wazi kuhusu uamuzi huu.',
    'tcrs.eRefused': 'Hilo halikurekodiwa. Hakuna kilichobadilishwa.',
    'tcrs.eUnsure':
      'Hakuna anayeweza kusema kama hilo lilihifadhiwa. Pakia ukurasa upya uangalie unachoonyesha kabla ya kulifanya mara ya pili.',
    'tcrs.toPublic': 'Tazama ukurasa wa umma',
    'tcrs.toAssignments': 'Mazoezi',
    'tcrs.toCohorts': 'Makundi',
    'tcrs.toLive': 'Madarasa ya moja kwa moja',
    'tcrs.toReports': 'Ripoti',
    'tcrs.back': 'Rudi kwenye kozi zangu',
  },
  af: {
    'tcrs.eyebrow': 'Onderrig',
    'tcrs.versions': 'Aantal weergawes: {count}',
    'tcrs.unread':
      'Hierdie kursus kon nie nou gelees word nie. Niks is verander nie. Laai die bladsy weer.',
    'tcrs.versionsUnread':
      'Die weergawes van hierdie kursus kon nie nou gelees word nie, dus word niks daarvan gewys nie. Niks is verander nie. Laai die bladsy weer.',
    'tcrs.noVersion':
      'Hierdie kursus het nog geen weergawe nie, dus het dit nêrens om inhoud te hou nie.',
    'tcrs.noDraft':
      'Daar is geen konsepweergawe nie. Om een te skep is hoe jy veranderinge maak sonder om aan te raak wat leerders reeds bestudeer.',
    'tcrs.rehearse': 'Oefen die hele weergawe',
    'tcrs.rehearseNote':
      'Elke les, soos ’n leerder dit teëkom: wat leeg is, en wat niks het om te speel nie. Dit is notas en nie ’n hek nie; indiening word steeds op hierdie bladsy gedoen.',
    'tcrs.english':
      'Die kurrikulum, die invoer, die vasvrakonsepte en die assesserings hieronder is nog net in Engels geskryf.',
    'tcrs.editorUnread':
      'Die kurrikulum en die assesserings kon nie nou gelees word nie, dus word hulle nie gewys nie. Niks is verander nie. Laai die bladsy weer.',
    'tcrs.beforeTitle': 'Voordat dit gepubliseer kan word',
    'tcrs.beforeUnread':
      'Wat hierdie weergawe nodig het voordat dit gepubliseer kan word, kon nie nou gelees word nie. Laai die bladsy weer.',
    'tcrs.version': 'Weergawe: {number}',
    'tcrs.saving': 'Stoor tans…',
    'tcrs.audTitle': 'Vir wie dit is',
    'tcrs.audLede':
      'Op watter rak die kursus staan, en die ouderdomme daarin. Elke verandering word teen jou naam aangeteken, dus is die antwoord op “wie het dit besluit?” altyd ’n mens.',
    'tcrs.audChild': 'Jong leerders',
    'tcrs.audChildHint': 'Onder {max}. Verskyn agter die jong leerders se deur.',
    'tcrs.audAdult': 'Volwassenes',
    'tcrs.audAdultHint': '{min} en ouer. Verskyn agter die volwassenes se deur.',
    'tcrs.audBoth': 'Albei',
    'tcrs.audBothHint':
      'Geskryf om vir enigeen van die twee aangebied te word. Verskyn agter albei deure.',
    'tcrs.audAges': 'Ouderdomme',
    'tcrs.audAllAges':
      'Niks gemerk nie beteken elke ouderdom wat hierdie gehoor toelaat, en dit is wat elke kursus beteken het voordat hierdie vraag gevra is.',
    'tcrs.audSave': 'Stoor vir wie dit is',
    'tcrs.lngTitle': 'In watter taal dit aangebied word',
    'tcrs.lngLede':
      'Een taal vir die hele kursus. Dit verskyn op die kursusbladsy en in die katalogusfilter. Dit vertaal niks nie: die kursus bly in die taal waarin jy dit aanbied.',
    'tcrs.lngField': 'Taal',
    'tcrs.lngRtl':
      'Hierdie skrif word van regs na links gelees. Titels en beskrywings word volgens die teks self uitgelê, dus vertoon hulle in die regte rigting sonder dat jy iets verander.',
    'tcrs.lngSave': 'Stoor die taal',
    'tcrs.lngUnread':
      'Die lys tale kon nie nou gelees word nie, dus kan die taal nie hier verander word nie. Laai die bladsy weer.',
    'tcrs.subTitle': 'Vakke',
    'tcrs.subLede':
      'Dit is hoe leerders die kursus vind. Kies ten minste een: ’n kursus sonder ’n vak verskyn nooit onder enige vak nie.',
    'tcrs.subGroup': 'Onderafdelings',
    'tcrs.subSave': 'Stoor die vakke',
    'tcrs.subFixed':
      'Hulle is vas, omdat hierdie weergawe nie meer ’n konsep is nie. Vakke waaronder dit geplaas is: {count}',
    'tcrs.subFixedNone':
      'Hierdie weergawe het geen vakke nie en is nie meer ’n konsep nie, dus kan dit onder geen vak geplaas word nie. ’n Nuwe weergawe is hoe dit reggestel word.',
    'tcrs.subUnread': 'Die vakke kon nie nou gelees word nie. Laai die bladsy weer.',
    'tcrs.certTitle': 'Wat dit beteken om dit te voltooi',
    'tcrs.certLede':
      '’n Sertifikaat is ’n rekord dat ’n genoemde leerder hierdie weergawe van hierdie kursus voltooi het. Dit word een keer deur personeel uitgereik, kan nie daarna gewysig word nie, en enigeen wat die nommer het, kan dit nagaan sonder om aan te meld.',
    'tcrs.certBox': 'Leerders wat hierdie weergawe voltooi, verdien ’n sertifikaat',
    'tcrs.certDesign': 'Ontwerp waarop dit gedruk word',
    'tcrs.certDesignHint':
      '’n Naam, wat saam met die sertifikaat gehou word. Dit sê watter ontwerp gebruik is, sodat ’n latere verandering van ontwerp nie sertifikate wat reeds gegee is, herskryf nie.',
    'tcrs.certPublished':
      'Hierdie weergawe is gepubliseer en gevries. ’n Nuwe weergawe is hoe jy verander wat ’n kursus belowe.',
    'tcrs.certInReview':
      'Hierdie weergawe is vir beoordeling gestuur. Wat dit belowe, is deel van wat beoordeel word.',
    'tcrs.certRetired': 'Hierdie weergawe is afgetree. Wat dit belowe, kan nie verander word nie.',
    'tcrs.certSave': 'Stoor wat dit belowe',
    'tcrs.certUnread':
      'Wat hierdie weergawe belowe, kon nie nou gelees word nie. Laai die bladsy weer.',
    'tcrs.rejTitle': 'Verwerpte weergawes',
    'tcrs.rejLede':
      '’n Verwerping is nie finaal nie. As die beoordeling iets misgekyk het, appelleer daarteen: iemand anders as die beoordelaar wat dit verwerp het, sal besluit.',
    'tcrs.rejUnread':
      'Of ’n weergawe verwerp is, kon nie nou gelees word nie. Laai die bladsy weer.',
    'tcrs.rejNoNumber': '’n Weergawe sonder ’n aangetekende nommer',
    'tcrs.rejScope': 'Soort beoordeling: {scope}',
    'tcrs.scopeTechnical': 'Tegnies',
    'tcrs.scopeScholarly': 'Geleerd',
    'tcrs.rejOn': 'Besluit op: {day}',
    'tcrs.rejWhy': 'Wat die beoordelaar geskryf het: {reason}',
    'tcrs.rejAppealed': '’n Appèl is ingedien en wag op ’n besluit.',
    'tcrs.apOpen': 'Appelleer teen hierdie verwerping',
    'tcrs.apTitle': 'Appèl teen die verwerping',
    'tcrs.apLede':
      'Sê wat die beoordeling misgekyk het. Iemand anders as die beoordelaar wat dit verwerp het, sal besluit: niemand beslis oor sy eie besluit nie.',
    'tcrs.apField': 'Waarteen appelleer jy?',
    'tcrs.apExample':
      'Die aanhaling is in die tweede voetnoot; die bewoording stem ooreen met die Madina-uitgawe',
    'tcrs.apFile': 'Dien die appèl in',
    'tcrs.apCancel': 'Kanselleer',
    'tcrs.nAudience': 'Gestoor. Dit is wat leerders sien wanneer hulle by die kursus aankom.',
    'tcrs.nLanguage': 'Gestoor. Dit is wat ’n leerder lees voordat die kursus oopgemaak word.',
    'tcrs.nSubjects': 'Gestoor. Vakke waaronder dit geplaas is: {count}',
    'tcrs.nCertOn': 'Gestoor. Leerders wat hierdie weergawe voltooi, kan ’n sertifikaat kry.',
    'tcrs.nCertOff': 'Gestoor. Hierdie weergawe belowe nie meer ’n sertifikaat nie.',
    'tcrs.nSame': 'Niks het verander nie: dit het dit reeds gesê.',
    'tcrs.nAppeal':
      'Die appèl is ingedien. Iemand anders as die beoordelaar wat dit verwerp het, sal besluit.',
    'tcrs.eSignedOut': 'Meld eers weer aan.',
    'tcrs.eNotYours': 'Net die outeur van hierdie kursus kan dit doen. Niks is verander nie.',
    'tcrs.eGone': 'Dit bestaan nie meer nie. Laai die bladsy weer.',
    'tcrs.eLocked':
      'Daardie weergawe kan nie meer hier verander word nie, omdat dit nie meer ’n konsep is nie. Niks is verander nie. Laai die bladsy weer om te sien waar dit staan.',
    'tcrs.eAudience': 'Kies jong leerders, volwassenes, of albei.',
    'tcrs.eBand':
      'Een van die gemerkte ouderdomme is nie een wat daardie gehoor kan hê nie. Ontmerk dit, of verander vir wie die kursus is.',
    'tcrs.eLanguage':
      'Kies ’n taal uit die lys. As die een wat jy gekies het daaruit verdwyn het, laai die bladsy weer.',
    'tcrs.eSubjects': 'Kies ten minste een vak, anders kan die kursus nooit gevind word nie.',
    'tcrs.eNoSubject':
      'Een van daardie vakke is nie meer in die register nie. Laai die bladsy weer en kies uit wat daar is.',
    'tcrs.eDesign':
      'Noem die ontwerp waarop die sertifikaat gedruk word, in hoogstens {max} karakters.',
    'tcrs.eHeld':
      'Iemand hou reeds ’n sertifikaat van hierdie weergawe, dus kan dit nie ophou om een te belowe nie. Niks is verander nie.',
    'tcrs.eReason': 'Sê waarteen jy appelleer, in hoogstens {max} karakters.',
    'tcrs.eNotRejected':
      'Daardie besluit is nie ’n verwerping nie, dus is daar niks om teen te appelleer nie. Laai die bladsy weer.',
    'tcrs.eAppealed': '’n Appèl oor hierdie besluit is reeds oop.',
    'tcrs.eRefused': 'Dit is nie aangeteken nie. Niks is verander nie.',
    'tcrs.eUnsure':
      'Niemand kan sê of dit gestoor is nie. Laai die bladsy weer en kyk wat dit wys voordat jy dit ’n tweede keer doen.',
    'tcrs.toPublic': 'Bekyk die openbare bladsy',
    'tcrs.toAssignments': 'Opdragte',
    'tcrs.toCohorts': 'Groepe',
    'tcrs.toLive': 'Regstreekse klasse',
    'tcrs.toReports': 'Verslae',
    'tcrs.back': 'Terug na my kursusse',
  },
  'zh-hans': {
    'tcrs.eyebrow': '教学',
    'tcrs.versions': '版本数：{count}',
    'tcrs.unread': '现在无法读取这门课程。没有任何更改。请重新加载页面。',
    'tcrs.versionsUnread': '现在无法读取这门课程的版本，因此不显示其中任何内容。没有任何更改。请重新加载页面。',
    'tcrs.noVersion': '这门课程还没有版本，因此没有地方存放内容。',
    'tcrs.noDraft': '没有草稿版本。创建一个草稿，就可以在不影响学习者正在学习的内容的情况下进行修改。',
    'tcrs.rehearse': '预演整个版本',
    'tcrs.rehearseNote': '每一课时，按学习者看到的样子呈现：哪些是空的，哪些没有可播放的内容。这些是提示，不是关卡；提交仍在本页进行。',
    'tcrs.english': '下面的课程大纲、导入、小测验草稿和测评仍然只有英文。',
    'tcrs.editorUnread': '现在无法读取课程大纲和测评，因此不予显示。没有任何更改。请重新加载页面。',
    'tcrs.beforeTitle': '发布之前',
    'tcrs.beforeUnread': '现在无法读取这个版本在发布前还需要什么。请重新加载页面。',
    'tcrs.version': '版本：{number}',
    'tcrs.saving': '正在保存…',
    'tcrs.audTitle': '面向谁',
    'tcrs.audLede': '课程放在哪个书架上，以及其中的年龄段。每次更改都记在你的名下，因此“这是谁决定的？”的答案始终是一个人。',
    'tcrs.audChild': '少年学习者',
    'tcrs.audChildHint': '{max} 岁以下。显示在少年学习者的门后。',
    'tcrs.audAdult': '成人',
    'tcrs.audAdultHint': '{min} 岁及以上。显示在成人的门后。',
    'tcrs.audBoth': '两者',
    'tcrs.audBothHint': '为两者都可教授而编写。显示在两扇门后。',
    'tcrs.audAges': '年龄',
    'tcrs.audAllAges': '什么都不勾选，表示这类受众允许的所有年龄，这也是提出这个问题之前每门课程的含义。',
    'tcrs.audSave': '保存面向谁',
    'tcrs.lngTitle': '用什么语言教授',
    'tcrs.lngLede': '整门课程使用一种语言。它显示在课程页面和课程目录的筛选中。它不翻译任何内容：课程保持你教授时所用的语言。',
    'tcrs.lngField': '语言',
    'tcrs.lngRtl': '这种文字从右向左阅读。标题和简介按文字本身排版，因此无需你做任何更改就会以正确的方向显示。',
    'tcrs.lngSave': '保存语言',
    'tcrs.lngUnread': '现在无法读取语言列表，因此不能在这里更改语言。请重新加载页面。',
    'tcrs.subTitle': '学科',
    'tcrs.subLede': '学习者就是这样找到课程的。至少选择一个：没有学科的课程不会出现在任何学科之下。',
    'tcrs.subGroup': '细分',
    'tcrs.subSave': '保存学科',
    'tcrs.subFixed': '这些已固定，因为这个版本不再是草稿。它归入的学科数：{count}',
    'tcrs.subFixedNone': '这个版本没有学科，也不再是草稿，因此无法归入任何学科。解决办法是创建新版本。',
    'tcrs.subUnread': '现在无法读取学科。请重新加载页面。',
    'tcrs.certTitle': '完成它意味着什么',
    'tcrs.certLede': '证书是一份记录，表明具名的学习者完成了这门课程的这个版本。它由工作人员签发一次，之后不能修改，任何持有其编号的人无需登录即可核验。',
    'tcrs.certBox': '完成这个版本的学习者可获得证书',
    'tcrs.certDesign': '证书所用的设计',
    'tcrs.certDesignHint': '一个名称，与证书一同保存。它说明使用了哪种设计，这样以后更换设计也不会改写已经颁发的证书。',
    'tcrs.certPublished': '这个版本已发布并冻结。要更改课程的承诺，需要创建新版本。',
    'tcrs.certInReview': '这个版本已送交审阅。它的承诺是审阅内容的一部分。',
    'tcrs.certRetired': '这个版本已停用。它的承诺不能更改。',
    'tcrs.certSave': '保存它的承诺',
    'tcrs.certUnread': '现在无法读取这个版本的承诺。请重新加载页面。',
    'tcrs.rejTitle': '被否决的版本',
    'tcrs.rejLede': '否决并非最终结果。如果审阅遗漏了什么，请提出申诉：将由否决它的审阅者以外的人来决定。',
    'tcrs.rejUnread': '现在无法读取是否有版本被否决。请重新加载页面。',
    'tcrs.rejNoNumber': '未记录编号的版本',
    'tcrs.rejScope': '审阅类型：{scope}',
    'tcrs.scopeTechnical': '技术',
    'tcrs.scopeScholarly': '学术',
    'tcrs.rejOn': '决定日期：{day}',
    'tcrs.rejWhy': '审阅者所写：{reason}',
    'tcrs.rejAppealed': '申诉已提交，正在等待决定。',
    'tcrs.apOpen': '对这次否决提出申诉',
    'tcrs.apTitle': '对否决的申诉',
    'tcrs.apLede': '请说明审阅遗漏了什么。将由否决它的审阅者以外的人来决定：没有人裁定自己的决定。',
    'tcrs.apField': '你要申诉什么？',
    'tcrs.apExample': '引文在第二条脚注中；措辞与麦地那版一致',
    'tcrs.apFile': '提交申诉',
    'tcrs.apCancel': '取消',
    'tcrs.nAudience': '已保存。这就是学习者来到课程时看到的内容。',
    'tcrs.nLanguage': '已保存。这就是学习者打开课程前读到的内容。',
    'tcrs.nSubjects': '已保存。它归入的学科数：{count}',
    'tcrs.nCertOn': '已保存。完成这个版本的学习者可以获发证书。',
    'tcrs.nCertOff': '已保存。这个版本不再承诺证书。',
    'tcrs.nSame': '没有任何变化：原本就是这样。',
    'tcrs.nAppeal': '申诉已提交。将由否决它的审阅者以外的人来决定。',
    'tcrs.eSignedOut': '请先重新登录。',
    'tcrs.eNotYours': '只有这门课程的作者才能这样做。没有任何更改。',
    'tcrs.eGone': '它已不存在。请重新加载页面。',
    'tcrs.eLocked': '那个版本已不能在这里更改，因为它不再是草稿。没有任何更改。请重新加载页面查看它的状态。',
    'tcrs.eAudience': '请选择少年学习者、成人，或两者。',
    'tcrs.eBand': '勾选的年龄中有一个不属于该受众。请取消勾选，或更改课程面向谁。',
    'tcrs.eLanguage': '请从列表中选择一种语言。如果你选的语言已从列表中消失，请重新加载页面。',
    'tcrs.eSubjects': '请至少选择一个学科，否则课程永远无法被找到。',
    'tcrs.eNoSubject': '其中一个学科已不在登记册中。请重新加载页面，并从现有的学科中选择。',
    'tcrs.eDesign': '请填写证书所用设计的名称，最多 {max} 个字符。',
    'tcrs.eHeld': '已有人持有这个版本的证书，因此它不能停止承诺证书。没有任何更改。',
    'tcrs.eReason': '请说明你要申诉什么，最多 {max} 个字符。',
    'tcrs.eNotRejected': '那项决定不是否决，因此没有可申诉的内容。请重新加载页面。',
    'tcrs.eAppealed': '针对这项决定的申诉已在处理中。',
    'tcrs.eRefused': '未记录。没有任何更改。',
    'tcrs.eUnsure': '没有人能确定那是否已保存。请重新加载页面，先看它显示什么，再做第二次。',
    'tcrs.toPublic': '查看公开页面',
    'tcrs.toAssignments': '作业',
    'tcrs.toCohorts': '班组',
    'tcrs.toLive': '直播课',
    'tcrs.toReports': '报告',
    'tcrs.back': '返回我的课程',
  },
  'zh-hant': {
    'tcrs.eyebrow': '教學',
    'tcrs.versions': '版本數：{count}',
    'tcrs.unread': '現在無法讀取這門課程。沒有任何變更。請重新載入頁面。',
    'tcrs.versionsUnread': '現在無法讀取這門課程的版本，因此不顯示其中任何內容。沒有任何變更。請重新載入頁面。',
    'tcrs.noVersion': '這門課程還沒有版本，因此沒有地方存放內容。',
    'tcrs.noDraft': '沒有草稿版本。建立一個草稿，就可以在不影響學習者正在學習的內容的情況下進行修改。',
    'tcrs.rehearse': '預演整個版本',
    'tcrs.rehearseNote': '每一課堂，按學習者看到的樣子呈現：哪些是空的，哪些沒有可播放的內容。這些是提示，不是關卡；提交仍在本頁進行。',
    'tcrs.english': '下面的課程大綱、匯入、小測驗草稿和測驗仍然只有英文。',
    'tcrs.editorUnread': '現在無法讀取課程大綱和測驗，因此不予顯示。沒有任何變更。請重新載入頁面。',
    'tcrs.beforeTitle': '發布之前',
    'tcrs.beforeUnread': '現在無法讀取這個版本在發布前還需要什麼。請重新載入頁面。',
    'tcrs.version': '版本：{number}',
    'tcrs.saving': '正在儲存…',
    'tcrs.audTitle': '對象是誰',
    'tcrs.audLede': '課程放在哪個書架上，以及其中的年齡層。每次變更都記在你的名下，因此「這是誰決定的？」的答案始終是一個人。',
    'tcrs.audChild': '青少年學習者',
    'tcrs.audChildHint': '{max} 歲以下。顯示在青少年學習者的門後。',
    'tcrs.audAdult': '成人',
    'tcrs.audAdultHint': '{min} 歲及以上。顯示在成人的門後。',
    'tcrs.audBoth': '兩者',
    'tcrs.audBothHint': '為兩者都可教授而編寫。顯示在兩扇門後。',
    'tcrs.audAges': '年齡',
    'tcrs.audAllAges': '什麼都不勾選，表示這類對象允許的所有年齡，這也是提出這個問題之前每門課程的含義。',
    'tcrs.audSave': '儲存對象是誰',
    'tcrs.lngTitle': '用什麼語言教授',
    'tcrs.lngLede': '整門課程使用一種語言。它顯示在課程頁面和課程目錄的篩選中。它不翻譯任何內容：課程保持你教授時所用的語言。',
    'tcrs.lngField': '語言',
    'tcrs.lngRtl': '這種文字從右向左閱讀。標題和簡介按文字本身排版，因此無需你做任何變更就會以正確的方向顯示。',
    'tcrs.lngSave': '儲存語言',
    'tcrs.lngUnread': '現在無法讀取語言清單，因此不能在這裡變更語言。請重新載入頁面。',
    'tcrs.subTitle': '學科',
    'tcrs.subLede': '學習者就是這樣找到課程的。至少選擇一個：沒有學科的課程不會出現在任何學科之下。',
    'tcrs.subGroup': '細分',
    'tcrs.subSave': '儲存學科',
    'tcrs.subFixed': '這些已固定，因為這個版本不再是草稿。它歸入的學科數：{count}',
    'tcrs.subFixedNone': '這個版本沒有學科，也不再是草稿，因此無法歸入任何學科。解決辦法是建立新版本。',
    'tcrs.subUnread': '現在無法讀取學科。請重新載入頁面。',
    'tcrs.certTitle': '完成它代表什麼',
    'tcrs.certLede': '證書是一份紀錄，表明具名的學習者完成了這門課程的這個版本。它由工作人員簽發一次，之後不能修改，任何持有其編號的人無需登入即可查驗。',
    'tcrs.certBox': '完成這個版本的學習者可獲得證書',
    'tcrs.certDesign': '證書所用的設計',
    'tcrs.certDesignHint': '一個名稱，與證書一同保存。它說明使用了哪種設計，這樣以後更換設計也不會改寫已經頒發的證書。',
    'tcrs.certPublished': '這個版本已發布並凍結。要變更課程的承諾，需要建立新版本。',
    'tcrs.certInReview': '這個版本已送交審閱。它的承諾是審閱內容的一部分。',
    'tcrs.certRetired': '這個版本已停用。它的承諾不能變更。',
    'tcrs.certSave': '儲存它的承諾',
    'tcrs.certUnread': '現在無法讀取這個版本的承諾。請重新載入頁面。',
    'tcrs.rejTitle': '被否決的版本',
    'tcrs.rejLede': '否決並非最終結果。如果審閱遺漏了什麼，請提出申訴：將由否決它的審閱者以外的人來決定。',
    'tcrs.rejUnread': '現在無法讀取是否有版本被否決。請重新載入頁面。',
    'tcrs.rejNoNumber': '未記錄編號的版本',
    'tcrs.rejScope': '審閱類型：{scope}',
    'tcrs.scopeTechnical': '技術',
    'tcrs.scopeScholarly': '學術',
    'tcrs.rejOn': '決定日期：{day}',
    'tcrs.rejWhy': '審閱者所寫：{reason}',
    'tcrs.rejAppealed': '申訴已提交，正在等待決定。',
    'tcrs.apOpen': '對這次否決提出申訴',
    'tcrs.apTitle': '對否決的申訴',
    'tcrs.apLede': '請說明審閱遺漏了什麼。將由否決它的審閱者以外的人來決定：沒有人裁定自己的決定。',
    'tcrs.apField': '你要申訴什麼？',
    'tcrs.apExample': '引文在第二條註腳中；措辭與麥地那版一致',
    'tcrs.apFile': '提交申訴',
    'tcrs.apCancel': '取消',
    'tcrs.nAudience': '已儲存。這就是學習者來到課程時看到的內容。',
    'tcrs.nLanguage': '已儲存。這就是學習者開啟課程前讀到的內容。',
    'tcrs.nSubjects': '已儲存。它歸入的學科數：{count}',
    'tcrs.nCertOn': '已儲存。完成這個版本的學習者可以獲發證書。',
    'tcrs.nCertOff': '已儲存。這個版本不再承諾證書。',
    'tcrs.nSame': '沒有任何變化：原本就是這樣。',
    'tcrs.nAppeal': '申訴已提交。將由否決它的審閱者以外的人來決定。',
    'tcrs.eSignedOut': '請先重新登入。',
    'tcrs.eNotYours': '只有這門課程的作者才能這樣做。沒有任何變更。',
    'tcrs.eGone': '它已不存在。請重新載入頁面。',
    'tcrs.eLocked': '那個版本已不能在這裡變更，因為它不再是草稿。沒有任何變更。請重新載入頁面查看它的狀態。',
    'tcrs.eAudience': '請選擇青少年學習者、成人，或兩者。',
    'tcrs.eBand': '勾選的年齡中有一個不屬於該對象。請取消勾選，或變更課程的對象。',
    'tcrs.eLanguage': '請從清單中選擇一種語言。如果你選的語言已從清單中消失，請重新載入頁面。',
    'tcrs.eSubjects': '請至少選擇一個學科，否則課程永遠無法被找到。',
    'tcrs.eNoSubject': '其中一個學科已不在登記冊中。請重新載入頁面，並從現有的學科中選擇。',
    'tcrs.eDesign': '請填寫證書所用設計的名稱，最多 {max} 個字元。',
    'tcrs.eHeld': '已有人持有這個版本的證書，因此它不能停止承諾證書。沒有任何變更。',
    'tcrs.eReason': '請說明你要申訴什麼，最多 {max} 個字元。',
    'tcrs.eNotRejected': '那項決定不是否決，因此沒有可申訴的內容。請重新載入頁面。',
    'tcrs.eAppealed': '針對這項決定的申訴已在處理中。',
    'tcrs.eRefused': '未記錄。沒有任何變更。',
    'tcrs.eUnsure': '沒有人能確定那是否已儲存。請重新載入頁面，先看它顯示什麼，再做第二次。',
    'tcrs.toPublic': '查看公開頁面',
    'tcrs.toAssignments': '作業',
    'tcrs.toCohorts': '班組',
    'tcrs.toLive': '直播課',
    'tcrs.toReports': '報告',
    'tcrs.back': '返回我的課程',
  },
  vi: {
    'tcrs.eyebrow': 'Giảng dạy',
    'tcrs.versions': 'Số phiên bản: {count}',
    'tcrs.unread': 'Hiện chưa đọc được khoá học này. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tcrs.versionsUnread':
      'Hiện chưa đọc được các phiên bản của khoá học này, nên không phần nào của nó được hiển thị. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tcrs.noVersion': 'Khoá học này chưa có phiên bản nào, nên chưa có chỗ để chứa nội dung.',
    'tcrs.noDraft':
      'Không có phiên bản nháp. Tạo một bản nháp là cách để bạn thay đổi mà không đụng tới những gì học viên đang học.',
    'tcrs.rehearse': 'Diễn tập toàn bộ phiên bản',
    'tcrs.rehearseNote':
      'Từng bài học, đúng như học viên gặp: cái gì còn trống, và cái gì không có gì để phát. Đây là ghi chú, không phải rào chắn; việc gửi duyệt vẫn thực hiện ở trang này.',
    'tcrs.english':
      'Chương trình học, phần nhập, các bản nháp bài kiểm tra ngắn và bài đánh giá bên dưới hiện vẫn chỉ được viết bằng tiếng Anh.',
    'tcrs.editorUnread':
      'Hiện chưa đọc được chương trình học và bài đánh giá, nên chúng không được hiển thị. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tcrs.beforeTitle': 'Trước khi có thể xuất bản',
    'tcrs.beforeUnread':
      'Hiện chưa đọc được phiên bản này cần gì trước khi có thể xuất bản. Hãy tải lại trang.',
    'tcrs.version': 'Phiên bản: {number}',
    'tcrs.saving': 'Đang lưu…',
    'tcrs.audTitle': 'Dành cho ai',
    'tcrs.audLede':
      'Khoá học đứng trên kệ nào, và các độ tuổi trong đó. Mỗi thay đổi đều được ghi lại theo tên bạn, nên câu trả lời cho “ai đã quyết định việc này?” luôn là một con người.',
    'tcrs.audChild': 'Học viên nhỏ tuổi',
    'tcrs.audChildHint': 'Dưới {max} tuổi. Xuất hiện sau cánh cửa của học viên nhỏ tuổi.',
    'tcrs.audAdult': 'Người lớn',
    'tcrs.audAdultHint': 'Từ {min} tuổi trở lên. Xuất hiện sau cánh cửa của người lớn.',
    'tcrs.audBoth': 'Cả hai',
    'tcrs.audBothHint': 'Được viết để dạy cho cả hai nhóm. Xuất hiện sau cả hai cánh cửa.',
    'tcrs.audAges': 'Độ tuổi',
    'tcrs.audAllAges':
      'Không đánh dấu gì có nghĩa là mọi độ tuổi mà nhóm đối tượng này cho phép, và đó cũng là ý nghĩa của mọi khoá học trước khi câu hỏi này được đặt ra.',
    'tcrs.audSave': 'Lưu khoá học dành cho ai',
    'tcrs.lngTitle': 'Được dạy bằng ngôn ngữ nào',
    'tcrs.lngLede':
      'Một ngôn ngữ cho toàn bộ khoá học. Nó xuất hiện trên trang khoá học và trong bộ lọc của danh mục khoá học. Nó không dịch gì cả: khoá học vẫn ở ngôn ngữ mà bạn dùng để dạy.',
    'tcrs.lngField': 'Ngôn ngữ',
    'tcrs.lngRtl':
      'Chữ viết này đọc từ phải sang trái. Tiêu đề và phần mô tả được sắp theo chính văn bản, nên chúng hiển thị đúng chiều mà bạn không cần thay đổi gì.',
    'tcrs.lngSave': 'Lưu ngôn ngữ',
    'tcrs.lngUnread':
      'Hiện chưa đọc được danh sách ngôn ngữ, nên không thể đổi ngôn ngữ ở đây. Hãy tải lại trang.',
    'tcrs.subTitle': 'Môn học',
    'tcrs.subLede':
      'Đây là cách học viên tìm thấy khoá học. Hãy chọn ít nhất một môn: khoá học không có môn học sẽ không xuất hiện dưới môn nào.',
    'tcrs.subGroup': 'Phân nhánh',
    'tcrs.subSave': 'Lưu môn học',
    'tcrs.subFixed':
      'Các môn này đã cố định, vì phiên bản này không còn là bản nháp. Số môn học mà nó được xếp vào: {count}',
    'tcrs.subFixedNone':
      'Phiên bản này không có môn học và không còn là bản nháp, nên không thể xếp vào môn nào. Cách khắc phục là tạo một phiên bản mới.',
    'tcrs.subUnread': 'Hiện chưa đọc được các môn học. Hãy tải lại trang.',
    'tcrs.certTitle': 'Hoàn thành khoá này có ý nghĩa gì',
    'tcrs.certLede':
      'Chứng chỉ là bản ghi rằng một học viên có tên cụ thể đã hoàn thành phiên bản này của khoá học này. Nó do nhân viên cấp một lần, không thể sửa sau đó, và bất kỳ ai có số của nó đều có thể kiểm tra mà không cần đăng nhập.',
    'tcrs.certBox': 'Học viên hoàn thành phiên bản này sẽ nhận chứng chỉ',
    'tcrs.certDesign': 'Mẫu thiết kế dùng để in',
    'tcrs.certDesignHint':
      'Một cái tên, được lưu cùng chứng chỉ. Nó cho biết mẫu thiết kế nào đã được dùng, để việc đổi mẫu sau này không viết lại các chứng chỉ đã cấp.',
    'tcrs.certPublished':
      'Phiên bản này đã xuất bản và bị đóng băng. Tạo phiên bản mới là cách để thay đổi điều mà khoá học cam kết.',
    'tcrs.certInReview':
      'Phiên bản này đã được gửi đi duyệt. Điều nó cam kết là một phần của nội dung đang được duyệt.',
    'tcrs.certRetired': 'Phiên bản này đã ngừng sử dụng. Điều nó cam kết không thể thay đổi.',
    'tcrs.certSave': 'Lưu điều nó cam kết',
    'tcrs.certUnread': 'Hiện chưa đọc được điều mà phiên bản này cam kết. Hãy tải lại trang.',
    'tcrs.rejTitle': 'Các phiên bản bị bác bỏ',
    'tcrs.rejLede':
      'Việc bác bỏ chưa phải là cuối cùng. Nếu việc duyệt đã bỏ sót điều gì, hãy khiếu nại: một người khác với người duyệt đã bác bỏ sẽ quyết định.',
    'tcrs.rejUnread':
      'Hiện chưa đọc được liệu có phiên bản nào bị bác bỏ hay không. Hãy tải lại trang.',
    'tcrs.rejNoNumber': 'Một phiên bản không được ghi số',
    'tcrs.rejScope': 'Loại duyệt: {scope}',
    'tcrs.scopeTechnical': 'Kỹ thuật',
    'tcrs.scopeScholarly': 'Học thuật',
    'tcrs.rejOn': 'Ngày quyết định: {day}',
    'tcrs.rejWhy': 'Điều người duyệt đã viết: {reason}',
    'tcrs.rejAppealed': 'Một khiếu nại đã được nộp và đang chờ quyết định.',
    'tcrs.apOpen': 'Khiếu nại việc bác bỏ này',
    'tcrs.apTitle': 'Khiếu nại việc bác bỏ',
    'tcrs.apLede':
      'Hãy nói việc duyệt đã bỏ sót điều gì. Một người khác với người duyệt đã bác bỏ sẽ quyết định: không ai phán xét quyết định của chính mình.',
    'tcrs.apField': 'Bạn khiếu nại điều gì?',
    'tcrs.apExample': 'Trích dẫn nằm ở chú thích thứ hai; câu chữ khớp với ấn bản Madinah',
    'tcrs.apFile': 'Nộp khiếu nại',
    'tcrs.apCancel': 'Huỷ',
    'tcrs.nAudience': 'Đã lưu. Đây là điều học viên thấy khi đến với khoá học.',
    'tcrs.nLanguage': 'Đã lưu. Đây là điều học viên đọc trước khi mở khoá học.',
    'tcrs.nSubjects': 'Đã lưu. Số môn học mà nó được xếp vào: {count}',
    'tcrs.nCertOn': 'Đã lưu. Học viên hoàn thành phiên bản này có thể được cấp chứng chỉ.',
    'tcrs.nCertOff': 'Đã lưu. Phiên bản này không còn cam kết cấp chứng chỉ.',
    'tcrs.nSame': 'Không có gì thay đổi: nó vốn đã như vậy.',
    'tcrs.nAppeal':
      'Khiếu nại đã được nộp. Một người khác với người duyệt đã bác bỏ sẽ quyết định.',
    'tcrs.eSignedOut': 'Hãy đăng nhập lại trước.',
    'tcrs.eNotYours': 'Chỉ tác giả của khoá học này mới làm được việc đó. Không có gì bị thay đổi.',
    'tcrs.eGone': 'Mục đó không còn nữa. Hãy tải lại trang.',
    'tcrs.eLocked':
      'Không thể thay đổi phiên bản đó ở đây nữa, vì nó không còn là bản nháp. Không có gì bị thay đổi. Hãy tải lại trang để xem nó đang ở trạng thái nào.',
    'tcrs.eAudience': 'Hãy chọn học viên nhỏ tuổi, người lớn, hoặc cả hai.',
    'tcrs.eBand':
      'Một trong các độ tuổi đã đánh dấu không phải là độ tuổi mà nhóm đối tượng đó có thể có. Hãy bỏ đánh dấu, hoặc đổi khoá học dành cho ai.',
    'tcrs.eLanguage':
      'Hãy chọn một ngôn ngữ trong danh sách. Nếu ngôn ngữ bạn chọn đã không còn trong đó, hãy tải lại trang.',
    'tcrs.eSubjects': 'Hãy chọn ít nhất một môn học, nếu không sẽ không bao giờ tìm thấy khoá học.',
    'tcrs.eNoSubject':
      'Một trong các môn học đó không còn trong sổ đăng ký. Hãy tải lại trang và chọn trong những môn hiện có.',
    'tcrs.eDesign': 'Hãy ghi tên mẫu thiết kế dùng để in chứng chỉ, tối đa {max} ký tự.',
    'tcrs.eHeld':
      'Đã có người giữ chứng chỉ của phiên bản này, nên nó không thể ngừng cam kết cấp chứng chỉ. Không có gì bị thay đổi.',
    'tcrs.eReason': 'Hãy nói bạn khiếu nại điều gì, tối đa {max} ký tự.',
    'tcrs.eNotRejected':
      'Quyết định đó không phải là bác bỏ, nên không có gì để khiếu nại. Hãy tải lại trang.',
    'tcrs.eAppealed': 'Đã có một khiếu nại đang mở về quyết định này.',
    'tcrs.eRefused': 'Việc đó chưa được ghi lại. Không có gì bị thay đổi.',
    'tcrs.eUnsure':
      'Không ai có thể nói việc đó đã được lưu hay chưa. Hãy tải lại trang và xem nó hiển thị gì trước khi làm lần thứ hai.',
    'tcrs.toPublic': 'Xem trang công khai',
    'tcrs.toAssignments': 'Bài tập',
    'tcrs.toCohorts': 'Nhóm lớp',
    'tcrs.toLive': 'Lớp học trực tiếp',
    'tcrs.toReports': 'Báo cáo',
    'tcrs.back': 'Quay lại khoá học của tôi',
  },
  th: {
    'tcrs.eyebrow': 'การสอน',
    'tcrs.versions': 'จำนวนฉบับ: {count}',
    'tcrs.unread': 'ตอนนี้ยังอ่านหลักสูตรนี้ไม่ได้ ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tcrs.versionsUnread':
      'ตอนนี้ยังอ่านฉบับต่าง ๆ ของหลักสูตรนี้ไม่ได้ จึงไม่แสดงส่วนใดของหลักสูตร ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tcrs.noVersion': 'หลักสูตรนี้ยังไม่มีฉบับใดเลย จึงยังไม่มีที่สำหรับเก็บเนื้อหา',
    'tcrs.noDraft':
      'ไม่มีฉบับร่าง การสร้างฉบับร่างคือวิธีแก้ไขโดยไม่แตะสิ่งที่ผู้เรียนกำลังเรียนอยู่',
    'tcrs.rehearse': 'ซ้อมทั้งฉบับ',
    'tcrs.rehearseNote':
      'ทุกบทเรียนตามที่ผู้เรียนจะได้พบ: อะไรว่างอยู่ และอะไรไม่มีสิ่งให้เล่น สิ่งเหล่านี้เป็นหมายเหตุ ไม่ใช่ด่านกั้น การส่งยังคงทำที่หน้านี้',
    'tcrs.english':
      'เนื้อหาหลักสูตร การนำเข้า ฉบับร่างแบบทดสอบ และแบบประเมินด้านล่างยังเขียนเป็นภาษาอังกฤษเท่านั้น',
    'tcrs.editorUnread':
      'ตอนนี้ยังอ่านเนื้อหาหลักสูตรและแบบประเมินไม่ได้ จึงไม่แสดง ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tcrs.beforeTitle': 'ก่อนที่ฉบับนี้จะเผยแพร่ได้',
    'tcrs.beforeUnread':
      'ตอนนี้ยังอ่านไม่ได้ว่าฉบับนี้ต้องมีอะไรก่อนจะเผยแพร่ได้ โปรดโหลดหน้านี้ใหม่',
    'tcrs.version': 'ฉบับที่: {number}',
    'tcrs.saving': 'กำลังบันทึก…',
    'tcrs.audTitle': 'หลักสูตรนี้สำหรับใคร',
    'tcrs.audLede':
      'หลักสูตรตั้งอยู่บนชั้นใด และช่วงอายุภายในนั้น การเปลี่ยนแปลงทุกครั้งถูกบันทึกไว้ในชื่อของคุณ คำตอบของคำถาม “ใครเป็นคนตัดสินใจเรื่องนี้” จึงเป็นบุคคลเสมอ',
    'tcrs.audChild': 'ผู้เรียนวัยเยาว์',
    'tcrs.audChildHint': 'อายุต่ำกว่า {max} ปี ปรากฏหลังประตูของผู้เรียนวัยเยาว์',
    'tcrs.audAdult': 'ผู้ใหญ่',
    'tcrs.audAdultHint': 'อายุ {min} ปีขึ้นไป ปรากฏหลังประตูของผู้ใหญ่',
    'tcrs.audBoth': 'ทั้งสองกลุ่ม',
    'tcrs.audBothHint': 'เขียนขึ้นเพื่อสอนได้ทั้งสองกลุ่ม ปรากฏหลังประตูทั้งสองบาน',
    'tcrs.audAges': 'ช่วงอายุ',
    'tcrs.audAllAges':
      'การไม่เลือกอะไรเลยหมายถึงทุกช่วงอายุที่กลุ่มผู้เรียนนี้อนุญาต ซึ่งเป็นความหมายของทุกหลักสูตรก่อนจะมีคำถามนี้',
    'tcrs.audSave': 'บันทึกว่าหลักสูตรนี้สำหรับใคร',
    'tcrs.lngTitle': 'สอนเป็นภาษาอะไร',
    'tcrs.lngLede':
      'ภาษาเดียวสำหรับทั้งหลักสูตร ภาษานี้ปรากฏในหน้าหลักสูตรและในตัวกรองของรายการหลักสูตร ภาษานี้ไม่ได้แปลอะไร: หลักสูตรยังคงเป็นภาษาที่คุณใช้สอน',
    'tcrs.lngField': 'ภาษา',
    'tcrs.lngRtl':
      'อักษรนี้อ่านจากขวาไปซ้าย ชื่อเรื่องและคำอธิบายจัดวางตามตัวข้อความเอง จึงแสดงในทิศทางที่ถูกต้องโดยที่คุณไม่ต้องเปลี่ยนอะไร',
    'tcrs.lngSave': 'บันทึกภาษา',
    'tcrs.lngUnread':
      'ตอนนี้ยังอ่านรายการภาษาไม่ได้ จึงเปลี่ยนภาษาที่นี่ไม่ได้ โปรดโหลดหน้านี้ใหม่',
    'tcrs.subTitle': 'วิชา',
    'tcrs.subLede':
      'ผู้เรียนค้นพบหลักสูตรด้วยวิธีนี้ โปรดเลือกอย่างน้อยหนึ่งวิชา: หลักสูตรที่ไม่มีวิชาจะไม่ปรากฏภายใต้วิชาใดเลย',
    'tcrs.subGroup': 'หมวดย่อย',
    'tcrs.subSave': 'บันทึกวิชา',
    'tcrs.subFixed':
      'รายการนี้คงที่แล้ว เพราะฉบับนี้ไม่ใช่ฉบับร่างอีกต่อไป จำนวนวิชาที่ฉบับนี้จัดอยู่: {count}',
    'tcrs.subFixedNone':
      'ฉบับนี้ไม่มีวิชาและไม่ใช่ฉบับร่างอีกต่อไป จึงจัดไว้ภายใต้วิชาใดไม่ได้ วิธีแก้คือสร้างฉบับใหม่',
    'tcrs.subUnread': 'ตอนนี้ยังอ่านวิชาไม่ได้ โปรดโหลดหน้านี้ใหม่',
    'tcrs.certTitle': 'การเรียนจบหลักสูตรนี้หมายถึงอะไร',
    'tcrs.certLede':
      'ประกาศนียบัตรคือบันทึกว่าผู้เรียนที่ระบุชื่อได้เรียนจบฉบับนี้ของหลักสูตรนี้ เจ้าหน้าที่ออกให้ครั้งเดียว แก้ไขภายหลังไม่ได้ และใครก็ตามที่มีหมายเลขของประกาศนียบัตรสามารถตรวจสอบได้โดยไม่ต้องเข้าสู่ระบบ',
    'tcrs.certBox': 'ผู้เรียนที่เรียนจบฉบับนี้จะได้รับประกาศนียบัตร',
    'tcrs.certDesign': 'แบบที่ใช้พิมพ์',
    'tcrs.certDesignHint':
      'ชื่อที่เก็บไว้กับประกาศนียบัตร ชื่อนี้บอกว่าใช้แบบใด เพื่อให้การเปลี่ยนแบบในภายหลังไม่เขียนทับประกาศนียบัตรที่มอบไปแล้ว',
    'tcrs.certPublished':
      'ฉบับนี้เผยแพร่แล้วและถูกตรึงไว้ การสร้างฉบับใหม่คือวิธีเปลี่ยนสิ่งที่หลักสูตรสัญญาไว้',
    'tcrs.certInReview':
      'ฉบับนี้ถูกส่งไปตรวจทานแล้ว สิ่งที่ฉบับนี้สัญญาไว้เป็นส่วนหนึ่งของสิ่งที่กำลังตรวจทาน',
    'tcrs.certRetired': 'ฉบับนี้ถูกปลดระวางแล้ว สิ่งที่ฉบับนี้สัญญาไว้เปลี่ยนไม่ได้',
    'tcrs.certSave': 'บันทึกสิ่งที่ฉบับนี้สัญญาไว้',
    'tcrs.certUnread': 'ตอนนี้ยังอ่านไม่ได้ว่าฉบับนี้สัญญาอะไรไว้ โปรดโหลดหน้านี้ใหม่',
    'tcrs.rejTitle': 'ฉบับที่ไม่อนุมัติ',
    'tcrs.rejLede':
      'การไม่อนุมัติยังไม่ถือเป็นที่สิ้นสุด หากการตรวจทานพลาดบางอย่างไป โปรดอุทธรณ์: ผู้ที่ไม่ใช่ผู้ตรวจทานที่ไม่อนุมัติฉบับนั้นจะเป็นผู้ตัดสิน',
    'tcrs.rejUnread': 'ตอนนี้ยังอ่านไม่ได้ว่ามีฉบับใดไม่ได้รับอนุมัติหรือไม่ โปรดโหลดหน้านี้ใหม่',
    'tcrs.rejNoNumber': 'ฉบับที่ไม่มีหมายเลขบันทึกไว้',
    'tcrs.rejScope': 'ประเภทการตรวจทาน: {scope}',
    'tcrs.scopeTechnical': 'ด้านเทคนิค',
    'tcrs.scopeScholarly': 'ด้านวิชาการศาสนา',
    'tcrs.rejOn': 'วันที่ตัดสิน: {day}',
    'tcrs.rejWhy': 'สิ่งที่ผู้ตรวจทานเขียน: {reason}',
    'tcrs.rejAppealed': 'มีการยื่นคำอุทธรณ์แล้วและกำลังรอคำตัดสิน',
    'tcrs.apOpen': 'อุทธรณ์การไม่อนุมัตินี้',
    'tcrs.apTitle': 'คำอุทธรณ์ต่อการไม่อนุมัติ',
    'tcrs.apLede':
      'โปรดบอกว่าการตรวจทานพลาดอะไรไป ผู้ที่ไม่ใช่ผู้ตรวจทานที่ไม่อนุมัติฉบับนั้นจะเป็นผู้ตัดสิน: ไม่มีใครตัดสินคำตัดสินของตนเอง',
    'tcrs.apField': 'คุณอุทธรณ์เรื่องอะไร',
    'tcrs.apExample': 'ข้อความอ้างอิงอยู่ในเชิงอรรถที่สอง ถ้อยคำตรงกับฉบับพิมพ์มะดีนะฮ์',
    'tcrs.apFile': 'ยื่นคำอุทธรณ์',
    'tcrs.apCancel': 'ยกเลิก',
    'tcrs.nAudience': 'บันทึกแล้ว นี่คือสิ่งที่ผู้เรียนเห็นเมื่อมาถึงหลักสูตร',
    'tcrs.nLanguage': 'บันทึกแล้ว นี่คือสิ่งที่ผู้เรียนอ่านก่อนเปิดหลักสูตร',
    'tcrs.nSubjects': 'บันทึกแล้ว จำนวนวิชาที่ฉบับนี้จัดอยู่: {count}',
    'tcrs.nCertOn': 'บันทึกแล้ว ผู้เรียนที่เรียนจบฉบับนี้สามารถได้รับประกาศนียบัตร',
    'tcrs.nCertOff': 'บันทึกแล้ว ฉบับนี้ไม่สัญญาว่าจะมีประกาศนียบัตรอีกต่อไป',
    'tcrs.nSame': 'ไม่มีอะไรเปลี่ยน: เป็นเช่นนี้อยู่แล้ว',
    'tcrs.nAppeal': 'ยื่นคำอุทธรณ์แล้ว ผู้ที่ไม่ใช่ผู้ตรวจทานที่ไม่อนุมัติฉบับนั้นจะเป็นผู้ตัดสิน',
    'tcrs.eSignedOut': 'โปรดเข้าสู่ระบบอีกครั้งก่อน',
    'tcrs.eNotYours': 'มีเพียงผู้เขียนหลักสูตรนี้เท่านั้นที่ทำเช่นนั้นได้ ไม่มีอะไรถูกเปลี่ยน',
    'tcrs.eGone': 'สิ่งนั้นไม่มีอยู่แล้ว โปรดโหลดหน้านี้ใหม่',
    'tcrs.eLocked':
      'ฉบับนั้นเปลี่ยนที่นี่ไม่ได้อีกแล้ว เพราะไม่ใช่ฉบับร่างอีกต่อไป ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่เพื่อดูว่าฉบับนั้นอยู่ในสถานะใด',
    'tcrs.eAudience': 'โปรดเลือกผู้เรียนวัยเยาว์ ผู้ใหญ่ หรือทั้งสองกลุ่ม',
    'tcrs.eBand':
      'ช่วงอายุที่เลือกไว้ช่วงหนึ่งไม่ใช่ช่วงอายุที่กลุ่มผู้เรียนนั้นมีได้ โปรดยกเลิกการเลือก หรือเปลี่ยนว่าหลักสูตรนี้สำหรับใคร',
    'tcrs.eLanguage':
      'โปรดเลือกภาษาจากรายการ หากภาษาที่คุณเลือกหายไปจากรายการแล้ว โปรดโหลดหน้านี้ใหม่',
    'tcrs.eSubjects': 'โปรดเลือกอย่างน้อยหนึ่งวิชา มิฉะนั้นจะไม่มีใครค้นพบหลักสูตรนี้ได้เลย',
    'tcrs.eNoSubject':
      'วิชาหนึ่งในนั้นไม่อยู่ในทะเบียนแล้ว โปรดโหลดหน้านี้ใหม่และเลือกจากที่มีอยู่',
    'tcrs.eDesign': 'โปรดระบุชื่อแบบที่ใช้พิมพ์ประกาศนียบัตร ไม่เกิน {max} อักขระ',
    'tcrs.eHeld':
      'มีผู้ถือประกาศนียบัตรจากฉบับนี้อยู่แล้ว ฉบับนี้จึงหยุดสัญญาว่าจะมีประกาศนียบัตรไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
    'tcrs.eReason': 'โปรดบอกว่าคุณอุทธรณ์เรื่องอะไร ไม่เกิน {max} อักขระ',
    'tcrs.eNotRejected':
      'คำตัดสินนั้นไม่ใช่การไม่อนุมัติ จึงไม่มีอะไรให้อุทธรณ์ โปรดโหลดหน้านี้ใหม่',
    'tcrs.eAppealed': 'มีคำอุทธรณ์ต่อคำตัดสินนี้เปิดอยู่แล้ว',
    'tcrs.eRefused': 'ไม่ได้บันทึก ไม่มีอะไรถูกเปลี่ยน',
    'tcrs.eUnsure':
      'ไม่มีใครบอกได้ว่าสิ่งนั้นถูกบันทึกแล้วหรือไม่ โปรดโหลดหน้านี้ใหม่และดูว่าหน้านี้แสดงอะไรก่อนทำเป็นครั้งที่สอง',
    'tcrs.toPublic': 'ดูหน้าสาธารณะ',
    'tcrs.toAssignments': 'งานที่มอบหมาย',
    'tcrs.toCohorts': 'กลุ่มเรียน',
    'tcrs.toLive': 'ชั้นเรียนสด',
    'tcrs.toReports': 'รายงาน',
    'tcrs.back': 'กลับไปยังหลักสูตรของฉัน',
  },
  fil: {
    'tcrs.eyebrow': 'Pagtuturo',
    'tcrs.versions': 'Bilang ng mga bersyon: {count}',
    'tcrs.unread': 'Hindi mabasa ang kursong ito ngayon. Walang nabago. I-load muli ang pahina.',
    'tcrs.versionsUnread':
      'Hindi mabasa ang mga bersyon ng kursong ito ngayon, kaya walang ipinapakita mula rito. Walang nabago. I-load muli ang pahina.',
    'tcrs.noVersion':
      'Wala pang bersyon ang kursong ito, kaya wala itong mapaglalagyan ng nilalaman.',
    'tcrs.noDraft':
      'Walang draft na bersyon. Ang paggawa ng isa ang paraan para makapagbago ka nang hindi ginagalaw ang pinag-aaralan na ng mga mag-aaral.',
    'tcrs.rehearse': 'I-ensayo ang buong bersyon',
    'tcrs.rehearseNote':
      'Bawat aralin, gaya ng pagdating dito ng mag-aaral: kung ano ang walang laman, at kung ano ang walang mapapatugtog. Mga tala ito at hindi harang; sa pahinang ito pa rin ginagawa ang pagsusumite.',
    'tcrs.english':
      'Ang kurikulum, ang pag-import, ang mga draft ng maikling pagsusulit, at ang mga pagtatasa sa ibaba ay nakasulat pa rin sa Ingles lamang.',
    'tcrs.editorUnread':
      'Hindi mabasa ang kurikulum at ang mga pagtatasa ngayon, kaya hindi ipinapakita ang mga ito. Walang nabago. I-load muli ang pahina.',
    'tcrs.beforeTitle': 'Bago ito mailathala',
    'tcrs.beforeUnread':
      'Hindi mabasa ngayon kung ano ang kailangan ng bersyong ito bago ito mailathala. I-load muli ang pahina.',
    'tcrs.version': 'Bersyon: {number}',
    'tcrs.saving': 'Sine-save…',
    'tcrs.audTitle': 'Para kanino ito',
    'tcrs.audLede':
      'Kung saang istante nakatayo ang kurso, at ang mga edad sa loob nito. Bawat pagbabago ay itinatala sa pangalan mo, kaya ang sagot sa “sino ang nagpasya nito?” ay palaging isang tao.',
    'tcrs.audChild': 'Mga batang mag-aaral',
    'tcrs.audChildHint':
      'Wala pang {max} taong gulang. Lumilitaw sa likod ng pinto ng mga batang mag-aaral.',
    'tcrs.audAdult': 'Matatanda',
    'tcrs.audAdultHint': '{min} taong gulang pataas. Lumilitaw sa likod ng pinto ng matatanda.',
    'tcrs.audBoth': 'Pareho',
    'tcrs.audBothHint':
      'Isinulat para ituro sa alinman sa dalawa. Lumilitaw sa likod ng dalawang pinto.',
    'tcrs.audAges': 'Mga edad',
    'tcrs.audAllAges':
      'Ang walang nilagyan ng tsek ay nangangahulugang lahat ng edad na pinapayagan ng audience na ito, at iyon ang kahulugan ng bawat kurso bago itinanong ito.',
    'tcrs.audSave': 'I-save kung para kanino ito',
    'tcrs.lngTitle': 'Sa anong wika ito itinuturo',
    'tcrs.lngLede':
      'Isang wika para sa buong kurso. Lumilitaw ito sa pahina ng kurso at sa filter ng katalogo. Wala itong isinasalin: nananatili ang kurso sa wikang ginagamit mo sa pagtuturo nito.',
    'tcrs.lngField': 'Wika',
    'tcrs.lngRtl':
      'Binabasa ang sulat na ito mula kanan pakaliwa. Inaayos ang mga pamagat at paglalarawan ayon sa mismong teksto, kaya tama ang direksyon ng mga ito nang wala kang binabago.',
    'tcrs.lngSave': 'I-save ang wika',
    'tcrs.lngUnread':
      'Hindi mabasa ang listahan ng mga wika ngayon, kaya hindi mababago rito ang wika. I-load muli ang pahina.',
    'tcrs.subTitle': 'Mga paksa',
    'tcrs.subLede':
      'Ganito natatagpuan ng mga mag-aaral ang kurso. Pumili ng kahit isa: ang kursong walang paksa ay hindi lumilitaw sa ilalim ng alinmang paksa.',
    'tcrs.subGroup': 'Mga sangay',
    'tcrs.subSave': 'I-save ang mga paksa',
    'tcrs.subFixed':
      'Nakapirmi na ang mga ito, dahil hindi na draft ang bersyong ito. Mga paksang kinabibilangan nito: {count}',
    'tcrs.subFixedNone':
      'Walang paksa ang bersyong ito at hindi na ito draft, kaya hindi ito mailalagay sa ilalim ng alinmang paksa. Bagong bersyon ang paraan para maayos iyon.',
    'tcrs.subUnread': 'Hindi mabasa ang mga paksa ngayon. I-load muli ang pahina.',
    'tcrs.certTitle': 'Ano ang ibig sabihin ng pagtatapos nito',
    'tcrs.certLede':
      'Ang sertipiko ay tala na natapos ng isang pinangalanang mag-aaral ang bersyong ito ng kursong ito. Isang beses itong iniisyu ng staff, hindi na mae-edit pagkatapos, at masusuri ito ng sinumang may hawak ng numero nito nang hindi nagsa-sign in.',
    'tcrs.certBox': 'Nagkakamit ng sertipiko ang mga mag-aaral na nakatapos ng bersyong ito',
    'tcrs.certDesign': 'Disenyong pinaglilimbagan nito',
    'tcrs.certDesignHint':
      'Isang pangalan, na itinatago kasama ng sertipiko. Sinasabi nito kung aling disenyo ang ginamit, para hindi muling maisulat ng pagpapalit ng disenyo sa hinaharap ang mga sertipikong naibigay na.',
    'tcrs.certPublished':
      'Nailathala na at naka-freeze ang bersyong ito. Bagong bersyon ang paraan para mabago ang ipinapangako ng isang kurso.',
    'tcrs.certInReview':
      'Naipadala na ang bersyong ito para sa pagsusuri. Bahagi ng sinusuri ang ipinapangako nito.',
    'tcrs.certRetired': 'Retirado na ang bersyong ito. Hindi na mababago ang ipinapangako nito.',
    'tcrs.certSave': 'I-save ang ipinapangako nito',
    'tcrs.certUnread':
      'Hindi mabasa ngayon kung ano ang ipinapangako ng bersyong ito. I-load muli ang pahina.',
    'tcrs.rejTitle': 'Mga bersyong hindi inaprubahan',
    'tcrs.rejLede':
      'Hindi pinal ang hindi pag-apruba. Kung may nakaligtaan ang pagsusuri, iapela ito: iba sa tagasuring hindi nag-apruba nito ang magpapasya.',
    'tcrs.rejUnread':
      'Hindi mabasa ngayon kung may bersyong hindi inaprubahan. I-load muli ang pahina.',
    'tcrs.rejNoNumber': 'Isang bersyong walang nakatalang numero',
    'tcrs.rejScope': 'Uri ng pagsusuri: {scope}',
    'tcrs.scopeTechnical': 'Teknikal',
    'tcrs.scopeScholarly': 'Pang-iskolar',
    'tcrs.rejOn': 'Petsa ng pasya: {day}',
    'tcrs.rejWhy': 'Ang isinulat ng tagasuri: {reason}',
    'tcrs.rejAppealed': 'May naihain nang apela at naghihintay ito ng pasya.',
    'tcrs.apOpen': 'Iapela ang hindi pag-aprubang ito',
    'tcrs.apTitle': 'Apela sa hindi pag-apruba',
    'tcrs.apLede':
      'Sabihin kung ano ang nakaligtaan ng pagsusuri. Iba sa tagasuring hindi nag-apruba nito ang magpapasya: walang humahatol sa sarili niyang pasya.',
    'tcrs.apField': 'Ano ang iniaapela mo?',
    'tcrs.apExample':
      'Nasa ikalawang talababa ang sipi; tugma ang pananalita sa edisyon ng Madinah',
    'tcrs.apFile': 'Ihain ang apela',
    'tcrs.apCancel': 'Kanselahin',
    'tcrs.nAudience': 'Na-save. Ito ang nakikita ng mga mag-aaral pagdating nila sa kurso.',
    'tcrs.nLanguage': 'Na-save. Ito ang binabasa ng mag-aaral bago buksan ang kurso.',
    'tcrs.nSubjects': 'Na-save. Mga paksang kinabibilangan nito: {count}',
    'tcrs.nCertOn':
      'Na-save. Maaaring bigyan ng sertipiko ang mga mag-aaral na nakatapos ng bersyong ito.',
    'tcrs.nCertOff': 'Na-save. Hindi na nangangako ng sertipiko ang bersyong ito.',
    'tcrs.nSame': 'Walang nagbago: ganito na ang sinasabi nito.',
    'tcrs.nAppeal': 'Naihain na ang apela. Iba sa tagasuring hindi nag-apruba nito ang magpapasya.',
    'tcrs.eSignedOut': 'Mag-sign in muna ulit.',
    'tcrs.eNotYours': 'Ang may-akda lamang ng kursong ito ang makagagawa niyan. Walang nabago.',
    'tcrs.eGone': 'Wala na iyon. I-load muli ang pahina.',
    'tcrs.eLocked':
      'Hindi na mababago rito ang bersyong iyon, dahil hindi na ito draft. Walang nabago. I-load muli ang pahina para makita kung nasaan na ito.',
    'tcrs.eAudience': 'Pumili ng mga batang mag-aaral, matatanda, o pareho.',
    'tcrs.eBand':
      'Isa sa mga edad na may tsek ay hindi maaaring taglayin ng audience na iyon. Alisin ang tsek nito, o baguhin kung para kanino ang kurso.',
    'tcrs.eLanguage':
      'Pumili ng wika mula sa listahan. Kung wala na roon ang pinili mo, i-load muli ang pahina.',
    'tcrs.eSubjects':
      'Pumili ng kahit isang paksa, kung hindi ay hindi kailanman matatagpuan ang kurso.',
    'tcrs.eNoSubject':
      'Wala na sa rehistro ang isa sa mga paksang iyon. I-load muli ang pahina at pumili mula sa naroon.',
    'tcrs.eDesign':
      'Pangalanan ang disenyong pinaglilimbagan ng sertipiko, sa hindi hihigit sa {max} character.',
    'tcrs.eHeld':
      'May humahawak na ng sertipiko mula sa bersyong ito, kaya hindi ito maaaring tumigil sa pangangako nito. Walang nabago.',
    'tcrs.eReason': 'Sabihin kung ano ang iniaapela mo, sa hindi hihigit sa {max} character.',
    'tcrs.eNotRejected':
      'Hindi isang hindi pag-apruba ang pasyang iyon, kaya walang maiaapela. I-load muli ang pahina.',
    'tcrs.eAppealed': 'May bukas nang apela tungkol sa pasyang ito.',
    'tcrs.eRefused': 'Hindi iyon naitala. Walang nabago.',
    'tcrs.eUnsure':
      'Walang makapagsasabi kung na-save iyon. I-load muli ang pahina at tingnan kung ano ang ipinapakita nito bago mo gawin sa ikalawang pagkakataon.',
    'tcrs.toPublic': 'Tingnan ang pampublikong pahina',
    'tcrs.toAssignments': 'Mga takdang-aralin',
    'tcrs.toCohorts': 'Mga pangkat',
    'tcrs.toLive': 'Mga live na klase',
    'tcrs.toReports': 'Mga ulat',
    'tcrs.back': 'Bumalik sa aking mga kurso',
  },
  uz: {
    'tcrs.eyebrow': 'Oʻqitish',
    'tcrs.versions': 'Versiyalar soni: {count}',
    'tcrs.unread': 'Bu kursni hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tcrs.versionsUnread':
      'Bu kursning versiyalarini hozir oʻqib boʻlmadi, shuning uchun undan hech narsa koʻrsatilmayapti. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tcrs.noVersion':
      'Bu kursning hali versiyasi yoʻq, shuning uchun mazmunni joylaydigan joyi ham yoʻq.',
    'tcrs.noDraft':
      'Qoralama versiya yoʻq. Uni yaratish — oʻquvchilar hozir oʻrganayotgan narsaga tegmasdan oʻzgartirish kiritish yoʻlidir.',
    'tcrs.rehearse': 'Butun versiyani mashq qilib koʻrish',
    'tcrs.rehearseNote':
      'Har bir dars, oʻquvchi uni qanday uchratsa, shunday: nima boʻsh va nimada ijro etiladigan narsa yoʻq. Bular toʻsiq emas, eslatmalar; yuborish hali ham shu sahifada bajariladi.',
    'tcrs.english':
      'Quyidagi oʻquv dasturi, import, qisqa test qoralamalari va baholashlar hozircha faqat ingliz tilida yozilgan.',
    'tcrs.editorUnread':
      'Oʻquv dasturi va baholashlarni hozir oʻqib boʻlmadi, shuning uchun ular koʻrsatilmayapti. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tcrs.beforeTitle': 'Bu nashr etilishidan oldin',
    'tcrs.beforeUnread':
      'Bu versiyaga nashr etilishidan oldin nima kerakligini hozir oʻqib boʻlmadi. Sahifani qayta yuklang.',
    'tcrs.version': 'Versiya: {number}',
    'tcrs.saving': 'Saqlanmoqda…',
    'tcrs.audTitle': 'Bu kim uchun',
    'tcrs.audLede':
      'Kurs qaysi javonda turishi va undagi yoshlar. Har bir oʻzgarish sizning nomingizga qayd etiladi, shuning uchun “buni kim hal qildi?” degan savolning javobi doim bir kishi boʻladi.',
    'tcrs.audChild': 'Yosh oʻquvchilar',
    'tcrs.audChildHint': '{max} yoshdan kichik. Yosh oʻquvchilar eshigi ortida koʻrinadi.',
    'tcrs.audAdult': 'Kattalar',
    'tcrs.audAdultHint': '{min} yosh va undan katta. Kattalar eshigi ortida koʻrinadi.',
    'tcrs.audBoth': 'Ikkalasi',
    'tcrs.audBothHint':
      'Ikkalasidan istalganiga oʻqitish uchun yozilgan. Ikkala eshik ortida ham koʻrinadi.',
    'tcrs.audAges': 'Yoshlar',
    'tcrs.audAllAges':
      'Hech narsa belgilanmasa, bu auditoriya ruxsat beradigan barcha yoshlar tushuniladi; bu savol soʻralishidan oldin har bir kurs shuni anglatgan.',
    'tcrs.audSave': 'Kim uchunligini saqlash',
    'tcrs.lngTitle': 'Qaysi tilda oʻqitiladi',
    'tcrs.lngLede':
      'Butun kurs uchun bitta til. U kurs sahifasida va katalog filtrida koʻrinadi. U hech narsani tarjima qilmaydi: kurs siz oʻqitadigan tilda qoladi.',
    'tcrs.lngField': 'Til',
    'tcrs.lngRtl':
      'Bu yozuv oʻngdan chapga oʻqiladi. Sarlavha va tavsiflar matnning oʻziga qarab joylashtiriladi, shuning uchun siz hech narsani oʻzgartirmasangiz ham toʻgʻri yoʻnalishda koʻrinadi.',
    'tcrs.lngSave': 'Tilni saqlash',
    'tcrs.lngUnread':
      'Tillar roʻyxatini hozir oʻqib boʻlmadi, shuning uchun tilni bu yerda oʻzgartirib boʻlmaydi. Sahifani qayta yuklang.',
    'tcrs.subTitle': 'Fanlar',
    'tcrs.subLede':
      'Oʻquvchilar kursni shu orqali topadi. Kamida bittasini tanlang: fani yoʻq kurs hech qaysi fan ostida koʻrinmaydi.',
    'tcrs.subGroup': 'Boʻlimlar',
    'tcrs.subSave': 'Fanlarni saqlash',
    'tcrs.subFixed':
      'Ular qatʼiy belgilangan, chunki bu versiya endi qoralama emas. U joylashtirilgan fanlar soni: {count}',
    'tcrs.subFixedNone':
      'Bu versiyaning fani yoʻq va u endi qoralama emas, shuning uchun uni hech qaysi fan ostiga joylab boʻlmaydi. Buni tuzatish yoʻli — yangi versiya.',
    'tcrs.subUnread': 'Fanlarni hozir oʻqib boʻlmadi. Sahifani qayta yuklang.',
    'tcrs.certTitle': 'Buni tugatish nimani anglatadi',
    'tcrs.certLede':
      'Sertifikat — nomi koʻrsatilgan oʻquvchi shu kursning shu versiyasini tugatgani haqidagi yozuv. Uni xodimlar bir marta beradi, keyin uni tahrirlab boʻlmaydi va raqamini bilgan har kim uni tizimga kirmasdan tekshira oladi.',
    'tcrs.certBox': 'Bu versiyani tugatgan oʻquvchilar sertifikat oladi',
    'tcrs.certDesign': 'U bosiladigan dizayn',
    'tcrs.certDesignHint':
      'Sertifikat bilan birga saqlanadigan nom. U qaysi dizayn ishlatilganini bildiradi, shunda dizayn keyinroq oʻzgarsa ham, avval berilgan sertifikatlar qayta yozilmaydi.',
    'tcrs.certPublished':
      'Bu versiya nashr etilgan va muzlatilgan. Kurs vaʼda qilgan narsani oʻzgartirish yoʻli — yangi versiya.',
    'tcrs.certInReview':
      'Bu versiya taqrizga yuborilgan. U vaʼda qilgan narsa taqriz qilinayotgan narsaning bir qismidir.',
    'tcrs.certRetired':
      'Bu versiya isteʼmoldan chiqarilgan. U vaʼda qilgan narsani oʻzgartirib boʻlmaydi.',
    'tcrs.certSave': 'Vaʼda qilingan narsani saqlash',
    'tcrs.certUnread':
      'Bu versiya nimani vaʼda qilishini hozir oʻqib boʻlmadi. Sahifani qayta yuklang.',
    'tcrs.rejTitle': 'Rad etilgan versiyalar',
    'tcrs.rejLede':
      'Rad etish yakuniy emas. Agar taqriz biror narsani eʼtibordan chetda qoldirgan boʻlsa, unga apellyatsiya bering: qarorni uni rad etgan taqrizchidan boshqa kishi chiqaradi.',
    'tcrs.rejUnread':
      'Biror versiya rad etilgan-etilmaganini hozir oʻqib boʻlmadi. Sahifani qayta yuklang.',
    'tcrs.rejNoNumber': 'Raqami qayd etilmagan versiya',
    'tcrs.rejScope': 'Taqriz turi: {scope}',
    'tcrs.scopeTechnical': 'Texnik',
    'tcrs.scopeScholarly': 'Ilmiy',
    'tcrs.rejOn': 'Qaror sanasi: {day}',
    'tcrs.rejWhy': 'Taqrizchi yozgani: {reason}',
    'tcrs.rejAppealed': 'Apellyatsiya berilgan va qaror kutilmoqda.',
    'tcrs.apOpen': 'Bu rad etishga apellyatsiya berish',
    'tcrs.apTitle': 'Rad etishga apellyatsiya',
    'tcrs.apLede':
      'Taqriz nimani eʼtibordan chetda qoldirganini ayting. Qarorni uni rad etgan taqrizchidan boshqa kishi chiqaradi: hech kim oʻz qarori ustidan hukm chiqarmaydi.',
    'tcrs.apField': 'Nimaga apellyatsiya beryapsiz?',
    'tcrs.apExample': 'Iqtibos ikkinchi izohda; matni Madina nashriga mos keladi',
    'tcrs.apFile': 'Apellyatsiyani berish',
    'tcrs.apCancel': 'Bekor qilish',
    'tcrs.nAudience': 'Saqlandi. Oʻquvchilar kursga kelganda shuni koʻradi.',
    'tcrs.nLanguage': 'Saqlandi. Oʻquvchi kursni ochishdan oldin shuni oʻqiydi.',
    'tcrs.nSubjects': 'Saqlandi. U joylashtirilgan fanlar soni: {count}',
    'tcrs.nCertOn': 'Saqlandi. Bu versiyani tugatgan oʻquvchilarga sertifikat berilishi mumkin.',
    'tcrs.nCertOff': 'Saqlandi. Bu versiya endi sertifikat vaʼda qilmaydi.',
    'tcrs.nSame': 'Hech narsa oʻzgarmadi: u avvaldan shunday edi.',
    'tcrs.nAppeal':
      'Apellyatsiya berildi. Qarorni uni rad etgan taqrizchidan boshqa kishi chiqaradi.',
    'tcrs.eSignedOut': 'Avval qayta kiring.',
    'tcrs.eNotYours': 'Buni faqat shu kursning muallifi qila oladi. Hech narsa oʻzgarmadi.',
    'tcrs.eGone': 'U endi mavjud emas. Sahifani qayta yuklang.',
    'tcrs.eLocked':
      'U versiyani endi bu yerda oʻzgartirib boʻlmaydi, chunki u endi qoralama emas. Hech narsa oʻzgarmadi. Uning holatini koʻrish uchun sahifani qayta yuklang.',
    'tcrs.eAudience': 'Yosh oʻquvchilar, kattalar yoki ikkalasini tanlang.',
    'tcrs.eBand':
      'Belgilangan yoshlardan biri u auditoriyada boʻlishi mumkin boʻlgan yosh emas. Belgini olib tashlang yoki kurs kim uchunligini oʻzgartiring.',
    'tcrs.eLanguage':
      'Roʻyxatdan tilni tanlang. Agar siz tanlagan til roʻyxatdan chiqib ketgan boʻlsa, sahifani qayta yuklang.',
    'tcrs.eSubjects': 'Kamida bitta fanni tanlang, aks holda kursni hech qachon topib boʻlmaydi.',
    'tcrs.eNoSubject':
      'U fanlardan biri endi reyestrda yoʻq. Sahifani qayta yuklang va mavjudlaridan tanlang.',
    'tcrs.eDesign': 'Sertifikat bosiladigan dizayn nomini koʻpi bilan {max} ta belgi bilan yozing.',
    'tcrs.eHeld':
      'Kimdadir bu versiyadan sertifikat allaqachon bor, shuning uchun u sertifikat vaʼda qilishni toʻxtata olmaydi. Hech narsa oʻzgarmadi.',
    'tcrs.eReason':
      'Nimaga apellyatsiya berayotganingizni koʻpi bilan {max} ta belgi bilan ayting.',
    'tcrs.eNotRejected':
      'U qaror rad etish emas, shuning uchun apellyatsiya beradigan narsa yoʻq. Sahifani qayta yuklang.',
    'tcrs.eAppealed': 'Bu qaror boʻyicha apellyatsiya allaqachon ochiq.',
    'tcrs.eRefused': 'Bu qayd etilmadi. Hech narsa oʻzgarmadi.',
    'tcrs.eUnsure':
      'Bu saqlangan-saqlanmaganini hech kim ayta olmaydi. Sahifani qayta yuklang va ikkinchi marta qilishdan oldin u nimani koʻrsatayotganiga qarang.',
    'tcrs.toPublic': 'Ommaviy sahifani koʻrish',
    'tcrs.toAssignments': 'Topshiriqlar',
    'tcrs.toCohorts': 'Guruhlar',
    'tcrs.toLive': 'Jonli darslar',
    'tcrs.toReports': 'Hisobotlar',
    'tcrs.back': 'Kurslarimga qaytish',
  },
  kk: {
    'tcrs.eyebrow': 'Оқыту',
    'tcrs.versions': 'Нұсқалар саны: {count}',
    'tcrs.unread':
      'Бұл курсты қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tcrs.versionsUnread':
      'Бұл курстың нұсқаларын қазір оқу мүмкін болмады, сондықтан одан ештеңе көрсетілмейді. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tcrs.noVersion': 'Бұл курстың әлі нұсқасы жоқ, сондықтан мазмұнды сақтайтын жері де жоқ.',
    'tcrs.noDraft':
      'Жоба нұсқа жоқ. Оны жасау — оқушылар қазір оқып жатқан нәрсеге тимей өзгеріс енгізудің жолы.',
    'tcrs.rehearse': 'Бүкіл нұсқаны сынап көру',
    'tcrs.rehearseNote':
      'Әр сабақ оқушы оны қалай кездестірсе, солай: не бос және неде ойнатылатын ештеңе жоқ. Бұлар кедергі емес, ескертпелер; жіберу әлі де осы бетте жасалады.',
    'tcrs.english':
      'Төмендегі оқу бағдарламасы, импорт, қысқа тест жобалары мен бағалаулар әзірге тек ағылшын тілінде жазылған.',
    'tcrs.editorUnread':
      'Оқу бағдарламасы мен бағалауларды қазір оқу мүмкін болмады, сондықтан олар көрсетілмейді. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tcrs.beforeTitle': 'Бұл жарияланғанға дейін',
    'tcrs.beforeUnread':
      'Бұл нұсқаға жарияланғанға дейін не қажет екенін қазір оқу мүмкін болмады. Бетті қайта жүктеңіз.',
    'tcrs.version': 'Нұсқа: {number}',
    'tcrs.saving': 'Сақталуда…',
    'tcrs.audTitle': 'Бұл кімге арналған',
    'tcrs.audLede':
      'Курс қай сөреде тұр және ондағы жастар. Әр өзгеріс сіздің атыңызға жазылады, сондықтан «мұны кім шешті?» деген сұрақтың жауабы әрқашан бір адам болады.',
    'tcrs.audChild': 'Жас оқушылар',
    'tcrs.audChildHint': '{max} жасқа дейін. Жас оқушылар есігінің артында көрінеді.',
    'tcrs.audAdult': 'Ересектер',
    'tcrs.audAdultHint': '{min} жас және одан үлкен. Ересектер есігінің артында көрінеді.',
    'tcrs.audBoth': 'Екеуі де',
    'tcrs.audBothHint':
      'Екеуінің кез келгеніне оқыту үшін жазылған. Екі есіктің де артында көрінеді.',
    'tcrs.audAges': 'Жастар',
    'tcrs.audAllAges':
      'Ештеңе белгіленбесе, бұл аудитория рұқсат ететін барлық жас деген сөз; бұл сұрақ қойылғанға дейін әр курстың мағынасы осы болған.',
    'tcrs.audSave': 'Кімге арналғанын сақтау',
    'tcrs.lngTitle': 'Қай тілде оқытылады',
    'tcrs.lngLede':
      'Бүкіл курсқа бір тіл. Ол курс бетінде және каталог сүзгісінде көрінеді. Ол ештеңені аудармайды: курс сіз оқытатын тілде қалады.',
    'tcrs.lngField': 'Тіл',
    'tcrs.lngRtl':
      'Бұл жазу оңнан солға қарай оқылады. Тақырыптар мен сипаттамалар мәтіннің өзіне қарай орналастырылады, сондықтан сіз ештеңе өзгертпесеңіз де дұрыс бағытта көрінеді.',
    'tcrs.lngSave': 'Тілді сақтау',
    'tcrs.lngUnread':
      'Тілдер тізімін қазір оқу мүмкін болмады, сондықтан тілді мұнда өзгерту мүмкін емес. Бетті қайта жүктеңіз.',
    'tcrs.subTitle': 'Пәндер',
    'tcrs.subLede':
      'Оқушылар курсты осылай табады. Кемінде біреуін таңдаңыз: пәні жоқ курс ешбір пәннің астында көрінбейді.',
    'tcrs.subGroup': 'Тармақтар',
    'tcrs.subSave': 'Пәндерді сақтау',
    'tcrs.subFixed':
      'Олар бекітілген, өйткені бұл нұсқа енді жоба емес. Ол орналастырылған пәндер саны: {count}',
    'tcrs.subFixedNone':
      'Бұл нұсқаның пәні жоқ және ол енді жоба емес, сондықтан оны ешбір пәннің астына орналастыру мүмкін емес. Мұны түзетудің жолы — жаңа нұсқа.',
    'tcrs.subUnread': 'Пәндерді қазір оқу мүмкін болмады. Бетті қайта жүктеңіз.',
    'tcrs.certTitle': 'Мұны аяқтау нені білдіреді',
    'tcrs.certLede':
      'Сертификат — аты аталған оқушының осы курстың осы нұсқасын аяқтағаны туралы жазба. Оны қызметкерлер бір рет береді, кейін оны өңдеу мүмкін емес және нөмірін білетін кез келген адам оны жүйеге кірмей тексере алады.',
    'tcrs.certBox': 'Бұл нұсқаны аяқтаған оқушылар сертификат алады',
    'tcrs.certDesign': 'Ол басылатын дизайн',
    'tcrs.certDesignHint':
      'Сертификатпен бірге сақталатын атау. Ол қай дизайн қолданылғанын айтады, сонда дизайн кейін өзгерсе де, бұрын берілген сертификаттар қайта жазылмайды.',
    'tcrs.certPublished':
      'Бұл нұсқа жарияланған және қатырылған. Курс уәде еткен нәрсені өзгертудің жолы — жаңа нұсқа.',
    'tcrs.certInReview':
      'Бұл нұсқа рецензияға жіберілген. Ол уәде еткен нәрсе рецензияланып жатқан нәрсенің бір бөлігі.',
    'tcrs.certRetired':
      'Бұл нұсқа қолданыстан шығарылған. Ол уәде еткен нәрсені өзгерту мүмкін емес.',
    'tcrs.certSave': 'Уәде етілген нәрсені сақтау',
    'tcrs.certUnread':
      'Бұл нұсқаның не уәде ететінін қазір оқу мүмкін болмады. Бетті қайта жүктеңіз.',
    'tcrs.rejTitle': 'Қабылданбаған нұсқалар',
    'tcrs.rejLede':
      'Қабылдамау түпкілікті емес. Егер рецензия бір нәрсені байқамай қалса, оған апелляция беріңіз: шешімді оны қабылдамаған рецензенттен басқа адам шығарады.',
    'tcrs.rejUnread':
      'Қандай да бір нұсқаның қабылданбағанын қазір оқу мүмкін болмады. Бетті қайта жүктеңіз.',
    'tcrs.rejNoNumber': 'Нөмірі жазылмаған нұсқа',
    'tcrs.rejScope': 'Рецензия түрі: {scope}',
    'tcrs.scopeTechnical': 'Техникалық',
    'tcrs.scopeScholarly': 'Ғылыми',
    'tcrs.rejOn': 'Шешім күні: {day}',
    'tcrs.rejWhy': 'Рецензенттің жазғаны: {reason}',
    'tcrs.rejAppealed': 'Апелляция берілді және шешім күтілуде.',
    'tcrs.apOpen': 'Бұл қабылдамауға апелляция беру',
    'tcrs.apTitle': 'Қабылдамауға апелляция',
    'tcrs.apLede':
      'Рецензия нені байқамай қалғанын айтыңыз. Шешімді оны қабылдамаған рецензенттен басқа адам шығарады: ешкім өз шешіміне өзі төрелік етпейді.',
    'tcrs.apField': 'Неге апелляция беріп жатырсыз?',
    'tcrs.apExample': 'Дәйексөз екінші сілтемеде; мәтіні Мәдина басылымына сәйкес келеді',
    'tcrs.apFile': 'Апелляцияны беру',
    'tcrs.apCancel': 'Болдырмау',
    'tcrs.nAudience': 'Сақталды. Оқушылар курсқа келгенде осыны көреді.',
    'tcrs.nLanguage': 'Сақталды. Оқушы курсты ашпас бұрын осыны оқиды.',
    'tcrs.nSubjects': 'Сақталды. Ол орналастырылған пәндер саны: {count}',
    'tcrs.nCertOn': 'Сақталды. Бұл нұсқаны аяқтаған оқушыларға сертификат берілуі мүмкін.',
    'tcrs.nCertOff': 'Сақталды. Бұл нұсқа енді сертификат уәде етпейді.',
    'tcrs.nSame': 'Ештеңе өзгерген жоқ: ол бұрыннан осылай еді.',
    'tcrs.nAppeal': 'Апелляция берілді. Шешімді оны қабылдамаған рецензенттен басқа адам шығарады.',
    'tcrs.eSignedOut': 'Алдымен қайта кіріңіз.',
    'tcrs.eNotYours': 'Мұны тек осы курстың авторы ғана істей алады. Ештеңе өзгерген жоқ.',
    'tcrs.eGone': 'Ол енді жоқ. Бетті қайта жүктеңіз.',
    'tcrs.eLocked':
      'Ол нұсқаны енді мұнда өзгерту мүмкін емес, өйткені ол енді жоба емес. Ештеңе өзгерген жоқ. Оның қандай күйде екенін көру үшін бетті қайта жүктеңіз.',
    'tcrs.eAudience': 'Жас оқушыларды, ересектерді немесе екеуін де таңдаңыз.',
    'tcrs.eBand':
      'Белгіленген жастардың бірі ол аудиторияда болуы мүмкін жас емес. Белгіні алып тастаңыз немесе курстың кімге арналғанын өзгертіңіз.',
    'tcrs.eLanguage':
      'Тізімнен тілді таңдаңыз. Егер сіз таңдаған тіл тізімнен шығып қалса, бетті қайта жүктеңіз.',
    'tcrs.eSubjects': 'Кемінде бір пәнді таңдаңыз, әйтпесе курсты ешқашан табу мүмкін болмайды.',
    'tcrs.eNoSubject':
      'Ол пәндердің бірі енді тізілімде жоқ. Бетті қайта жүктеп, барларының ішінен таңдаңыз.',
    'tcrs.eDesign': 'Сертификат басылатын дизайнның атауын ең көбі {max} таңбамен жазыңыз.',
    'tcrs.eHeld':
      'Біреуде осы нұсқадан сертификат бұрыннан бар, сондықтан ол сертификат уәде етуді тоқтата алмайды. Ештеңе өзгерген жоқ.',
    'tcrs.eReason': 'Неге апелляция беріп жатқаныңызды ең көбі {max} таңбамен айтыңыз.',
    'tcrs.eNotRejected':
      'Ол шешім қабылдамау емес, сондықтан апелляция беретін ештеңе жоқ. Бетті қайта жүктеңіз.',
    'tcrs.eAppealed': 'Бұл шешім бойынша апелляция бұрыннан ашық.',
    'tcrs.eRefused': 'Бұл жазылмады. Ештеңе өзгерген жоқ.',
    'tcrs.eUnsure':
      'Мұның сақталған-сақталмағанын ешкім айта алмайды. Бетті қайта жүктеп, екінші рет жасамас бұрын оның не көрсетіп тұрғанын қараңыз.',
    'tcrs.toPublic': 'Жалпыға ашық бетті көру',
    'tcrs.toAssignments': 'Тапсырмалар',
    'tcrs.toCohorts': 'Топтар',
    'tcrs.toLive': 'Тікелей сабақтар',
    'tcrs.toReports': 'Есептер',
    'tcrs.back': 'Курстарыма оралу',
  },
  az: {
    'tcrs.eyebrow': 'Tədris',
    'tcrs.versions': 'Versiyaların sayı: {count}',
    'tcrs.unread':
      'Bu kursu indi oxumaq mümkün olmadı. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tcrs.versionsUnread':
      'Bu kursun versiyalarını indi oxumaq mümkün olmadı, ona görə ondan heç nə göstərilmir. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tcrs.noVersion': 'Bu kursun hələ versiyası yoxdur, ona görə məzmunu saxlamağa yeri də yoxdur.',
    'tcrs.noDraft':
      'Qaralama versiya yoxdur. Onu yaratmaq öyrənənlərin hazırda oxuduğuna toxunmadan dəyişiklik etməyin yoludur.',
    'tcrs.rehearse': 'Bütün versiyanı məşq et',
    'tcrs.rehearseNote':
      'Hər dərs, öyrənənin onunla rastlaşdığı kimi: nəyin boş olduğu və nədə oxudulacaq bir şey olmadığı. Bunlar maneə deyil, qeydlərdir; göndərmə yenə bu səhifədə edilir.',
    'tcrs.english':
      'Aşağıdakı tədris proqramı, idxal, qısa test qaralamaları və qiymətləndirmələr hələ yalnız ingilis dilində yazılıb.',
    'tcrs.editorUnread':
      'Tədris proqramını və qiymətləndirmələri indi oxumaq mümkün olmadı, ona görə onlar göstərilmir. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tcrs.beforeTitle': 'Bu dərc olunmazdan əvvəl',
    'tcrs.beforeUnread':
      'Bu versiyaya dərc olunmazdan əvvəl nə lazım olduğunu indi oxumaq mümkün olmadı. Səhifəni yenidən yükləyin.',
    'tcrs.version': 'Versiya: {number}',
    'tcrs.saving': 'Yadda saxlanılır…',
    'tcrs.audTitle': 'Bu kimin üçündür',
    'tcrs.audLede':
      'Kursun hansı rəfdə durduğu və içindəki yaşlar. Hər dəyişiklik sizin adınıza qeydə alınır, ona görə “bunu kim qərara aldı?” sualının cavabı həmişə bir insandır.',
    'tcrs.audChild': 'Gənc öyrənənlər',
    'tcrs.audChildHint': '{max} yaşdan aşağı. Gənc öyrənənlərin qapısının arxasında görünür.',
    'tcrs.audAdult': 'Böyüklər',
    'tcrs.audAdultHint': '{min} yaş və yuxarı. Böyüklərin qapısının arxasında görünür.',
    'tcrs.audBoth': 'Hər ikisi',
    'tcrs.audBothHint':
      'Hər ikisindən istənilən birinə öyrədilmək üçün yazılıb. Hər iki qapının arxasında görünür.',
    'tcrs.audAges': 'Yaşlar',
    'tcrs.audAllAges':
      'Heç nəyin işarələnməməsi bu auditoriyanın icazə verdiyi bütün yaşlar deməkdir; bu sual verilməzdən əvvəl hər kursun mənası da belə idi.',
    'tcrs.audSave': 'Kimin üçün olduğunu yadda saxla',
    'tcrs.lngTitle': 'Hansı dildə tədris olunur',
    'tcrs.lngLede':
      'Bütün kurs üçün bir dil. O, kurs səhifəsində və kataloq filtrində görünür. O, heç nəyi tərcümə etmir: kurs onu tədris etdiyiniz dildə qalır.',
    'tcrs.lngField': 'Dil',
    'tcrs.lngRtl':
      'Bu yazı sağdan sola oxunur. Başlıqlar və təsvirlər mətnin özünə görə düzülür, ona görə siz heç nəyi dəyişmədən düzgün istiqamətdə görünür.',
    'tcrs.lngSave': 'Dili yadda saxla',
    'tcrs.lngUnread':
      'Dillərin siyahısını indi oxumaq mümkün olmadı, ona görə dili burada dəyişmək olmur. Səhifəni yenidən yükləyin.',
    'tcrs.subTitle': 'Fənlər',
    'tcrs.subLede':
      'Öyrənənlər kursu belə tapır. Ən azı birini seçin: fənni olmayan kurs heç bir fənnin altında görünmür.',
    'tcrs.subGroup': 'Bölmələr',
    'tcrs.subSave': 'Fənləri yadda saxla',
    'tcrs.subFixed':
      'Bunlar sabitdir, çünki bu versiya artıq qaralama deyil. Onun yerləşdirildiyi fənlərin sayı: {count}',
    'tcrs.subFixedNone':
      'Bu versiyanın fənni yoxdur və o artıq qaralama deyil, ona görə onu heç bir fənnin altına yerləşdirmək olmur. Bunu düzəltməyin yolu yeni versiyadır.',
    'tcrs.subUnread': 'Fənləri indi oxumaq mümkün olmadı. Səhifəni yenidən yükləyin.',
    'tcrs.certTitle': 'Bunu bitirmək nə deməkdir',
    'tcrs.certLede':
      'Sertifikat adı çəkilən öyrənənin bu kursun bu versiyasını bitirdiyinə dair qeyddir. Onu əməkdaşlar bir dəfə verir, sonradan redaktə etmək olmur və nömrəsini bilən hər kəs onu daxil olmadan yoxlaya bilər.',
    'tcrs.certBox': 'Bu versiyanı bitirən öyrənənlər sertifikat qazanır',
    'tcrs.certDesign': 'Onun çap olunduğu dizayn',
    'tcrs.certDesignHint':
      'Sertifikatla birlikdə saxlanılan ad. O, hansı dizaynın istifadə edildiyini bildirir ki, dizaynın sonradan dəyişməsi artıq verilmiş sertifikatları yenidən yazmasın.',
    'tcrs.certPublished':
      'Bu versiya dərc olunub və dondurulub. Kursun vəd etdiyini dəyişməyin yolu yeni versiyadır.',
    'tcrs.certInReview':
      'Bu versiya rəyə göndərilib. Onun vəd etdiyi rəy verilən şeyin bir hissəsidir.',
    'tcrs.certRetired': 'Bu versiya istifadədən çıxarılıb. Onun vəd etdiyini dəyişmək olmur.',
    'tcrs.certSave': 'Vəd etdiyini yadda saxla',
    'tcrs.certUnread':
      'Bu versiyanın nə vəd etdiyini indi oxumaq mümkün olmadı. Səhifəni yenidən yükləyin.',
    'tcrs.rejTitle': 'Rədd edilmiş versiyalar',
    'tcrs.rejLede':
      'Rədd qəti deyil. Rəy nəyisə gözdən qaçırıbsa, ondan apellyasiya verin: qərarı onu rədd edən rəyçidən başqa biri verəcək.',
    'tcrs.rejUnread':
      'Hər hansı versiyanın rədd edilib-edilmədiyini indi oxumaq mümkün olmadı. Səhifəni yenidən yükləyin.',
    'tcrs.rejNoNumber': 'Nömrəsi qeydə alınmamış versiya',
    'tcrs.rejScope': 'Rəyin növü: {scope}',
    'tcrs.scopeTechnical': 'Texniki',
    'tcrs.scopeScholarly': 'Elmi',
    'tcrs.rejOn': 'Qərarın tarixi: {day}',
    'tcrs.rejWhy': 'Rəyçinin yazdığı: {reason}',
    'tcrs.rejAppealed': 'Apellyasiya verilib və qərar gözləyir.',
    'tcrs.apOpen': 'Bu rəddən apellyasiya ver',
    'tcrs.apTitle': 'Rəddən apellyasiya',
    'tcrs.apLede':
      'Rəyin nəyi gözdən qaçırdığını deyin. Qərarı onu rədd edən rəyçidən başqa biri verəcək: heç kim öz qərarı barədə hökm vermir.',
    'tcrs.apField': 'Nədən apellyasiya verirsiniz?',
    'tcrs.apExample': 'Sitat ikinci haşiyədədir; ifadə Mədinə nəşri ilə üst-üstə düşür',
    'tcrs.apFile': 'Apellyasiyanı ver',
    'tcrs.apCancel': 'Ləğv et',
    'tcrs.nAudience': 'Yadda saxlanıldı. Öyrənənlər kursa gələndə bunu görür.',
    'tcrs.nLanguage': 'Yadda saxlanıldı. Öyrənən kursu açmazdan əvvəl bunu oxuyur.',
    'tcrs.nSubjects': 'Yadda saxlanıldı. Onun yerləşdirildiyi fənlərin sayı: {count}',
    'tcrs.nCertOn': 'Yadda saxlanıldı. Bu versiyanı bitirən öyrənənlərə sertifikat verilə bilər.',
    'tcrs.nCertOff': 'Yadda saxlanıldı. Bu versiya artıq sertifikat vəd etmir.',
    'tcrs.nSame': 'Heç nə dəyişmədi: o artıq belə idi.',
    'tcrs.nAppeal': 'Apellyasiya verildi. Qərarı onu rədd edən rəyçidən başqa biri verəcək.',
    'tcrs.eSignedOut': 'Əvvəlcə yenidən daxil olun.',
    'tcrs.eNotYours': 'Bunu yalnız bu kursun müəllifi edə bilər. Heç nə dəyişmədi.',
    'tcrs.eGone': 'O artıq yoxdur. Səhifəni yenidən yükləyin.',
    'tcrs.eLocked':
      'Həmin versiyanı artıq burada dəyişmək olmur, çünki o artıq qaralama deyil. Heç nə dəyişmədi. Onun hansı vəziyyətdə olduğunu görmək üçün səhifəni yenidən yükləyin.',
    'tcrs.eAudience': 'Gənc öyrənənləri, böyükləri və ya hər ikisini seçin.',
    'tcrs.eBand':
      'İşarələnmiş yaşlardan biri həmin auditoriyanın ola biləcəyi yaş deyil. İşarəni götürün və ya kursun kimin üçün olduğunu dəyişin.',
    'tcrs.eLanguage':
      'Siyahıdan bir dil seçin. Seçdiyiniz dil siyahıdan çıxıbsa, səhifəni yenidən yükləyin.',
    'tcrs.eSubjects': 'Ən azı bir fənn seçin, yoxsa kursu heç vaxt tapmaq olmayacaq.',
    'tcrs.eNoSubject':
      'Həmin fənlərdən biri artıq reyestrdə yoxdur. Səhifəni yenidən yükləyin və orada olanlardan seçin.',
    'tcrs.eDesign': 'Sertifikatın çap olunduğu dizaynın adını ən çoxu {max} simvolla yazın.',
    'tcrs.eHeld':
      'Kimdəsə bu versiyadan artıq sertifikat var, ona görə o, sertifikat vəd etməyi dayandıra bilməz. Heç nə dəyişmədi.',
    'tcrs.eReason': 'Nədən apellyasiya verdiyinizi ən çoxu {max} simvolla deyin.',
    'tcrs.eNotRejected':
      'Həmin qərar rədd deyil, ona görə apellyasiya veriləcək bir şey yoxdur. Səhifəni yenidən yükləyin.',
    'tcrs.eAppealed': 'Bu qərarla bağlı apellyasiya artıq açıqdır.',
    'tcrs.eRefused': 'Bu qeydə alınmadı. Heç nə dəyişmədi.',
    'tcrs.eUnsure':
      'Bunun yadda saxlanılıb-saxlanılmadığını heç kim deyə bilməz. Səhifəni yenidən yükləyin və ikinci dəfə etməzdən əvvəl onun nə göstərdiyinə baxın.',
    'tcrs.toPublic': 'İctimai səhifəyə bax',
    'tcrs.toAssignments': 'Tapşırıqlar',
    'tcrs.toCohorts': 'Qruplar',
    'tcrs.toLive': 'Canlı dərslər',
    'tcrs.toReports': 'Hesabatlar',
    'tcrs.back': 'Kurslarıma qayıt',
  },
  tg: {
    'tcrs.eyebrow': 'Таълим',
    'tcrs.versions': 'Шумораи нусхаҳо: {count}',
    'tcrs.unread':
      'Ин курсро ҳозир хондан муяссар нашуд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tcrs.versionsUnread':
      'Нусхаҳои ин курсро ҳозир хондан муяссар нашуд, бинобар ин аз он чизе нишон дода намешавад. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tcrs.noVersion':
      'Ин курс ҳанӯз нусха надорад, бинобар ин барои нигоҳ доштани мундариҷа ҷой надорад.',
    'tcrs.noDraft':
      'Нусхаи сиёҳнавис нест. Сохтани он роҳи ворид кардани тағйирот аст, бе он ки ба чизе ки хонандагон ҳозир меомӯзанд, даст расонед.',
    'tcrs.rehearse': 'Тамоми нусхаро машқ кардан',
    'tcrs.rehearseNote':
      'Ҳар дарс, чунон ки хонанда онро мебинад: чӣ холӣ аст ва дар чӣ чизе барои пахш нест. Инҳо қайданд, на монеа; ирсол ҳамоно дар ҳамин саҳифа анҷом меёбад.',
    'tcrs.english':
      'Барномаи таълимӣ, воридот, сиёҳнависҳои санҷиши кӯтоҳ ва арзёбиҳои поён ҳанӯз танҳо ба забони англисӣ навишта шудаанд.',
    'tcrs.editorUnread':
      'Барномаи таълимӣ ва арзёбиҳоро ҳозир хондан муяссар нашуд, бинобар ин онҳо нишон дода намешаванд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tcrs.beforeTitle': 'Пеш аз он ки ин нашр шавад',
    'tcrs.beforeUnread':
      'Ҳозир хондан муяссар нашуд, ки ин нусха пеш аз нашр ба чӣ ниёз дорад. Саҳифаро аз нав бор кунед.',
    'tcrs.version': 'Нусха: {number}',
    'tcrs.saving': 'Нигоҳ дошта мешавад…',
    'tcrs.audTitle': 'Ин барои кист',
    'tcrs.audLede':
      'Курс дар кадом раф меистад ва синну соли дохили он. Ҳар тағйирот ба номи шумо сабт мешавад, бинобар ин ҷавоби саволи «инро кӣ қарор дод?» ҳамеша як шахс аст.',
    'tcrs.audChild': 'Хонандагони хурдсол',
    'tcrs.audChildHint': 'То {max}-сола. Дар паси дари хонандагони хурдсол намоён мешавад.',
    'tcrs.audAdult': 'Калонсолон',
    'tcrs.audAdultHint': 'Аз {min}-сола боло. Дар паси дари калонсолон намоён мешавад.',
    'tcrs.audBoth': 'Ҳарду',
    'tcrs.audBothHint':
      'Барои таълим ба ҳар кадоми онҳо навишта шудааст. Дар паси ҳарду дар намоён мешавад.',
    'tcrs.audAges': 'Синну сол',
    'tcrs.audAllAges':
      'Агар чизе интихоб нашавад, ин маънои ҳамаи синну солеро дорад, ки ин шунавандагон иҷозат медиҳанд; пеш аз пурсида шудани ин савол ҳар курс ҳамин маъноро дошт.',
    'tcrs.audSave': 'Нигоҳ доштани он ки ин барои кист',
    'tcrs.lngTitle': 'Ба кадом забон таълим дода мешавад',
    'tcrs.lngLede':
      'Як забон барои тамоми курс. Он дар саҳифаи курс ва дар филтри феҳрист намоён мешавад. Он чизеро тарҷума намекунад: курс ба ҳамон забоне мемонад, ки шумо бо он таълим медиҳед.',
    'tcrs.lngField': 'Забон',
    'tcrs.lngRtl':
      'Ин хат аз рост ба чап хонда мешавад. Сарлавҳаҳо ва тавсифҳо аз рӯи худи матн ҷойгир карда мешаванд, бинобар ин бе он ки шумо чизеро тағйир диҳед, ба самти дуруст намоён мешаванд.',
    'tcrs.lngSave': 'Нигоҳ доштани забон',
    'tcrs.lngUnread':
      'Рӯйхати забонҳоро ҳозир хондан муяссар нашуд, бинобар ин забонро дар ин ҷо тағйир додан мумкин нест. Саҳифаро аз нав бор кунед.',
    'tcrs.subTitle': 'Фанҳо',
    'tcrs.subLede':
      'Хонандагон курсро ҳамин тавр меёбанд. Ақаллан якеро интихоб кунед: курси бе фан дар зери ягон фан намоён намешавад.',
    'tcrs.subGroup': 'Зербахшҳо',
    'tcrs.subSave': 'Нигоҳ доштани фанҳо',
    'tcrs.subFixed':
      'Онҳо собитанд, зеро ин нусха дигар сиёҳнавис нест. Шумораи фанҳое, ки он дар зерашон ҷойгир аст: {count}',
    'tcrs.subFixedNone':
      'Ин нусха фан надорад ва дигар сиёҳнавис нест, бинобар ин онро дар зери ягон фан ҷойгир кардан мумкин нест. Роҳи ислоҳи ин нусхаи нав аст.',
    'tcrs.subUnread': 'Фанҳоро ҳозир хондан муяссар нашуд. Саҳифаро аз нав бор кунед.',
    'tcrs.certTitle': 'Анҷом додани ин чӣ маъно дорад',
    'tcrs.certLede':
      'Шаҳодатнома сабтест дар бораи он ки хонандаи номбаршуда ин нусхаи ин курсро анҷом додааст. Онро кормандон як бор медиҳанд, баъдан онро таҳрир кардан мумкин нест ва ҳар касе ки рақами онро дорад, метавонад онро бе ворид шудан тафтиш кунад.',
    'tcrs.certBox': 'Хонандагоне, ки ин нусхаро анҷом медиҳанд, шаҳодатнома мегиранд',
    'tcrs.certDesign': 'Тарҳе, ки он дар рӯяш чоп мешавад',
    'tcrs.certDesignHint':
      'Номе, ки бо шаҳодатнома нигоҳ дошта мешавад. Он мегӯяд, ки кадом тарҳ истифода шудааст, то тағйири минбаъдаи тарҳ шаҳодатномаҳои аллакай додашударо аз нав нанависад.',
    'tcrs.certPublished':
      'Ин нусха нашр шудааст ва собит карда шудааст. Роҳи тағйир додани ваъдаи курс нусхаи нав аст.',
    'tcrs.certInReview':
      'Ин нусха барои бознигарӣ фиристода шудааст. Он чи ваъда медиҳад, қисми он чизест, ки бознигарӣ мешавад.',
    'tcrs.certRetired':
      'Ин нусха аз истифода бароварда шудааст. Он чи ваъда медиҳад, тағйир дода намешавад.',
    'tcrs.certSave': 'Нигоҳ доштани он чи ваъда медиҳад',
    'tcrs.certUnread':
      'Ҳозир хондан муяссар нашуд, ки ин нусха чӣ ваъда медиҳад. Саҳифаро аз нав бор кунед.',
    'tcrs.rejTitle': 'Нусхаҳои радшуда',
    'tcrs.rejLede':
      'Рад кардан ниҳоӣ нест. Агар бознигарӣ чизеро аз назар дур карда бошад, ба он эътироз кунед: қарорро шахси дигаре мебарорад, на бознигаре, ки онро рад кардааст.',
    'tcrs.rejUnread':
      'Ҳозир хондан муяссар нашуд, ки оё ягон нусха рад шудааст. Саҳифаро аз нав бор кунед.',
    'tcrs.rejNoNumber': 'Нусхае, ки рақамаш сабт нашудааст',
    'tcrs.rejScope': 'Навъи бознигарӣ: {scope}',
    'tcrs.scopeTechnical': 'Техникӣ',
    'tcrs.scopeScholarly': 'Илмӣ',
    'tcrs.rejOn': 'Санаи қарор: {day}',
    'tcrs.rejWhy': 'Он чи бознигар навиштааст: {reason}',
    'tcrs.rejAppealed': 'Эътироз пешниҳод шудааст ва мунтазири қарор аст.',
    'tcrs.apOpen': 'Ба ин радкунӣ эътироз кардан',
    'tcrs.apTitle': 'Эътироз ба радкунӣ',
    'tcrs.apLede':
      'Бигӯед, ки бознигарӣ чиро аз назар дур кардааст. Қарорро шахси дигаре мебарорад, на бознигаре, ки онро рад кардааст: ҳеҷ кас дар бораи қарори худ ҳукм намекунад.',
    'tcrs.apField': 'Шумо ба чӣ эътироз мекунед?',
    'tcrs.apExample': 'Иқтибос дар поварақи дуюм аст; ибора ба нашри Мадина мувофиқ аст',
    'tcrs.apFile': 'Пешниҳоди эътироз',
    'tcrs.apCancel': 'Бекор кардан',
    'tcrs.nAudience': 'Нигоҳ дошта шуд. Хонандагон ҳангоми омадан ба курс ҳаминро мебинанд.',
    'tcrs.nLanguage': 'Нигоҳ дошта шуд. Хонанда пеш аз кушодани курс ҳаминро мехонад.',
    'tcrs.nSubjects': 'Нигоҳ дошта шуд. Шумораи фанҳое, ки он дар зерашон ҷойгир аст: {count}',
    'tcrs.nCertOn':
      'Нигоҳ дошта шуд. Ба хонандагоне, ки ин нусхаро анҷом медиҳанд, шаҳодатнома додан мумкин аст.',
    'tcrs.nCertOff': 'Нигоҳ дошта шуд. Ин нусха дигар шаҳодатнома ваъда намедиҳад.',
    'tcrs.nSame': 'Чизе тағйир наёфт: он аллакай ҳамин тавр буд.',
    'tcrs.nAppeal':
      'Эътироз пешниҳод шуд. Қарорро шахси дигаре мебарорад, на бознигаре, ки онро рад кардааст.',
    'tcrs.eSignedOut': 'Аввал аз нав ворид шавед.',
    'tcrs.eNotYours': 'Инро танҳо муаллифи ҳамин курс карда метавонад. Чизе тағйир наёфт.',
    'tcrs.eGone': 'Он дигар вуҷуд надорад. Саҳифаро аз нав бор кунед.',
    'tcrs.eLocked':
      'Он нусхаро дигар дар ин ҷо тағйир додан мумкин нест, зеро он дигар сиёҳнавис нест. Чизе тағйир наёфт. Барои дидани ҳолати он саҳифаро аз нав бор кунед.',
    'tcrs.eAudience': 'Хонандагони хурдсол, калонсолон ё ҳардуро интихоб кунед.',
    'tcrs.eBand':
      'Яке аз синну соли интихобшуда синну соле нест, ки он шунавандагон дошта метавонанд. Интихоби онро бардоред ё тағйир диҳед, ки курс барои кист.',
    'tcrs.eLanguage':
      'Аз рӯйхат забонеро интихоб кунед. Агар забони интихобкардаи шумо аз рӯйхат рафта бошад, саҳифаро аз нав бор кунед.',
    'tcrs.eSubjects': 'Ақаллан як фанро интихоб кунед, вагарна курс ҳеҷ гоҳ ёфт намешавад.',
    'tcrs.eNoSubject':
      'Яке аз он фанҳо дигар дар феҳристи расмӣ нест. Саҳифаро аз нав бор кунед ва аз мавҷудаҳо интихоб кунед.',
    'tcrs.eDesign':
      'Номи тарҳеро, ки шаҳодатнома дар рӯяш чоп мешавад, на бештар аз {max} аломат нависед.',
    'tcrs.eHeld':
      'Касе аллакай аз ин нусха шаҳодатнома дорад, бинобар ин он наметавонад ваъдаи шаҳодатномаро қатъ кунад. Чизе тағйир наёфт.',
    'tcrs.eReason': 'Бигӯед, ки ба чӣ эътироз мекунед, на бештар аз {max} аломат.',
    'tcrs.eNotRejected':
      'Он қарор радкунӣ нест, бинобар ин чизе барои эътироз нест. Саҳифаро аз нав бор кунед.',
    'tcrs.eAppealed': 'Оид ба ин қарор аллакай эътирози кушода ҳаст.',
    'tcrs.eRefused': 'Ин сабт нашуд. Чизе тағйир наёфт.',
    'tcrs.eUnsure':
      'Ҳеҷ кас гуфта наметавонад, ки ин нигоҳ дошта шуд ё не. Саҳифаро аз нав бор кунед ва пеш аз бори дуюм иҷро кардан бинед, ки он чӣ нишон медиҳад.',
    'tcrs.toPublic': 'Дидани саҳифаи оммавӣ',
    'tcrs.toAssignments': 'Супоришҳо',
    'tcrs.toCohorts': 'Гурӯҳҳо',
    'tcrs.toLive': 'Дарсҳои мустақим',
    'tcrs.toReports': 'Ҳисоботҳо',
    'tcrs.back': 'Бозгашт ба курсҳои ман',
  },
  ky: {
    'tcrs.eyebrow': 'Окутуу',
    'tcrs.versions': 'Версиялардын саны: {count}',
    'tcrs.unread':
      'Бул курсту азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tcrs.versionsUnread':
      'Бул курстун версияларын азыр окуу мүмкүн болгон жок, ошондуктан андан эч нерсе көрсөтүлбөйт. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tcrs.noVersion':
      'Бул курстун азырынча версиясы жок, ошондуктан мазмунду сактай турган жери да жок.',
    'tcrs.noDraft':
      'Каралама версия жок. Аны түзүү — окуучулар азыр окуп жаткан нерсеге тийбестен өзгөртүү киргизүүнүн жолу.',
    'tcrs.rehearse': 'Бүт версияны машыгып көрүү',
    'tcrs.rehearseNote':
      'Ар бир сабак окуучу аны кандай жолуктурса, ошондой: эмне бош жана эмнеде ойнотула турган эч нерсе жок. Булар тоскоолдук эмес, эскертмелер; жөнөтүү дагы эле ушул баракта жасалат.',
    'tcrs.english':
      'Төмөндөгү окуу программасы, импорт, кыска тест караламалары жана баалоолор азырынча англис тилинде гана жазылган.',
    'tcrs.editorUnread':
      'Окуу программасын жана баалоолорду азыр окуу мүмкүн болгон жок, ошондуктан алар көрсөтүлбөйт. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tcrs.beforeTitle': 'Бул жарыяланганга чейин',
    'tcrs.beforeUnread':
      'Бул версияга жарыяланганга чейин эмне керек экенин азыр окуу мүмкүн болгон жок. Баракты кайра жүктөңүз.',
    'tcrs.version': 'Версия: {number}',
    'tcrs.saving': 'Сакталууда…',
    'tcrs.audTitle': 'Бул ким үчүн',
    'tcrs.audLede':
      'Курс кайсы текчеде турат жана андагы жаштар. Ар бир өзгөртүү сиздин атыңызга жазылат, ошондуктан «муну ким чечти?» деген суроонун жообу ар дайым бир адам болот.',
    'tcrs.audChild': 'Жаш окуучулар',
    'tcrs.audChildHint': '{max} жашка чейин. Жаш окуучулардын эшигинин артында көрүнөт.',
    'tcrs.audAdult': 'Чоңдор',
    'tcrs.audAdultHint': '{min} жаш жана андан улуу. Чоңдордун эшигинин артында көрүнөт.',
    'tcrs.audBoth': 'Экөө тең',
    'tcrs.audBothHint':
      'Экөөнүн каалаганына окутуу үчүн жазылган. Эки эшиктин тең артында көрүнөт.',
    'tcrs.audAges': 'Жаштар',
    'tcrs.audAllAges':
      'Эч нерсе белгиленбесе, бул аудитория уруксат берген бардык жаштар дегенди билдирет; бул суроо берилгенге чейин ар бир курстун мааниси ушундай болчу.',
    'tcrs.audSave': 'Ким үчүн экенин сактоо',
    'tcrs.lngTitle': 'Кайсы тилде окутулат',
    'tcrs.lngLede':
      'Бүт курс үчүн бир тил. Ал курстун барагында жана каталогдун чыпкасында көрүнөт. Ал эч нерсени которбойт: курс сиз окуткан тилде калат.',
    'tcrs.lngField': 'Тил',
    'tcrs.lngRtl':
      'Бул жазуу оңдон солго окулат. Аталыштар жана сүрөттөмөлөр тексттин өзүнө жараша жайгаштырылат, ошондуктан сиз эч нерсе өзгөртпөсөңүз да туура багытта көрүнөт.',
    'tcrs.lngSave': 'Тилди сактоо',
    'tcrs.lngUnread':
      'Тилдердин тизмесин азыр окуу мүмкүн болгон жок, ошондуктан тилди бул жерден өзгөртүүгө болбойт. Баракты кайра жүктөңүз.',
    'tcrs.subTitle': 'Предметтер',
    'tcrs.subLede':
      'Окуучулар курсту ушинтип табышат. Жок дегенде бирөөнү тандаңыз: предмети жок курс эч бир предметтин астында көрүнбөйт.',
    'tcrs.subGroup': 'Бөлүмчөлөр',
    'tcrs.subSave': 'Предметтерди сактоо',
    'tcrs.subFixed':
      'Алар бекитилген, анткени бул версия эми каралама эмес. Ал жайгаштырылган предметтердин саны: {count}',
    'tcrs.subFixedNone':
      'Бул версиянын предмети жок жана ал эми каралама эмес, ошондуктан аны эч бир предметтин астына жайгаштырууга болбойт. Муну оңдоонун жолу — жаңы версия.',
    'tcrs.subUnread': 'Предметтерди азыр окуу мүмкүн болгон жок. Баракты кайра жүктөңүз.',
    'tcrs.certTitle': 'Муну бүтүрүү эмнени билдирет',
    'tcrs.certLede':
      'Сертификат — аты аталган окуучунун ушул курстун ушул версиясын бүтүргөнү тууралуу жазуу. Аны кызматкерлер бир жолу беришет, кийин аны оңдоого болбойт жана номерин билген ар бир адам аны системага кирбестен текшере алат.',
    'tcrs.certBox': 'Бул версияны бүтүргөн окуучулар сертификат алышат',
    'tcrs.certDesign': 'Ал басыла турган дизайн',
    'tcrs.certDesignHint':
      'Сертификат менен бирге сакталуучу аталыш. Ал кайсы дизайн колдонулганын айтат, ошондо дизайн кийин өзгөрсө да, мурда берилген сертификаттар кайра жазылбайт.',
    'tcrs.certPublished':
      'Бул версия жарыяланган жана тоңдурулган. Курс убада кылган нерсени өзгөртүүнүн жолу — жаңы версия.',
    'tcrs.certInReview':
      'Бул версия рецензияга жөнөтүлгөн. Ал убада кылган нерсе рецензияланып жаткан нерсенин бир бөлүгү.',
    'tcrs.certRetired':
      'Бул версия колдонуудан чыгарылган. Ал убада кылган нерсени өзгөртүүгө болбойт.',
    'tcrs.certSave': 'Убада кылынган нерсени сактоо',
    'tcrs.certUnread':
      'Бул версия эмнени убада кыларын азыр окуу мүмкүн болгон жок. Баракты кайра жүктөңүз.',
    'tcrs.rejTitle': 'Четке кагылган версиялар',
    'tcrs.rejLede':
      'Четке кагуу акыркы чечим эмес. Эгер рецензия бир нерсени байкабай калса, ага апелляция бериңиз: чечимди аны четке каккан рецензенттен башка адам чыгарат.',
    'tcrs.rejUnread':
      'Кайсы бир версия четке кагылганын азыр окуу мүмкүн болгон жок. Баракты кайра жүктөңүз.',
    'tcrs.rejNoNumber': 'Номери жазылбаган версия',
    'tcrs.rejScope': 'Рецензиянын түрү: {scope}',
    'tcrs.scopeTechnical': 'Техникалык',
    'tcrs.scopeScholarly': 'Илимий',
    'tcrs.rejOn': 'Чечимдин күнү: {day}',
    'tcrs.rejWhy': 'Рецензент жазганы: {reason}',
    'tcrs.rejAppealed': 'Апелляция берилди жана чечим күтүп жатат.',
    'tcrs.apOpen': 'Бул четке кагууга апелляция берүү',
    'tcrs.apTitle': 'Четке кагууга апелляция',
    'tcrs.apLede':
      'Рецензия эмнени байкабай калганын айтыңыз. Чечимди аны четке каккан рецензенттен башка адам чыгарат: эч ким өз чечимине өзү сот болбойт.',
    'tcrs.apField': 'Эмнеге апелляция берип жатасыз?',
    'tcrs.apExample': 'Цитата экинчи шилтемеде; тексти Мадина басылмасына дал келет',
    'tcrs.apFile': 'Апелляцияны берүү',
    'tcrs.apCancel': 'Жокко чыгаруу',
    'tcrs.nAudience': 'Сакталды. Окуучулар курска келгенде ушуну көрүшөт.',
    'tcrs.nLanguage': 'Сакталды. Окуучу курсту ачардан мурда ушуну окуйт.',
    'tcrs.nSubjects': 'Сакталды. Ал жайгаштырылган предметтердин саны: {count}',
    'tcrs.nCertOn': 'Сакталды. Бул версияны бүтүргөн окуучуларга сертификат берилиши мүмкүн.',
    'tcrs.nCertOff': 'Сакталды. Бул версия эми сертификат убада кылбайт.',
    'tcrs.nSame': 'Эч нерсе өзгөргөн жок: ал мурдатан эле ушундай болчу.',
    'tcrs.nAppeal': 'Апелляция берилди. Чечимди аны четке каккан рецензенттен башка адам чыгарат.',
    'tcrs.eSignedOut': 'Адегенде кайра кириңиз.',
    'tcrs.eNotYours': 'Муну ушул курстун автору гана жасай алат. Эч нерсе өзгөргөн жок.',
    'tcrs.eGone': 'Ал эми жок. Баракты кайра жүктөңүз.',
    'tcrs.eLocked':
      'Ал версияны эми бул жерден өзгөртүүгө болбойт, анткени ал эми каралама эмес. Эч нерсе өзгөргөн жок. Анын кандай абалда экенин көрүү үчүн баракты кайра жүктөңүз.',
    'tcrs.eAudience': 'Жаш окуучуларды, чоңдорду же экөөнү тең тандаңыз.',
    'tcrs.eBand':
      'Белгиленген жаштардын бири ал аудиторияда боло турган жаш эмес. Белгини алып салыңыз же курс ким үчүн экенин өзгөртүңүз.',
    'tcrs.eLanguage':
      'Тизмеден тилди тандаңыз. Эгер сиз тандаган тил тизмеден чыгып калса, баракты кайра жүктөңүз.',
    'tcrs.eSubjects':
      'Жок дегенде бир предметти тандаңыз, антпесе курсту эч качан табуу мүмкүн болбойт.',
    'tcrs.eNoSubject':
      'Ал предметтердин бири эми реестрде жок. Баракты кайра жүктөп, барларынын ичинен тандаңыз.',
    'tcrs.eDesign':
      'Сертификат басыла турган дизайндын аталышын эң көп дегенде {max} белги менен жазыңыз.',
    'tcrs.eHeld':
      'Кимдир бирөөдө бул версиядан сертификат мурдатан эле бар, ошондуктан ал сертификат убада кылууну токтото албайт. Эч нерсе өзгөргөн жок.',
    'tcrs.eReason': 'Эмнеге апелляция берип жатканыңызды эң көп дегенде {max} белги менен айтыңыз.',
    'tcrs.eNotRejected':
      'Ал чечим четке кагуу эмес, ошондуктан апелляция бере турган эч нерсе жок. Баракты кайра жүктөңүз.',
    'tcrs.eAppealed': 'Бул чечим боюнча апелляция мурдатан эле ачык.',
    'tcrs.eRefused': 'Бул жазылган жок. Эч нерсе өзгөргөн жок.',
    'tcrs.eUnsure':
      'Мунун сакталганын же сакталбаганын эч ким айта албайт. Баракты кайра жүктөп, экинчи жолу жасаардан мурда анын эмнени көрсөтүп турганын караңыз.',
    'tcrs.toPublic': 'Жалпыга ачык баракты көрүү',
    'tcrs.toAssignments': 'Тапшырмалар',
    'tcrs.toCohorts': 'Топтор',
    'tcrs.toLive': 'Түз сабактар',
    'tcrs.toReports': 'Отчёттор',
    'tcrs.back': 'Курстарыма кайтуу',
  },
  tk: {
    'tcrs.eyebrow': 'Okatmak',
    'tcrs.versions': 'Wersiýalaryň sany: {count}',
    'tcrs.unread': 'Bu kursy häzir okap bolmady. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tcrs.versionsUnread':
      'Bu kursuň wersiýalaryny häzir okap bolmady, şonuň üçin ondan hiç zat görkezilmeýär. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tcrs.noVersion': 'Bu kursuň entek wersiýasy ýok, şonuň üçin mazmuny saklara ýeri hem ýok.',
    'tcrs.noDraft':
      'Garalama wersiýa ýok. Ony döretmek okuwçylaryň häzir okaýan zadyna degmän üýtgeşme girizmegiň ýoludyr.',
    'tcrs.rehearse': 'Tutuş wersiýany türgenleşip görmek',
    'tcrs.rehearseNote':
      'Her sapak, okuwçynyň ony nähili görşi ýaly: näme boş we nämede oýnadyljak zat ýok. Bular böwet däl-de, bellikdir; ibermek henizem şu sahypada edilýär.',
    'tcrs.english':
      'Aşakdaky okuw meýilnamasy, import, gysga synag garalamalary we bahalandyrmalar entek diňe iňlis dilinde ýazylan.',
    'tcrs.editorUnread':
      'Okuw meýilnamasyny we bahalandyrmalary häzir okap bolmady, şonuň üçin olar görkezilmeýär. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tcrs.beforeTitle': 'Bu çap edilmezden öň',
    'tcrs.beforeUnread':
      'Bu wersiýa çap edilmezden öň näme gerekdigini häzir okap bolmady. Sahypany täzeden ýükläň.',
    'tcrs.version': 'Wersiýa: {number}',
    'tcrs.saving': 'Saklanýar…',
    'tcrs.audTitle': 'Bu kim üçin',
    'tcrs.audLede':
      'Kursuň haýsy tekjede durýandygy we ondaky ýaşlar. Her üýtgeşme siziň adyňyza ýazylýar, şonuň üçin “muny kim çözdi?” diýen soragyň jogaby hemişe bir adamdyr.',
    'tcrs.audChild': 'Ýaş okuwçylar',
    'tcrs.audChildHint': '{max} ýaşdan kiçi. Ýaş okuwçylaryň gapysynyň aňyrsynda görünýär.',
    'tcrs.audAdult': 'Ulular',
    'tcrs.audAdultHint': '{min} ýaş we ondan uly. Ulularyň gapysynyň aňyrsynda görünýär.',
    'tcrs.audBoth': 'Ikisi hem',
    'tcrs.audBothHint':
      'Ikisiniň islendigine okatmak üçin ýazylan. Iki gapynyň hem aňyrsynda görünýär.',
    'tcrs.audAges': 'Ýaşlar',
    'tcrs.audAllAges':
      'Hiç zat bellenmese, bu diňleýjileriň rugsat berýän ähli ýaşlary diýmekdir; bu sorag berilmezden öň her kursuň manysy şeýledi.',
    'tcrs.audSave': 'Kim üçindigini saklamak',
    'tcrs.lngTitle': 'Haýsy dilde okadylýar',
    'tcrs.lngLede':
      'Tutuş kurs üçin bir dil. Ol kursuň sahypasynda we katalogyň süzgüjinde görünýär. Ol hiç zady terjime etmeýär: kurs siziň okadýan diliňizde galýar.',
    'tcrs.lngField': 'Dil',
    'tcrs.lngRtl':
      'Bu ýazuw sagdan çepe okalýar. Sözbaşylar we beýanlar tekstiň özüne görä ýerleşdirilýär, şonuň üçin siz hiç zat üýtgetmeseňiz hem dogry ugurda görünýär.',
    'tcrs.lngSave': 'Dili saklamak',
    'tcrs.lngUnread':
      'Dilleriň sanawyny häzir okap bolmady, şonuň üçin dili şu ýerde üýtgedip bolmaýar. Sahypany täzeden ýükläň.',
    'tcrs.subTitle': 'Dersler',
    'tcrs.subLede':
      'Okuwçylar kursy şeýdip tapýar. Iň bolmanda birini saýlaň: dersi ýok kurs hiç bir dersiň aşagynda görünmeýär.',
    'tcrs.subGroup': 'Bölümçeler',
    'tcrs.subSave': 'Dersleri saklamak',
    'tcrs.subFixed':
      'Bular üýtgewsiz, sebäbi bu wersiýa indi garalama däl. Onuň ýerleşdirilen dersleriniň sany: {count}',
    'tcrs.subFixedNone':
      'Bu wersiýanyň dersi ýok we ol indi garalama däl, şonuň üçin ony hiç bir dersiň aşagyna ýerleşdirip bolmaýar. Muny düzetmegiň ýoly täze wersiýadyr.',
    'tcrs.subUnread': 'Dersleri häzir okap bolmady. Sahypany täzeden ýükläň.',
    'tcrs.certTitle': 'Muny tamamlamak nämäni aňladýar',
    'tcrs.certLede':
      'Şahadatnama ady görkezilen okuwçynyň şu kursuň şu wersiýasyny tamamlandygy baradaky ýazgydyr. Ony işgärler bir gezek berýär, soň ony redaktirläp bolmaýar we belgisini bilýän her kim ony ulgama girmezden barlap bilýär.',
    'tcrs.certBox': 'Bu wersiýany tamamlan okuwçylar şahadatnama alýar',
    'tcrs.certDesign': 'Onuň çap edilýän dizaýny',
    'tcrs.certDesignHint':
      'Şahadatnama bilen bile saklanýan at. Ol haýsy dizaýnyň ulanylandygyny aýdýar, şeýdip dizaýn soň üýtgese-de, öň berlen şahadatnamalar täzeden ýazylmaýar.',
    'tcrs.certPublished':
      'Bu wersiýa çap edilen we doňdurylan. Kursuň wada berýän zadyny üýtgetmegiň ýoly täze wersiýadyr.',
    'tcrs.certInReview':
      'Bu wersiýa syna iberilen. Onuň wada berýän zady syn edilýän zadyň bir bölegidir.',
    'tcrs.certRetired': 'Bu wersiýa ulanyşdan aýrylan. Onuň wada berýän zadyny üýtgedip bolmaýar.',
    'tcrs.certSave': 'Wada berilýän zady saklamak',
    'tcrs.certUnread':
      'Bu wersiýanyň näme wada berýändigini häzir okap bolmady. Sahypany täzeden ýükläň.',
    'tcrs.rejTitle': 'Makullanmadyk wersiýalar',
    'tcrs.rejLede':
      'Makullanmazlyk gutarnykly däl. Eger syn bir zady gözden sypdyran bolsa, oňa şikaýat ediň: karary ony makullamadyk synçydan başga biri çykarar.',
    'tcrs.rejUnread':
      'Haýsydyr bir wersiýanyň makullanmandygyny häzir okap bolmady. Sahypany täzeden ýükläň.',
    'tcrs.rejNoNumber': 'Belgisi ýazylmadyk wersiýa',
    'tcrs.rejScope': 'Synyň görnüşi: {scope}',
    'tcrs.scopeTechnical': 'Tehniki',
    'tcrs.scopeScholarly': 'Ylmy',
    'tcrs.rejOn': 'Kararyň senesi: {day}',
    'tcrs.rejWhy': 'Synçynyň ýazany: {reason}',
    'tcrs.rejAppealed': 'Şikaýat berildi we karara garaşýar.',
    'tcrs.apOpen': 'Bu makullanmazlyga şikaýat etmek',
    'tcrs.apTitle': 'Makullanmazlyga şikaýat',
    'tcrs.apLede':
      'Synyň nämäni gözden sypdyrandygyny aýdyň. Karary ony makullamadyk synçydan başga biri çykarar: hiç kim öz karary barada höküm çykarmaýar.',
    'tcrs.apField': 'Nämä şikaýat edýärsiňiz?',
    'tcrs.apExample': 'Sitata ikinji çykgytda; sözleri Medine neşirine gabat gelýär',
    'tcrs.apFile': 'Şikaýaty bermek',
    'tcrs.apCancel': 'Ýatyrmak',
    'tcrs.nAudience': 'Saklandy. Okuwçylar kursa gelenlerinde şuny görýärler.',
    'tcrs.nLanguage': 'Saklandy. Okuwçy kursy açmazdan öň şuny okaýar.',
    'tcrs.nSubjects': 'Saklandy. Onuň ýerleşdirilen dersleriniň sany: {count}',
    'tcrs.nCertOn': 'Saklandy. Bu wersiýany tamamlan okuwçylara şahadatnama berlip bilner.',
    'tcrs.nCertOff': 'Saklandy. Bu wersiýa indi şahadatnama wada bermeýär.',
    'tcrs.nSame': 'Hiç zat üýtgemedi: ol öňden hem şeýledi.',
    'tcrs.nAppeal': 'Şikaýat berildi. Karary ony makullamadyk synçydan başga biri çykarar.',
    'tcrs.eSignedOut': 'Ilki täzeden giriň.',
    'tcrs.eNotYours': 'Muny diňe şu kursuň awtory edip biler. Hiç zat üýtgemedi.',
    'tcrs.eGone': 'Ol indi ýok. Sahypany täzeden ýükläň.',
    'tcrs.eLocked':
      'Şol wersiýany indi şu ýerde üýtgedip bolmaýar, sebäbi ol indi garalama däl. Hiç zat üýtgemedi. Onuň nähili ýagdaýdadygyny görmek üçin sahypany täzeden ýükläň.',
    'tcrs.eAudience': 'Ýaş okuwçylary, ululary ýa-da ikisini hem saýlaň.',
    'tcrs.eBand':
      'Bellenen ýaşlaryň biri şol diňleýjileriň bolup biljek ýaşy däl. Belligini aýryň ýa-da kursuň kim üçindigini üýtgediň.',
    'tcrs.eLanguage':
      'Sanawdan bir dil saýlaň. Eger saýlan diliňiz sanawdan çykan bolsa, sahypany täzeden ýükläň.',
    'tcrs.eSubjects': 'Iň bolmanda bir ders saýlaň, ýogsam kursy hiç haçan tapyp bolmaz.',
    'tcrs.eNoSubject':
      'Şol dersleriň biri indi sanawnamada ýok. Sahypany täzeden ýükläň we bar bolanlardan saýlaň.',
    'tcrs.eDesign': 'Şahadatnamanyň çap edilýän dizaýnynyň adyny iň köp {max} nyşan bilen ýazyň.',
    'tcrs.eHeld':
      'Kimdir birinde bu wersiýadan şahadatnama eýýäm bar, şonuň üçin ol şahadatnama wada bermegi bes edip bilmeýär. Hiç zat üýtgemedi.',
    'tcrs.eReason': 'Nämä şikaýat edýändigiňizi iň köp {max} nyşan bilen aýdyň.',
    'tcrs.eNotRejected':
      'Şol karar makullanmazlyk däl, şonuň üçin şikaýat etjek zat ýok. Sahypany täzeden ýükläň.',
    'tcrs.eAppealed': 'Bu karar barada şikaýat eýýäm açyk.',
    'tcrs.eRefused': 'Bu ýazylmady. Hiç zat üýtgemedi.',
    'tcrs.eUnsure':
      'Munuň saklanandygyny ýa-da saklanmandygyny hiç kim aýdyp bilmez. Sahypany täzeden ýükläň we ikinji gezek etmezden öň onuň näme görkezýändigine serediň.',
    'tcrs.toPublic': 'Köpçülige açyk sahypany görmek',
    'tcrs.toAssignments': 'Ýumuşlar',
    'tcrs.toCohorts': 'Toparlar',
    'tcrs.toLive': 'Göni sapaklar',
    'tcrs.toReports': 'Hasabatlar',
    'tcrs.back': 'Kurslaryma dolanmak',
  },
  ta: {
    'tcrs.eyebrow': 'கற்பித்தல்',
    'tcrs.versions': 'பதிப்புகளின் எண்ணிக்கை: {count}',
    'tcrs.unread':
      'இந்தப் பாடநெறியை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.versionsUnread':
      'இந்தப் பாடநெறியின் பதிப்புகளை இப்போது படிக்க முடியவில்லை, எனவே அதிலிருந்து எதுவும் காட்டப்படவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.noVersion':
      'இந்தப் பாடநெறிக்கு இன்னும் பதிப்பு இல்லை, எனவே உள்ளடக்கத்தை வைக்க இடம் இல்லை.',
    'tcrs.noDraft':
      'வரைவுப் பதிப்பு இல்லை. ஒன்றை உருவாக்குவதே, கற்பவர்கள் இப்போது படித்துக்கொண்டிருப்பதைத் தொடாமல் மாற்றங்கள் செய்யும் வழி.',
    'tcrs.rehearse': 'முழுப் பதிப்பையும் ஒத்திகை பாருங்கள்',
    'tcrs.rehearseNote':
      'ஒவ்வொரு பாடமும், கற்பவர் அதைக் காணும் விதத்தில்: எது காலியாக உள்ளது, எதில் இயக்க எதுவும் இல்லை. இவை குறிப்புகளே, தடை அல்ல; சமர்ப்பித்தல் இன்னும் இந்தப் பக்கத்திலேயே நடக்கும்.',
    'tcrs.english':
      'கீழே உள்ள பாடத்திட்டம், இறக்குமதி, வினாடி வினா வரைவுகள், மதிப்பீடுகள் ஆகியவை இன்னும் ஆங்கிலத்தில் மட்டுமே எழுதப்பட்டுள்ளன.',
    'tcrs.editorUnread':
      'பாடத்திட்டத்தையும் மதிப்பீடுகளையும் இப்போது படிக்க முடியவில்லை, எனவே அவை காட்டப்படவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.beforeTitle': 'இது வெளியிடப்படும் முன்',
    'tcrs.beforeUnread':
      'வெளியிடப்படும் முன் இந்தப் பதிப்புக்கு என்ன தேவை என்பதை இப்போது படிக்க முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.version': 'பதிப்பு: {number}',
    'tcrs.saving': 'சேமிக்கப்படுகிறது…',
    'tcrs.audTitle': 'இது யாருக்கானது',
    'tcrs.audLede':
      'பாடநெறி எந்த அலமாரியில் நிற்கிறது, அதற்குள் உள்ள வயதுகள். ஒவ்வொரு மாற்றமும் உங்கள் பெயரில் பதிவாகிறது, எனவே “இதை யார் முடிவு செய்தார்?” என்பதற்கான பதில் எப்போதும் ஒரு நபரே.',
    'tcrs.audChild': 'இளம் கற்பவர்கள்',
    'tcrs.audChildHint': '{max} வயதுக்குக் கீழ். இளம் கற்பவர்களின் கதவுக்குப் பின்னால் தோன்றும்.',
    'tcrs.audAdult': 'பெரியவர்கள்',
    'tcrs.audAdultHint': '{min} வயதும் அதற்கு மேலும். பெரியவர்களின் கதவுக்குப் பின்னால் தோன்றும்.',
    'tcrs.audBoth': 'இரண்டும்',
    'tcrs.audBothHint':
      'இருவரில் யாருக்கும் கற்பிக்க எழுதப்பட்டது. இரண்டு கதவுகளுக்குப் பின்னாலும் தோன்றும்.',
    'tcrs.audAges': 'வயதுகள்',
    'tcrs.audAllAges':
      'எதையும் தேர்வு செய்யாமல் இருப்பது இந்தப் பார்வையாளர் பிரிவு அனுமதிக்கும் எல்லா வயதுகளையும் குறிக்கும்; இந்தக் கேள்வி கேட்கப்படும் முன் ஒவ்வொரு பாடநெறியும் அதையே குறித்தது.',
    'tcrs.audSave': 'இது யாருக்கானது என்பதைச் சேமி',
    'tcrs.lngTitle': 'எந்த மொழியில் கற்பிக்கப்படுகிறது',
    'tcrs.lngLede':
      'முழுப் பாடநெறிக்கும் ஒரே மொழி. அது பாடநெறிப் பக்கத்திலும் பாடநெறிப் பட்டியலின் வடிகட்டியிலும் தோன்றும். அது எதையும் மொழிபெயர்ப்பதில்லை: நீங்கள் கற்பிக்கும் மொழியிலேயே பாடநெறி இருக்கும்.',
    'tcrs.lngField': 'மொழி',
    'tcrs.lngRtl':
      'இந்த எழுத்துமுறை வலமிருந்து இடமாகப் படிக்கப்படுகிறது. தலைப்புகளும் விளக்கங்களும் உரையையே பின்பற்றி அமைக்கப்படுகின்றன, எனவே நீங்கள் எதையும் மாற்றாமலேயே அவை சரியான திசையில் காட்டப்படும்.',
    'tcrs.lngSave': 'மொழியைச் சேமி',
    'tcrs.lngUnread':
      'மொழிகளின் பட்டியலை இப்போது படிக்க முடியவில்லை, எனவே இங்கே மொழியை மாற்ற முடியாது. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.subTitle': 'பாடப் பிரிவுகள்',
    'tcrs.subLede':
      'கற்பவர்கள் பாடநெறியை இப்படித்தான் கண்டுபிடிக்கிறார்கள். குறைந்தது ஒன்றைத் தேர்ந்தெடுங்கள்: பாடப் பிரிவு இல்லாத பாடநெறி எந்தப் பிரிவின் கீழும் தோன்றாது.',
    'tcrs.subGroup': 'உட்பிரிவுகள்',
    'tcrs.subSave': 'பாடப் பிரிவுகளைச் சேமி',
    'tcrs.subFixed':
      'இவை நிலையானவை, ஏனெனில் இந்தப் பதிப்பு இனி வரைவு அல்ல. இது வைக்கப்பட்டுள்ள பாடப் பிரிவுகளின் எண்ணிக்கை: {count}',
    'tcrs.subFixedNone':
      'இந்தப் பதிப்புக்குப் பாடப் பிரிவு இல்லை, இது இனி வரைவும் அல்ல, எனவே இதை எந்தப் பிரிவின் கீழும் வைக்க முடியாது. இதைச் சரிசெய்யும் வழி புதிய பதிப்பே.',
    'tcrs.subUnread': 'பாடப் பிரிவுகளை இப்போது படிக்க முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.certTitle': 'இதை முடிப்பது எதைக் குறிக்கிறது',
    'tcrs.certLede':
      'சான்றிதழ் என்பது பெயர் குறிப்பிடப்பட்ட கற்பவர் இந்தப் பாடநெறியின் இந்தப் பதிப்பை முடித்தார் என்பதற்கான பதிவு. அதைப் பணியாளர்கள் ஒரு முறை வழங்குகிறார்கள், பின்னர் அதைத் திருத்த முடியாது, அதன் எண்ணை வைத்திருக்கும் எவரும் உள்நுழையாமலேயே அதைச் சரிபார்க்கலாம்.',
    'tcrs.certBox': 'இந்தப் பதிப்பை முடிக்கும் கற்பவர்கள் சான்றிதழ் பெறுவார்கள்',
    'tcrs.certDesign': 'அது அச்சிடப்படும் வடிவமைப்பு',
    'tcrs.certDesignHint':
      'சான்றிதழுடன் வைக்கப்படும் ஒரு பெயர். எந்த வடிவமைப்பு பயன்படுத்தப்பட்டது என்பதை அது சொல்கிறது, எனவே பின்னர் வடிவமைப்பு மாறினாலும் ஏற்கெனவே வழங்கப்பட்ட சான்றிதழ்கள் மீண்டும் எழுதப்படாது.',
    'tcrs.certPublished':
      'இந்தப் பதிப்பு வெளியிடப்பட்டு உறைநிலையில் உள்ளது. ஒரு பாடநெறி வாக்களிப்பதை மாற்றும் வழி புதிய பதிப்பே.',
    'tcrs.certInReview':
      'இந்தப் பதிப்பு மதிப்பாய்வுக்கு அனுப்பப்பட்டுள்ளது. அது வாக்களிப்பது மதிப்பாய்வு செய்யப்படுவதன் ஒரு பகுதி.',
    'tcrs.certRetired': 'இந்தப் பதிப்பு ஓய்வுபெற்றது. அது வாக்களிப்பதை மாற்ற முடியாது.',
    'tcrs.certSave': 'அது வாக்களிப்பதைச் சேமி',
    'tcrs.certUnread':
      'இந்தப் பதிப்பு என்ன வாக்களிக்கிறது என்பதை இப்போது படிக்க முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.rejTitle': 'நிராகரிக்கப்பட்ட பதிப்புகள்',
    'tcrs.rejLede':
      'நிராகரிப்பு இறுதியானது அல்ல. மதிப்பாய்வு எதையாவது தவறவிட்டிருந்தால் அதற்கு மேல்முறையீடு செய்யுங்கள்: அதை நிராகரித்த மதிப்பாய்வாளர் அல்லாத வேறொருவர் முடிவு செய்வார்.',
    'tcrs.rejUnread':
      'ஏதேனும் பதிப்பு நிராகரிக்கப்பட்டதா என்பதை இப்போது படிக்க முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.rejNoNumber': 'எண் பதிவாகாத ஒரு பதிப்பு',
    'tcrs.rejScope': 'மதிப்பாய்வின் வகை: {scope}',
    'tcrs.scopeTechnical': 'தொழில்நுட்பம்',
    'tcrs.scopeScholarly': 'மார்க்க அறிவு',
    'tcrs.rejOn': 'முடிவு செய்யப்பட்ட நாள்: {day}',
    'tcrs.rejWhy': 'மதிப்பாய்வாளர் எழுதியது: {reason}',
    'tcrs.rejAppealed': 'மேல்முறையீடு தாக்கல் செய்யப்பட்டு முடிவுக்காகக் காத்திருக்கிறது.',
    'tcrs.apOpen': 'இந்த நிராகரிப்புக்கு மேல்முறையீடு செய்',
    'tcrs.apTitle': 'நிராகரிப்புக்கு எதிரான மேல்முறையீடு',
    'tcrs.apLede':
      'மதிப்பாய்வு எதைத் தவறவிட்டது என்று சொல்லுங்கள். அதை நிராகரித்த மதிப்பாய்வாளர் அல்லாத வேறொருவர் முடிவு செய்வார்: தம் சொந்த முடிவின் மீது யாரும் தீர்ப்பளிப்பதில்லை.',
    'tcrs.apField': 'எதற்கு மேல்முறையீடு செய்கிறீர்கள்?',
    'tcrs.apExample':
      'மேற்கோள் இரண்டாவது அடிக்குறிப்பில் உள்ளது; சொற்கள் மதீனா பதிப்புடன் பொருந்துகின்றன',
    'tcrs.apFile': 'மேல்முறையீட்டைத் தாக்கல் செய்',
    'tcrs.apCancel': 'ரத்து செய்',
    'tcrs.nAudience': 'சேமிக்கப்பட்டது. கற்பவர்கள் பாடநெறிக்கு வரும்போது இதையே பார்க்கிறார்கள்.',
    'tcrs.nLanguage': 'சேமிக்கப்பட்டது. கற்பவர் பாடநெறியைத் திறக்கும் முன் இதையே படிக்கிறார்.',
    'tcrs.nSubjects': 'சேமிக்கப்பட்டது. இது வைக்கப்பட்டுள்ள பாடப் பிரிவுகளின் எண்ணிக்கை: {count}',
    'tcrs.nCertOn':
      'சேமிக்கப்பட்டது. இந்தப் பதிப்பை முடிக்கும் கற்பவர்களுக்குச் சான்றிதழ் வழங்கப்படலாம்.',
    'tcrs.nCertOff': 'சேமிக்கப்பட்டது. இந்தப் பதிப்பு இனி சான்றிதழை வாக்களிக்காது.',
    'tcrs.nSame': 'எதுவும் மாறவில்லை: அது ஏற்கெனவே இதையே சொன்னது.',
    'tcrs.nAppeal':
      'மேல்முறையீடு தாக்கல் செய்யப்பட்டது. அதை நிராகரித்த மதிப்பாய்வாளர் அல்லாத வேறொருவர் முடிவு செய்வார்.',
    'tcrs.eSignedOut': 'முதலில் மீண்டும் உள்நுழையுங்கள்.',
    'tcrs.eNotYours':
      'இந்தப் பாடநெறியின் ஆசிரியர் மட்டுமே அதைச் செய்ய முடியும். எதுவும் மாற்றப்படவில்லை.',
    'tcrs.eGone': 'அது இப்போது இல்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.eLocked':
      'அந்தப் பதிப்பை இனி இங்கே மாற்ற முடியாது, ஏனெனில் அது இனி வரைவு அல்ல. எதுவும் மாற்றப்படவில்லை. அது எந்த நிலையில் உள்ளது என்று பார்க்கப் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.eAudience': 'இளம் கற்பவர்கள், பெரியவர்கள் அல்லது இரண்டையும் தேர்ந்தெடுங்கள்.',
    'tcrs.eBand':
      'தேர்வு செய்யப்பட்ட வயதுகளில் ஒன்று அந்தப் பார்வையாளர் பிரிவுக்கு இருக்க முடியாதது. அதன் தேர்வை நீக்குங்கள், அல்லது பாடநெறி யாருக்கானது என்பதை மாற்றுங்கள்.',
    'tcrs.eLanguage':
      'பட்டியலிலிருந்து ஒரு மொழியைத் தேர்ந்தெடுங்கள். நீங்கள் தேர்ந்தெடுத்த மொழி பட்டியலிலிருந்து நீங்கியிருந்தால் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.eSubjects':
      'குறைந்தது ஒரு பாடப் பிரிவைத் தேர்ந்தெடுங்கள், இல்லையெனில் பாடநெறியை ஒருபோதும் கண்டுபிடிக்க முடியாது.',
    'tcrs.eNoSubject':
      'அந்தப் பாடப் பிரிவுகளில் ஒன்று இனி பதிவேட்டில் இல்லை. பக்கத்தை மீண்டும் ஏற்றி, அங்கு உள்ளவற்றிலிருந்து தேர்ந்தெடுங்கள்.',
    'tcrs.eDesign':
      'சான்றிதழ் அச்சிடப்படும் வடிவமைப்பின் பெயரை அதிகபட்சம் {max} எழுத்துகளில் குறிப்பிடுங்கள்.',
    'tcrs.eHeld':
      'யாரோ ஒருவர் ஏற்கெனவே இந்தப் பதிப்பின் சான்றிதழை வைத்திருக்கிறார், எனவே அது சான்றிதழை வாக்களிப்பதை நிறுத்த முடியாது. எதுவும் மாற்றப்படவில்லை.',
    'tcrs.eReason':
      'எதற்கு மேல்முறையீடு செய்கிறீர்கள் என்பதை அதிகபட்சம் {max} எழுத்துகளில் சொல்லுங்கள்.',
    'tcrs.eNotRejected':
      'அந்த முடிவு நிராகரிப்பு அல்ல, எனவே மேல்முறையீடு செய்ய எதுவும் இல்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcrs.eAppealed': 'இந்த முடிவின் மீது ஒரு மேல்முறையீடு ஏற்கெனவே திறந்துள்ளது.',
    'tcrs.eRefused': 'அது பதிவாகவில்லை. எதுவும் மாற்றப்படவில்லை.',
    'tcrs.eUnsure':
      'அது சேமிக்கப்பட்டதா என்று யாராலும் சொல்ல முடியாது. பக்கத்தை மீண்டும் ஏற்றி, இரண்டாவது முறை செய்யும் முன் அது என்ன காட்டுகிறது என்று பாருங்கள்.',
    'tcrs.toPublic': 'பொதுப் பக்கத்தைப் பார்',
    'tcrs.toAssignments': 'ஒப்படைப்புகள்',
    'tcrs.toCohorts': 'குழுக்கள்',
    'tcrs.toLive': 'நேரலை வகுப்புகள்',
    'tcrs.toReports': 'அறிக்கைகள்',
    'tcrs.back': 'என் பாடநெறிகளுக்குத் திரும்பு',
  },
  ne: {
    'tcrs.eyebrow': 'शिक्षण',
    'tcrs.versions': 'संस्करणहरूको सङ्ख्या: {count}',
    'tcrs.unread': 'यो कोर्स अहिले पढ्न सकिएन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.versionsUnread':
      'यस कोर्सका संस्करणहरू अहिले पढ्न सकिएन, त्यसैले यसको केही पनि देखाइएको छैन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.noVersion': 'यस कोर्सको अझै कुनै संस्करण छैन, त्यसैले सामग्री राख्ने ठाउँ पनि छैन।',
    'tcrs.noDraft':
      'कुनै मस्यौदा संस्करण छैन। एउटा बनाउनु नै सिकारुहरूले अहिले पढिरहेको कुरा नछोई परिवर्तन गर्ने तरिका हो।',
    'tcrs.rehearse': 'पूरै संस्करणको पूर्वाभ्यास गर्नुहोस्',
    'tcrs.rehearseNote':
      'हरेक पाठ, सिकारुले जसरी भेट्छन् त्यसरी नै: के खाली छ, र केमा बजाउने कुरा केही छैन। यी टिप्पणी हुन्, अवरोध होइनन्; पेस गर्ने काम अझै यही पृष्ठबाट हुन्छ।',
    'tcrs.english':
      'तलका पाठ्यक्रम, आयात, क्विजका मस्यौदा र मूल्याङ्कनहरू अझै अङ्ग्रेजीमा मात्र लेखिएका छन्।',
    'tcrs.editorUnread':
      'पाठ्यक्रम र मूल्याङ्कनहरू अहिले पढ्न सकिएन, त्यसैले ती देखाइएका छैनन्। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.beforeTitle': 'यो प्रकाशित हुनुअघि',
    'tcrs.beforeUnread':
      'प्रकाशित हुनुअघि यस संस्करणलाई के चाहिन्छ भन्ने अहिले पढ्न सकिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.version': 'संस्करण: {number}',
    'tcrs.saving': 'सुरक्षित गरिँदै छ…',
    'tcrs.audTitle': 'यो कसका लागि हो',
    'tcrs.audLede':
      'कोर्स कुन तखतामा उभिएको छ, र त्यसभित्रका उमेरहरू। हरेक परिवर्तन तपाईंको नाममा अभिलेख हुन्छ, त्यसैले “यो कसले निर्णय गर्‍यो?” को उत्तर सधैँ एक व्यक्ति हुन्छ।',
    'tcrs.audChild': 'साना सिकारु',
    'tcrs.audChildHint': '{max} वर्षभन्दा कम। साना सिकारुको ढोकापछाडि देखिन्छ।',
    'tcrs.audAdult': 'वयस्कहरू',
    'tcrs.audAdultHint': '{min} वर्ष र माथि। वयस्कहरूको ढोकापछाडि देखिन्छ।',
    'tcrs.audBoth': 'दुवै',
    'tcrs.audBothHint': 'दुवैमध्ये जसलाई पनि सिकाउन लेखिएको। दुवै ढोकापछाडि देखिन्छ।',
    'tcrs.audAges': 'उमेरहरू',
    'tcrs.audAllAges':
      'केही पनि नछान्नुको अर्थ यो दर्शक वर्गले अनुमति दिने हरेक उमेर हो, र यो प्रश्न सोधिनुअघि हरेक कोर्सको अर्थ यही थियो।',
    'tcrs.audSave': 'यो कसका लागि हो भन्ने सुरक्षित गर्नुहोस्',
    'tcrs.lngTitle': 'यो कुन भाषामा सिकाइन्छ',
    'tcrs.lngLede':
      'पूरै कोर्सका लागि एउटा भाषा। यो कोर्सको पृष्ठमा र कोर्स सूचीको फिल्टरमा देखिन्छ। यसले केही अनुवाद गर्दैन: कोर्स तपाईंले सिकाउने भाषामै रहन्छ।',
    'tcrs.lngField': 'भाषा',
    'tcrs.lngRtl':
      'यो लिपि दायाँबाट बायाँ पढिन्छ। शीर्षक र विवरणहरू पाठ आफैँअनुसार मिलाइन्छन्, त्यसैले तपाईंले केही नफेरे पनि ती सही दिशामा देखिन्छन्।',
    'tcrs.lngSave': 'भाषा सुरक्षित गर्नुहोस्',
    'tcrs.lngUnread':
      'भाषाहरूको सूची अहिले पढ्न सकिएन, त्यसैले यहाँ भाषा फेर्न सकिँदैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.subTitle': 'विषयहरू',
    'tcrs.subLede':
      'सिकारुहरूले कोर्स यसरी नै भेट्टाउँछन्। कम्तीमा एउटा छान्नुहोस्: विषय नभएको कोर्स कुनै विषयअन्तर्गत देखिँदैन।',
    'tcrs.subGroup': 'उपविभाजनहरू',
    'tcrs.subSave': 'विषयहरू सुरक्षित गर्नुहोस्',
    'tcrs.subFixed':
      'यी स्थिर छन्, किनभने यो संस्करण अब मस्यौदा होइन। यो राखिएका विषयहरूको सङ्ख्या: {count}',
    'tcrs.subFixedNone':
      'यस संस्करणको कुनै विषय छैन र यो अब मस्यौदा होइन, त्यसैले यसलाई कुनै विषयअन्तर्गत राख्न सकिँदैन। यसलाई सच्याउने तरिका नयाँ संस्करण हो।',
    'tcrs.subUnread': 'विषयहरू अहिले पढ्न सकिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.certTitle': 'यो पूरा गर्नुको अर्थ के हो',
    'tcrs.certLede':
      'प्रमाणपत्र भनेको नाम तोकिएका सिकारुले यस कोर्सको यो संस्करण पूरा गर्नुभएको अभिलेख हो। यो कर्मचारीले एक पटक जारी गर्नुहुन्छ, पछि सम्पादन गर्न सकिँदैन, र यसको नम्बर भएका जोसुकैले साइन इन नगरी यसलाई जाँच्न सक्नुहुन्छ।',
    'tcrs.certBox': 'यो संस्करण पूरा गर्ने सिकारुहरूले प्रमाणपत्र पाउनुहुन्छ',
    'tcrs.certDesign': 'यो छापिने डिजाइन',
    'tcrs.certDesignHint':
      'प्रमाणपत्रसँगै राखिने एउटा नाम। यसले कुन डिजाइन प्रयोग भयो भन्छ, जसले गर्दा पछि डिजाइन फेरिँदा पहिल्यै दिइएका प्रमाणपत्रहरू फेरि लेखिँदैनन्।',
    'tcrs.certPublished':
      'यो संस्करण प्रकाशित र स्थिर गरिएको छ। कोर्सले गर्ने वाचा फेर्ने तरिका नयाँ संस्करण हो।',
    'tcrs.certInReview':
      'यो संस्करण समीक्षाका लागि पठाइएको छ। यसले गर्ने वाचा समीक्षा भइरहेको कुराकै अंश हो।',
    'tcrs.certRetired': 'यो संस्करण सेवाबाट हटाइएको छ। यसले गर्ने वाचा फेर्न सकिँदैन।',
    'tcrs.certSave': 'यसले गर्ने वाचा सुरक्षित गर्नुहोस्',
    'tcrs.certUnread':
      'यस संस्करणले के वाचा गर्छ भन्ने अहिले पढ्न सकिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.rejTitle': 'अस्वीकृत संस्करणहरू',
    'tcrs.rejLede':
      'अस्वीकृति अन्तिम होइन। समीक्षाले केही छुटाएको भए त्यसविरुद्ध पुनरावेदन गर्नुहोस्: यसलाई अस्वीकार गर्ने समीक्षकबाहेक अरू कसैले निर्णय गर्नुहुनेछ।',
    'tcrs.rejUnread':
      'कुनै संस्करण अस्वीकृत भयो कि भएन भन्ने अहिले पढ्न सकिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.rejNoNumber': 'नम्बर अभिलेख नभएको संस्करण',
    'tcrs.rejScope': 'समीक्षाको प्रकार: {scope}',
    'tcrs.scopeTechnical': 'प्राविधिक',
    'tcrs.scopeScholarly': 'इल्मी',
    'tcrs.rejOn': 'निर्णय भएको मिति: {day}',
    'tcrs.rejWhy': 'समीक्षकले लेख्नुभएको: {reason}',
    'tcrs.rejAppealed': 'पुनरावेदन दर्ता भएको छ र निर्णय पर्खिरहेको छ।',
    'tcrs.apOpen': 'यस अस्वीकृतिविरुद्ध पुनरावेदन गर्नुहोस्',
    'tcrs.apTitle': 'अस्वीकृतिविरुद्धको पुनरावेदन',
    'tcrs.apLede':
      'समीक्षाले के छुटायो भन्नुहोस्। यसलाई अस्वीकार गर्ने समीक्षकबाहेक अरू कसैले निर्णय गर्नुहुनेछ: कसैले पनि आफ्नै निर्णयमाथि फैसला गर्दैन।',
    'tcrs.apField': 'तपाईं केविरुद्ध पुनरावेदन गर्दै हुनुहुन्छ?',
    'tcrs.apExample': 'उद्धरण दोस्रो पादटिप्पणीमा छ; शब्दहरू मदिना संस्करणसँग मिल्छन्',
    'tcrs.apFile': 'पुनरावेदन दर्ता गर्नुहोस्',
    'tcrs.apCancel': 'रद्द गर्नुहोस्',
    'tcrs.nAudience': 'सुरक्षित भयो। सिकारुहरूले कोर्समा आइपुग्दा यही देख्नुहुन्छ।',
    'tcrs.nLanguage': 'सुरक्षित भयो। सिकारुले कोर्स खोल्नुअघि यही पढ्नुहुन्छ।',
    'tcrs.nSubjects': 'सुरक्षित भयो। यो राखिएका विषयहरूको सङ्ख्या: {count}',
    'tcrs.nCertOn': 'सुरक्षित भयो। यो संस्करण पूरा गर्ने सिकारुहरूलाई प्रमाणपत्र दिन सकिन्छ।',
    'tcrs.nCertOff': 'सुरक्षित भयो। यो संस्करणले अब प्रमाणपत्रको वाचा गर्दैन।',
    'tcrs.nSame': 'केही फेरिएन: यसले पहिल्यै यही भनेको थियो।',
    'tcrs.nAppeal':
      'पुनरावेदन दर्ता भयो। यसलाई अस्वीकार गर्ने समीक्षकबाहेक अरू कसैले निर्णय गर्नुहुनेछ।',
    'tcrs.eSignedOut': 'पहिले फेरि साइन इन गर्नुहोस्।',
    'tcrs.eNotYours': 'त्यो यस कोर्सका लेखकले मात्र गर्न सक्नुहुन्छ। केही फेरिएन।',
    'tcrs.eGone': 'त्यो अब छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.eLocked':
      'त्यो संस्करण अब यहाँ फेर्न सकिँदैन, किनभने त्यो अब मस्यौदा होइन। केही फेरिएन। त्यो कुन अवस्थामा छ हेर्न पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.eAudience': 'साना सिकारु, वयस्कहरू, वा दुवै छान्नुहोस्।',
    'tcrs.eBand':
      'छानिएका उमेरमध्ये एउटा त्यो दर्शक वर्गको हुन नसक्ने उमेर हो। त्यसलाई हटाउनुहोस्, वा कोर्स कसका लागि हो भन्ने फेर्नुहोस्।',
    'tcrs.eLanguage':
      'सूचीबाट एउटा भाषा छान्नुहोस्। तपाईंले छानेको भाषा सूचीबाट हटिसकेको भए पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.eSubjects': 'कम्तीमा एउटा विषय छान्नुहोस्, नत्र कोर्स कहिल्यै भेटिने छैन।',
    'tcrs.eNoSubject':
      'ती विषयमध्ये एउटा अब दर्ता किताबमा छैन। पृष्ठ फेरि लोड गर्नुहोस् र त्यहाँ भएकाबाट छान्नुहोस्।',
    'tcrs.eDesign': 'प्रमाणपत्र छापिने डिजाइनको नाम बढीमा {max} अक्षरमा लेख्नुहोस्।',
    'tcrs.eHeld':
      'कसैसँग यस संस्करणको प्रमाणपत्र पहिल्यै छ, त्यसैले यसले प्रमाणपत्रको वाचा गर्न छोड्न सक्दैन। केही फेरिएन।',
    'tcrs.eReason':
      'तपाईं केविरुद्ध पुनरावेदन गर्दै हुनुहुन्छ भन्ने बढीमा {max} अक्षरमा भन्नुहोस्।',
    'tcrs.eNotRejected':
      'त्यो निर्णय अस्वीकृति होइन, त्यसैले पुनरावेदन गर्ने केही छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcrs.eAppealed': 'यस निर्णयबारे एउटा पुनरावेदन पहिल्यै खुला छ।',
    'tcrs.eRefused': 'त्यो अभिलेख भएन। केही फेरिएन।',
    'tcrs.eUnsure':
      'त्यो सुरक्षित भयो कि भएन कसैले भन्न सक्दैन। पृष्ठ फेरि लोड गर्नुहोस् र दोस्रो पटक गर्नुअघि त्यसले के देखाउँछ हेर्नुहोस्।',
    'tcrs.toPublic': 'सार्वजनिक पृष्ठ हेर्नुहोस्',
    'tcrs.toAssignments': 'गृहकार्यहरू',
    'tcrs.toCohorts': 'समूहहरू',
    'tcrs.toLive': 'प्रत्यक्ष कक्षाहरू',
    'tcrs.toReports': 'प्रतिवेदनहरू',
    'tcrs.back': 'मेरा कोर्सहरूमा फर्कनुहोस्',
  },
};
