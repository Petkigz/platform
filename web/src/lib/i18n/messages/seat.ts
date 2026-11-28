import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * The desk an institution's administrators make and withdraw codes at, on
 * `/institution/seats`: what a code is and what the school is shown, the
 * counts of an order, making codes and the one time they are shown, the list
 * of codes with what became of each, withdrawing one, how a school buys, and
 * a sentence for each of the ten names `/api/institution` answers the two
 * writes with.
 *
 * Written on 2026-11-28, in the same twenty-seven languages as the rest of
 * the institution pages (`inst.`, `iadm.`). **Written by the people who
 * built the site and read by no speaker.** Several of these sentences say
 * what a school can rely on and what it cannot undo: that a code is shown
 * once and cannot be read back or made again, that a withdrawn code is not
 * replaced, that withdrawing a code that was used takes the course from the
 * learner and keeps their work, that the school never sees who used a code,
 * and that nothing on the page takes or returns money. A wrong one
 * misdescribes a rule. Nothing here enforces one: the database decides,
 * whatever the sentence says.
 *
 * Nothing is called a "seat". A school buys a number of codes, and every
 * count is a count of codes, written as a name, a colon and `{count}` so
 * that no language needs a plural form. `{count}`, `{number}`, `{min}` and
 * `{max}` arrive in the reader's digits; `{day}` is written by `formatDay`
 * and `{when}` by `formatDateTime`, in UTC. The page drops the invoice's
 * reference into `{reference}`, reading whichever way it was typed, and the
 * last four characters of a code into `{tail}` and the address to write to
 * into `{address}`, both marked as reading left to right.
 *
 * "Code", "school", "institution", "learner", "course", "withdraw" and
 * "staff" are said as `inst.` says them in each language, "fingerprint" as
 * `iadm.kBody` says it, and "order" and "invoice" as `receipt.record` does
 * where it has them. "Used", "Withdrawn" and "Made" are written again here
 * rather than copied from another status, because in several languages they
 * agree with "code". French puts a no-break space before `:`, `;` and `?`.
 * Uzbek writes oʻ and gʻ with U+02BB and the tutuq with U+02BC. Thai has no
 * full stops.
 *
 * Five sentences are copies, letter for letter, of what older parts say:
 * "Version {number}" (`panel.version`), "Cancel" (`action.cancel`), and
 * three ways of not being done (`iadm.eSignedOut`, `iadm.eNotAdmin`,
 * `iadm.eRefused`). They are copied rather than borrowed so that this part
 * is whole on its own.
 *
 * Not here: a course's title, an invoice's reference, the note staff wrote
 * beside an order and the reason an administrator typed are what somebody
 * typed, in whatever language they typed it.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/seat.txt`.
 */
export const SEAT: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'seat.what':
      'الرمز الواحد متعلّم واحد لإصدار واحد من دورة واحدة. تشتري المدرسة عددًا من الرموز، وتُنشئها في هذه الصفحة وتعطي كل متعلّم رمزًا، ومن يستخدم رمزًا يحصل على الدورة. ترى المدرسة أيّ رموزها استُخدم ومتى. لا يُعرض عليها المتعلّم ولا أي اسم أبدًا. والمدرسة التي احتفظت بسجلّ لمن أُعطي كل رمز تستطيع أن تعرف رمز مَن استُخدم.',
    'seat.empty':
      'لم تشترِ مؤسستك أي رموز بعد. حين تشتري، يظهر الطلب هنا وتُنشئ الرموز في هذه الصفحة.',
    'seat.tBought': 'الرموز المشتراة: {count}',
    'seat.tUsed': 'الرموز المستخدمة حاليًا: {count}',
    'seat.tLeft': 'الرموز التي لم تُنشأ بعد: {count}',
    'seat.oVersion': 'الإصدار {number}',
    'seat.oInvoice': 'الفاتورة: {reference}',
    'seat.oRecorded': 'تاريخ الشراء: {day}',
    'seat.oMade': 'الرموز المُنشأة: {count}',
    'seat.oUsed': 'الرموز التي استُخدمت: {count}',
    'seat.oWithdrawn': 'الرموز المسحوبة: {count}',
    'seat.iLabel': 'كم رمزًا تُنشئ الآن؟',
    'seat.iHelp':
      'يمكنك إنشاؤها على دفعات: صف الآن والبقية لاحقًا. لا أكثر من {max} في المرة الواحدة. تُعرض الرموز مرة واحدة، فور إنشائها.',
    'seat.iDo': 'أنشئ الرموز',
    'seat.iDoing': 'جارٍ إنشاء الرموز…',
    'seat.iAll': 'أُنشئت كل رموز هذا الطلب.',
    'seat.nTitle': 'الرموز الجديدة',
    'seat.nOnce': 'هذه هي المرة الوحيدة التي تُعرض فيها هذه الرموز.',
    'seat.nBody':
      'لا تُحفظ من كل رمز إلا بصمته، فلا يستطيع أحد قراءته من جديد، ولا حتى من يديرون هذا الموقع. اطبعها أو انسخها أو دوّنها قبل أن تغادر هذه الصفحة.',
    'seat.nLost':
      'الرمز الذي يضيع لا يمكن عرضه ثانية ولا إنشاؤه ثانية. اسحبه من القائمة أدناه حتى لا يستخدمه من يجده، واكتب إلينا.',
    'seat.nLocked':
      'إلى أن تُخفى هذه الرموز لا يمكن فعل شيء آخر في هذه الصفحة، والأرقام والقائمة أدناه لا تحسبها بعد.',
    'seat.nCopy': 'انسخ الكل',
    'seat.nCopied': 'تم النسخ',
    'seat.nCopyFailed': 'تعذّر نسخ الرموز. حدّدها وانسخها يدويًا.',
    'seat.nPrint': 'اطبع هذه الصفحة',
    'seat.nHide': 'احتفظتُ بها. أخفِها.',
    'seat.nTail':
      'كل رمز يعمل مرة واحدة. تبقى أحرفه الأربعة الأخيرة في هذه الصفحة، فإذا سأل أحد عن الرمز المنتهي بـ {tail} وجدته في القائمة أدناه.',
    'seat.cTitle': 'الرموز المُنشأة حتى الآن',
    'seat.cUnused': 'لم يُستخدم بعد',
    'seat.cUsed': 'استُخدم',
    'seat.cWithdrawn': 'مسحوب',
    'seat.cWithdrawnUsed': 'سُحب بعد أن استُخدم',
    'seat.cMade': 'أُنشئ في: {when}',
    'seat.cUsedOn': 'استُخدم في: {when}',
    'seat.cWhy': 'سبب سحبه:',
    'seat.wOpen': 'اسحب هذا الرمز',
    'seat.wLabel': 'لماذا يُسحب هذا الرمز؟',
    'seat.wUnused': 'سيتوقف الرمز عن العمل. لا يتغيّر شيء آخر.',
    'seat.wUsed':
      'هذا الرمز استُخدم. سحبه ينزع الدورة من المتعلّم الذي استخدمه. يبقى العمل الذي أنجزه محفوظًا.',
    'seat.wKept':
      'يُحفظ السبب ويُعرض في هذه الصفحة. الرمز المسحوب لا يُعوَّض: لا يُنشأ رمز جديد مكانه.',
    'seat.wDo': 'اسحب',
    'seat.wCancel': 'إلغاء',
    'seat.wDone': 'سُحب الرمز.',
    'seat.wDoneUsed': 'سُحب الرمز، ولم يعد المتعلّم الذي استخدمه يستطيع فتح الدورة.',
    'seat.wAlready': 'كان هذا الرمز قد سُحب من قبل. لم يتغيّر شيء.',
    'seat.bTitle': 'كيف تشتري المدرسة الرموز',
    'seat.bBody':
      'لا يُؤخذ أي دفع في هذا الموقع. تدفع المدرسة بتحويل مصرفي أو مقابل فاتورة، ويسجّل أحد أفراد فريق العمل الطلب هنا مع مرجع الفاتورة. لا شيء في هذه الصفحة يخصم مالًا من أحد، ولا شيء فيها يستطيع ردّ مال.',
    'seat.bHow':
      'لشراء رموز، اكتب إلى {address} واذكر الدورة وعدد المتعلّمين وكيف ستدفع المدرسة. حين يُسجَّل الطلب، يظهر في هذه الصفحة.',
    'seat.eSignedOut': 'لقد سُجّل خروجك. سجّل الدخول وحاول مرة أخرى.',
    'seat.eNotAdmin': 'لا يستطيع فعل ذلك إلا مسؤول في هذه المؤسسة. لم يتغيّر شيء.',
    'seat.eClosed': 'رموز المدارس موقوفة الآن. لم يتغيّر شيء.',
    'seat.eOrderGone': 'تعذّر العثور على ذلك الطلب. لم يُنشأ أي رمز.',
    'seat.eCodeGone': 'تعذّر العثور على ذلك الرمز. لم يتغيّر شيء.',
    'seat.eNotEnough':
      'لم يبقَ في هذا الطلب هذا العدد من الرموز لإنشائه. لم يُنشأ أي رمز. انظر إلى العدد أعلاه وحاول مرة أخرى.',
    'seat.eCount': 'اكتب عددًا صحيحًا من {min} إلى {max}.',
    'seat.eReason': 'اكتب السبب. يُحفظ السبب مع الرمز.',
    'seat.eRefused': 'تعذّر تنفيذ ذلك. لم يتغيّر شيء.',
    'seat.eUnsureIssue':
      'لا نعلم هل أُنشئت الرموز. انظر في القائمة في هذه الصفحة قبل أن تحاول مرة أخرى. إن كان فيها رموز لم تُعرض عليك قط، فقد أُنشئت ولا يمكن عرضها: اسحبها واكتب إلينا.',
    'seat.eUnsureVoid':
      'لم نتمكّن من التأكّد من أن الرمز سُحب. انظر في القائمة في هذه الصفحة قبل أن تحاول مرة أخرى.',
  },
  ur: {
    'seat.what':
      'ایک کوڈ ایک کورس کے ایک ورژن کے لیے ایک سیکھنے والا ہے۔ اسکول کچھ کوڈ خریدتا ہے، انہیں اس صفحے پر بناتا ہے اور ہر سیکھنے والے کو ایک دیتا ہے، اور جو کوڈ استعمال کرے اسے کورس مل جاتا ہے۔ اسکول دیکھتا ہے کہ اس کے کون سے کوڈ استعمال ہوئے اور کب۔ اسے سیکھنے والا یا کوئی نام کبھی نہیں دکھایا جاتا۔ جس اسکول نے لکھ رکھا ہو کہ کون سا کوڈ کسے دیا گیا تھا وہ جان سکتا ہے کہ کس کا کوڈ استعمال ہوا۔',
    'seat.empty':
      'آپ کے ادارے نے ابھی تک کوئی کوڈ نہیں خریدا۔ جب خریدے گا تو آرڈر یہاں درج ہوگا اور آپ کوڈ اسی صفحے پر بنائیں گے۔',
    'seat.tBought': 'خریدے گئے کوڈ: {count}',
    'seat.tUsed': 'زیرِ استعمال کوڈ: {count}',
    'seat.tLeft': 'کوڈ جو ابھی بنانے ہیں: {count}',
    'seat.oVersion': 'ورژن {number}',
    'seat.oInvoice': 'انوائس: {reference}',
    'seat.oRecorded': 'خریداری کی تاریخ: {day}',
    'seat.oMade': 'بنائے گئے کوڈ: {count}',
    'seat.oUsed': 'استعمال شدہ کوڈ: {count}',
    'seat.oWithdrawn': 'واپس لیے گئے کوڈ: {count}',
    'seat.iLabel': 'ابھی کتنے کوڈ بنانے ہیں؟',
    'seat.iHelp':
      'آپ انہیں تھوڑے تھوڑے کر کے بنا سکتے ہیں: ایک جماعت ابھی، باقی بعد میں۔ ایک بار میں {max} سے زیادہ نہیں۔ کوڈ ایک ہی بار دکھائے جاتے ہیں، بنتے ہی۔',
    'seat.iDo': 'کوڈ بنائیں',
    'seat.iDoing': 'کوڈ بنائے جا رہے ہیں…',
    'seat.iAll': 'اس آرڈر کے سب کوڈ بنائے جا چکے ہیں۔',
    'seat.nTitle': 'نئے کوڈ',
    'seat.nOnce': 'یہ کوڈ صرف اسی ایک بار دکھائے جا رہے ہیں۔',
    'seat.nBody':
      'ہر کوڈ کا صرف نشان رکھا جاتا ہے، اس لیے کوئی اسے دوبارہ نہیں پڑھ سکتا، اس سائٹ کو چلانے والے بھی نہیں۔ یہ صفحہ چھوڑنے سے پہلے انہیں پرنٹ کریں، نقل کریں یا لکھ لیں۔',
    'seat.nLost':
      'جو کوڈ کھو جائے وہ دوبارہ نہ دکھایا جا سکتا ہے نہ دوبارہ بنایا جا سکتا ہے۔ اسے نیچے کی فہرست میں واپس لے لیں تاکہ جسے ملے وہ اسے استعمال نہ کر سکے، اور ہمیں لکھیں۔',
    'seat.nLocked':
      'جب تک یہ کوڈ چھپائے نہ جائیں اس صفحے پر اور کچھ نہیں کیا جا سکتا، اور نیچے کے اعداد اور فہرست میں یہ ابھی شمار نہیں ہیں۔',
    'seat.nCopy': 'سب نقل کریں',
    'seat.nCopied': 'نقل ہو گئے',
    'seat.nCopyFailed': 'کوڈ نقل نہیں ہو سکے۔ انہیں منتخب کر کے ہاتھ سے نقل کریں۔',
    'seat.nPrint': 'یہ صفحہ پرنٹ کریں',
    'seat.nHide': 'میں نے انہیں محفوظ کر لیا ہے۔ انہیں چھپا دیں۔',
    'seat.nTail':
      'ہر کوڈ ایک بار کام کرتا ہے۔ اس کے آخری چار حروف اس صفحے پر رہتے ہیں، اس لیے جب کوئی {tail} پر ختم ہونے والے کوڈ کے بارے میں پوچھے تو آپ اسے نیچے کی فہرست میں ڈھونڈ سکتے ہیں۔',
    'seat.cTitle': 'اب تک بنائے گئے کوڈ',
    'seat.cUnused': 'ابھی استعمال نہیں ہوا',
    'seat.cUsed': 'استعمال ہو چکا',
    'seat.cWithdrawn': 'واپس لیا گیا',
    'seat.cWithdrawnUsed': 'استعمال کے بعد واپس لیا گیا',
    'seat.cMade': 'بنایا گیا: {when}',
    'seat.cUsedOn': 'استعمال ہوا: {when}',
    'seat.cWhy': 'واپس لینے کی وجہ:',
    'seat.wOpen': 'یہ کوڈ واپس لیں',
    'seat.wLabel': 'یہ کوڈ کیوں واپس لیا جا رہا ہے؟',
    'seat.wUnused': 'کوڈ کام کرنا بند کر دے گا۔ اور کچھ نہیں بدلتا۔',
    'seat.wUsed':
      'یہ کوڈ استعمال ہو چکا ہے۔ اسے واپس لینے سے کورس اس سیکھنے والے سے لے لیا جاتا ہے جس نے اسے استعمال کیا۔ جو کام وہ کر چکا ہے وہ محفوظ رہتا ہے۔',
    'seat.wKept':
      'وجہ رکھی جاتی ہے اور اس صفحے پر دکھائی جاتی ہے۔ واپس لیے گئے کوڈ کا بدل نہیں ملتا: اس کی جگہ نیا کوڈ نہیں بنتا۔',
    'seat.wDo': 'واپس لیں',
    'seat.wCancel': 'منسوخ',
    'seat.wDone': 'کوڈ واپس لے لیا گیا۔',
    'seat.wDoneUsed':
      'کوڈ واپس لے لیا گیا، اور جس سیکھنے والے نے اسے استعمال کیا تھا وہ اب کورس نہیں کھول سکتا۔',
    'seat.wAlready': 'یہ کوڈ پہلے ہی واپس لیا جا چکا تھا۔ کچھ نہیں بدلا۔',
    'seat.bTitle': 'اسکول کوڈ کیسے خریدتا ہے',
    'seat.bBody':
      'اس سائٹ پر کوئی ادائیگی نہیں لی جاتی۔ اسکول بینک ٹرانسفر سے یا انوائس کے عوض ادا کرتا ہے، اور ہمارے عملے کا کوئی رکن آرڈر کو انوائس کے حوالے کے ساتھ یہاں درج کرتا ہے۔ اس صفحے کی کوئی چیز کسی سے رقم نہیں لیتی، اور اس کی کوئی چیز رقم واپس نہیں کر سکتی۔',
    'seat.bHow':
      'کوڈ خریدنے کے لیے {address} پر لکھیں اور بتائیں کہ کون سا کورس، کتنے سیکھنے والے اور اسکول کیسے ادا کرے گا۔ جب آرڈر درج ہو جائے گا تو وہ اس صفحے پر نظر آئے گا۔',
    'seat.eSignedOut': 'آپ سائن آؤٹ ہیں۔ سائن ان کریں اور دوبارہ کوشش کریں۔',
    'seat.eNotAdmin': 'یہ صرف اس ادارے کا منتظم کر سکتا ہے۔ کچھ نہیں بدلا۔',
    'seat.eClosed': 'اسکولوں کے کوڈ ابھی بند ہیں۔ کچھ نہیں بدلا۔',
    'seat.eOrderGone': 'وہ آرڈر نہیں ملا۔ کوئی کوڈ نہیں بنا۔',
    'seat.eCodeGone': 'وہ کوڈ نہیں ملا۔ کچھ نہیں بدلا۔',
    'seat.eNotEnough':
      'اس آرڈر میں بنانے کے لیے اتنے کوڈ باقی نہیں ہیں۔ کوئی کوڈ نہیں بنا۔ اوپر کا عدد دیکھیں اور دوبارہ کوشش کریں۔',
    'seat.eCount': '{min} سے {max} تک کا کوئی پورا عدد لکھیں۔',
    'seat.eReason': 'وجہ لکھیں۔ وجہ کوڈ کے ساتھ رکھی جاتی ہے۔',
    'seat.eRefused': 'یہ نہیں ہو سکا۔ کچھ نہیں بدلا۔',
    'seat.eUnsureIssue':
      'ہمیں معلوم نہیں کہ کوڈ بنے یا نہیں۔ دوبارہ کوشش کرنے سے پہلے اس صفحے کی فہرست دیکھیں۔ اگر اس میں ایسے کوڈ ہوں جو آپ کو کبھی نہیں دکھائے گئے تو وہ بن چکے ہیں اور دکھائے نہیں جا سکتے: انہیں واپس لے لیں اور ہمیں لکھیں۔',
    'seat.eUnsureVoid':
      'ہم تصدیق نہیں کر سکے کہ کوڈ واپس لیا گیا۔ دوبارہ کوشش کرنے سے پہلے اس صفحے کی فہرست دیکھیں۔',
  },
  fa: {
    'seat.what':
      'هر کد یک یادگیرنده برای یک نسخه از یک دوره است. مدرسه شماری کد می‌خرد، آنها را در این صفحه می‌سازد و به هر یادگیرنده یکی می‌دهد، و هر کس کدی را استفاده کند دوره را می‌گیرد. مدرسه می‌بیند کدام کدهایش استفاده شده و چه زمانی. هرگز یادگیرنده یا نامی به آن نشان داده نمی‌شود. مدرسه‌ای که یادداشت کرده باشد هر کد به چه کسی داده شده، می‌تواند بفهمد کدِ چه کسی استفاده شده است.',
    'seat.empty':
      'مؤسسهٔ شما هنوز کدی نخریده است. وقتی بخرد، سفارش اینجا فهرست می‌شود و شما کدها را در همین صفحه می‌سازید.',
    'seat.tBought': 'کدهای خریداری‌شده: {count}',
    'seat.tUsed': 'کدهای در حال استفاده: {count}',
    'seat.tLeft': 'کدهایی که هنوز باید ساخته شود: {count}',
    'seat.oVersion': 'نسخهٔ {number}',
    'seat.oInvoice': 'صورت‌حساب: {reference}',
    'seat.oRecorded': 'تاریخ خرید: {day}',
    'seat.oMade': 'کدهای ساخته‌شده: {count}',
    'seat.oUsed': 'کدهای استفاده‌شده: {count}',
    'seat.oWithdrawn': 'کدهای پس‌گرفته‌شده: {count}',
    'seat.iLabel': 'اکنون چند کد ساخته شود؟',
    'seat.iHelp':
      'می‌توانید آنها را کم‌کم بسازید: یک کلاس اکنون، بقیه بعداً. هر بار بیش از {max} تا نه. کدها یک بار نشان داده می‌شوند، همین که ساخته شدند.',
    'seat.iDo': 'ساختن کدها',
    'seat.iDoing': 'در حال ساختن کدها…',
    'seat.iAll': 'همهٔ کدهای این سفارش ساخته شده است.',
    'seat.nTitle': 'کدهای تازه',
    'seat.nOnce': 'این تنها باری است که این کدها نشان داده می‌شوند.',
    'seat.nBody':
      'از هر کد فقط اثر انگشتی نگه داشته می‌شود، پس هیچ‌کس نمی‌تواند آن را دوباره بخواند، حتی گردانندگان این سایت. پیش از ترک این صفحه آنها را چاپ کنید، رونوشت بردارید یا یادداشت کنید.',
    'seat.nLost':
      'کدی که گم شود نه دوباره نشان داده می‌شود و نه دوباره ساخته می‌شود. آن را در فهرست زیر پس بگیرید تا هر کس پیدایش کرد نتواند استفاده‌اش کند، و به ما بنویسید.',
    'seat.nLocked':
      'تا این کدها پنهان نشوند کار دیگری در این صفحه نمی‌توان کرد، و عددها و فهرست زیر هنوز آنها را نمی‌شمارند.',
    'seat.nCopy': 'رونوشت از همه',
    'seat.nCopied': 'رونوشت شد',
    'seat.nCopyFailed': 'رونوشت کدها ممکن نشد. آنها را برگزینید و با دست رونوشت بردارید.',
    'seat.nPrint': 'چاپ این صفحه',
    'seat.nHide': 'آنها را نگه داشتم. پنهانشان کن.',
    'seat.nTail':
      'هر کد یک بار کار می‌کند. چهار نویسهٔ آخر آن در این صفحه می‌ماند، پس وقتی کسی دربارهٔ کدی که به {tail} ختم می‌شود پرسید، می‌توانید آن را در فهرست زیر پیدا کنید.',
    'seat.cTitle': 'کدهایی که تاکنون ساخته شده',
    'seat.cUnused': 'هنوز استفاده نشده',
    'seat.cUsed': 'استفاده‌شده',
    'seat.cWithdrawn': 'پس‌گرفته‌شده',
    'seat.cWithdrawnUsed': 'پس از استفاده پس گرفته شد',
    'seat.cMade': 'زمان ساخت: {when}',
    'seat.cUsedOn': 'زمان استفاده: {when}',
    'seat.cWhy': 'دلیل پس گرفتن:',
    'seat.wOpen': 'پس گرفتن این کد',
    'seat.wLabel': 'چرا این کد پس گرفته می‌شود؟',
    'seat.wUnused': 'کد از کار می‌افتد. چیز دیگری تغییر نمی‌کند.',
    'seat.wUsed':
      'این کد استفاده شده است. پس گرفتن آن دوره را از یادگیرنده‌ای که استفاده‌اش کرده می‌گیرد. کاری که تاکنون انجام داده نگه داشته می‌شود.',
    'seat.wKept':
      'دلیل نگه داشته و در این صفحه نشان داده می‌شود. کدِ پس‌گرفته‌شده جایگزین نمی‌شود: کد تازه‌ای به جای آن ساخته نمی‌شود.',
    'seat.wDo': 'پس‌گرفتن',
    'seat.wCancel': 'لغو',
    'seat.wDone': 'کد پس گرفته شد.',
    'seat.wDoneUsed':
      'کد پس گرفته شد، و یادگیرنده‌ای که از آن استفاده کرده بود دیگر نمی‌تواند دوره را باز کند.',
    'seat.wAlready': 'این کد پیش‌تر پس گرفته شده بود. چیزی تغییر نکرد.',
    'seat.bTitle': 'مدرسه چگونه کد می‌خرد',
    'seat.bBody':
      'در این سایت هیچ پرداختی گرفته نمی‌شود. مدرسه با حوالهٔ بانکی یا در برابر صورت‌حساب می‌پردازد، و یکی از کارکنان ما سفارش را با شمارهٔ صورت‌حساب اینجا ثبت می‌کند. هیچ‌چیز در این صفحه از کسی پول نمی‌گیرد، و هیچ‌چیز در آن نمی‌تواند پولی را برگرداند.',
    'seat.bHow':
      'برای خرید کد، به {address} بنویسید و بگویید کدام دوره، چند یادگیرنده و مدرسه چگونه می‌پردازد. وقتی سفارش ثبت شد، در این صفحه فهرست می‌شود.',
    'seat.eSignedOut': 'شما از حساب بیرون آمده‌اید. وارد شوید و دوباره تلاش کنید.',
    'seat.eNotAdmin': 'فقط مدیر این مؤسسه می‌تواند این کار را بکند. چیزی تغییر نکرد.',
    'seat.eClosed': 'کدهای مدرسه‌ها در حال حاضر خاموش است. چیزی تغییر نکرد.',
    'seat.eOrderGone': 'آن سفارش پیدا نشد. هیچ کدی ساخته نشد.',
    'seat.eCodeGone': 'آن کد پیدا نشد. چیزی تغییر نکرد.',
    'seat.eNotEnough':
      'این سفارش این‌قدر کد برای ساختن ندارد. هیچ کدی ساخته نشد. عدد بالا را ببینید و دوباره تلاش کنید.',
    'seat.eCount': 'یک عدد صحیح از {min} تا {max} بنویسید.',
    'seat.eReason': 'دلیل را بنویسید. دلیل همراه کد نگه داشته می‌شود.',
    'seat.eRefused': 'انجام این کار ممکن نشد. چیزی تغییر نکرد.',
    'seat.eUnsureIssue':
      'نمی‌دانیم کدها ساخته شدند یا نه. پیش از تلاش دوباره، فهرست این صفحه را ببینید. اگر کدهایی در آن است که هرگز به شما نشان داده نشده، ساخته شده‌اند و نمی‌توان نشانشان داد: آنها را پس بگیرید و به ما بنویسید.',
    'seat.eUnsureVoid':
      'نتوانستیم مطمئن شویم که کد پس گرفته شده است. پیش از تلاش دوباره، فهرست این صفحه را ببینید.',
  },
  'fa-af': {
    'seat.what':
      'هر کود یک شاگرد برای یک نسخه از یک کورس است. مکتب شماری کود می‌خرد، آنها را در این صفحه می‌سازد و به هر شاگرد یکی می‌دهد، و هر کس کودی را استفاده کند کورس را می‌گیرد. مکتب می‌بیند کدام کودهایش استفاده شده و چه وقت. هرگز شاگرد یا نامی به آن نشان داده نمی‌شود. مکتبی که یادداشت کرده باشد هر کود به چه کسی داده شده، می‌تواند بفهمد کودِ چه کسی استفاده شده است.',
    'seat.empty':
      'مؤسسهٔ شما هنوز کودی نخریده است. وقتی بخرد، فرمایش اینجا لست می‌شود و شما کودها را در همین صفحه می‌سازید.',
    'seat.tBought': 'کودهای خریده‌شده: {count}',
    'seat.tUsed': 'کودهای در حال استفاده: {count}',
    'seat.tLeft': 'کودهایی که هنوز باید ساخته شود: {count}',
    'seat.oVersion': 'نسخهٔ {number}',
    'seat.oInvoice': 'بل: {reference}',
    'seat.oRecorded': 'تاریخ خرید: {day}',
    'seat.oMade': 'کودهای ساخته‌شده: {count}',
    'seat.oUsed': 'کودهای استفاده‌شده: {count}',
    'seat.oWithdrawn': 'کودهای پس‌گرفته‌شده: {count}',
    'seat.iLabel': 'حالا چند کود ساخته شود؟',
    'seat.iHelp':
      'می‌توانید آنها را کم‌کم بسازید: یک صنف حالا، باقی بعداً. هر بار بیشتر از {max} تا نه. کودها یک بار نشان داده می‌شوند، همین که ساخته شدند.',
    'seat.iDo': 'ساختن کودها',
    'seat.iDoing': 'در حال ساختن کودها…',
    'seat.iAll': 'همهٔ کودهای این فرمایش ساخته شده است.',
    'seat.nTitle': 'کودهای نو',
    'seat.nOnce': 'این تنها باری است که این کودها نشان داده می‌شوند.',
    'seat.nBody':
      'از هر کود فقط نشان انگشتی نگه داشته می‌شود، پس هیچ‌کس نمی‌تواند آن را دوباره بخواند، حتی کسانی که این سایت را پیش می‌برند. پیش از ترک این صفحه آنها را چاپ کنید، کاپی کنید یا یادداشت کنید.',
    'seat.nLost':
      'کودی که گم شود نه دوباره نشان داده می‌شود و نه دوباره ساخته می‌شود. آن را در لست زیر پس بگیرید تا هر کس پیدایش کرد نتواند استفاده‌اش کند، و به ما بنویسید.',
    'seat.nLocked':
      'تا این کودها پنهان نشوند کار دیگری در این صفحه نمی‌توان کرد، و عددها و لست زیر هنوز آنها را نمی‌شمارند.',
    'seat.nCopy': 'کاپی همه',
    'seat.nCopied': 'کاپی شد',
    'seat.nCopyFailed': 'کاپی کودها ممکن نشد. آنها را انتخاب کنید و با دست کاپی کنید.',
    'seat.nPrint': 'چاپ این صفحه',
    'seat.nHide': 'آنها را نگه داشتم. پنهانشان کن.',
    'seat.nTail':
      'هر کود یک بار کار می‌کند. چهار حرف آخر آن در این صفحه می‌ماند، پس وقتی کسی دربارهٔ کودی که به {tail} ختم می‌شود پرسید، می‌توانید آن را در لست زیر پیدا کنید.',
    'seat.cTitle': 'کودهایی که تا حال ساخته شده',
    'seat.cUnused': 'هنوز استفاده نشده',
    'seat.cUsed': 'استفاده‌شده',
    'seat.cWithdrawn': 'پس‌گرفته‌شده',
    'seat.cWithdrawnUsed': 'پس از استفاده پس گرفته شد',
    'seat.cMade': 'وقت ساخت: {when}',
    'seat.cUsedOn': 'وقت استفاده: {when}',
    'seat.cWhy': 'دلیل پس گرفتن:',
    'seat.wOpen': 'پس گرفتن این کود',
    'seat.wLabel': 'چرا این کود پس گرفته می‌شود؟',
    'seat.wUnused': 'کود از کار می‌افتد. چیز دیگری تغییر نمی‌کند.',
    'seat.wUsed':
      'این کود استفاده شده است. پس گرفتن آن کورس را از شاگردی که استفاده‌اش کرده می‌گیرد. کاری که تا حال انجام داده نگهداری می‌شود.',
    'seat.wKept':
      'دلیل نگه داشته و در این صفحه نشان داده می‌شود. کودِ پس‌گرفته‌شده عوض نمی‌شود: کود نوی به جای آن ساخته نمی‌شود.',
    'seat.wDo': 'پس گرفتن',
    'seat.wCancel': 'لغو',
    'seat.wDone': 'کود پس گرفته شد.',
    'seat.wDoneUsed':
      'کود پس گرفته شد، و شاگردی که از آن استفاده کرده بود دیگر نمی‌تواند کورس را باز کند.',
    'seat.wAlready': 'این کود قبلاً پس گرفته شده بود. چیزی تغییر نکرد.',
    'seat.bTitle': 'مکتب چگونه کود می‌خرد',
    'seat.bBody':
      'در این سایت هیچ پرداختی گرفته نمی‌شود. مکتب با حوالهٔ بانکی یا در برابر بل می‌پردازد، و یکی از کارمندان ما فرمایش را با شمارهٔ بل اینجا ثبت می‌کند. هیچ‌چیز در این صفحه از کسی پول نمی‌گیرد، و هیچ‌چیز در آن نمی‌تواند پولی را پس بدهد.',
    'seat.bHow':
      'برای خرید کود، به {address} بنویسید و بگویید کدام کورس، چند شاگرد و مکتب چگونه می‌پردازد. وقتی فرمایش ثبت شد، در این صفحه لست می‌شود.',
    'seat.eSignedOut': 'شما از حساب بیرون شده‌اید. داخل شوید و دوباره کوشش کنید.',
    'seat.eNotAdmin': 'فقط مدیر این مؤسسه می‌تواند این کار را بکند. چیزی تغییر نکرد.',
    'seat.eClosed': 'کودهای مکتب‌ها فعلاً خاموش است. چیزی تغییر نکرد.',
    'seat.eOrderGone': 'آن فرمایش پیدا نشد. هیچ کودی ساخته نشد.',
    'seat.eCodeGone': 'آن کود پیدا نشد. چیزی تغییر نکرد.',
    'seat.eNotEnough':
      'این فرمایش این‌قدر کود برای ساختن ندارد. هیچ کودی ساخته نشد. عدد بالا را ببینید و دوباره کوشش کنید.',
    'seat.eCount': 'یک عدد تام از {min} تا {max} بنویسید.',
    'seat.eReason': 'دلیل را بنویسید. دلیل همراه کود نگه داشته می‌شود.',
    'seat.eRefused': 'انجام این کار ممکن نشد. چیزی تغییر نکرد.',
    'seat.eUnsureIssue':
      'نمی‌دانیم کودها ساخته شدند یا نه. پیش از کوشش دوباره، لست این صفحه را ببینید. اگر کودهایی در آن است که هرگز به شما نشان داده نشده، ساخته شده‌اند و نمی‌توان نشانشان داد: آنها را پس بگیرید و به ما بنویسید.',
    'seat.eUnsureVoid':
      'نتوانستیم مطمئن شویم که کود پس گرفته شده است. پیش از کوشش دوباره، لست این صفحه را ببینید.',
  },
  tr: {
    'seat.what':
      'Bir kod, bir kursun bir sürümü için bir öğrencidir. Okul belli sayıda kod satın alır, kodları bu sayfada oluşturur ve her öğrenciye bir tane verir; kodu kullanan kursu alır. Okul, kodlarından hangilerinin ne zaman kullanıldığını görür. Öğrenci de bir ad da okula hiçbir zaman gösterilmez. Her kodu kime verdiğini not eden bir okul, kimin kodunun kullanıldığını anlayabilir.',
    'seat.empty':
      'Kurumunuz henüz kod satın almadı. Satın aldığında sipariş burada listelenir ve kodları bu sayfada oluşturursunuz.',
    'seat.tBought': 'Satın alınan kodlar: {count}',
    'seat.tUsed': 'Kullanımdaki kodlar: {count}',
    'seat.tLeft': 'Henüz oluşturulmamış kodlar: {count}',
    'seat.oVersion': 'Sürüm {number}',
    'seat.oInvoice': 'Fatura: {reference}',
    'seat.oRecorded': 'Satın alma tarihi: {day}',
    'seat.oMade': 'Oluşturulan kodlar: {count}',
    'seat.oUsed': 'Kullanılan kodlar: {count}',
    'seat.oWithdrawn': 'Geri çekilen kodlar: {count}',
    'seat.iLabel': 'Şimdi kaç kod oluşturulsun?',
    'seat.iHelp':
      'Kodları azar azar oluşturabilirsiniz: şimdi bir sınıf, kalanı sonra. Bir seferde en çok {max}. Kodlar oluşturulur oluşturulmaz, bir kez gösterilir.',
    'seat.iDo': 'Kodları oluştur',
    'seat.iDoing': 'Kodlar oluşturuluyor…',
    'seat.iAll': 'Bu siparişteki bütün kodlar oluşturuldu.',
    'seat.nTitle': 'Yeni kodlar',
    'seat.nOnce': 'Bu kodlar yalnızca bu bir kez gösteriliyor.',
    'seat.nBody':
      'Her kodun yalnızca parmak izi saklanır; bu yüzden kimse onu yeniden okuyamaz, bu siteyi işletenler de. Bu sayfadan ayrılmadan önce kodları yazdırın, kopyalayın veya bir yere yazın.',
    'seat.nLost':
      'Kaybolan bir kod yeniden gösterilemez ve yeniden oluşturulamaz. Bulan kişi kullanamasın diye onu aşağıdaki listeden geri çekin ve bize yazın.',
    'seat.nLocked':
      'Bu kodlar gizlenene kadar bu sayfada başka hiçbir şey yapılamaz; aşağıdaki sayılar ve liste de onları henüz saymaz.',
    'seat.nCopy': 'Tümünü kopyala',
    'seat.nCopied': 'Kopyalandı',
    'seat.nCopyFailed': 'Kodlar kopyalanamadı. Onları seçip elle kopyalayın.',
    'seat.nPrint': 'Bu sayfayı yazdır',
    'seat.nHide': 'Kodları sakladım. Gizle.',
    'seat.nTail':
      'Her kod bir kez çalışır. Son dört karakteri bu sayfada kalır; biri sonu {tail} olan kodu sorduğunda onu aşağıdaki listede bulabilirsiniz.',
    'seat.cTitle': 'Şimdiye kadar oluşturulan kodlar',
    'seat.cUnused': 'Henüz kullanılmadı',
    'seat.cUsed': 'Kullanıldı',
    'seat.cWithdrawn': 'Geri çekildi',
    'seat.cWithdrawnUsed': 'Kullanıldıktan sonra geri çekildi',
    'seat.cMade': 'Oluşturulma zamanı: {when}',
    'seat.cUsedOn': 'Kullanılma zamanı: {when}',
    'seat.cWhy': 'Geri çekilme nedeni:',
    'seat.wOpen': 'Bu kodu geri çek',
    'seat.wLabel': 'Bu kod neden geri çekiliyor?',
    'seat.wUnused': 'Kod çalışmayı bırakır. Başka hiçbir şey değişmez.',
    'seat.wUsed':
      'Bu kod kullanılmış. Geri çekmek, kursu kodu kullanan öğrenciden alır. Öğrencinin o zamana kadar yaptığı çalışmalar saklanır.',
    'seat.wKept':
      'Neden saklanır ve bu sayfada gösterilir. Geri çekilen kodun yerine yenisi verilmez: onun yerine yeni bir kod oluşturulmaz.',
    'seat.wDo': 'Geri çek',
    'seat.wCancel': 'İptal',
    'seat.wDone': 'Kod geri çekildi.',
    'seat.wDoneUsed': 'Kod geri çekildi; onu kullanan öğrenci kursu artık açamaz.',
    'seat.wAlready': 'Bu kod daha önce geri çekilmişti. Hiçbir şey değişmedi.',
    'seat.bTitle': 'Bir okul nasıl kod satın alır',
    'seat.bBody':
      'Bu sitede ödeme alınmaz. Okul banka havalesiyle veya fatura karşılığında öder; görevlilerimizden biri siparişi faturanın referansıyla buraya kaydeder. Bu sayfadaki hiçbir şey kimseden para çekmez, hiçbir şey de para iade edemez.',
    'seat.bHow':
      'Kod satın almak için {address} adresine yazın; hangi kursu, kaç öğrenci için istediğinizi ve okulun nasıl ödeyeceğini belirtin. Sipariş kaydedildiğinde bu sayfada listelenir.',
    'seat.eSignedOut': 'Oturumunuz kapalı. Oturum açıp yeniden deneyin.',
    'seat.eNotAdmin': 'Bunu yalnızca bu kurumun bir yöneticisi yapabilir. Hiçbir şey değişmedi.',
    'seat.eClosed': 'Okul kodları şu anda kapalı. Hiçbir şey değişmedi.',
    'seat.eOrderGone': 'O sipariş bulunamadı. Hiçbir kod oluşturulmadı.',
    'seat.eCodeGone': 'O kod bulunamadı. Hiçbir şey değişmedi.',
    'seat.eNotEnough':
      'Bu siparişte oluşturulacak o kadar kod kalmadı. Hiçbir kod oluşturulmadı. Yukarıdaki sayıya bakıp yeniden deneyin.',
    'seat.eCount': '{min} ile {max} arasında bir tam sayı yazın.',
    'seat.eReason': 'Nedenini yazın. Neden, kodla birlikte saklanır.',
    'seat.eRefused': 'Bu yapılamadı. Hiçbir şey değişmedi.',
    'seat.eUnsureIssue':
      'Kodların oluşturulup oluşturulmadığını bilmiyoruz. Yeniden denemeden önce bu sayfadaki listeye bakın. Listede size hiç gösterilmemiş kodlar varsa, oluşturulmuşlardır ve gösterilemezler: onları geri çekin ve bize yazın.',
    'seat.eUnsureVoid':
      'Kodun geri çekildiğini doğrulayamadık. Yeniden denemeden önce bu sayfadaki listeye bakın.',
  },
  id: {
    'seat.what':
      'Satu kode adalah satu peserta didik untuk satu versi dari satu kursus. Sekolah membeli sejumlah kode, membuatnya di halaman ini, dan memberikan satu kepada tiap peserta didik; siapa pun yang memakai sebuah kode mendapat kursusnya. Sekolah melihat kode mana yang sudah dipakai dan kapan. Peserta didik maupun nama tidak pernah ditampilkan kepada sekolah. Sekolah yang mencatat siapa yang diberi tiap kode dapat mengetahui kode siapa yang sudah dipakai.',
    'seat.empty':
      'Lembaga Anda belum membeli kode apa pun. Setelah membeli, pesanannya tercantum di sini dan Anda membuat kodenya di halaman ini.',
    'seat.tBought': 'Kode yang dibeli: {count}',
    'seat.tUsed': 'Kode yang sedang dipakai: {count}',
    'seat.tLeft': 'Kode yang belum dibuat: {count}',
    'seat.oVersion': 'Versi {number}',
    'seat.oInvoice': 'Faktur: {reference}',
    'seat.oRecorded': 'Dibeli pada: {day}',
    'seat.oMade': 'Kode yang sudah dibuat: {count}',
    'seat.oUsed': 'Kode yang sudah dipakai: {count}',
    'seat.oWithdrawn': 'Kode yang ditarik kembali: {count}',
    'seat.iLabel': 'Berapa kode yang dibuat sekarang?',
    'seat.iHelp':
      'Anda dapat membuatnya sedikit demi sedikit: satu kelas sekarang, sisanya nanti. Tidak lebih dari {max} sekaligus. Kode ditampilkan satu kali, segera setelah dibuat.',
    'seat.iDo': 'Buat kode',
    'seat.iDoing': 'Sedang membuat kode…',
    'seat.iAll': 'Semua kode pada pesanan ini sudah dibuat.',
    'seat.nTitle': 'Kode baru',
    'seat.nOnce': 'Hanya kali ini kode-kode ini ditampilkan.',
    'seat.nBody':
      'Hanya sidik jari tiap kode yang disimpan, jadi tidak seorang pun dapat membacanya lagi, termasuk pengelola situs ini. Cetak, salin, atau catat kode-kode ini sebelum Anda meninggalkan halaman ini.',
    'seat.nLost':
      'Kode yang hilang tidak dapat ditampilkan lagi dan tidak dapat dibuat lagi. Tarik kembali kode itu di daftar di bawah agar orang yang menemukannya tidak dapat memakainya, lalu tulislah kepada kami.',
    'seat.nLocked':
      'Sebelum kode-kode ini disembunyikan, tidak ada hal lain yang dapat dilakukan di halaman ini, dan angka serta daftar di bawah belum menghitungnya.',
    'seat.nCopy': 'Salin semua',
    'seat.nCopied': 'Disalin',
    'seat.nCopyFailed': 'Kode tidak dapat disalin. Pilih kode-kode itu dan salin secara manual.',
    'seat.nPrint': 'Cetak halaman ini',
    'seat.nHide': 'Sudah saya simpan. Sembunyikan.',
    'seat.nTail':
      'Tiap kode berlaku satu kali. Empat karakter terakhirnya tetap ada di halaman ini, jadi saat seseorang menanyakan kode yang berakhiran {tail}, Anda dapat menemukannya di daftar di bawah.',
    'seat.cTitle': 'Kode yang sudah dibuat sejauh ini',
    'seat.cUnused': 'Belum dipakai',
    'seat.cUsed': 'Sudah dipakai',
    'seat.cWithdrawn': 'Ditarik kembali',
    'seat.cWithdrawnUsed': 'Ditarik kembali setelah dipakai',
    'seat.cMade': 'Dibuat: {when}',
    'seat.cUsedOn': 'Dipakai: {when}',
    'seat.cWhy': 'Alasan ditarik kembali:',
    'seat.wOpen': 'Tarik kembali kode ini',
    'seat.wLabel': 'Mengapa kode ini ditarik kembali?',
    'seat.wUnused': 'Kode akan berhenti berlaku. Tidak ada hal lain yang berubah.',
    'seat.wUsed':
      'Kode ini sudah dipakai. Menariknya kembali mencabut kursus dari peserta didik yang memakainya. Pekerjaan yang sudah dikerjakannya tetap disimpan.',
    'seat.wKept':
      'Alasan disimpan dan ditampilkan di halaman ini. Kode yang ditarik kembali tidak diganti: tidak ada kode baru yang dibuat sebagai gantinya.',
    'seat.wDo': 'Tarik kembali',
    'seat.wCancel': 'Batal',
    'seat.wDone': 'Kode sudah ditarik kembali.',
    'seat.wDoneUsed':
      'Kode sudah ditarik kembali, dan peserta didik yang memakainya tidak dapat lagi membuka kursus itu.',
    'seat.wAlready': 'Kode ini sudah ditarik kembali sebelumnya. Tidak ada yang berubah.',
    'seat.bTitle': 'Cara sekolah membeli kode',
    'seat.bBody':
      'Tidak ada pembayaran yang diambil di situs ini. Sekolah membayar dengan transfer bank atau berdasarkan faktur, dan seorang staf kami mencatat pesanan di sini beserta referensi fakturnya. Tidak ada apa pun di halaman ini yang menagih siapa pun, dan tidak ada apa pun di sini yang dapat mengembalikan uang.',
    'seat.bHow':
      'Untuk membeli kode, tulislah ke {address} dan sebutkan kursus yang mana, berapa peserta didik, dan bagaimana sekolah akan membayar. Setelah pesanan dicatat, pesanan itu tercantum di halaman ini.',
    'seat.eSignedOut': 'Anda sudah keluar dari akun. Masuk lalu coba lagi.',
    'seat.eNotAdmin':
      'Hanya pengelola lembaga ini yang dapat melakukan itu. Tidak ada yang berubah.',
    'seat.eClosed': 'Kode dari sekolah sedang dimatikan saat ini. Tidak ada yang berubah.',
    'seat.eOrderGone': 'Pesanan itu tidak ditemukan. Tidak ada kode yang dibuat.',
    'seat.eCodeGone': 'Kode itu tidak ditemukan. Tidak ada yang berubah.',
    'seat.eNotEnough':
      'Pesanan ini tidak memiliki sisa kode sebanyak itu untuk dibuat. Tidak ada kode yang dibuat. Lihat angka di atas dan coba lagi.',
    'seat.eCount': 'Ketik bilangan bulat dari {min} sampai {max}.',
    'seat.eReason': 'Tulis alasannya. Alasan disimpan bersama kode.',
    'seat.eRefused': 'Hal itu tidak dapat dilakukan. Tidak ada yang berubah.',
    'seat.eUnsureIssue':
      'Kami tidak tahu apakah kode-kode itu sudah dibuat. Lihat daftar di halaman ini sebelum mencoba lagi. Jika di dalamnya ada kode yang tidak pernah ditampilkan kepada Anda, kode itu sudah dibuat dan tidak dapat ditampilkan: tarik kembali kode itu dan tulislah kepada kami.',
    'seat.eUnsureVoid':
      'Kami tidak dapat memastikan bahwa kode sudah ditarik kembali. Lihat daftar di halaman ini sebelum mencoba lagi.',
  },
  ms: {
    'seat.what':
      'Satu kod ialah seorang pelajar untuk satu versi bagi satu kursus. Sekolah membeli sejumlah kod, membuatnya di halaman ini dan memberikan satu kepada setiap pelajar; sesiapa yang menggunakan sesuatu kod mendapat kursus itu. Sekolah melihat kod mana yang telah digunakan dan bila. Pelajar atau sebarang nama tidak sekali-kali ditunjukkan kepada sekolah. Sekolah yang menyimpan catatan tentang siapa yang diberi setiap kod boleh tahu kod siapa yang telah digunakan.',
    'seat.empty':
      'Institusi anda belum membeli sebarang kod. Apabila ia membeli, pesanan itu disenaraikan di sini dan anda membuat kodnya di halaman ini.',
    'seat.tBought': 'Kod yang dibeli: {count}',
    'seat.tUsed': 'Kod yang sedang digunakan: {count}',
    'seat.tLeft': 'Kod yang belum dibuat: {count}',
    'seat.oVersion': 'Versi {number}',
    'seat.oInvoice': 'Invois: {reference}',
    'seat.oRecorded': 'Dibeli pada: {day}',
    'seat.oMade': 'Kod yang telah dibuat: {count}',
    'seat.oUsed': 'Kod yang telah digunakan: {count}',
    'seat.oWithdrawn': 'Kod yang ditarik balik: {count}',
    'seat.iLabel': 'Berapa kod hendak dibuat sekarang?',
    'seat.iHelp':
      'Anda boleh membuatnya sedikit demi sedikit: satu kelas sekarang, selebihnya kemudian. Tidak lebih daripada {max} sekali gus. Kod ditunjukkan sekali, sebaik sahaja dibuat.',
    'seat.iDo': 'Buat kod',
    'seat.iDoing': 'Sedang membuat kod…',
    'seat.iAll': 'Semua kod pada pesanan ini telah dibuat.',
    'seat.nTitle': 'Kod baharu',
    'seat.nOnce': 'Inilah satu-satunya kali kod-kod ini ditunjukkan.',
    'seat.nBody':
      'Hanya cap jari setiap kod yang disimpan, jadi tiada sesiapa boleh membacanya semula, termasuk pihak yang mengendalikan laman ini. Cetak, salin atau catat kod-kod ini sebelum anda meninggalkan halaman ini.',
    'seat.nLost':
      'Kod yang hilang tidak boleh ditunjukkan lagi dan tidak boleh dibuat lagi. Tarik balik kod itu dalam senarai di bawah supaya orang yang menjumpainya tidak dapat menggunakannya, dan tulis kepada kami.',
    'seat.nLocked':
      'Selagi kod-kod ini belum disembunyikan, tiada perkara lain boleh dilakukan di halaman ini, dan angka serta senarai di bawah belum mengiranya.',
    'seat.nCopy': 'Salin semua',
    'seat.nCopied': 'Disalin',
    'seat.nCopyFailed': 'Kod tidak dapat disalin. Pilih kod-kod itu dan salin dengan tangan.',
    'seat.nPrint': 'Cetak halaman ini',
    'seat.nHide': 'Saya telah menyimpannya. Sembunyikan.',
    'seat.nTail':
      'Setiap kod berfungsi sekali. Empat aksara terakhirnya kekal di halaman ini, jadi apabila seseorang bertanya tentang kod yang berakhir dengan {tail}, anda boleh mencarinya dalam senarai di bawah.',
    'seat.cTitle': 'Kod yang telah dibuat setakat ini',
    'seat.cUnused': 'Belum digunakan',
    'seat.cUsed': 'Telah digunakan',
    'seat.cWithdrawn': 'Ditarik balik',
    'seat.cWithdrawnUsed': 'Ditarik balik selepas digunakan',
    'seat.cMade': 'Dibuat: {when}',
    'seat.cUsedOn': 'Digunakan: {when}',
    'seat.cWhy': 'Sebab ditarik balik:',
    'seat.wOpen': 'Tarik balik kod ini',
    'seat.wLabel': 'Mengapa kod ini ditarik balik?',
    'seat.wUnused': 'Kod itu akan berhenti berfungsi. Tiada perkara lain yang berubah.',
    'seat.wUsed':
      'Kod ini telah digunakan. Menariknya balik mengambil kursus itu daripada pelajar yang menggunakannya. Kerja yang telah dibuatnya tetap disimpan.',
    'seat.wKept':
      'Sebab disimpan dan ditunjukkan di halaman ini. Kod yang ditarik balik tidak diganti: tiada kod baharu dibuat sebagai gantinya.',
    'seat.wDo': 'Tarik balik',
    'seat.wCancel': 'Batal',
    'seat.wDone': 'Kod telah ditarik balik.',
    'seat.wDoneUsed':
      'Kod telah ditarik balik, dan pelajar yang menggunakannya tidak lagi dapat membuka kursus itu.',
    'seat.wAlready': 'Kod ini telah pun ditarik balik sebelum ini. Tiada apa-apa yang berubah.',
    'seat.bTitle': 'Cara sekolah membeli kod',
    'seat.bBody':
      'Tiada bayaran diambil di laman ini. Sekolah membayar melalui pindahan bank atau berdasarkan invois, dan seorang kakitangan kami merekodkan pesanan di sini bersama rujukan invois itu. Tiada apa-apa di halaman ini yang mengenakan bayaran kepada sesiapa, dan tiada apa-apa di sini yang boleh memulangkan wang.',
    'seat.bHow':
      'Untuk membeli kod, tulis kepada {address} dan nyatakan kursus yang mana, berapa orang pelajar dan bagaimana sekolah akan membayar. Apabila pesanan telah direkodkan, pesanan itu disenaraikan di halaman ini.',
    'seat.eSignedOut': 'Anda telah log keluar. Log masuk dan cuba lagi.',
    'seat.eNotAdmin':
      'Hanya pentadbir institusi ini boleh melakukan itu. Tiada apa-apa yang berubah.',
    'seat.eClosed': 'Kod daripada sekolah dimatikan buat masa ini. Tiada apa-apa yang berubah.',
    'seat.eOrderGone': 'Pesanan itu tidak ditemui. Tiada kod dibuat.',
    'seat.eCodeGone': 'Kod itu tidak ditemui. Tiada apa-apa yang berubah.',
    'seat.eNotEnough':
      'Pesanan ini tidak mempunyai baki kod sebanyak itu untuk dibuat. Tiada kod dibuat. Lihat angka di atas dan cuba lagi.',
    'seat.eCount': 'Taip nombor bulat dari {min} hingga {max}.',
    'seat.eReason': 'Tulis sebabnya. Sebab disimpan bersama kod.',
    'seat.eRefused': 'Perkara itu tidak dapat dilakukan. Tiada apa-apa yang berubah.',
    'seat.eUnsureIssue':
      'Kami tidak tahu sama ada kod-kod itu telah dibuat. Lihat senarai di halaman ini sebelum mencuba lagi. Jika ada kod di dalamnya yang tidak pernah ditunjukkan kepada anda, kod itu telah dibuat dan tidak boleh ditunjukkan: tarik balik kod itu dan tulis kepada kami.',
    'seat.eUnsureVoid':
      'Kami tidak dapat mengesahkan bahawa kod telah ditarik balik. Lihat senarai di halaman ini sebelum mencuba lagi.',
  },
  bn: {
    'seat.what':
      'একটি কোড মানে একটি কোর্সের একটি সংস্করণের জন্য একজন শিক্ষার্থী। স্কুল কিছু কোড কেনে, এই পৃষ্ঠায় সেগুলো তৈরি করে এবং প্রত্যেক শিক্ষার্থীকে একটি করে দেয়; যে কোড ব্যবহার করে সে কোর্সটি পায়। স্কুল দেখতে পায় তার কোন কোডগুলো ব্যবহার হয়েছে এবং কখন। শিক্ষার্থী বা কোনো নাম স্কুলকে কখনোই দেখানো হয় না। কোন কোড কাকে দেওয়া হয়েছিল তা যে স্কুল লিখে রেখেছে, সে বুঝতে পারে কার কোড ব্যবহার হয়েছে।',
    'seat.empty':
      'আপনার প্রতিষ্ঠান এখনো কোনো কোড কেনেনি। কিনলে অর্ডারটি এখানে দেখানো হবে এবং আপনি এই পৃষ্ঠাতেই কোড তৈরি করবেন।',
    'seat.tBought': 'কেনা কোড: {count}',
    'seat.tUsed': 'ব্যবহারে থাকা কোড: {count}',
    'seat.tLeft': 'এখনো তৈরি করা বাকি কোড: {count}',
    'seat.oVersion': 'সংস্করণ {number}',
    'seat.oInvoice': 'চালান: {reference}',
    'seat.oRecorded': 'কেনার তারিখ: {day}',
    'seat.oMade': 'তৈরি করা কোড: {count}',
    'seat.oUsed': 'ব্যবহার হওয়া কোড: {count}',
    'seat.oWithdrawn': 'ফিরিয়ে নেওয়া কোড: {count}',
    'seat.iLabel': 'এখন কয়টি কোড তৈরি করবেন?',
    'seat.iHelp':
      'আপনি অল্প অল্প করে তৈরি করতে পারেন: এখন একটি ক্লাস, বাকিটা পরে। একবারে {max}টির বেশি নয়। কোডগুলো একবারই দেখানো হয়, তৈরি হওয়ামাত্র।',
    'seat.iDo': 'কোড তৈরি করুন',
    'seat.iDoing': 'কোড তৈরি হচ্ছে…',
    'seat.iAll': 'এই অর্ডারের সব কোড তৈরি হয়ে গেছে।',
    'seat.nTitle': 'নতুন কোড',
    'seat.nOnce': 'এই কোডগুলো শুধু এই একবারই দেখানো হচ্ছে।',
    'seat.nBody':
      'প্রতিটি কোডের শুধু ছাপ রাখা হয়, তাই কেউ তা আবার পড়তে পারে না, যাঁরা এই সাইট চালান তাঁরাও নন। এই পৃষ্ঠা ছাড়ার আগে কোডগুলো প্রিন্ট করুন, কপি করুন বা লিখে রাখুন।',
    'seat.nLost':
      'হারিয়ে যাওয়া কোড আবার দেখানো যায় না এবং আবার তৈরিও করা যায় না। যে পাবে সে যেন ব্যবহার করতে না পারে, সে জন্য নিচের তালিকায় সেটি ফিরিয়ে নিন এবং আমাদের লিখুন।',
    'seat.nLocked':
      'এই কোডগুলো লুকানো না হওয়া পর্যন্ত এই পৃষ্ঠায় আর কিছু করা যাবে না, আর নিচের সংখ্যা ও তালিকায় এগুলো এখনো গোনা হয়নি।',
    'seat.nCopy': 'সব কপি করুন',
    'seat.nCopied': 'কপি হয়েছে',
    'seat.nCopyFailed': 'কোডগুলো কপি করা যায়নি। সেগুলো বেছে নিয়ে হাতে কপি করুন।',
    'seat.nPrint': 'এই পৃষ্ঠা প্রিন্ট করুন',
    'seat.nHide': 'আমি এগুলো রেখে দিয়েছি। লুকিয়ে ফেলুন।',
    'seat.nTail':
      'প্রতিটি কোড একবারই কাজ করে। তার শেষ চারটি অক্ষর এই পৃষ্ঠায় থেকে যায়, তাই কেউ {tail} দিয়ে শেষ হওয়া কোডটির কথা জিজ্ঞেস করলে আপনি নিচের তালিকায় সেটি খুঁজে পাবেন।',
    'seat.cTitle': 'এ পর্যন্ত তৈরি করা কোড',
    'seat.cUnused': 'এখনো ব্যবহার হয়নি',
    'seat.cUsed': 'ব্যবহার হয়েছে',
    'seat.cWithdrawn': 'ফিরিয়ে নেওয়া হয়েছে',
    'seat.cWithdrawnUsed': 'ব্যবহারের পর ফিরিয়ে নেওয়া হয়েছে',
    'seat.cMade': 'তৈরির সময়: {when}',
    'seat.cUsedOn': 'ব্যবহারের সময়: {when}',
    'seat.cWhy': 'ফিরিয়ে নেওয়ার কারণ:',
    'seat.wOpen': 'এই কোডটি ফিরিয়ে নিন',
    'seat.wLabel': 'এই কোডটি কেন ফিরিয়ে নেওয়া হচ্ছে?',
    'seat.wUnused': 'কোডটি কাজ করা বন্ধ করবে। আর কিছু বদলায় না।',
    'seat.wUsed':
      'এই কোডটি ব্যবহার হয়েছে। এটি ফিরিয়ে নিলে যে শিক্ষার্থী এটি ব্যবহার করেছে তার কাছ থেকে কোর্সটি সরিয়ে নেওয়া হয়। সে যে কাজ করে ফেলেছে তা রেখে দেওয়া হয়।',
    'seat.wKept':
      'কারণটি রাখা হয় এবং এই পৃষ্ঠায় দেখানো হয়। ফিরিয়ে নেওয়া কোডের বদলি দেওয়া হয় না: তার জায়গায় নতুন কোনো কোড তৈরি হয় না।',
    'seat.wDo': 'ফিরিয়ে নিন',
    'seat.wCancel': 'বাতিল',
    'seat.wDone': 'কোডটি ফিরিয়ে নেওয়া হয়েছে।',
    'seat.wDoneUsed':
      'কোডটি ফিরিয়ে নেওয়া হয়েছে, আর যে শিক্ষার্থী এটি ব্যবহার করেছিল সে আর কোর্সটি খুলতে পারবে না।',
    'seat.wAlready': 'এই কোডটি আগেই ফিরিয়ে নেওয়া হয়েছিল। কিছুই বদলায়নি।',
    'seat.bTitle': 'স্কুল কীভাবে কোড কেনে',
    'seat.bBody':
      'এই সাইটে কোনো পেমেন্ট নেওয়া হয় না। স্কুল ব্যাংক ট্রান্সফারে বা চালানের বিপরীতে টাকা দেয়, আর আমাদের একজন কর্মী চালানের রেফারেন্সসহ অর্ডারটি এখানে লিখে রাখেন। এই পৃষ্ঠার কিছুই কারও কাছ থেকে টাকা কাটে না, আর এখানকার কিছুই টাকা ফেরত দিতে পারে না।',
    'seat.bHow':
      'কোড কিনতে {address} ঠিকানায় লিখুন এবং জানান কোন কোর্স, কতজন শিক্ষার্থী এবং স্কুল কীভাবে টাকা দেবে। অর্ডারটি লেখা হয়ে গেলে তা এই পৃষ্ঠায় দেখানো হবে।',
    'seat.eSignedOut': 'আপনি সাইন আউট অবস্থায় আছেন। সাইন ইন করে আবার চেষ্টা করুন।',
    'seat.eNotAdmin': 'শুধু এই প্রতিষ্ঠানের একজন প্রশাসক এটি করতে পারেন। কিছুই বদলায়নি।',
    'seat.eClosed': 'স্কুলের কোড এখন বন্ধ আছে। কিছুই বদলায়নি।',
    'seat.eOrderGone': 'সেই অর্ডার পাওয়া যায়নি। কোনো কোড তৈরি হয়নি।',
    'seat.eCodeGone': 'সেই কোড পাওয়া যায়নি। কিছুই বদলায়নি।',
    'seat.eNotEnough':
      'এই অর্ডারে তৈরি করার মতো অতগুলো কোড বাকি নেই। কোনো কোড তৈরি হয়নি। ওপরের সংখ্যাটি দেখে আবার চেষ্টা করুন।',
    'seat.eCount': '{min} থেকে {max} পর্যন্ত একটি পূর্ণ সংখ্যা লিখুন।',
    'seat.eReason': 'কারণ লিখুন। কারণটি কোডের সঙ্গে রাখা হয়।',
    'seat.eRefused': 'এটি করা যায়নি। কিছুই বদলায়নি।',
    'seat.eUnsureIssue':
      'কোডগুলো তৈরি হয়েছে কি না আমরা জানি না। আবার চেষ্টা করার আগে এই পৃষ্ঠার তালিকাটি দেখুন। তাতে যদি এমন কোড থাকে যা আপনাকে কখনো দেখানো হয়নি, তবে সেগুলো তৈরি হয়েছে এবং দেখানো যাবে না: সেগুলো ফিরিয়ে নিন এবং আমাদের লিখুন।',
    'seat.eUnsureVoid':
      'কোডটি ফিরিয়ে নেওয়া হয়েছে কি না আমরা নিশ্চিত করতে পারিনি। আবার চেষ্টা করার আগে এই পৃষ্ঠার তালিকাটি দেখুন।',
  },
  hi: {
    'seat.what':
      'एक कोड यानी एक कोर्स के एक संस्करण के लिए एक शिक्षार्थी। स्कूल कुछ कोड ख़रीदता है, उन्हें इस पृष्ठ पर बनाता है और हर शिक्षार्थी को एक देता है; जो कोड इस्तेमाल करता है उसे कोर्स मिल जाता है। स्कूल देखता है कि उसके कौन से कोड इस्तेमाल हुए और कब। उसे शिक्षार्थी या कोई नाम कभी नहीं दिखाया जाता। जिस स्कूल ने लिख रखा है कि कौन सा कोड किसे दिया गया था, वह जान सकता है कि किसका कोड इस्तेमाल हुआ।',
    'seat.empty':
      'आपकी संस्था ने अभी तक कोई कोड नहीं ख़रीदा है। जब ख़रीदेगी, तो ऑर्डर यहाँ दिखेगा और आप कोड इसी पृष्ठ पर बनाएँगे।',
    'seat.tBought': 'ख़रीदे गए कोड: {count}',
    'seat.tUsed': 'इस्तेमाल में कोड: {count}',
    'seat.tLeft': 'कोड जो अभी बनाने हैं: {count}',
    'seat.oVersion': 'संस्करण {number}',
    'seat.oInvoice': 'चालान: {reference}',
    'seat.oRecorded': 'ख़रीद की तारीख़: {day}',
    'seat.oMade': 'बनाए गए कोड: {count}',
    'seat.oUsed': 'इस्तेमाल हुए कोड: {count}',
    'seat.oWithdrawn': 'वापस लिए गए कोड: {count}',
    'seat.iLabel': 'अभी कितने कोड बनाने हैं?',
    'seat.iHelp':
      'आप इन्हें थोड़ा-थोड़ा करके बना सकते हैं: एक कक्षा अभी, बाक़ी बाद में। एक बार में {max} से ज़्यादा नहीं। कोड एक ही बार दिखाए जाते हैं, बनते ही।',
    'seat.iDo': 'कोड बनाएँ',
    'seat.iDoing': 'कोड बनाए जा रहे हैं…',
    'seat.iAll': 'इस ऑर्डर के सभी कोड बनाए जा चुके हैं।',
    'seat.nTitle': 'नए कोड',
    'seat.nOnce': 'ये कोड केवल इसी एक बार दिखाए जा रहे हैं।',
    'seat.nBody':
      'हर कोड की केवल छाप रखी जाती है, इसलिए कोई उसे दोबारा नहीं पढ़ सकता, इस साइट को चलाने वाले भी नहीं। यह पृष्ठ छोड़ने से पहले इन्हें प्रिंट करें, कॉपी करें या लिख लें।',
    'seat.nLost':
      'जो कोड खो जाए वह न दोबारा दिखाया जा सकता है, न दोबारा बनाया जा सकता है। उसे नीचे की सूची में वापस ले लें ताकि जिसे मिले वह उसे इस्तेमाल न कर सके, और हमें लिखें।',
    'seat.nLocked':
      'जब तक ये कोड छिपाए नहीं जाते, इस पृष्ठ पर और कुछ नहीं किया जा सकता, और नीचे की संख्याओं और सूची में ये अभी गिने नहीं गए हैं।',
    'seat.nCopy': 'सब कॉपी करें',
    'seat.nCopied': 'कॉपी हो गए',
    'seat.nCopyFailed': 'कोड कॉपी नहीं हो सके। उन्हें चुनकर हाथ से कॉपी करें।',
    'seat.nPrint': 'यह पृष्ठ प्रिंट करें',
    'seat.nHide': 'मैंने इन्हें रख लिया है। इन्हें छिपा दें।',
    'seat.nTail':
      'हर कोड एक बार काम करता है। उसके आख़िरी चार अक्षर इस पृष्ठ पर रहते हैं, इसलिए जब कोई {tail} पर ख़त्म होने वाले कोड के बारे में पूछे, तो आप उसे नीचे की सूची में ढूँढ सकते हैं।',
    'seat.cTitle': 'अब तक बनाए गए कोड',
    'seat.cUnused': 'अभी इस्तेमाल नहीं हुआ',
    'seat.cUsed': 'इस्तेमाल हो चुका',
    'seat.cWithdrawn': 'वापस लिया गया',
    'seat.cWithdrawnUsed': 'इस्तेमाल के बाद वापस लिया गया',
    'seat.cMade': 'बनाया गया: {when}',
    'seat.cUsedOn': 'इस्तेमाल हुआ: {when}',
    'seat.cWhy': 'वापस लेने का कारण:',
    'seat.wOpen': 'यह कोड वापस लें',
    'seat.wLabel': 'यह कोड क्यों वापस लिया जा रहा है?',
    'seat.wUnused': 'कोड काम करना बंद कर देगा। और कुछ नहीं बदलता।',
    'seat.wUsed':
      'यह कोड इस्तेमाल हो चुका है। इसे वापस लेने से कोर्स उस शिक्षार्थी से ले लिया जाता है जिसने इसे इस्तेमाल किया। जो काम वह कर चुका है वह रखा जाता है।',
    'seat.wKept':
      'कारण रखा जाता है और इस पृष्ठ पर दिखाया जाता है। वापस लिए गए कोड की भरपाई नहीं होती: उसकी जगह नया कोड नहीं बनता।',
    'seat.wDo': 'वापस लें',
    'seat.wCancel': 'रद्द करें',
    'seat.wDone': 'कोड वापस ले लिया गया।',
    'seat.wDoneUsed':
      'कोड वापस ले लिया गया, और जिस शिक्षार्थी ने इसे इस्तेमाल किया था वह अब कोर्स नहीं खोल सकता।',
    'seat.wAlready': 'यह कोड पहले ही वापस लिया जा चुका था। कुछ नहीं बदला।',
    'seat.bTitle': 'स्कूल कोड कैसे ख़रीदता है',
    'seat.bBody':
      'इस साइट पर कोई भुगतान नहीं लिया जाता। स्कूल बैंक ट्रांसफ़र से या चालान के बदले भुगतान करता है, और हमारे स्टाफ़ का कोई सदस्य ऑर्डर को चालान के संदर्भ के साथ यहाँ दर्ज करता है। इस पृष्ठ की कोई चीज़ किसी से पैसा नहीं लेती, और इसकी कोई चीज़ पैसा लौटा नहीं सकती।',
    'seat.bHow':
      'कोड ख़रीदने के लिए {address} पर लिखें और बताएँ कि कौन सा कोर्स, कितने शिक्षार्थी और स्कूल कैसे भुगतान करेगा। जब ऑर्डर दर्ज हो जाएगा, तो वह इस पृष्ठ पर दिखेगा।',
    'seat.eSignedOut': 'आप साइन आउट हैं। साइन इन करके फिर कोशिश करें।',
    'seat.eNotAdmin': 'यह केवल इस संस्था का प्रशासक कर सकता है। कुछ नहीं बदला।',
    'seat.eClosed': 'स्कूलों के कोड अभी बंद हैं। कुछ नहीं बदला।',
    'seat.eOrderGone': 'वह ऑर्डर नहीं मिला। कोई कोड नहीं बना।',
    'seat.eCodeGone': 'वह कोड नहीं मिला। कुछ नहीं बदला।',
    'seat.eNotEnough':
      'इस ऑर्डर में बनाने के लिए इतने कोड बाक़ी नहीं हैं। कोई कोड नहीं बना। ऊपर की संख्या देखें और फिर कोशिश करें।',
    'seat.eCount': '{min} से {max} तक की कोई पूर्ण संख्या लिखें।',
    'seat.eReason': 'कारण लिखें। कारण कोड के साथ रखा जाता है।',
    'seat.eRefused': 'यह नहीं हो सका। कुछ नहीं बदला।',
    'seat.eUnsureIssue':
      'हमें नहीं पता कि कोड बने या नहीं। फिर कोशिश करने से पहले इस पृष्ठ की सूची देखें। अगर उसमें ऐसे कोड हैं जो आपको कभी नहीं दिखाए गए, तो वे बन चुके हैं और दिखाए नहीं जा सकते: उन्हें वापस ले लें और हमें लिखें।',
    'seat.eUnsureVoid':
      'हम पुष्टि नहीं कर सके कि कोड वापस लिया गया। फिर कोशिश करने से पहले इस पृष्ठ की सूची देखें।',
  },
  fr: {
    'seat.what':
      'Un code vaut pour un apprenant et une version d’un cours. L’école achète un certain nombre de codes, les crée sur cette page et en remet un à chaque apprenant ; la personne qui utilise un code obtient le cours. L’école voit lesquels de ses codes ont été utilisés et quand. Ni l’apprenant ni aucun nom ne lui sont jamais montrés. Une école qui a noté à qui chaque code a été remis peut savoir de qui le code a été utilisé.',
    'seat.empty':
      'Votre établissement n’a encore acheté aucun code. Quand il en achètera, la commande figurera ici et vous créerez les codes sur cette page.',
    'seat.tBought': 'Codes achetés : {count}',
    'seat.tUsed': 'Codes en cours d’utilisation : {count}',
    'seat.tLeft': 'Codes restant à créer : {count}',
    'seat.oVersion': 'Version n° {number}',
    'seat.oInvoice': 'Facture : {reference}',
    'seat.oRecorded': 'Achetés le : {day}',
    'seat.oMade': 'Codes créés : {count}',
    'seat.oUsed': 'Codes utilisés : {count}',
    'seat.oWithdrawn': 'Codes retirés : {count}',
    'seat.iLabel': 'Combien de codes créer maintenant ?',
    'seat.iHelp':
      'Vous pouvez les créer en plusieurs fois : une classe maintenant, le reste plus tard. Pas plus de {max} à la fois. Les codes sont montrés une seule fois, dès qu’ils sont créés.',
    'seat.iDo': 'Créer les codes',
    'seat.iDoing': 'Création des codes…',
    'seat.iAll': 'Tous les codes de cette commande ont été créés.',
    'seat.nTitle': 'Les nouveaux codes',
    'seat.nOnce': 'C’est la seule fois que ces codes sont montrés.',
    'seat.nBody':
      'Seule l’empreinte de chaque code est conservée : personne ne peut donc le relire, pas même les personnes qui gèrent ce site. Imprimez-les, copiez-les ou notez-les avant de quitter cette page.',
    'seat.nLost':
      'Un code perdu ne peut être ni montré de nouveau ni créé de nouveau. Retirez-le dans la liste ci-dessous pour que la personne qui le trouve ne puisse pas l’utiliser, et écrivez-nous.',
    'seat.nLocked':
      'Tant que ces codes ne sont pas masqués, rien d’autre ne peut être fait sur cette page, et les nombres et la liste ci-dessous ne les comptent pas encore.',
    'seat.nCopy': 'Tout copier',
    'seat.nCopied': 'Copié',
    'seat.nCopyFailed':
      'Les codes n’ont pas pu être copiés. Sélectionnez-les et copiez-les à la main.',
    'seat.nPrint': 'Imprimer cette page',
    'seat.nHide': 'Je les ai conservés. Masquez-les.',
    'seat.nTail':
      'Chaque code fonctionne une seule fois. Ses quatre derniers caractères restent sur cette page : quand quelqu’un vous parle du code qui se termine par {tail}, vous pouvez le retrouver dans la liste ci-dessous.',
    'seat.cTitle': 'Codes créés jusqu’ici',
    'seat.cUnused': 'Pas encore utilisé',
    'seat.cUsed': 'Utilisé',
    'seat.cWithdrawn': 'Retiré',
    'seat.cWithdrawnUsed': 'Retiré après avoir été utilisé',
    'seat.cMade': 'Créé le : {when}',
    'seat.cUsedOn': 'Utilisé le : {when}',
    'seat.cWhy': 'Raison du retrait :',
    'seat.wOpen': 'Retirer ce code',
    'seat.wLabel': 'Pourquoi ce code est-il retiré ?',
    'seat.wUnused': 'Le code cessera de fonctionner. Rien d’autre ne change.',
    'seat.wUsed':
      'Ce code a été utilisé. Le retirer enlève le cours à l’apprenant qui l’a utilisé. Le travail qu’il a déjà fait est conservé.',
    'seat.wKept':
      'La raison est conservée et montrée sur cette page. Un code retiré n’est pas remplacé : aucun nouveau code n’est créé à sa place.',
    'seat.wDo': 'Retirer',
    'seat.wCancel': 'Annuler',
    'seat.wDone': 'Le code a été retiré.',
    'seat.wDoneUsed':
      'Le code a été retiré, et l’apprenant qui l’avait utilisé ne peut plus ouvrir le cours.',
    'seat.wAlready': 'Ce code avait déjà été retiré. Rien n’a été modifié.',
    'seat.bTitle': 'Comment une école achète des codes',
    'seat.bBody':
      'Aucun paiement n’est encaissé sur ce site. L’école paie par virement bancaire ou sur facture, et un membre de notre personnel enregistre ici la commande avec la référence de la facture. Rien sur cette page ne débite qui que ce soit, et rien ici ne peut rendre de l’argent.',
    'seat.bHow':
      'Pour acheter des codes, écrivez à {address} en indiquant quel cours, combien d’apprenants et comment l’école paiera. Une fois la commande enregistrée, elle figure sur cette page.',
    'seat.eSignedOut': 'Vous êtes déconnecté. Connectez-vous et réessayez.',
    'seat.eNotAdmin':
      'Seul un administrateur de cet établissement peut faire cela. Rien n’a été modifié.',
    'seat.eClosed': 'Les codes des écoles sont désactivés pour le moment. Rien n’a été modifié.',
    'seat.eOrderGone': 'Cette commande est introuvable. Aucun code n’a été créé.',
    'seat.eCodeGone': 'Ce code est introuvable. Rien n’a été modifié.',
    'seat.eNotEnough':
      'Il ne reste pas autant de codes à créer dans cette commande. Aucun code n’a été créé. Regardez le nombre ci-dessus et réessayez.',
    'seat.eCount': 'Saisissez un nombre entier de {min} à {max}.',
    'seat.eReason': 'Écrivez la raison. Elle est conservée avec le code.',
    'seat.eRefused': 'Cela n’a pas pu être fait. Rien n’a été modifié.',
    'seat.eUnsureIssue':
      'Nous ne savons pas si les codes ont été créés. Regardez la liste sur cette page avant de réessayer. Si elle contient des codes qui ne vous ont jamais été montrés, ils ont été créés et ne peuvent pas être montrés : retirez-les et écrivez-nous.',
    'seat.eUnsureVoid':
      'Nous n’avons pas pu confirmer que le code a été retiré. Regardez la liste sur cette page avant de réessayer.',
  },
  es: {
    'seat.what':
      'Un código es un alumno para una versión de un curso. La escuela compra una cantidad de códigos, los crea en esta página y entrega uno a cada alumno; quien usa un código obtiene el curso. La escuela ve cuáles de sus códigos se han usado y cuándo. Nunca se le muestra el alumno ni ningún nombre. Una escuela que anotó a quién le dio cada código puede saber de quién es el código que se usó.',
    'seat.empty':
      'Su institución todavía no ha comprado ningún código. Cuando lo haga, el pedido aparecerá aquí y usted creará los códigos en esta página.',
    'seat.tBought': 'Códigos comprados: {count}',
    'seat.tUsed': 'Códigos en uso: {count}',
    'seat.tLeft': 'Códigos que faltan por crear: {count}',
    'seat.oVersion': 'Versión {number}',
    'seat.oInvoice': 'Factura: {reference}',
    'seat.oRecorded': 'Fecha de compra: {day}',
    'seat.oMade': 'Códigos creados: {count}',
    'seat.oUsed': 'Códigos usados: {count}',
    'seat.oWithdrawn': 'Códigos retirados: {count}',
    'seat.iLabel': '¿Cuántos códigos crear ahora?',
    'seat.iHelp':
      'Puede crearlos poco a poco: una clase ahora, el resto más adelante. No más de {max} a la vez. Los códigos se muestran una sola vez, en cuanto se crean.',
    'seat.iDo': 'Crear los códigos',
    'seat.iDoing': 'Creando los códigos…',
    'seat.iAll': 'Ya se han creado todos los códigos de este pedido.',
    'seat.nTitle': 'Los códigos nuevos',
    'seat.nOnce': 'Esta es la única vez que se muestran estos códigos.',
    'seat.nBody':
      'Solo se guarda la huella de cada código, así que nadie puede volver a leerlo, tampoco quienes gestionan este sitio. Imprímalos, cópielos o anótelos antes de salir de esta página.',
    'seat.nLost':
      'Un código que se pierde no se puede volver a mostrar ni volver a crear. Retírelo en la lista de abajo para que quien lo encuentre no pueda usarlo, y escríbanos.',
    'seat.nLocked':
      'Hasta que estos códigos se oculten no se puede hacer nada más en esta página, y las cifras y la lista de abajo todavía no los cuentan.',
    'seat.nCopy': 'Copiar todos',
    'seat.nCopied': 'Copiados',
    'seat.nCopyFailed': 'No se pudieron copiar los códigos. Selecciónelos y cópielos a mano.',
    'seat.nPrint': 'Imprimir esta página',
    'seat.nHide': 'Ya los he guardado. Ocúltelos.',
    'seat.nTail':
      'Cada código funciona una sola vez. Sus cuatro últimos caracteres se quedan en esta página, así que cuando alguien pregunte por el código que termina en {tail}, podrá encontrarlo en la lista de abajo.',
    'seat.cTitle': 'Códigos creados hasta ahora',
    'seat.cUnused': 'Aún sin usar',
    'seat.cUsed': 'Usado',
    'seat.cWithdrawn': 'Retirado',
    'seat.cWithdrawnUsed': 'Retirado después de usarse',
    'seat.cMade': 'Creado: {when}',
    'seat.cUsedOn': 'Usado: {when}',
    'seat.cWhy': 'Motivo de la retirada:',
    'seat.wOpen': 'Retirar este código',
    'seat.wLabel': '¿Por qué se retira este código?',
    'seat.wUnused': 'El código dejará de funcionar. No cambia nada más.',
    'seat.wUsed':
      'Este código ya se usó. Retirarlo le quita el curso al alumno que lo usó. El trabajo que ya hizo se conserva.',
    'seat.wKept':
      'El motivo se guarda y se muestra en esta página. Un código retirado no se repone: no se crea ningún código nuevo en su lugar.',
    'seat.wDo': 'Retirar',
    'seat.wCancel': 'Cancelar',
    'seat.wDone': 'El código se retiró.',
    'seat.wDoneUsed': 'El código se retiró, y el alumno que lo usó ya no puede abrir el curso.',
    'seat.wAlready': 'Este código ya se había retirado. No se cambió nada.',
    'seat.bTitle': 'Cómo compra códigos una escuela',
    'seat.bBody':
      'En este sitio no se cobra ningún pago. La escuela paga por transferencia bancaria o contra factura, y una persona de nuestro personal registra aquí el pedido con la referencia de la factura. Nada de esta página le cobra a nadie, y nada de aquí puede devolver dinero.',
    'seat.bHow':
      'Para comprar códigos, escriba a {address} e indique qué curso, cuántos alumnos y cómo pagará la escuela. Cuando el pedido quede registrado, aparecerá en esta página.',
    'seat.eSignedOut': 'Su sesión está cerrada. Inicie sesión e inténtelo de nuevo.',
    'seat.eNotAdmin':
      'Solo un administrador de esta institución puede hacer eso. No se cambió nada.',
    'seat.eClosed': 'Los códigos de escuelas están desactivados por ahora. No se cambió nada.',
    'seat.eOrderGone': 'No se encontró ese pedido. No se creó ningún código.',
    'seat.eCodeGone': 'No se encontró ese código. No se cambió nada.',
    'seat.eNotEnough':
      'A este pedido no le quedan tantos códigos por crear. No se creó ningún código. Mire la cifra de arriba e inténtelo de nuevo.',
    'seat.eCount': 'Escriba un número entero de {min} a {max}.',
    'seat.eReason': 'Escriba el motivo. El motivo se guarda con el código.',
    'seat.eRefused': 'Eso no se pudo hacer. No se cambió nada.',
    'seat.eUnsureIssue':
      'No sabemos si los códigos se crearon. Mire la lista de esta página antes de intentarlo de nuevo. Si en ella hay códigos que nunca se le mostraron, se crearon y no se pueden mostrar: retírelos y escríbanos.',
    'seat.eUnsureVoid':
      'No pudimos confirmar que el código se haya retirado. Mire la lista de esta página antes de intentarlo de nuevo.',
  },
  pt: {
    'seat.what':
      'Um código é um aluno para uma versão de um curso. A escola compra um certo número de códigos, cria-os nesta página e entrega um a cada aluno; quem usa um código fica com o curso. A escola vê quais dos seus códigos foram usados e quando. Nunca lhe é mostrado o aluno nem nome algum. Uma escola que anotou a quem deu cada código pode saber de quem é o código que foi usado.',
    'seat.empty':
      'A sua instituição ainda não comprou nenhum código. Quando comprar, a encomenda aparece aqui e é nesta página que cria os códigos.',
    'seat.tBought': 'Códigos comprados: {count}',
    'seat.tUsed': 'Códigos em uso: {count}',
    'seat.tLeft': 'Códigos ainda por criar: {count}',
    'seat.oVersion': 'Versão {number}',
    'seat.oInvoice': 'Fatura: {reference}',
    'seat.oRecorded': 'Data da compra: {day}',
    'seat.oMade': 'Códigos criados: {count}',
    'seat.oUsed': 'Códigos usados: {count}',
    'seat.oWithdrawn': 'Códigos retirados: {count}',
    'seat.iLabel': 'Quantos códigos criar agora?',
    'seat.iHelp':
      'Pode criá-los aos poucos: uma turma agora, o resto mais tarde. Não mais de {max} de cada vez. Os códigos são mostrados uma só vez, logo que são criados.',
    'seat.iDo': 'Criar os códigos',
    'seat.iDoing': 'A criar os códigos…',
    'seat.iAll': 'Todos os códigos desta encomenda já foram criados.',
    'seat.nTitle': 'Os códigos novos',
    'seat.nOnce': 'Esta é a única vez que estes códigos são mostrados.',
    'seat.nBody':
      'Só se guarda a impressão digital de cada código, por isso ninguém o pode voltar a ler, nem quem gere este site. Imprima-os, copie-os ou anote-os antes de sair desta página.',
    'seat.nLost':
      'Um código que se perde não pode voltar a ser mostrado nem voltar a ser criado. Retire-o na lista abaixo para que quem o encontrar não o possa usar, e escreva-nos.',
    'seat.nLocked':
      'Enquanto estes códigos não forem ocultados, nada mais pode ser feito nesta página, e os números e a lista abaixo ainda não os contam.',
    'seat.nCopy': 'Copiar todos',
    'seat.nCopied': 'Copiados',
    'seat.nCopyFailed': 'Não foi possível copiar os códigos. Selecione-os e copie-os à mão.',
    'seat.nPrint': 'Imprimir esta página',
    'seat.nHide': 'Já os guardei. Ocultar.',
    'seat.nTail':
      'Cada código funciona uma só vez. Os seus quatro últimos caracteres ficam nesta página, por isso, quando alguém perguntar pelo código que termina em {tail}, pode encontrá-lo na lista abaixo.',
    'seat.cTitle': 'Códigos criados até agora',
    'seat.cUnused': 'Ainda não usado',
    'seat.cUsed': 'Usado',
    'seat.cWithdrawn': 'Retirado',
    'seat.cWithdrawnUsed': 'Retirado depois de usado',
    'seat.cMade': 'Criado em: {when}',
    'seat.cUsedOn': 'Usado em: {when}',
    'seat.cWhy': 'Motivo da retirada:',
    'seat.wOpen': 'Retirar este código',
    'seat.wLabel': 'Porque está este código a ser retirado?',
    'seat.wUnused': 'O código deixa de funcionar. Nada mais muda.',
    'seat.wUsed':
      'Este código já foi usado. Retirá-lo tira o curso ao aluno que o usou. O trabalho que ele já fez é guardado.',
    'seat.wKept':
      'O motivo fica guardado e é mostrado nesta página. Um código retirado não é substituído: não é criado nenhum código novo no lugar dele.',
    'seat.wDo': 'Retirar',
    'seat.wCancel': 'Cancelar',
    'seat.wDone': 'O código foi retirado.',
    'seat.wDoneUsed': 'O código foi retirado, e o aluno que o usou deixa de poder abrir o curso.',
    'seat.wAlready': 'Este código já tinha sido retirado. Nada foi alterado.',
    'seat.bTitle': 'Como uma escola compra códigos',
    'seat.bBody':
      'Neste site não é cobrado nenhum pagamento. A escola paga por transferência bancária ou contra fatura, e uma pessoa do nosso pessoal regista aqui a encomenda com a referência da fatura. Nada nesta página cobra a quem quer que seja, e nada aqui pode devolver dinheiro.',
    'seat.bHow':
      'Para comprar códigos, escreva para {address} e diga qual o curso, quantos alunos e como a escola vai pagar. Quando a encomenda estiver registada, aparece nesta página.',
    'seat.eSignedOut': 'A sua sessão está terminada. Inicie sessão e tente de novo.',
    'seat.eNotAdmin': 'Só um administrador desta instituição pode fazer isso. Nada foi alterado.',
    'seat.eClosed': 'Os códigos de escolas estão desligados de momento. Nada foi alterado.',
    'seat.eOrderGone': 'Não foi possível encontrar essa encomenda. Nenhum código foi criado.',
    'seat.eCodeGone': 'Não foi possível encontrar esse código. Nada foi alterado.',
    'seat.eNotEnough':
      'Esta encomenda não tem tantos códigos por criar. Nenhum código foi criado. Veja o número acima e tente de novo.',
    'seat.eCount': 'Escreva um número inteiro de {min} a {max}.',
    'seat.eReason': 'Escreva o motivo. O motivo fica guardado com o código.',
    'seat.eRefused': 'Não foi possível fazer isso. Nada foi alterado.',
    'seat.eUnsureIssue':
      'Não sabemos se os códigos foram criados. Veja a lista nesta página antes de tentar de novo. Se houver nela códigos que nunca lhe foram mostrados, foram criados e não podem ser mostrados: retire-os e escreva-nos.',
    'seat.eUnsureVoid':
      'Não conseguimos confirmar que o código foi retirado. Veja a lista nesta página antes de tentar de novo.',
  },
  sw: {
    'seat.what':
      'Msimbo mmoja ni mwanafunzi mmoja kwa toleo moja la kozi moja. Shule hununua idadi fulani ya misimbo, huitengeneza kwenye ukurasa huu na humpa kila mwanafunzi mmoja; anayetumia msimbo hupata kozi. Shule huona ni misimbo yake ipi imetumika na lini. Haionyeshwi kamwe mwanafunzi wala jina lolote. Shule iliyoandika ni nani alipewa kila msimbo inaweza kujua ni msimbo wa nani uliotumika.',
    'seat.empty':
      'Taasisi yako bado haijanunua msimbo wowote. Itakaponunua, agizo litaorodheshwa hapa na utatengeneza misimbo kwenye ukurasa huu.',
    'seat.tBought': 'Misimbo iliyonunuliwa: {count}',
    'seat.tUsed': 'Misimbo inayotumika: {count}',
    'seat.tLeft': 'Misimbo ambayo bado haijatengenezwa: {count}',
    'seat.oVersion': 'Toleo la {number}',
    'seat.oInvoice': 'Ankara: {reference}',
    'seat.oRecorded': 'Tarehe ya kununua: {day}',
    'seat.oMade': 'Misimbo iliyotengenezwa: {count}',
    'seat.oUsed': 'Misimbo iliyotumika: {count}',
    'seat.oWithdrawn': 'Misimbo iliyoondolewa: {count}',
    'seat.iLabel': 'Misimbo mingapi itengenezwe sasa?',
    'seat.iHelp':
      'Unaweza kuitengeneza kidogo kidogo: darasa moja sasa, iliyobaki baadaye. Isizidi {max} kwa mara moja. Misimbo huonyeshwa mara moja tu, mara inapotengenezwa.',
    'seat.iDo': 'Tengeneza misimbo',
    'seat.iDoing': 'Misimbo inatengenezwa…',
    'seat.iAll': 'Misimbo yote ya agizo hili imeshatengenezwa.',
    'seat.nTitle': 'Misimbo mipya',
    'seat.nOnce': 'Hii ndiyo mara pekee misimbo hii inaonyeshwa.',
    'seat.nBody':
      'Ni alama tu ya kila msimbo inayohifadhiwa, kwa hiyo hakuna anayeweza kuusoma tena, hata wanaoendesha tovuti hii. Ichapishe, inakili au iandike kabla ya kuondoka kwenye ukurasa huu.',
    'seat.nLost':
      'Msimbo uliopotea hauwezi kuonyeshwa tena wala kutengenezwa tena. Uondoe kwenye orodha iliyo hapa chini ili atakayeuokota asiweze kuutumia, kisha tuandikie.',
    'seat.nLocked':
      'Hadi misimbo hii ifichwe, hakuna jambo lingine linaloweza kufanyika kwenye ukurasa huu, na namba na orodha iliyo hapa chini bado hazijaihesabu.',
    'seat.nCopy': 'Nakili yote',
    'seat.nCopied': 'Imenakiliwa',
    'seat.nCopyFailed': 'Misimbo haikuweza kunakiliwa. Ichague na uinakili kwa mkono.',
    'seat.nPrint': 'Chapisha ukurasa huu',
    'seat.nHide': 'Nimeihifadhi. Ifiche.',
    'seat.nTail':
      'Kila msimbo hufanya kazi mara moja tu. Herufi zake nne za mwisho hubaki kwenye ukurasa huu, kwa hiyo mtu akiuliza kuhusu msimbo unaoishia na {tail}, unaweza kuupata kwenye orodha iliyo hapa chini.',
    'seat.cTitle': 'Misimbo iliyotengenezwa hadi sasa',
    'seat.cUnused': 'Bado haujatumika',
    'seat.cUsed': 'Umetumika',
    'seat.cWithdrawn': 'Umeondolewa',
    'seat.cWithdrawnUsed': 'Umeondolewa baada ya kutumika',
    'seat.cMade': 'Umetengenezwa: {when}',
    'seat.cUsedOn': 'Umetumika: {when}',
    'seat.cWhy': 'Sababu ya kuondolewa:',
    'seat.wOpen': 'Ondoa msimbo huu',
    'seat.wLabel': 'Kwa nini msimbo huu unaondolewa?',
    'seat.wUnused': 'Msimbo utaacha kufanya kazi. Hakuna kingine kinachobadilika.',
    'seat.wUsed':
      'Msimbo huu umeshatumika. Kuuondoa kunamnyang’anya kozi mwanafunzi aliyeutumia. Kazi aliyokwisha fanya huhifadhiwa.',
    'seat.wKept':
      'Sababu huhifadhiwa na huonyeshwa kwenye ukurasa huu. Msimbo ulioondolewa haufidiwi: hakuna msimbo mpya unaotengenezwa mahali pake.',
    'seat.wDo': 'Ondoa',
    'seat.wCancel': 'Ghairi',
    'seat.wDone': 'Msimbo umeondolewa.',
    'seat.wDoneUsed': 'Msimbo umeondolewa, na mwanafunzi aliyeutumia hawezi tena kuifungua kozi.',
    'seat.wAlready': 'Msimbo huu ulikuwa umeshaondolewa. Hakuna kilichobadilishwa.',
    'seat.bTitle': 'Jinsi shule inavyonunua misimbo',
    'seat.bBody':
      'Hakuna malipo yanayochukuliwa kwenye tovuti hii. Shule hulipa kwa uhamisho wa benki au kwa ankara, na mfanyakazi wetu mmoja huliandika agizo hapa pamoja na kumbukumbu ya ankara. Hakuna chochote kwenye ukurasa huu kinachomtoza mtu yeyote, na hakuna chochote hapa kinachoweza kurudisha pesa.',
    'seat.bHow':
      'Ili kununua misimbo, andika kwa {address} na useme ni kozi ipi, wanafunzi wangapi na jinsi shule itakavyolipa. Agizo likishaandikwa, litaorodheshwa kwenye ukurasa huu.',
    'seat.eSignedOut': 'Umetoka kwenye akaunti. Ingia kisha ujaribu tena.',
    'seat.eNotAdmin':
      'Ni msimamizi wa taasisi hii pekee anayeweza kufanya hivyo. Hakuna kilichobadilishwa.',
    'seat.eClosed': 'Misimbo kutoka shuleni imezimwa kwa sasa. Hakuna kilichobadilishwa.',
    'seat.eOrderGone': 'Agizo hilo halikupatikana. Hakuna msimbo uliotengenezwa.',
    'seat.eCodeGone': 'Msimbo huo haukupatikana. Hakuna kilichobadilishwa.',
    'seat.eNotEnough':
      'Agizo hili halina misimbo mingi kiasi hicho iliyobaki kutengenezwa. Hakuna msimbo uliotengenezwa. Angalia namba iliyo hapo juu kisha ujaribu tena.',
    'seat.eCount': 'Andika namba kamili kuanzia {min} hadi {max}.',
    'seat.eReason': 'Andika sababu. Sababu huhifadhiwa pamoja na msimbo.',
    'seat.eRefused': 'Hilo halikuweza kufanyika. Hakuna kilichobadilishwa.',
    'seat.eUnsureIssue':
      'Hatujui kama misimbo ilitengenezwa. Angalia orodha iliyo kwenye ukurasa huu kabla ya kujaribu tena. Ikiwa ina misimbo ambayo hukuwahi kuonyeshwa, ilitengenezwa na haiwezi kuonyeshwa: iondoe kisha tuandikie.',
    'seat.eUnsureVoid':
      'Hatukuweza kuthibitisha kwamba msimbo umeondolewa. Angalia orodha iliyo kwenye ukurasa huu kabla ya kujaribu tena.',
  },
  af: {
    'seat.what':
      'Een kode is een leerder vir een weergawe van een kursus. Die skool koop ’n aantal kodes, maak hulle op hierdie bladsy en gee een vir elke leerder; wie ’n kode gebruik, kry die kursus. Die skool sien watter van sy kodes gebruik is en wanneer. Die leerder of ’n naam word nooit vir die skool gewys nie. ’n Skool wat aangeteken het wie elke kode gekry het, kan weet wie se kode gebruik is.',
    'seat.empty':
      'Jou instelling het nog geen kodes gekoop nie. Wanneer dit koop, word die bestelling hier gelys en maak jy die kodes op hierdie bladsy.',
    'seat.tBought': 'Kodes gekoop: {count}',
    'seat.tUsed': 'Kodes in gebruik: {count}',
    'seat.tLeft': 'Kodes wat nog gemaak moet word: {count}',
    'seat.oVersion': 'Weergawe {number}',
    'seat.oInvoice': 'Faktuur: {reference}',
    'seat.oRecorded': 'Gekoop op: {day}',
    'seat.oMade': 'Kodes gemaak: {count}',
    'seat.oUsed': 'Kodes gebruik: {count}',
    'seat.oWithdrawn': 'Kodes teruggetrek: {count}',
    'seat.iLabel': 'Hoeveel kodes moet nou gemaak word?',
    'seat.iHelp':
      'Jy kan hulle bietjie vir bietjie maak: een klas nou, die res later. Nie meer as {max} op ’n slag nie. Die kodes word een keer gewys, sodra hulle gemaak is.',
    'seat.iDo': 'Maak die kodes',
    'seat.iDoing': 'Die kodes word gemaak…',
    'seat.iAll': 'Al die kodes van hierdie bestelling is gemaak.',
    'seat.nTitle': 'Die nuwe kodes',
    'seat.nOnce': 'Dit is die enigste keer dat hierdie kodes gewys word.',
    'seat.nBody':
      'Slegs ’n vingerafdruk van elke kode word gehou, dus kan niemand dit weer lees nie, ook nie die mense wat hierdie werf bestuur nie. Druk hulle, kopieer hulle of skryf hulle neer voordat jy hierdie bladsy verlaat.',
    'seat.nLost':
      '’n Kode wat verlore raak, kan nie weer gewys en nie weer gemaak word nie. Trek dit in die lys hieronder terug sodat wie dit ook al kry, dit nie kan gebruik nie, en skryf aan ons.',
    'seat.nLocked':
      'Totdat hierdie kodes versteek word, kan niks anders op hierdie bladsy gedoen word nie, en die getalle en die lys hieronder tel hulle nog nie.',
    'seat.nCopy': 'Kopieer almal',
    'seat.nCopied': 'Gekopieer',
    'seat.nCopyFailed':
      'Die kodes kon nie gekopieer word nie. Kies hulle en kopieer hulle met die hand.',
    'seat.nPrint': 'Druk hierdie bladsy',
    'seat.nHide': 'Ek het hulle gebêre. Versteek hulle.',
    'seat.nTail':
      'Elke kode werk een keer. Sy laaste vier karakters bly op hierdie bladsy, dus wanneer iemand vra oor die kode wat op {tail} eindig, kan jy dit in die lys hieronder kry.',
    'seat.cTitle': 'Kodes wat tot dusver gemaak is',
    'seat.cUnused': 'Nog nie gebruik nie',
    'seat.cUsed': 'Gebruik',
    'seat.cWithdrawn': 'Teruggetrek',
    'seat.cWithdrawnUsed': 'Teruggetrek nadat dit gebruik is',
    'seat.cMade': 'Gemaak: {when}',
    'seat.cUsedOn': 'Gebruik: {when}',
    'seat.cWhy': 'Rede vir die terugtrekking:',
    'seat.wOpen': 'Trek hierdie kode terug',
    'seat.wLabel': 'Waarom word hierdie kode teruggetrek?',
    'seat.wUnused': 'Die kode sal ophou werk. Niks anders verander nie.',
    'seat.wUsed':
      'Hierdie kode is gebruik. Om dit terug te trek, neem die kursus weg van die leerder wat dit gebruik het. Die werk wat hulle reeds gedoen het, word gehou.',
    'seat.wKept':
      'Die rede word gehou en op hierdie bladsy gewys. ’n Teruggetrekte kode word nie vervang nie: geen nuwe kode word in sy plek gemaak nie.',
    'seat.wDo': 'Trek terug',
    'seat.wCancel': 'Kanselleer',
    'seat.wDone': 'Die kode is teruggetrek.',
    'seat.wDoneUsed':
      'Die kode is teruggetrek, en die leerder wat dit gebruik het, kan nie meer die kursus oopmaak nie.',
    'seat.wAlready': 'Hierdie kode is reeds vroeër teruggetrek. Niks is verander nie.',
    'seat.bTitle': 'Hoe ’n skool kodes koop',
    'seat.bBody':
      'Geen betaling word op hierdie werf geneem nie. ’n Skool betaal per bankoorplasing of teen ’n faktuur, en een van ons personeellede teken die bestelling hier aan met die faktuur se verwysing. Niks op hierdie bladsy vorder geld van enigiemand nie, en niks hier kan geld teruggee nie.',
    'seat.bHow':
      'Om kodes te koop, skryf aan {address} en sê watter kursus, hoeveel leerders en hoe die skool sal betaal. Wanneer die bestelling aangeteken is, word dit op hierdie bladsy gelys.',
    'seat.eSignedOut': 'Jy is afgemeld. Meld aan en probeer weer.',
    'seat.eNotAdmin':
      'Slegs ’n administrateur van hierdie instelling kan dit doen. Niks is verander nie.',
    'seat.eClosed': 'Kodes van skole is op die oomblik afgeskakel. Niks is verander nie.',
    'seat.eOrderGone': 'Daardie bestelling kon nie gevind word nie. Geen kode is gemaak nie.',
    'seat.eCodeGone': 'Daardie kode kon nie gevind word nie. Niks is verander nie.',
    'seat.eNotEnough':
      'Hierdie bestelling het nie soveel kodes oor om te maak nie. Geen kode is gemaak nie. Kyk na die getal hierbo en probeer weer.',
    'seat.eCount': 'Tik ’n heelgetal van {min} tot {max}.',
    'seat.eReason': 'Skryf die rede. Die rede word saam met die kode gehou.',
    'seat.eRefused': 'Dit kon nie gedoen word nie. Niks is verander nie.',
    'seat.eUnsureIssue':
      'Ons weet nie of die kodes gemaak is nie. Kyk na die lys op hierdie bladsy voordat jy weer probeer. As daar kodes in is wat nooit vir jou gewys is nie, is hulle gemaak en kan hulle nie gewys word nie: trek hulle terug en skryf aan ons.',
    'seat.eUnsureVoid':
      'Ons kon nie bevestig dat die kode teruggetrek is nie. Kyk na die lys op hierdie bladsy voordat jy weer probeer.',
  },
  'zh-hans': {
    'seat.what':
      '一个代码对应一门课程的一个版本的一位学习者。学校购买一定数量的代码，在本页生成，并发给每位学习者一个；谁使用代码，谁就得到课程。学校能看到它的哪些代码已被使用以及使用时间。学校永远看不到学习者，也看不到任何姓名。如果学校记下了每个代码发给了谁，它就能知道被使用的是谁的代码。',
    'seat.empty': '你的机构还没有购买任何代码。购买之后，订单会列在这里，你在本页生成代码。',
    'seat.tBought': '已购买的代码：{count}',
    'seat.tUsed': '使用中的代码：{count}',
    'seat.tLeft': '尚待生成的代码：{count}',
    'seat.oVersion': '第 {number} 版',
    'seat.oInvoice': '发票：{reference}',
    'seat.oRecorded': '购买日期：{day}',
    'seat.oMade': '已生成的代码：{count}',
    'seat.oUsed': '已使用的代码：{count}',
    'seat.oWithdrawn': '已撤回的代码：{count}',
    'seat.iLabel': '现在生成多少个代码？',
    'seat.iHelp': '可以分批生成：现在一个班，其余以后再说。一次不超过 {max} 个。代码一生成就显示，而且只显示一次。',
    'seat.iDo': '生成代码',
    'seat.iDoing': '正在生成代码…',
    'seat.iAll': '这份订单的所有代码都已生成。',
    'seat.nTitle': '新代码',
    'seat.nOnce': '这些代码只在这一次显示。',
    'seat.nBody': '每个代码只保存它的指纹，所以没有人能再把它读出来，运营本站的人也不能。离开本页之前，请把它们打印、复制或记下来。',
    'seat.nLost': '丢失的代码无法再次显示，也无法重新生成。请在下面的列表中撤回它，免得捡到的人使用，并写信给我们。',
    'seat.nLocked': '在隐藏这些代码之前，本页上不能进行其他操作，下面的数字和列表也还没有把它们算进去。',
    'seat.nCopy': '全部复制',
    'seat.nCopied': '已复制',
    'seat.nCopyFailed': '无法复制这些代码。请选中它们，手动复制。',
    'seat.nPrint': '打印本页',
    'seat.nHide': '我已经保存好了。隐藏它们。',
    'seat.nTail': '每个代码只能使用一次。它的最后四个字符会留在本页上，所以有人问起以 {tail} 结尾的代码时，你可以在下面的列表中找到它。',
    'seat.cTitle': '目前已生成的代码',
    'seat.cUnused': '尚未使用',
    'seat.cUsed': '已使用',
    'seat.cWithdrawn': '已撤回',
    'seat.cWithdrawnUsed': '使用后被撤回',
    'seat.cMade': '生成时间：{when}',
    'seat.cUsedOn': '使用时间：{when}',
    'seat.cWhy': '撤回原因：',
    'seat.wOpen': '撤回这个代码',
    'seat.wLabel': '为什么要撤回这个代码？',
    'seat.wUnused': '这个代码将失效。其他都不变。',
    'seat.wUsed': '这个代码已被使用。撤回它会把课程从使用它的学习者那里收回。学习者已经完成的学习内容会保留。',
    'seat.wKept': '原因会保存并显示在本页上。被撤回的代码不会补发：不会生成新的代码来替代它。',
    'seat.wDo': '撤回',
    'seat.wCancel': '取消',
    'seat.wDone': '代码已撤回。',
    'seat.wDoneUsed': '代码已撤回，使用过它的学习者无法再打开该课程。',
    'seat.wAlready': '这个代码此前已经被撤回。没有任何更改。',
    'seat.bTitle': '学校如何购买代码',
    'seat.bBody': '本站不收取任何款项。学校通过银行转账或凭发票付款，由我们的一位工作人员在这里登记订单并注明发票参考号。本页上没有任何东西会向任何人扣款，也没有任何东西能退款。',
    'seat.bHow': '要购买代码，请写信到 {address}，说明是哪门课程、多少位学习者以及学校如何付款。订单登记之后，会列在本页上。',
    'seat.eSignedOut': '你已退出登录。请登录后再试。',
    'seat.eNotAdmin': '只有这个机构的管理员才能这样做。没有任何更改。',
    'seat.eClosed': '学校代码目前已关闭。没有任何更改。',
    'seat.eOrderGone': '找不到那份订单。没有生成任何代码。',
    'seat.eCodeGone': '找不到那个代码。没有任何更改。',
    'seat.eNotEnough': '这份订单剩下可生成的代码没有那么多。没有生成任何代码。请看上面的数字，然后再试。',
    'seat.eCount': '请输入 {min} 到 {max} 之间的整数。',
    'seat.eReason': '请写明原因。原因会与代码一起保存。',
    'seat.eRefused': '无法完成这项操作。没有任何更改。',
    'seat.eUnsureIssue':
      '我们不知道代码是否已经生成。再次尝试之前，请先查看本页上的列表。如果其中有从未向你显示过的代码，说明它们已经生成，而且无法显示：请撤回它们并写信给我们。',
    'seat.eUnsureVoid': '我们无法确认代码是否已被撤回。再次尝试之前，请先查看本页上的列表。',
  },
  'zh-hant': {
    'seat.what':
      '一個代碼對應一門課程的一個版本的一位學習者。學校購買一定數量的代碼，在本頁產生，並發給每位學習者一個；誰使用代碼，誰就得到課程。學校能看到它的哪些代碼已被使用以及使用時間。學校永遠看不到學習者，也看不到任何姓名。如果學校記下了每個代碼發給了誰，它就能知道被使用的是誰的代碼。',
    'seat.empty': '你的機構還沒有購買任何代碼。購買之後，訂單會列在這裡，你在本頁產生代碼。',
    'seat.tBought': '已購買的代碼：{count}',
    'seat.tUsed': '使用中的代碼：{count}',
    'seat.tLeft': '尚待產生的代碼：{count}',
    'seat.oVersion': '第 {number} 版',
    'seat.oInvoice': '發票：{reference}',
    'seat.oRecorded': '購買日期：{day}',
    'seat.oMade': '已產生的代碼：{count}',
    'seat.oUsed': '已使用的代碼：{count}',
    'seat.oWithdrawn': '已撤回的代碼：{count}',
    'seat.iLabel': '現在產生多少個代碼？',
    'seat.iHelp': '可以分批產生：現在一個班，其餘以後再說。一次不超過 {max} 個。代碼一產生就顯示，而且只顯示一次。',
    'seat.iDo': '產生代碼',
    'seat.iDoing': '正在產生代碼…',
    'seat.iAll': '這份訂單的所有代碼都已產生。',
    'seat.nTitle': '新代碼',
    'seat.nOnce': '這些代碼只在這一次顯示。',
    'seat.nBody': '每個代碼只保存它的指紋，所以沒有人能再把它讀出來，營運本站的人也不能。離開本頁之前，請把它們列印、複製或記下來。',
    'seat.nLost': '遺失的代碼無法再次顯示，也無法重新產生。請在下面的清單中撤回它，免得撿到的人使用，並寫信給我們。',
    'seat.nLocked': '在隱藏這些代碼之前，本頁上不能進行其他操作，下面的數字和清單也還沒有把它們算進去。',
    'seat.nCopy': '全部複製',
    'seat.nCopied': '已複製',
    'seat.nCopyFailed': '無法複製這些代碼。請選取它們，手動複製。',
    'seat.nPrint': '列印本頁',
    'seat.nHide': '我已經保存好了。隱藏它們。',
    'seat.nTail': '每個代碼只能使用一次。它的最後四個字元會留在本頁上，所以有人問起以 {tail} 結尾的代碼時，你可以在下面的清單中找到它。',
    'seat.cTitle': '目前已產生的代碼',
    'seat.cUnused': '尚未使用',
    'seat.cUsed': '已使用',
    'seat.cWithdrawn': '已撤回',
    'seat.cWithdrawnUsed': '使用後被撤回',
    'seat.cMade': '產生時間：{when}',
    'seat.cUsedOn': '使用時間：{when}',
    'seat.cWhy': '撤回原因：',
    'seat.wOpen': '撤回這個代碼',
    'seat.wLabel': '為什麼要撤回這個代碼？',
    'seat.wUnused': '這個代碼將失效。其他都不變。',
    'seat.wUsed': '這個代碼已被使用。撤回它會把課程從使用它的學習者那裡收回。學習者已經完成的學習內容會保留。',
    'seat.wKept': '原因會保存並顯示在本頁上。被撤回的代碼不會補發：不會產生新的代碼來替代它。',
    'seat.wDo': '撤回',
    'seat.wCancel': '取消',
    'seat.wDone': '代碼已撤回。',
    'seat.wDoneUsed': '代碼已撤回，使用過它的學習者無法再開啟該課程。',
    'seat.wAlready': '這個代碼此前已經被撤回。沒有任何變更。',
    'seat.bTitle': '學校如何購買代碼',
    'seat.bBody': '本站不收取任何款項。學校透過銀行轉帳或憑發票付款，由我們的一位工作人員在這裡登記訂單並註明發票參考號。本頁上沒有任何東西會向任何人扣款，也沒有任何東西能退款。',
    'seat.bHow': '要購買代碼，請寫信到 {address}，說明是哪門課程、多少位學習者以及學校如何付款。訂單登記之後，會列在本頁上。',
    'seat.eSignedOut': '你已登出。請登入後再試。',
    'seat.eNotAdmin': '只有這個機構的管理員才能這樣做。沒有任何變更。',
    'seat.eClosed': '學校代碼目前已關閉。沒有任何變更。',
    'seat.eOrderGone': '找不到那份訂單。沒有產生任何代碼。',
    'seat.eCodeGone': '找不到那個代碼。沒有任何變更。',
    'seat.eNotEnough': '這份訂單剩下可產生的代碼沒有那麼多。沒有產生任何代碼。請看上面的數字，然後再試。',
    'seat.eCount': '請輸入 {min} 到 {max} 之間的整數。',
    'seat.eReason': '請寫明原因。原因會與代碼一起保存。',
    'seat.eRefused': '無法完成這項操作。沒有任何變更。',
    'seat.eUnsureIssue':
      '我們不知道代碼是否已經產生。再次嘗試之前，請先查看本頁上的清單。如果其中有從未向你顯示過的代碼，表示它們已經產生，而且無法顯示：請撤回它們並寫信給我們。',
    'seat.eUnsureVoid': '我們無法確認代碼是否已被撤回。再次嘗試之前，請先查看本頁上的清單。',
  },
  vi: {
    'seat.what':
      'Một mã là một học viên cho một phiên bản của một khóa học. Trường mua một số mã, tạo mã trên trang này và đưa cho mỗi học viên một mã; ai dùng mã thì nhận được khóa học. Trường thấy mã nào của mình đã được dùng và vào lúc nào. Trường không bao giờ được cho xem học viên hay bất kỳ tên nào. Trường nào có ghi lại mỗi mã đã được đưa cho ai thì có thể biết mã của ai đã được dùng.',
    'seat.empty':
      'Tổ chức của bạn chưa mua mã nào. Khi tổ chức mua, đơn hàng sẽ được liệt kê ở đây và bạn tạo mã trên trang này.',
    'seat.tBought': 'Số mã đã mua: {count}',
    'seat.tUsed': 'Số mã đang được dùng: {count}',
    'seat.tLeft': 'Số mã còn chưa tạo: {count}',
    'seat.oVersion': 'Phiên bản {number}',
    'seat.oInvoice': 'Hóa đơn: {reference}',
    'seat.oRecorded': 'Ngày mua: {day}',
    'seat.oMade': 'Số mã đã tạo: {count}',
    'seat.oUsed': 'Số mã đã được dùng: {count}',
    'seat.oWithdrawn': 'Số mã đã thu hồi: {count}',
    'seat.iLabel': 'Tạo bao nhiêu mã lúc này?',
    'seat.iHelp':
      'Bạn có thể tạo dần từng ít một: một lớp bây giờ, phần còn lại để sau. Mỗi lần không quá {max} mã. Mã chỉ hiện một lần, ngay khi được tạo.',
    'seat.iDo': 'Tạo mã',
    'seat.iDoing': 'Đang tạo mã…',
    'seat.iAll': 'Mọi mã của đơn hàng này đã được tạo.',
    'seat.nTitle': 'Các mã mới',
    'seat.nOnce': 'Đây là lần duy nhất các mã này được hiện ra.',
    'seat.nBody':
      'Chỉ dấu vân tay của mỗi mã được giữ lại, nên không ai đọc lại được mã, kể cả những người điều hành trang này. Hãy in, sao chép hoặc ghi lại các mã trước khi rời trang này.',
    'seat.nLost':
      'Mã bị mất thì không thể hiện lại và cũng không thể tạo lại. Hãy thu hồi mã đó trong danh sách bên dưới để người nhặt được không dùng được, rồi viết cho chúng tôi.',
    'seat.nLocked':
      'Cho đến khi các mã này được ẩn đi, không thể làm việc gì khác trên trang này, và các con số cùng danh sách bên dưới chưa tính đến chúng.',
    'seat.nCopy': 'Sao chép tất cả',
    'seat.nCopied': 'Đã sao chép',
    'seat.nCopyFailed': 'Không sao chép được các mã. Hãy chọn chúng và sao chép bằng tay.',
    'seat.nPrint': 'In trang này',
    'seat.nHide': 'Tôi đã lưu giữ các mã. Hãy ẩn đi.',
    'seat.nTail':
      'Mỗi mã chỉ dùng được một lần. Bốn ký tự cuối của mã vẫn ở lại trên trang này, nên khi có người hỏi về mã kết thúc bằng {tail}, bạn có thể tìm thấy nó trong danh sách bên dưới.',
    'seat.cTitle': 'Các mã đã tạo đến nay',
    'seat.cUnused': 'Chưa được dùng',
    'seat.cUsed': 'Đã được dùng',
    'seat.cWithdrawn': 'Đã thu hồi',
    'seat.cWithdrawnUsed': 'Bị thu hồi sau khi đã dùng',
    'seat.cMade': 'Thời điểm tạo: {when}',
    'seat.cUsedOn': 'Thời điểm dùng: {when}',
    'seat.cWhy': 'Lý do thu hồi:',
    'seat.wOpen': 'Thu hồi mã này',
    'seat.wLabel': 'Vì sao mã này bị thu hồi?',
    'seat.wUnused': 'Mã sẽ ngừng hoạt động. Không có gì khác thay đổi.',
    'seat.wUsed':
      'Mã này đã được dùng. Thu hồi mã sẽ lấy khóa học khỏi học viên đã dùng nó. Phần học viên ấy đã học vẫn được giữ lại.',
    'seat.wKept':
      'Lý do được giữ lại và hiện trên trang này. Mã đã thu hồi không được bù: không có mã mới nào được tạo thay cho nó.',
    'seat.wDo': 'Thu hồi',
    'seat.wCancel': 'Huỷ',
    'seat.wDone': 'Đã thu hồi mã.',
    'seat.wDoneUsed': 'Đã thu hồi mã, và học viên đã dùng mã không còn mở được khóa học nữa.',
    'seat.wAlready': 'Mã này đã bị thu hồi từ trước. Không có gì thay đổi.',
    'seat.bTitle': 'Trường mua mã như thế nào',
    'seat.bBody':
      'Trang này không thu khoản thanh toán nào. Trường trả bằng chuyển khoản ngân hàng hoặc theo hóa đơn, và một nhân viên của chúng tôi ghi đơn hàng vào đây cùng với số tham chiếu của hóa đơn. Không có gì trên trang này thu tiền của ai, và không có gì ở đây hoàn tiền được.',
    'seat.bHow':
      'Để mua mã, hãy viết đến {address} và cho biết khóa học nào, bao nhiêu học viên và trường sẽ trả tiền bằng cách nào. Khi đơn hàng đã được ghi, nó sẽ được liệt kê trên trang này.',
    'seat.eSignedOut': 'Bạn đã đăng xuất. Hãy đăng nhập rồi thử lại.',
    'seat.eNotAdmin':
      'Chỉ quản trị viên của tổ chức này mới làm được việc đó. Không có gì thay đổi.',
    'seat.eClosed': 'Mã của các trường hiện đang tắt. Không có gì thay đổi.',
    'seat.eOrderGone': 'Không tìm thấy đơn hàng đó. Không có mã nào được tạo.',
    'seat.eCodeGone': 'Không tìm thấy mã đó. Không có gì thay đổi.',
    'seat.eNotEnough':
      'Đơn hàng này không còn nhiều mã như vậy để tạo. Không có mã nào được tạo. Hãy xem con số ở trên rồi thử lại.',
    'seat.eCount': 'Hãy nhập một số nguyên từ {min} đến {max}.',
    'seat.eReason': 'Hãy viết lý do. Lý do được giữ cùng với mã.',
    'seat.eRefused': 'Không thể thực hiện việc đó. Không có gì thay đổi.',
    'seat.eUnsureIssue':
      'Chúng tôi không biết các mã đã được tạo hay chưa. Hãy xem danh sách trên trang này trước khi thử lại. Nếu trong đó có những mã chưa từng được hiện cho bạn, thì chúng đã được tạo và không thể hiện ra: hãy thu hồi chúng và viết cho chúng tôi.',
    'seat.eUnsureVoid':
      'Chúng tôi không xác nhận được là mã đã được thu hồi. Hãy xem danh sách trên trang này trước khi thử lại.',
  },
  th: {
    'seat.what':
      'รหัสหนึ่งรหัสคือผู้เรียนหนึ่งคนสำหรับหลักสูตรหนึ่งหลักสูตรในฉบับหนึ่งฉบับ โรงเรียนซื้อรหัสจำนวนหนึ่ง สร้างรหัสในหน้านี้ และให้ผู้เรียนคนละหนึ่งรหัส ผู้ใดใช้รหัสก็ได้หลักสูตรนั้น โรงเรียนเห็นว่ารหัสใดของตนถูกใช้แล้วและเมื่อใด โรงเรียนไม่เห็นผู้เรียนหรือชื่อใดเลย โรงเรียนที่จดไว้ว่าให้รหัสใดแก่ใคร ก็รู้ได้ว่ารหัสของใครถูกใช้แล้ว',
    'seat.empty':
      'สถาบันของคุณยังไม่ได้ซื้อรหัสใด เมื่อซื้อแล้ว คำสั่งซื้อจะแสดงในรายการที่นี่ และคุณสร้างรหัสในหน้านี้',
    'seat.tBought': 'รหัสที่ซื้อ: {count}',
    'seat.tUsed': 'รหัสที่ใช้งานอยู่: {count}',
    'seat.tLeft': 'รหัสที่ยังไม่ได้สร้าง: {count}',
    'seat.oVersion': 'ฉบับที่ {number}',
    'seat.oInvoice': 'ใบแจ้งหนี้: {reference}',
    'seat.oRecorded': 'วันที่ซื้อ: {day}',
    'seat.oMade': 'รหัสที่สร้างแล้ว: {count}',
    'seat.oUsed': 'รหัสที่ถูกใช้แล้ว: {count}',
    'seat.oWithdrawn': 'รหัสที่เพิกถอนแล้ว: {count}',
    'seat.iLabel': 'จะสร้างรหัสกี่รหัสในตอนนี้',
    'seat.iHelp':
      'คุณสร้างทีละน้อยได้ ตอนนี้หนึ่งชั้นเรียน ที่เหลือไว้ภายหลัง ครั้งละไม่เกิน {max} รหัส รหัสจะแสดงครั้งเดียว ทันทีที่สร้างเสร็จ',
    'seat.iDo': 'สร้างรหัส',
    'seat.iDoing': 'กำลังสร้างรหัส…',
    'seat.iAll': 'สร้างรหัสของคำสั่งซื้อนี้ครบทุกรหัสแล้ว',
    'seat.nTitle': 'รหัสใหม่',
    'seat.nOnce': 'รหัสเหล่านี้แสดงเพียงครั้งนี้ครั้งเดียว',
    'seat.nBody':
      'ระบบเก็บไว้เพียงลายนิ้วมือของแต่ละรหัส จึงไม่มีใครอ่านรหัสกลับมาได้อีก รวมทั้งผู้ดูแลเว็บไซต์นี้ด้วย โปรดพิมพ์ คัดลอก หรือจดรหัสไว้ก่อนออกจากหน้านี้',
    'seat.nLost':
      'รหัสที่หายไปจะแสดงอีกไม่ได้และสร้างใหม่ไม่ได้ โปรดเพิกถอนรหัสนั้นในรายการด้านล่างเพื่อไม่ให้ผู้ที่พบนำไปใช้ได้ แล้วเขียนถึงเรา',
    'seat.nLocked':
      'จนกว่าจะซ่อนรหัสเหล่านี้ จะทำอย่างอื่นในหน้านี้ไม่ได้ และตัวเลขกับรายการด้านล่างยังไม่ได้นับรวมรหัสเหล่านี้',
    'seat.nCopy': 'คัดลอกทั้งหมด',
    'seat.nCopied': 'คัดลอกแล้ว',
    'seat.nCopyFailed': 'คัดลอกรหัสไม่ได้ โปรดเลือกรหัสแล้วคัดลอกด้วยมือ',
    'seat.nPrint': 'พิมพ์หน้านี้',
    'seat.nHide': 'ฉันเก็บรหัสไว้แล้ว ซ่อนรหัส',
    'seat.nTail':
      'แต่ละรหัสใช้ได้ครั้งเดียว อักขระสี่ตัวสุดท้ายของรหัสยังอยู่ในหน้านี้ เมื่อมีคนถามถึงรหัสที่ลงท้ายด้วย {tail} คุณจึงหารหัสนั้นได้ในรายการด้านล่าง',
    'seat.cTitle': 'รหัสที่สร้างแล้วจนถึงตอนนี้',
    'seat.cUnused': 'ยังไม่ถูกใช้',
    'seat.cUsed': 'ถูกใช้แล้ว',
    'seat.cWithdrawn': 'เพิกถอนแล้ว',
    'seat.cWithdrawnUsed': 'เพิกถอนหลังจากถูกใช้แล้ว',
    'seat.cMade': 'สร้างเมื่อ: {when}',
    'seat.cUsedOn': 'ใช้เมื่อ: {when}',
    'seat.cWhy': 'เหตุผลที่เพิกถอน:',
    'seat.wOpen': 'เพิกถอนรหัสนี้',
    'seat.wLabel': 'เหตุใดจึงเพิกถอนรหัสนี้',
    'seat.wUnused': 'รหัสจะหยุดใช้งานได้ ไม่มีสิ่งอื่นเปลี่ยนแปลง',
    'seat.wUsed':
      'รหัสนี้ถูกใช้แล้ว การเพิกถอนจะนำหลักสูตรออกจากผู้เรียนที่ใช้รหัสนี้ งานที่ผู้เรียนทำไปแล้วจะยังเก็บไว้',
    'seat.wKept':
      'เหตุผลจะถูกเก็บไว้และแสดงในหน้านี้ รหัสที่เพิกถอนแล้วจะไม่มีการทดแทน ไม่มีการสร้างรหัสใหม่ขึ้นแทน',
    'seat.wDo': 'เพิกถอน',
    'seat.wCancel': 'ยกเลิก',
    'seat.wDone': 'เพิกถอนรหัสแล้ว',
    'seat.wDoneUsed': 'เพิกถอนรหัสแล้ว และผู้เรียนที่ใช้รหัสนี้จะเปิดหลักสูตรนั้นไม่ได้อีก',
    'seat.wAlready': 'รหัสนี้ถูกเพิกถอนไปก่อนแล้ว ไม่มีสิ่งใดเปลี่ยนแปลง',
    'seat.bTitle': 'โรงเรียนซื้อรหัสอย่างไร',
    'seat.bBody':
      'เว็บไซต์นี้ไม่รับชำระเงินใด ๆ โรงเรียนชำระด้วยการโอนเงินผ่านธนาคารหรือตามใบแจ้งหนี้ และเจ้าหน้าที่ของเราคนหนึ่งจะบันทึกคำสั่งซื้อไว้ที่นี่พร้อมเลขอ้างอิงของใบแจ้งหนี้ ไม่มีสิ่งใดในหน้านี้เรียกเก็บเงินจากผู้ใด และไม่มีสิ่งใดในที่นี้คืนเงินได้',
    'seat.bHow':
      'หากต้องการซื้อรหัส โปรดเขียนถึง {address} และบอกว่าเป็นหลักสูตรใด ผู้เรียนกี่คน และโรงเรียนจะชำระเงินอย่างไร เมื่อบันทึกคำสั่งซื้อแล้ว คำสั่งซื้อจะแสดงในหน้านี้',
    'seat.eSignedOut': 'คุณออกจากระบบแล้ว โปรดเข้าสู่ระบบแล้วลองอีกครั้ง',
    'seat.eNotAdmin': 'เฉพาะผู้ดูแลของสถาบันนี้เท่านั้นที่ทำสิ่งนั้นได้ ไม่มีสิ่งใดเปลี่ยนแปลง',
    'seat.eClosed': 'รหัสจากโรงเรียนปิดอยู่ในขณะนี้ ไม่มีสิ่งใดเปลี่ยนแปลง',
    'seat.eOrderGone': 'ไม่พบคำสั่งซื้อนั้น ไม่มีการสร้างรหัสใด',
    'seat.eCodeGone': 'ไม่พบรหัสนั้น ไม่มีสิ่งใดเปลี่ยนแปลง',
    'seat.eNotEnough':
      'คำสั่งซื้อนี้เหลือรหัสให้สร้างไม่ถึงจำนวนนั้น ไม่มีการสร้างรหัสใด โปรดดูตัวเลขด้านบนแล้วลองอีกครั้ง',
    'seat.eCount': 'โปรดพิมพ์จำนวนเต็มตั้งแต่ {min} ถึง {max}',
    'seat.eReason': 'โปรดเขียนเหตุผล เหตุผลจะถูกเก็บไว้กับรหัส',
    'seat.eRefused': 'ทำสิ่งนั้นไม่ได้ ไม่มีสิ่งใดเปลี่ยนแปลง',
    'seat.eUnsureIssue':
      'เราไม่ทราบว่าสร้างรหัสแล้วหรือไม่ โปรดดูรายการในหน้านี้ก่อนลองอีกครั้ง หากในรายการมีรหัสที่ไม่เคยแสดงให้คุณเห็น แสดงว่ารหัสถูกสร้างแล้วและแสดงไม่ได้ โปรดเพิกถอนรหัสเหล่านั้นแล้วเขียนถึงเรา',
    'seat.eUnsureVoid': 'เรายืนยันไม่ได้ว่ารหัสถูกเพิกถอนแล้ว โปรดดูรายการในหน้านี้ก่อนลองอีกครั้ง',
  },
  fil: {
    'seat.what':
      'Ang isang code ay isang mag-aaral para sa isang bersyon ng isang kurso. Bumibili ang paaralan ng ilang code, ginagawa ang mga ito sa pahinang ito at binibigyan ng tig-isa ang bawat mag-aaral; ang gumamit ng code ang makakakuha ng kurso. Nakikita ng paaralan kung alin sa mga code nito ang nagamit na at kung kailan. Hindi kailanman ipinapakita rito ang mag-aaral o anumang pangalan. Ang paaralang nagtala kung kanino ibinigay ang bawat code ay makakaalam kung kaninong code ang nagamit.',
    'seat.empty':
      'Wala pang nabibiling code ang iyong institusyon. Kapag bumili ito, ililista rito ang order at gagawin mo ang mga code sa pahinang ito.',
    'seat.tBought': 'Mga code na binili: {count}',
    'seat.tUsed': 'Mga code na ginagamit: {count}',
    'seat.tLeft': 'Mga code na gagawin pa: {count}',
    'seat.oVersion': 'Bersyon {number}',
    'seat.oInvoice': 'Invoice: {reference}',
    'seat.oRecorded': 'Petsa ng pagbili: {day}',
    'seat.oMade': 'Mga code na nagawa na: {count}',
    'seat.oUsed': 'Mga code na nagamit na: {count}',
    'seat.oWithdrawn': 'Mga code na binawi: {count}',
    'seat.iLabel': 'Ilang code ang gagawin ngayon?',
    'seat.iHelp':
      'Maaari mong gawin ang mga ito nang paunti-unti: isang klase ngayon, ang iba sa susunod. Hindi hihigit sa {max} sa isang pagkakataon. Minsan lang ipinapakita ang mga code, pagkagawa mismo sa mga ito.',
    'seat.iDo': 'Gawin ang mga code',
    'seat.iDoing': 'Ginagawa ang mga code…',
    'seat.iAll': 'Nagawa na ang lahat ng code sa order na ito.',
    'seat.nTitle': 'Ang mga bagong code',
    'seat.nOnce': 'Ngayon lang ipapakita ang mga code na ito.',
    'seat.nBody':
      'Tatak-daliri lang ng bawat code ang iniingatan, kaya walang makakabasa nito muli, kahit ang mga nagpapatakbo ng site na ito. I-print, kopyahin o isulat ang mga ito bago ka umalis sa pahinang ito.',
    'seat.nLost':
      'Ang code na nawala ay hindi na maipapakitang muli at hindi na magagawang muli. Bawiin ito sa listahan sa ibaba para hindi magamit ng makakapulot, at sumulat sa amin.',
    'seat.nLocked':
      'Hangga’t hindi itinatago ang mga code na ito, wala nang ibang magagawa sa pahinang ito, at hindi pa sila kasama sa mga bilang at sa listahan sa ibaba.',
    'seat.nCopy': 'Kopyahin lahat',
    'seat.nCopied': 'Nakopya',
    'seat.nCopyFailed':
      'Hindi nakopya ang mga code. Piliin ang mga ito at kopyahin nang mano-mano.',
    'seat.nPrint': 'I-print ang pahinang ito',
    'seat.nHide': 'Naitabi ko na ang mga ito. Itago na.',
    'seat.nTail':
      'Isang beses lang gumagana ang bawat code. Nananatili sa pahinang ito ang huling apat na character nito, kaya kapag may nagtanong tungkol sa code na nagtatapos sa {tail}, makikita mo ito sa listahan sa ibaba.',
    'seat.cTitle': 'Mga code na nagawa na sa ngayon',
    'seat.cUnused': 'Hindi pa nagagamit',
    'seat.cUsed': 'Nagamit na',
    'seat.cWithdrawn': 'Binawi',
    'seat.cWithdrawnUsed': 'Binawi matapos magamit',
    'seat.cMade': 'Ginawa: {when}',
    'seat.cUsedOn': 'Ginamit: {when}',
    'seat.cWhy': 'Dahilan ng pagbawi:',
    'seat.wOpen': 'Bawiin ang code na ito',
    'seat.wLabel': 'Bakit binabawi ang code na ito?',
    'seat.wUnused': 'Hihinto sa paggana ang code. Wala nang ibang magbabago.',
    'seat.wUsed':
      'Nagamit na ang code na ito. Kapag binawi ito, aalisin ang kurso sa mag-aaral na gumamit nito. Nananatili ang gawaing natapos na niya.',
    'seat.wKept':
      'Iniingatan ang dahilan at ipinapakita sa pahinang ito. Hindi pinapalitan ang code na binawi: walang bagong code na ginagawa kapalit nito.',
    'seat.wDo': 'Bawiin',
    'seat.wCancel': 'Kanselahin',
    'seat.wDone': 'Binawi na ang code.',
    'seat.wDoneUsed':
      'Binawi na ang code, at hindi na mabubuksan ng mag-aaral na gumamit nito ang kurso.',
    'seat.wAlready': 'Nabawi na ang code na ito noon pa. Walang nabago.',
    'seat.bTitle': 'Paano bumibili ng mga code ang isang paaralan',
    'seat.bBody':
      'Walang bayad na kinukuha sa site na ito. Nagbabayad ang paaralan sa pamamagitan ng bank transfer o batay sa invoice, at itinatala rito ng isa sa aming mga kawani ang order kasama ang sanggunian ng invoice. Walang anuman sa pahinang ito ang naniningil kaninuman, at walang anuman dito ang makapagbabalik ng pera.',
    'seat.bHow':
      'Para bumili ng mga code, sumulat sa {address} at sabihin kung aling kurso, ilang mag-aaral at paano magbabayad ang paaralan. Kapag naitala na ang order, ililista ito sa pahinang ito.',
    'seat.eSignedOut': 'Naka-sign out ka. Mag-sign in at subukan muli.',
    'seat.eNotAdmin':
      'Isang tagapangasiwa lang ng institusyong ito ang makakagawa niyan. Walang nabago.',
    'seat.eClosed': 'Nakapatay sa ngayon ang mga code mula sa mga paaralan. Walang nabago.',
    'seat.eOrderGone': 'Hindi nakita ang order na iyan. Walang code na nagawa.',
    'seat.eCodeGone': 'Hindi nakita ang code na iyan. Walang nabago.',
    'seat.eNotEnough':
      'Wala nang ganoon karaming code na magagawa sa order na ito. Walang code na nagawa. Tingnan ang bilang sa itaas at subukan muli.',
    'seat.eCount': 'Mag-type ng buong bilang mula {min} hanggang {max}.',
    'seat.eReason': 'Isulat ang dahilan. Iniingatan ang dahilan kasama ng code.',
    'seat.eRefused': 'Hindi iyon nagawa. Walang nabago.',
    'seat.eUnsureIssue':
      'Hindi namin alam kung nagawa ang mga code. Tingnan ang listahan sa pahinang ito bago subukan muli. Kung may mga code doon na hindi kailanman ipinakita sa iyo, nagawa na ang mga iyon at hindi na maipapakita: bawiin ang mga iyon at sumulat sa amin.',
    'seat.eUnsureVoid':
      'Hindi namin natiyak na nabawi ang code. Tingnan ang listahan sa pahinang ito bago subukan muli.',
  },
  uz: {
    'seat.what':
      'Bitta kod bitta kursning bitta versiyasi uchun bitta oʻquvchi. Maktab maʼlum miqdorda kod sotib oladi, ularni shu sahifada yaratadi va har bir oʻquvchiga bittadan beradi; kodni ishlatgan kishi kursni oladi. Maktab oʻz kodlaridan qaysilari va qachon ishlatilganini koʻradi. Unga oʻquvchi ham, biror ism ham hech qachon koʻrsatilmaydi. Har bir kod kimga berilganini yozib qoʻygan maktab kimning kodi ishlatilganini bila oladi.',
    'seat.empty':
      'Muassasangiz hali birorta kod sotib olmagan. Sotib olganida buyurtma shu yerda koʻrsatiladi va kodlarni shu sahifada yaratasiz.',
    'seat.tBought': 'Sotib olingan kodlar: {count}',
    'seat.tUsed': 'Ishlatilayotgan kodlar: {count}',
    'seat.tLeft': 'Hali yaratilmagan kodlar: {count}',
    'seat.oVersion': '{number}-versiya',
    'seat.oInvoice': 'Hisob-faktura: {reference}',
    'seat.oRecorded': 'Sotib olingan sana: {day}',
    'seat.oMade': 'Yaratilgan kodlar: {count}',
    'seat.oUsed': 'Ishlatilgan kodlar: {count}',
    'seat.oWithdrawn': 'Qaytarib olingan kodlar: {count}',
    'seat.iLabel': 'Hozir nechta kod yaratilsin?',
    'seat.iHelp':
      'Ularni oz-ozdan yaratishingiz mumkin: hozir bitta sinf, qolgani keyin. Bir martada {max} tadan koʻp emas. Kodlar yaratilishi bilanoq, bir marta koʻrsatiladi.',
    'seat.iDo': 'Kodlarni yaratish',
    'seat.iDoing': 'Kodlar yaratilmoqda…',
    'seat.iAll': 'Bu buyurtmaning barcha kodlari yaratilgan.',
    'seat.nTitle': 'Yangi kodlar',
    'seat.nOnce': 'Bu kodlar faqat shu bir marta koʻrsatilmoqda.',
    'seat.nBody':
      'Har bir kodning faqat barmoq izi saqlanadi, shuning uchun uni hech kim qayta oʻqiy olmaydi, bu saytni yurituvchilar ham. Bu sahifadan chiqishdan oldin ularni chop eting, nusxa oling yoki yozib oling.',
    'seat.nLost':
      'Yoʻqolgan kodni qayta koʻrsatib ham, qayta yaratib ham boʻlmaydi. Topib olgan kishi ishlata olmasligi uchun uni quyidagi roʻyxatda qaytarib oling va bizga yozing.',
    'seat.nLocked':
      'Bu kodlar yashirilmaguncha bu sahifada boshqa hech narsa qilib boʻlmaydi, quyidagi sonlar va roʻyxat esa ularni hali hisobga olmaydi.',
    'seat.nCopy': 'Hammasidan nusxa olish',
    'seat.nCopied': 'Nusxa olindi',
    'seat.nCopyFailed': 'Kodlardan nusxa olib boʻlmadi. Ularni belgilab, qoʻlda nusxa oling.',
    'seat.nPrint': 'Bu sahifani chop etish',
    'seat.nHide': 'Ularni saqlab qoʻydim. Yashirilsin.',
    'seat.nTail':
      'Har bir kod bir marta ishlaydi. Uning oxirgi toʻrtta belgisi shu sahifada qoladi, shuning uchun kimdir {tail} bilan tugaydigan kod haqida soʻrasa, uni quyidagi roʻyxatdan topa olasiz.',
    'seat.cTitle': 'Hozirgacha yaratilgan kodlar',
    'seat.cUnused': 'Hali ishlatilmagan',
    'seat.cUsed': 'Ishlatilgan',
    'seat.cWithdrawn': 'Qaytarib olingan',
    'seat.cWithdrawnUsed': 'Ishlatilgandan keyin qaytarib olingan',
    'seat.cMade': 'Yaratilgan vaqti: {when}',
    'seat.cUsedOn': 'Ishlatilgan vaqti: {when}',
    'seat.cWhy': 'Qaytarib olish sababi:',
    'seat.wOpen': 'Bu kodni qaytarib olish',
    'seat.wLabel': 'Bu kod nima uchun qaytarib olinmoqda?',
    'seat.wUnused': 'Kod ishlamay qoladi. Boshqa hech narsa oʻzgarmaydi.',
    'seat.wUsed':
      'Bu kod ishlatilgan. Uni qaytarib olish kursni uni ishlatgan oʻquvchidan olib qoʻyadi. Oʻquvchi bajarib boʻlgan ish saqlanadi.',
    'seat.wKept':
      'Sabab saqlanadi va shu sahifada koʻrsatiladi. Qaytarib olingan kod oʻrniga boshqasi berilmaydi: uning oʻrniga yangi kod yaratilmaydi.',
    'seat.wDo': 'Qaytarib olish',
    'seat.wCancel': 'Bekor qilish',
    'seat.wDone': 'Kod qaytarib olindi.',
    'seat.wDoneUsed': 'Kod qaytarib olindi, uni ishlatgan oʻquvchi esa kursni boshqa ocha olmaydi.',
    'seat.wAlready': 'Bu kod avvalroq qaytarib olingan edi. Hech narsa oʻzgarmadi.',
    'seat.bTitle': 'Maktab kodlarni qanday sotib oladi',
    'seat.bBody':
      'Bu saytda hech qanday toʻlov olinmaydi. Maktab bank oʻtkazmasi orqali yoki hisob-faktura boʻyicha toʻlaydi, xodimlarimizdan biri esa buyurtmani hisob-faktura raqami bilan shu yerga yozib qoʻyadi. Bu sahifadagi hech narsa hech kimdan pul yechmaydi va bu yerdagi hech narsa pulni qaytara olmaydi.',
    'seat.bHow':
      'Kod sotib olish uchun {address} manziliga yozing va qaysi kurs, nechta oʻquvchi va maktab qanday toʻlashini ayting. Buyurtma yozib qoʻyilgach, u shu sahifada koʻrsatiladi.',
    'seat.eSignedOut': 'Siz hisobdan chiqqansiz. Kiring va qayta urinib koʻring.',
    'seat.eNotAdmin': 'Buni faqat shu muassasaning maʼmuri qila oladi. Hech narsa oʻzgarmadi.',
    'seat.eClosed': 'Maktab kodlari hozircha oʻchirilgan. Hech narsa oʻzgarmadi.',
    'seat.eOrderGone': 'U buyurtma topilmadi. Birorta ham kod yaratilmadi.',
    'seat.eCodeGone': 'U kod topilmadi. Hech narsa oʻzgarmadi.',
    'seat.eNotEnough':
      'Bu buyurtmada yaratish uchun shuncha kod qolmagan. Birorta ham kod yaratilmadi. Yuqoridagi songa qarang va qayta urinib koʻring.',
    'seat.eCount': '{min} dan {max} gacha boʻlgan butun son yozing.',
    'seat.eReason': 'Sababini yozing. Sabab kod bilan birga saqlanadi.',
    'seat.eRefused': 'Buni bajarib boʻlmadi. Hech narsa oʻzgarmadi.',
    'seat.eUnsureIssue':
      'Kodlar yaratilgan-yaratilmaganini bilmaymiz. Qayta urinishdan oldin shu sahifadagi roʻyxatga qarang. Agar unda sizga hech qachon koʻrsatilmagan kodlar boʻlsa, ular yaratilgan va ularni koʻrsatib boʻlmaydi: ularni qaytarib oling va bizga yozing.',
    'seat.eUnsureVoid':
      'Kod qaytarib olinganini tasdiqlay olmadik. Qayta urinishdan oldin shu sahifadagi roʻyxatga qarang.',
  },
  kk: {
    'seat.what':
      'Бір код бір курстың бір нұсқасына арналған бір оқушы. Мектеп белгілі бір мөлшерде код сатып алады, оларды осы бетте жасайды және әр оқушыға біреуден береді; кодты қолданған адам курсты алады. Мектеп өз кодтарының қайсысы және қашан қолданылғанын көреді. Оған оқушы да, ешбір ат та ешқашан көрсетілмейді. Әр кодтың кімге берілгенін жазып қойған мектеп кімнің коды қолданылғанын біле алады.',
    'seat.empty':
      'Мекемеңіз әлі ешбір код сатып алған жоқ. Сатып алғанда тапсырыс осы жерде көрсетіледі және кодтарды осы бетте жасайсыз.',
    'seat.tBought': 'Сатып алынған кодтар: {count}',
    'seat.tUsed': 'Қолданыстағы кодтар: {count}',
    'seat.tLeft': 'Әлі жасалмаған кодтар: {count}',
    'seat.oVersion': '{number}-нұсқа',
    'seat.oInvoice': 'Шот-фактура: {reference}',
    'seat.oRecorded': 'Сатып алынған күні: {day}',
    'seat.oMade': 'Жасалған кодтар: {count}',
    'seat.oUsed': 'Қолданылған кодтар: {count}',
    'seat.oWithdrawn': 'Қайтарып алынған кодтар: {count}',
    'seat.iLabel': 'Қазір неше код жасалсын?',
    'seat.iHelp':
      'Оларды аз-аздан жасауға болады: қазір бір сынып, қалғаны кейін. Бір жолы {max} данадан артық емес. Кодтар жасалған бойда, бір рет көрсетіледі.',
    'seat.iDo': 'Кодтарды жасау',
    'seat.iDoing': 'Кодтар жасалып жатыр…',
    'seat.iAll': 'Бұл тапсырыстың барлық коды жасалған.',
    'seat.nTitle': 'Жаңа кодтар',
    'seat.nOnce': 'Бұл кодтар тек осы бір рет көрсетіліп тұр.',
    'seat.nBody':
      'Әр кодтың тек саусақ ізі сақталады, сондықтан оны ешкім қайта оқи алмайды, осы сайтты жүргізетіндер де. Осы беттен шықпас бұрын оларды басып шығарыңыз, көшіріңіз немесе жазып алыңыз.',
    'seat.nLost':
      'Жоғалған кодты қайта көрсету де, қайта жасау да мүмкін емес. Тауып алған адам қолдана алмауы үшін оны төмендегі тізімде қайтарып алыңыз және бізге жазыңыз.',
    'seat.nLocked':
      'Бұл кодтар жасырылғанша осы бетте басқа ештеңе істеуге болмайды, ал төмендегі сандар мен тізім оларды әлі есепке алмайды.',
    'seat.nCopy': 'Барлығын көшіру',
    'seat.nCopied': 'Көшірілді',
    'seat.nCopyFailed': 'Кодтарды көшіру мүмкін болмады. Оларды белгілеп, қолмен көшіріңіз.',
    'seat.nPrint': 'Осы бетті басып шығару',
    'seat.nHide': 'Оларды сақтап алдым. Жасыру.',
    'seat.nTail':
      'Әр код бір рет жұмыс істейді. Оның соңғы төрт таңбасы осы бетте қалады, сондықтан біреу {tail} деп аяқталатын код туралы сұраса, оны төмендегі тізімнен таба аласыз.',
    'seat.cTitle': 'Осы уақытқа дейін жасалған кодтар',
    'seat.cUnused': 'Әлі қолданылмаған',
    'seat.cUsed': 'Қолданылған',
    'seat.cWithdrawn': 'Қайтарып алынған',
    'seat.cWithdrawnUsed': 'Қолданылғаннан кейін қайтарып алынған',
    'seat.cMade': 'Жасалған уақыты: {when}',
    'seat.cUsedOn': 'Қолданылған уақыты: {when}',
    'seat.cWhy': 'Қайтарып алу себебі:',
    'seat.wOpen': 'Бұл кодты қайтарып алу',
    'seat.wLabel': 'Бұл код неге қайтарып алынып жатыр?',
    'seat.wUnused': 'Код жұмысын тоқтатады. Басқа ештеңе өзгермейді.',
    'seat.wUsed':
      'Бұл код қолданылған. Оны қайтарып алу курсты оны қолданған оқушыдан алып қояды. Оқушының орындап қойған жұмысы сақталады.',
    'seat.wKept':
      'Себеп сақталады және осы бетте көрсетіледі. Қайтарып алынған кодтың орнына басқасы берілмейді: оның орнына жаңа код жасалмайды.',
    'seat.wDo': 'Қайтарып алу',
    'seat.wCancel': 'Болдырмау',
    'seat.wDone': 'Код қайтарып алынды.',
    'seat.wDoneUsed': 'Код қайтарып алынды, ал оны қолданған оқушы курсты енді аша алмайды.',
    'seat.wAlready': 'Бұл код бұрын қайтарып алынған болатын. Ештеңе өзгерген жоқ.',
    'seat.bTitle': 'Мектеп кодтарды қалай сатып алады',
    'seat.bBody':
      'Бұл сайтта ешқандай төлем алынбайды. Мектеп банк аударымымен немесе шот-фактура бойынша төлейді, ал қызметкерлеріміздің бірі тапсырысты шот-фактураның нөмірімен осы жерге жазып қояды. Осы беттегі ештеңе ешкімнен ақша алмайды және мұндағы ештеңе ақшаны қайтара алмайды.',
    'seat.bHow':
      'Код сатып алу үшін {address} мекенжайына жазыңыз және қай курс, неше оқушы және мектеп қалай төлейтінін айтыңыз. Тапсырыс жазылғаннан кейін ол осы бетте көрсетіледі.',
    'seat.eSignedOut': 'Сіз тіркелгіден шыққансыз. Кіріп, қайталап көріңіз.',
    'seat.eNotAdmin': 'Мұны тек осы мекеменің әкімшісі жасай алады. Ештеңе өзгерген жоқ.',
    'seat.eClosed': 'Мектеп кодтары қазір өшірулі. Ештеңе өзгерген жоқ.',
    'seat.eOrderGone': 'Ол тапсырыс табылмады. Ешбір код жасалған жоқ.',
    'seat.eCodeGone': 'Ол код табылмады. Ештеңе өзгерген жоқ.',
    'seat.eNotEnough':
      'Бұл тапсырыста жасауға сонша код қалмаған. Ешбір код жасалған жоқ. Жоғарыдағы санға қарап, қайталап көріңіз.',
    'seat.eCount': '{min} мен {max} аралығындағы бүтін сан жазыңыз.',
    'seat.eReason': 'Себебін жазыңыз. Себеп кодпен бірге сақталады.',
    'seat.eRefused': 'Мұны орындау мүмкін болмады. Ештеңе өзгерген жоқ.',
    'seat.eUnsureIssue':
      'Кодтардың жасалған-жасалмағанын білмейміз. Қайталап көрмес бұрын осы беттегі тізімді қараңыз. Егер онда сізге ешқашан көрсетілмеген кодтар болса, олар жасалған және оларды көрсету мүмкін емес: оларды қайтарып алыңыз және бізге жазыңыз.',
    'seat.eUnsureVoid':
      'Кодтың қайтарып алынғанын растай алмадық. Қайталап көрмес бұрын осы беттегі тізімді қараңыз.',
  },
  az: {
    'seat.what':
      'Bir kod bir kursun bir versiyası üçün bir öyrənəndir. Məktəb müəyyən sayda kod alır, onları bu səhifədə yaradır və hər öyrənənə birini verir; kodu istifadə edən kursu alır. Məktəb kodlarından hansının nə vaxt istifadə olunduğunu görür. Öyrənən də, hər hansı ad da məktəbə heç vaxt göstərilmir. Hər kodu kimə verdiyini qeyd etmiş məktəb kimin kodunun istifadə olunduğunu bilə bilər.',
    'seat.empty':
      'Qurumunuz hələ heç bir kod almayıb. Aldıqda sifariş burada göstərilir və kodları bu səhifədə yaradırsınız.',
    'seat.tBought': 'Alınmış kodlar: {count}',
    'seat.tUsed': 'İstifadədə olan kodlar: {count}',
    'seat.tLeft': 'Hələ yaradılmamış kodlar: {count}',
    'seat.oVersion': 'Versiya {number}',
    'seat.oInvoice': 'Hesab-faktura: {reference}',
    'seat.oRecorded': 'Alınma tarixi: {day}',
    'seat.oMade': 'Yaradılmış kodlar: {count}',
    'seat.oUsed': 'İstifadə olunmuş kodlar: {count}',
    'seat.oWithdrawn': 'Geri götürülmüş kodlar: {count}',
    'seat.iLabel': 'İndi neçə kod yaradılsın?',
    'seat.iHelp':
      'Onları az-az yarada bilərsiniz: indi bir sinif, qalanı sonra. Bir dəfəyə {max} ədəddən çox olmaz. Kodlar yaradılan kimi, bir dəfə göstərilir.',
    'seat.iDo': 'Kodları yarat',
    'seat.iDoing': 'Kodlar yaradılır…',
    'seat.iAll': 'Bu sifarişin bütün kodları yaradılıb.',
    'seat.nTitle': 'Yeni kodlar',
    'seat.nOnce': 'Bu kodlar yalnız bu bir dəfə göstərilir.',
    'seat.nBody':
      'Hər kodun yalnız barmaq izi saxlanılır, buna görə onu heç kim yenidən oxuya bilməz, bu saytı idarə edənlər də. Bu səhifədən çıxmazdan əvvəl onları çap edin, kopyalayın və ya yazıb götürün.',
    'seat.nLost':
      'İtən kodu nə yenidən göstərmək, nə də yenidən yaratmaq olur. Onu tapan istifadə edə bilməsin deyə aşağıdakı siyahıda geri götürün və bizə yazın.',
    'seat.nLocked':
      'Bu kodlar gizlədilənə qədər bu səhifədə başqa heç nə etmək olmaz, aşağıdakı rəqəmlər və siyahı isə onları hələ saymır.',
    'seat.nCopy': 'Hamısını kopyala',
    'seat.nCopied': 'Kopyalandı',
    'seat.nCopyFailed': 'Kodları kopyalamaq mümkün olmadı. Onları seçib əl ilə kopyalayın.',
    'seat.nPrint': 'Bu səhifəni çap et',
    'seat.nHide': 'Onları saxladım. Gizlət.',
    'seat.nTail':
      'Hər kod bir dəfə işləyir. Onun son dörd simvolu bu səhifədə qalır, buna görə kimsə {tail} ilə bitən kod barədə soruşanda onu aşağıdakı siyahıda tapa bilərsiniz.',
    'seat.cTitle': 'İndiyədək yaradılmış kodlar',
    'seat.cUnused': 'Hələ istifadə olunmayıb',
    'seat.cUsed': 'İstifadə olunub',
    'seat.cWithdrawn': 'Geri götürülüb',
    'seat.cWithdrawnUsed': 'İstifadə olunduqdan sonra geri götürülüb',
    'seat.cMade': 'Yaradılma vaxtı: {when}',
    'seat.cUsedOn': 'İstifadə vaxtı: {when}',
    'seat.cWhy': 'Geri götürülmə səbəbi:',
    'seat.wOpen': 'Bu kodu geri götür',
    'seat.wLabel': 'Bu kod niyə geri götürülür?',
    'seat.wUnused': 'Kod işləməyi dayandıracaq. Başqa heç nə dəyişmir.',
    'seat.wUsed':
      'Bu kod istifadə olunub. Onu geri götürmək kursu onu istifadə etmiş öyrənəndən alır. Öyrənənin artıq gördüyü iş saxlanılır.',
    'seat.wKept':
      'Səbəb saxlanılır və bu səhifədə göstərilir. Geri götürülmüş kodun əvəzi verilmir: onun yerinə yeni kod yaradılmır.',
    'seat.wDo': 'Geri götür',
    'seat.wCancel': 'Ləğv et',
    'seat.wDone': 'Kod geri götürüldü.',
    'seat.wDoneUsed': 'Kod geri götürüldü, onu istifadə etmiş öyrənən isə kursu daha aça bilməz.',
    'seat.wAlready': 'Bu kod əvvəlcədən geri götürülmüşdü. Heç nə dəyişmədi.',
    'seat.bTitle': 'Məktəb kodları necə alır',
    'seat.bBody':
      'Bu saytda heç bir ödəniş alınmır. Məktəb bank köçürməsi ilə və ya hesab-faktura əsasında ödəyir, əməkdaşlarımızdan biri isə sifarişi hesab-fakturanın nömrəsi ilə burada qeyd edir. Bu səhifədəki heç nə heç kimdən pul tutmur və buradakı heç nə pulu geri qaytara bilməz.',
    'seat.bHow':
      'Kod almaq üçün {address} ünvanına yazın və hansı kurs, neçə öyrənən və məktəbin necə ödəyəcəyini bildirin. Sifariş qeyd olunduqdan sonra bu səhifədə göstərilir.',
    'seat.eSignedOut': 'Siz hesabdan çıxmısınız. Daxil olun və yenidən cəhd edin.',
    'seat.eNotAdmin': 'Bunu yalnız bu qurumun idarəçisi edə bilər. Heç nə dəyişmədi.',
    'seat.eClosed': 'Məktəb kodları hazırda söndürülüb. Heç nə dəyişmədi.',
    'seat.eOrderGone': 'Həmin sifariş tapılmadı. Heç bir kod yaradılmadı.',
    'seat.eCodeGone': 'Həmin kod tapılmadı. Heç nə dəyişmədi.',
    'seat.eNotEnough':
      'Bu sifarişdə yaratmaq üçün o qədər kod qalmayıb. Heç bir kod yaradılmadı. Yuxarıdakı rəqəmə baxın və yenidən cəhd edin.',
    'seat.eCount': '{min} ilə {max} arasında tam ədəd yazın.',
    'seat.eReason': 'Səbəbini yazın. Səbəb kodla birlikdə saxlanılır.',
    'seat.eRefused': 'Bunu etmək mümkün olmadı. Heç nə dəyişmədi.',
    'seat.eUnsureIssue':
      'Kodların yaradılıb-yaradılmadığını bilmirik. Yenidən cəhd etməzdən əvvəl bu səhifədəki siyahıya baxın. Orada sizə heç vaxt göstərilməmiş kodlar varsa, onlar yaradılıb və onları göstərmək olmur: onları geri götürün və bizə yazın.',
    'seat.eUnsureVoid':
      'Kodun geri götürüldüyünü təsdiqləyə bilmədik. Yenidən cəhd etməzdən əvvəl bu səhifədəki siyahıya baxın.',
  },
  tg: {
    'seat.what':
      'Як рамз як хонанда барои як нусхаи як курс аст. Мактаб миқдоре рамз мехарад, онҳоро дар ҳамин саҳифа месозад ва ба ҳар хонанда якто медиҳад; ҳар кӣ рамзро истифода кунад, курсро мегирад. Мактаб мебинад, ки кадом рамзҳояш ва кай истифода шудаанд. Ба он ҳеҷ гоҳ на хонанда ва на ягон ном нишон дода мешавад. Мактабе, ки навиштааст ҳар рамз ба кӣ дода шудааст, метавонад донад, ки рамзи кӣ истифода шудааст.',
    'seat.empty':
      'Муассисаи шумо ҳанӯз ягон рамз нахаридааст. Вақте ки мехарад, фармоиш дар ин ҷо номбар мешавад ва шумо рамзҳоро дар ҳамин саҳифа месозед.',
    'seat.tBought': 'Рамзҳои харидашуда: {count}',
    'seat.tUsed': 'Рамзҳои дар истифода: {count}',
    'seat.tLeft': 'Рамзҳое, ки ҳанӯз сохта нашудаанд: {count}',
    'seat.oVersion': 'Нусхаи {number}',
    'seat.oInvoice': 'Ҳисобнома-фактура: {reference}',
    'seat.oRecorded': 'Санаи харид: {day}',
    'seat.oMade': 'Рамзҳои сохташуда: {count}',
    'seat.oUsed': 'Рамзҳои истифодашуда: {count}',
    'seat.oWithdrawn': 'Рамзҳои бозпасгирифташуда: {count}',
    'seat.iLabel': 'Ҳозир чанд рамз сохта шавад?',
    'seat.iHelp':
      'Шумо метавонед онҳоро кам-кам созед: ҳозир як синф, боқимонда баъдтар. Дар як бор на бештар аз {max} адад. Рамзҳо як бор нишон дода мешаванд, ҳамин ки сохта шуданд.',
    'seat.iDo': 'Сохтани рамзҳо',
    'seat.iDoing': 'Рамзҳо сохта мешаванд…',
    'seat.iAll': 'Ҳамаи рамзҳои ин фармоиш сохта шудаанд.',
    'seat.nTitle': 'Рамзҳои нав',
    'seat.nOnce': 'Ин рамзҳо танҳо ҳамин як бор нишон дода мешаванд.',
    'seat.nBody':
      'Аз ҳар рамз танҳо изи ангушти он нигоҳ дошта мешавад, бинобар ин онро ҳеҷ кас дубора хонда наметавонад, ҳатто онҳое, ки ин сомонаро пеш мебаранд. Пеш аз тарк кардани ин саҳифа онҳоро чоп кунед, нусхабардорӣ кунед ё навишта гиред.',
    'seat.nLost':
      'Рамзи гумшударо на дубора нишон додан мумкин аст ва на дубора сохтан. Онро дар рӯйхати зер бозпас гиред, то касе ки ёфтааст, истифода карда натавонад, ва ба мо нависед.',
    'seat.nLocked':
      'То пинҳон шудани ин рамзҳо дар ин саҳифа кори дигаре кардан мумкин нест, ва рақамҳо ва рӯйхати зер онҳоро ҳанӯз ба ҳисоб намегиранд.',
    'seat.nCopy': 'Нусхабардории ҳама',
    'seat.nCopied': 'Нусхабардорӣ шуд',
    'seat.nCopyFailed':
      'Рамзҳоро нусхабардорӣ кардан имкон нашуд. Онҳоро интихоб кунед ва бо даст нусхабардорӣ кунед.',
    'seat.nPrint': 'Чоп кардани ин саҳифа',
    'seat.nHide': 'Онҳоро нигоҳ доштам. Пинҳон кунед.',
    'seat.nTail':
      'Ҳар рамз як маротиба кор мекунад. Чор аломати охирини он дар ин саҳифа мемонад, бинобар ин вақте касе дар бораи рамзе, ки бо {tail} анҷом меёбад, мепурсад, шумо онро дар рӯйхати зер ёфта метавонед.',
    'seat.cTitle': 'Рамзҳое, ки то ҳол сохта шудаанд',
    'seat.cUnused': 'Ҳанӯз истифода нашудааст',
    'seat.cUsed': 'Истифода шудааст',
    'seat.cWithdrawn': 'Бозпас гирифта шудааст',
    'seat.cWithdrawnUsed': 'Пас аз истифода бозпас гирифта шудааст',
    'seat.cMade': 'Вақти сохтан: {when}',
    'seat.cUsedOn': 'Вақти истифода: {when}',
    'seat.cWhy': 'Сабаби бозпас гирифтан:',
    'seat.wOpen': 'Бозпас гирифтани ин рамз',
    'seat.wLabel': 'Чаро ин рамз бозпас гирифта мешавад?',
    'seat.wUnused': 'Рамз аз кор мемонад. Чизи дигаре тағйир намеёбад.',
    'seat.wUsed':
      'Ин рамз истифода шудааст. Бозпас гирифтани он курсро аз хонандае, ки онро истифода кардааст, мегирад. Коре, ки ӯ аллакай иҷро кардааст, нигоҳ дошта мешавад.',
    'seat.wKept':
      'Сабаб нигоҳ дошта ва дар ин саҳифа нишон дода мешавад. Рамзи бозпасгирифташуда иваз карда намешавад: ба ҷои он рамзи нав сохта намешавад.',
    'seat.wDo': 'Бозпас гирифтан',
    'seat.wCancel': 'Бекор кардан',
    'seat.wDone': 'Рамз бозпас гирифта шуд.',
    'seat.wDoneUsed':
      'Рамз бозпас гирифта шуд, ва хонандае, ки онро истифода карда буд, дигар курсро кушода наметавонад.',
    'seat.wAlready': 'Ин рамз аллакай пештар бозпас гирифта шуда буд. Ҳеҷ чиз тағйир наёфт.',
    'seat.bTitle': 'Мактаб рамзҳоро чӣ тавр мехарад',
    'seat.bBody':
      'Дар ин сомона ҳеҷ пардохте гирифта намешавад. Мактаб бо интиқоли бонкӣ ё аз рӯи ҳисобнома-фактура пардохт мекунад, ва яке аз кормандони мо фармоишро бо рақами ҳисобнома-фактура дар ин ҷо сабт мекунад. Ҳеҷ чиз дар ин саҳифа аз касе пул намегирад, ва ҳеҷ чиз дар ин ҷо пулро баргардонда наметавонад.',
    'seat.bHow':
      'Барои харидани рамзҳо ба {address} нависед ва гӯед, ки кадом курс, чанд хонанда ва мактаб чӣ тавр пардохт мекунад. Вақте ки фармоиш сабт шуд, он дар ин саҳифа номбар мешавад.',
    'seat.eSignedOut': 'Шумо аз ҳисоб баромадаед. Ворид шавед ва дубора кӯшиш кунед.',
    'seat.eNotAdmin': 'Инро танҳо маъмури ин муассиса карда метавонад. Ҳеҷ чиз тағйир наёфт.',
    'seat.eClosed': 'Рамзҳои мактабҳо ҳоло хомӯш карда шудаанд. Ҳеҷ чиз тағйир наёфт.',
    'seat.eOrderGone': 'Он фармоиш ёфт нашуд. Ягон рамз сохта нашуд.',
    'seat.eCodeGone': 'Он рамз ёфт нашуд. Ҳеҷ чиз тағйир наёфт.',
    'seat.eNotEnough':
      'Дар ин фармоиш барои сохтан ин қадар рамз боқӣ намондааст. Ягон рамз сохта нашуд. Ба рақами боло нигаред ва дубора кӯшиш кунед.',
    'seat.eCount': 'Адади бутунро аз {min} то {max} нависед.',
    'seat.eReason': 'Сабабро нависед. Сабаб ҳамроҳи рамз нигоҳ дошта мешавад.',
    'seat.eRefused': 'Ин корро иҷро кардан имкон нашуд. Ҳеҷ чиз тағйир наёфт.',
    'seat.eUnsureIssue':
      'Мо намедонем, ки рамзҳо сохта шуданд ё не. Пеш аз кӯшиши дубора ба рӯйхати ин саҳифа нигаред. Агар дар он рамзҳое бошанд, ки ҳеҷ гоҳ ба шумо нишон дода нашудаанд, онҳо сохта шудаанд ва нишон додани онҳо мумкин нест: онҳоро бозпас гиред ва ба мо нависед.',
    'seat.eUnsureVoid':
      'Мо тасдиқ карда натавонистем, ки рамз бозпас гирифта шудааст. Пеш аз кӯшиши дубора ба рӯйхати ин саҳифа нигаред.',
  },
  ky: {
    'seat.what':
      'Бир код бир курстун бир версиясы үчүн бир окуучу. Мектеп белгилүү сандагы кодду сатып алат, аларды ушул баракта түзөт жана ар бир окуучуга бирден берет; кодду колдонгон адам курсту алат. Мектеп өз коддорунун кайсынысы жана качан колдонулганын көрөт. Ага окуучу да, кандайдыр бир ат да эч качан көрсөтүлбөйт. Ар бир код кимге берилгенин жазып койгон мектеп кимдин коду колдонулганын биле алат.',
    'seat.empty':
      'Мекемеңиз азырынча эч бир код сатып ала элек. Сатып алганда буйрутма ушул жерде көрсөтүлөт жана коддорду ушул баракта түзөсүз.',
    'seat.tBought': 'Сатып алынган коддор: {count}',
    'seat.tUsed': 'Колдонулуп жаткан коддор: {count}',
    'seat.tLeft': 'Али түзүлө элек коддор: {count}',
    'seat.oVersion': '{number}-версия',
    'seat.oInvoice': 'Эсеп-фактура: {reference}',
    'seat.oRecorded': 'Сатып алынган күнү: {day}',
    'seat.oMade': 'Түзүлгөн коддор: {count}',
    'seat.oUsed': 'Колдонулган коддор: {count}',
    'seat.oWithdrawn': 'Кайтарып алынган коддор: {count}',
    'seat.iLabel': 'Азыр канча код түзүлсүн?',
    'seat.iHelp':
      'Аларды аз-аздан түзсөңүз болот: азыр бир класс, калганы кийин. Бир жолу {max} даанадан ашык эмес. Коддор түзүлөрү менен, бир жолу көрсөтүлөт.',
    'seat.iDo': 'Коддорду түзүү',
    'seat.iDoing': 'Коддор түзүлүүдө…',
    'seat.iAll': 'Бул буйрутманын бардык коддору түзүлгөн.',
    'seat.nTitle': 'Жаңы коддор',
    'seat.nOnce': 'Бул коддор ушул бир гана жолу көрсөтүлүп жатат.',
    'seat.nBody':
      'Ар бир коддун манжа изи гана сакталат, ошондуктан аны эч ким кайра окуй албайт, бул сайтты жүргүзгөндөр да. Бул барактан чыгардан мурун аларды басып чыгарыңыз, көчүрүңүз же жазып алыңыз.',
    'seat.nLost':
      'Жоголгон кодду кайра көрсөтүүгө да, кайра түзүүгө да болбойт. Таап алган адам колдоно албашы үчүн аны төмөндөгү тизмеде кайтарып алыңыз жана бизге жазыңыз.',
    'seat.nLocked':
      'Бул коддор жашырылмайынча бул баракта башка эч нерсе кылууга болбойт, ал эми төмөндөгү сандар менен тизме аларды азырынча эсепке албайт.',
    'seat.nCopy': 'Баарын көчүрүү',
    'seat.nCopied': 'Көчүрүлдү',
    'seat.nCopyFailed': 'Коддорду көчүрүү мүмкүн болгон жок. Аларды белгилеп, кол менен көчүрүңүз.',
    'seat.nPrint': 'Бул баракты басып чыгаруу',
    'seat.nHide': 'Аларды сактап алдым. Жашыруу.',
    'seat.nTail':
      'Ар бир код бир жолу иштейт. Анын акыркы төрт белгиси ушул баракта калат, ошондуктан кимдир бирөө {tail} менен аяктаган код жөнүндө сураса, аны төмөндөгү тизмеден таба аласыз.',
    'seat.cTitle': 'Ушул убакка чейин түзүлгөн коддор',
    'seat.cUnused': 'Али колдонула элек',
    'seat.cUsed': 'Колдонулган',
    'seat.cWithdrawn': 'Кайтарып алынган',
    'seat.cWithdrawnUsed': 'Колдонулгандан кийин кайтарып алынган',
    'seat.cMade': 'Түзүлгөн убактысы: {when}',
    'seat.cUsedOn': 'Колдонулган убактысы: {when}',
    'seat.cWhy': 'Кайтарып алуунун себеби:',
    'seat.wOpen': 'Бул кодду кайтарып алуу',
    'seat.wLabel': 'Бул код эмне үчүн кайтарып алынууда?',
    'seat.wUnused': 'Код иштебей калат. Башка эч нерсе өзгөрбөйт.',
    'seat.wUsed':
      'Бул код колдонулган. Аны кайтарып алуу курсту аны колдонгон окуучудан алып коёт. Окуучунун аткарып койгон иши сакталат.',
    'seat.wKept':
      'Себеп сакталат жана ушул баракта көрсөтүлөт. Кайтарып алынган коддун ордуна башкасы берилбейт: анын ордуна жаңы код түзүлбөйт.',
    'seat.wDo': 'Кайтарып алуу',
    'seat.wCancel': 'Жокко чыгаруу',
    'seat.wDone': 'Код кайтарып алынды.',
    'seat.wDoneUsed':
      'Код кайтарып алынды, ал эми аны колдонгон окуучу курсту мындан ары ача албайт.',
    'seat.wAlready': 'Бул код мурун эле кайтарып алынган болчу. Эч нерсе өзгөргөн жок.',
    'seat.bTitle': 'Мектеп коддорду кантип сатып алат',
    'seat.bBody':
      'Бул сайтта эч кандай төлөм алынбайт. Мектеп банк которуусу менен же эсеп-фактура боюнча төлөйт, ал эми кызматкерлерибиздин бири буйрутманы эсеп-фактуранын номери менен ушул жерге жазып коёт. Бул барактагы эч нерсе эч кимден акча албайт жана бул жердеги эч нерсе акчаны кайтара албайт.',
    'seat.bHow':
      'Код сатып алуу үчүн {address} дарегине жазыңыз жана кайсы курс, канча окуучу жана мектеп кантип төлөй турганын айтыңыз. Буйрутма жазылгандан кийин ал ушул баракта көрсөтүлөт.',
    'seat.eSignedOut': 'Сиз аккаунттан чыккансыз. Кирип, кайра аракет кылыңыз.',
    'seat.eNotAdmin': 'Муну ушул мекеменин администратору гана жасай алат. Эч нерсе өзгөргөн жок.',
    'seat.eClosed': 'Мектеп коддору азыр өчүрүлгөн. Эч нерсе өзгөргөн жок.',
    'seat.eOrderGone': 'Ал буйрутма табылган жок. Эч бир код түзүлгөн жок.',
    'seat.eCodeGone': 'Ал код табылган жок. Эч нерсе өзгөргөн жок.',
    'seat.eNotEnough':
      'Бул буйрутмада түзүүгө ошончо код калган эмес. Эч бир код түзүлгөн жок. Жогорудагы санды карап, кайра аракет кылыңыз.',
    'seat.eCount': '{min} менен {max} ортосундагы бүтүн санды жазыңыз.',
    'seat.eReason': 'Себебин жазыңыз. Себеп код менен бирге сакталат.',
    'seat.eRefused': 'Муну аткаруу мүмкүн болгон жок. Эч нерсе өзгөргөн жок.',
    'seat.eUnsureIssue':
      'Коддор түзүлгөн-түзүлбөгөнүн билбейбиз. Кайра аракет кылардан мурун ушул барактагы тизмени караңыз. Эгер анда сизге эч качан көрсөтүлбөгөн коддор болсо, алар түзүлгөн жана аларды көрсөтүүгө болбойт: аларды кайтарып алыңыз жана бизге жазыңыз.',
    'seat.eUnsureVoid':
      'Коддун кайтарып алынганын ырастай алган жокпуз. Кайра аракет кылардан мурун ушул барактагы тизмени караңыз.',
  },
  tk: {
    'seat.what':
      'Bir kod bir kursuň bir wersiýasy üçin bir okuwçydyr. Mekdep belli bir mukdarda kod satyn alýar, olary şu sahypada döredýär we her okuwça birini berýär; kody ulanan adam kursy alýar. Mekdep öz kodlarynyň haýsysynyň we haçan ulanylandygyny görýär. Oňa okuwçy-da, haýsydyr bir at-da hiç haçan görkezilmeýär. Her koduň kime berlendigini ýazyp goýan mekdep kimiň kodunyň ulanylandygyny bilip biler.',
    'seat.empty':
      'Edaraňyz entek hiç bir kod satyn almady. Satyn alanda sargyt şu ýerde görkezilýär we kodlary şu sahypada döredýärsiňiz.',
    'seat.tBought': 'Satyn alnan kodlar: {count}',
    'seat.tUsed': 'Ulanylýan kodlar: {count}',
    'seat.tLeft': 'Entek döredilmedik kodlar: {count}',
    'seat.oVersion': 'Wersiýa {number}',
    'seat.oInvoice': 'Hasap-faktura: {reference}',
    'seat.oRecorded': 'Satyn alnan senesi: {day}',
    'seat.oMade': 'Döredilen kodlar: {count}',
    'seat.oUsed': 'Ulanylan kodlar: {count}',
    'seat.oWithdrawn': 'Yzyna alnan kodlar: {count}',
    'seat.iLabel': 'Häzir näçe kod döredilsin?',
    'seat.iHelp':
      'Olary az-azdan döredip bilersiňiz: häzir bir synp, galany soň. Bir gezekde {max} sanydan köp däl. Kodlar döredilen badyna, bir gezek görkezilýär.',
    'seat.iDo': 'Kodlary döretmek',
    'seat.iDoing': 'Kodlar döredilýär…',
    'seat.iAll': 'Bu sargydyň ähli kodlary döredildi.',
    'seat.nTitle': 'Täze kodlar',
    'seat.nOnce': 'Bu kodlar diňe şu bir gezek görkezilýär.',
    'seat.nBody':
      'Her koduň diňe barmak yzy saklanýar, şonuň üçin ony hiç kim täzeden okap bilmez, bu saýty ýöredýänler hem. Bu sahypadan çykmazdan öň olary çap ediň, göçüriň ýa-da ýazyp alyň.',
    'seat.nLost':
      'Ýitirilen kody täzeden görkezip hem, täzeden döredip hem bolmaýar. Tapan adam ulanyp bilmez ýaly ony aşakdaky sanawda yzyna alyň we bize ýazyň.',
    'seat.nLocked':
      'Bu kodlar gizlenýänçä bu sahypada başga hiç zat edip bolmaýar, aşakdaky sanlar we sanaw bolsa olary entek hasaba almaýar.',
    'seat.nCopy': 'Hemmesini göçürmek',
    'seat.nCopied': 'Göçürildi',
    'seat.nCopyFailed': 'Kodlary göçürip bolmady. Olary saýlap, el bilen göçüriň.',
    'seat.nPrint': 'Bu sahypany çap etmek',
    'seat.nHide': 'Olary saklap goýdum. Gizlemek.',
    'seat.nTail':
      'Her kod bir gezek işleýär. Onuň soňky dört nyşany şu sahypada galýar, şonuň üçin kimdir biri {tail} bilen gutarýan kod barada soranda ony aşakdaky sanawdan tapyp bilersiňiz.',
    'seat.cTitle': 'Şu wagta çenli döredilen kodlar',
    'seat.cUnused': 'Entek ulanylmadyk',
    'seat.cUsed': 'Ulanylan',
    'seat.cWithdrawn': 'Yzyna alnan',
    'seat.cWithdrawnUsed': 'Ulanylandan soň yzyna alnan',
    'seat.cMade': 'Döredilen wagty: {when}',
    'seat.cUsedOn': 'Ulanylan wagty: {when}',
    'seat.cWhy': 'Yzyna alynmagynyň sebäbi:',
    'seat.wOpen': 'Bu kody yzyna almak',
    'seat.wLabel': 'Bu kod näme üçin yzyna alynýar?',
    'seat.wUnused': 'Kod işlemesini bes eder. Başga hiç zat üýtgemeýär.',
    'seat.wUsed':
      'Bu kod ulanyldy. Ony yzyna almak kursy ony ulanan okuwçydan alýar. Okuwçynyň eýýäm eden işi saklanýar.',
    'seat.wKept':
      'Sebäp saklanýar we şu sahypada görkezilýär. Yzyna alnan koduň öwezi berilmeýär: onuň ýerine täze kod döredilmeýär.',
    'seat.wDo': 'Yzyna almak',
    'seat.wCancel': 'Ýatyrmak',
    'seat.wDone': 'Kod yzyna alyndy.',
    'seat.wDoneUsed': 'Kod yzyna alyndy, ony ulanan okuwçy bolsa kursy mundan beýläk açyp bilmez.',
    'seat.wAlready': 'Bu kod öň eýýäm yzyna alnypdy. Hiç zat üýtgemedi.',
    'seat.bTitle': 'Mekdep kodlary nähili satyn alýar',
    'seat.bBody':
      'Bu saýtda hiç hili töleg alynmaýar. Mekdep bank geçirimi bilen ýa-da hasap-faktura boýunça töleýär, işgärlerimiziň biri bolsa sargydy hasap-fakturanyň belgisi bilen şu ýere ýazyp goýýar. Bu sahypadaky hiç zat hiç kimden pul almaýar we bu ýerdäki hiç zat puly yzyna gaýtaryp bilmez.',
    'seat.bHow':
      'Kod satyn almak üçin {address} salgysyna ýazyň we haýsy kurs, näçe okuwçy we mekdebiň nähili töleýändigini aýdyň. Sargyt ýazylandan soň ol şu sahypada görkezilýär.',
    'seat.eSignedOut': 'Siz hasapdan çykdyňyz. Giriň we gaýtadan synanyşyň.',
    'seat.eNotAdmin': 'Muny diňe şu edaranyň administratory edip biler. Hiç zat üýtgemedi.',
    'seat.eClosed': 'Mekdep kodlary häzir öçürilen. Hiç zat üýtgemedi.',
    'seat.eOrderGone': 'Ol sargyt tapylmady. Hiç bir kod döredilmedi.',
    'seat.eCodeGone': 'Ol kod tapylmady. Hiç zat üýtgemedi.',
    'seat.eNotEnough':
      'Bu sargytda döretmek üçin şonça kod galmady. Hiç bir kod döredilmedi. Ýokardaky sana serediň we gaýtadan synanyşyň.',
    'seat.eCount': '{min} bilen {max} aralygyndaky bitin san ýazyň.',
    'seat.eReason': 'Sebäbini ýazyň. Sebäp kod bilen bile saklanýar.',
    'seat.eRefused': 'Muny edip bolmady. Hiç zat üýtgemedi.',
    'seat.eUnsureIssue':
      'Kodlaryň döredilendigini ýa-da döredilmändigini bilmeýäris. Gaýtadan synanyşmazdan öň şu sahypadaky sanawa serediň. Eger onda size hiç haçan görkezilmedik kodlar bar bolsa, olar döredildi we olary görkezip bolmaýar: olary yzyna alyň we bize ýazyň.',
    'seat.eUnsureVoid':
      'Koduň yzyna alnandygyny tassyklap bilmedik. Gaýtadan synanyşmazdan öň şu sahypadaky sanawa serediň.',
  },
  ta: {
    'seat.what':
      'ஒரு குறியீடு என்பது ஒரு பாடநெறியின் ஒரு பதிப்புக்கு ஒரு கற்பவர். பள்ளி குறிப்பிட்ட எண்ணிக்கையில் குறியீடுகளை வாங்குகிறது, அவற்றை இந்தப் பக்கத்தில் உருவாக்குகிறது, ஒவ்வொரு கற்பவருக்கும் ஒன்றைக் கொடுக்கிறது; குறியீட்டைப் பயன்படுத்துபவருக்குப் பாடநெறி கிடைக்கும். தன் குறியீடுகளில் எவை எப்போது பயன்படுத்தப்பட்டன என்பதைப் பள்ளி பார்க்கிறது. கற்பவரோ எந்தப் பெயருமோ அதற்கு ஒருபோதும் காட்டப்படாது. ஒவ்வொரு குறியீடும் யாருக்குக் கொடுக்கப்பட்டது என்பதைக் குறித்து வைத்திருக்கும் பள்ளி, யாருடைய குறியீடு பயன்படுத்தப்பட்டது என்பதை அறிய முடியும்.',
    'seat.empty':
      'உங்கள் நிறுவனம் இன்னும் எந்தக் குறியீட்டையும் வாங்கவில்லை. வாங்கியதும், ஆர்டர் இங்கே பட்டியலிடப்படும்; குறியீடுகளை இந்தப் பக்கத்தில் நீங்கள் உருவாக்குவீர்கள்.',
    'seat.tBought': 'வாங்கிய குறியீடுகள்: {count}',
    'seat.tUsed': 'பயன்பாட்டில் உள்ள குறியீடுகள்: {count}',
    'seat.tLeft': 'இன்னும் உருவாக்க வேண்டிய குறியீடுகள்: {count}',
    'seat.oVersion': 'பதிப்பு {number}',
    'seat.oInvoice': 'விலைப்பட்டியல்: {reference}',
    'seat.oRecorded': 'வாங்கிய தேதி: {day}',
    'seat.oMade': 'உருவாக்கிய குறியீடுகள்: {count}',
    'seat.oUsed': 'பயன்படுத்தப்பட்ட குறியீடுகள்: {count}',
    'seat.oWithdrawn': 'திரும்பப் பெறப்பட்ட குறியீடுகள்: {count}',
    'seat.iLabel': 'இப்போது எத்தனை குறியீடுகளை உருவாக்க வேண்டும்?',
    'seat.iHelp':
      'அவற்றைச் சிறிது சிறிதாக உருவாக்கலாம்: இப்போது ஒரு வகுப்பு, மீதி பின்னர். ஒரு முறையில் {max} க்கு மேல் இல்லை. குறியீடுகள் உருவாக்கப்பட்டவுடன், ஒரு முறை மட்டுமே காட்டப்படும்.',
    'seat.iDo': 'குறியீடுகளை உருவாக்கு',
    'seat.iDoing': 'குறியீடுகள் உருவாக்கப்படுகின்றன…',
    'seat.iAll': 'இந்த ஆர்டரின் எல்லாக் குறியீடுகளும் உருவாக்கப்பட்டுவிட்டன.',
    'seat.nTitle': 'புதிய குறியீடுகள்',
    'seat.nOnce': 'இந்தக் குறியீடுகள் இந்த ஒரு முறை மட்டுமே காட்டப்படுகின்றன.',
    'seat.nBody':
      'ஒவ்வொரு குறியீட்டின் கைரேகை மட்டுமே வைக்கப்படுகிறது, எனவே யாராலும் அதை மீண்டும் படிக்க முடியாது, இந்தத் தளத்தை நடத்துபவர்களாலும் முடியாது. இந்தப் பக்கத்தை விட்டு வெளியேறும் முன் அவற்றை அச்சிடுங்கள், நகலெடுங்கள் அல்லது எழுதி வையுங்கள்.',
    'seat.nLost':
      'தொலைந்த குறியீட்டை மீண்டும் காட்டவும் முடியாது, மீண்டும் உருவாக்கவும் முடியாது. அதைக் கண்டெடுப்பவர் பயன்படுத்த முடியாதபடி கீழே உள்ள பட்டியலில் அதைத் திரும்பப் பெறுங்கள், எங்களுக்கு எழுதுங்கள்.',
    'seat.nLocked':
      'இந்தக் குறியீடுகள் மறைக்கப்படும் வரை இந்தப் பக்கத்தில் வேறு எதுவும் செய்ய முடியாது; கீழே உள்ள எண்களும் பட்டியலும் இவற்றை இன்னும் கணக்கில் சேர்க்கவில்லை.',
    'seat.nCopy': 'எல்லாவற்றையும் நகலெடு',
    'seat.nCopied': 'நகலெடுக்கப்பட்டது',
    'seat.nCopyFailed':
      'குறியீடுகளை நகலெடுக்க முடியவில்லை. அவற்றைத் தேர்ந்தெடுத்துக் கையால் நகலெடுங்கள்.',
    'seat.nPrint': 'இந்தப் பக்கத்தை அச்சிடு',
    'seat.nHide': 'அவற்றை வைத்துக்கொண்டேன். மறைத்துவிடு.',
    'seat.nTail':
      'ஒவ்வொரு குறியீடும் ஒரு முறை மட்டுமே வேலை செய்யும். அதன் கடைசி நான்கு எழுத்துகள் இந்தப் பக்கத்தில் இருக்கும்; எனவே {tail} என முடியும் குறியீட்டைப் பற்றி யாராவது கேட்டால், கீழே உள்ள பட்டியலில் அதைக் கண்டுபிடிக்கலாம்.',
    'seat.cTitle': 'இதுவரை உருவாக்கிய குறியீடுகள்',
    'seat.cUnused': 'இன்னும் பயன்படுத்தப்படவில்லை',
    'seat.cUsed': 'பயன்படுத்தப்பட்டது',
    'seat.cWithdrawn': 'திரும்பப் பெறப்பட்டது',
    'seat.cWithdrawnUsed': 'பயன்படுத்தப்பட்ட பின் திரும்பப் பெறப்பட்டது',
    'seat.cMade': 'உருவாக்கப்பட்ட நேரம்: {when}',
    'seat.cUsedOn': 'பயன்படுத்தப்பட்ட நேரம்: {when}',
    'seat.cWhy': 'திரும்பப் பெற்றதற்கான காரணம்:',
    'seat.wOpen': 'இந்தக் குறியீட்டைத் திரும்பப் பெறு',
    'seat.wLabel': 'இந்தக் குறியீடு ஏன் திரும்பப் பெறப்படுகிறது?',
    'seat.wUnused': 'குறியீடு வேலை செய்வதை நிறுத்தும். வேறு எதுவும் மாறாது.',
    'seat.wUsed':
      'இந்தக் குறியீடு பயன்படுத்தப்பட்டுவிட்டது. அதைத் திரும்பப் பெற்றால், அதைப் பயன்படுத்திய கற்பவரிடமிருந்து பாடநெறி எடுக்கப்படும். அவர் ஏற்கெனவே செய்த வேலை வைத்திருக்கப்படும்.',
    'seat.wKept':
      'காரணம் வைக்கப்பட்டு இந்தப் பக்கத்தில் காட்டப்படும். திரும்பப் பெறப்பட்ட குறியீட்டுக்கு மாற்று இல்லை: அதன் இடத்தில் புதிய குறியீடு உருவாக்கப்படாது.',
    'seat.wDo': 'திரும்பப் பெறு',
    'seat.wCancel': 'ரத்து செய்',
    'seat.wDone': 'குறியீடு திரும்பப் பெறப்பட்டது.',
    'seat.wDoneUsed':
      'குறியீடு திரும்பப் பெறப்பட்டது; அதைப் பயன்படுத்திய கற்பவரால் இனி பாடநெறியைத் திறக்க முடியாது.',
    'seat.wAlready': 'இந்தக் குறியீடு முன்பே திரும்பப் பெறப்பட்டிருந்தது. எதுவும் மாற்றப்படவில்லை.',
    'seat.bTitle': 'பள்ளி குறியீடுகளை எப்படி வாங்குகிறது',
    'seat.bBody':
      'இந்தத் தளத்தில் எந்தக் கட்டணமும் பெறப்படுவதில்லை. பள்ளி வங்கிப் பரிமாற்றம் மூலமோ விலைப்பட்டியலின் பேரிலோ செலுத்துகிறது; எங்கள் பணியாளர்களில் ஒருவர் அந்த ஆர்டரை விலைப்பட்டியலின் குறிப்பு எண்ணுடன் இங்கே பதிவு செய்கிறார். இந்தப் பக்கத்தில் உள்ள எதுவும் யாரிடமும் பணம் வசூலிக்காது; இங்குள்ள எதுவும் பணத்தைத் திருப்பித் தர முடியாது.',
    'seat.bHow':
      'குறியீடுகளை வாங்க, {address} முகவரிக்கு எழுதி, எந்தப் பாடநெறி, எத்தனை கற்பவர்கள், பள்ளி எப்படிச் செலுத்தும் என்பதைச் சொல்லுங்கள். ஆர்டர் பதிவு செய்யப்பட்டதும், அது இந்தப் பக்கத்தில் பட்டியலிடப்படும்.',
    'seat.eSignedOut': 'நீங்கள் வெளியேறியுள்ளீர்கள். உள்நுழைந்து மீண்டும் முயலுங்கள்.',
    'seat.eNotAdmin':
      'இந்த நிறுவனத்தின் நிர்வாகி மட்டுமே அதைச் செய்ய முடியும். எதுவும் மாற்றப்படவில்லை.',
    'seat.eClosed': 'பள்ளிகளின் குறியீடுகள் இப்போது நிறுத்தப்பட்டுள்ளன. எதுவும் மாற்றப்படவில்லை.',
    'seat.eOrderGone': 'அந்த ஆர்டர் கிடைக்கவில்லை. எந்தக் குறியீடும் உருவாக்கப்படவில்லை.',
    'seat.eCodeGone': 'அந்தக் குறியீடு கிடைக்கவில்லை. எதுவும் மாற்றப்படவில்லை.',
    'seat.eNotEnough':
      'இந்த ஆர்டரில் உருவாக்க அத்தனை குறியீடுகள் மீதம் இல்லை. எந்தக் குறியீடும் உருவாக்கப்படவில்லை. மேலே உள்ள எண்ணைப் பார்த்து மீண்டும் முயலவும்.',
    'seat.eCount': '{min} முதல் {max} வரையிலான முழு எண்ணை உள்ளிடுங்கள்.',
    'seat.eReason': 'காரணத்தை எழுதுங்கள். காரணம் குறியீட்டுடன் வைக்கப்படும்.',
    'seat.eRefused': 'அதைச் செய்ய முடியவில்லை. எதுவும் மாற்றப்படவில்லை.',
    'seat.eUnsureIssue':
      'குறியீடுகள் உருவாக்கப்பட்டனவா என்பது எங்களுக்குத் தெரியவில்லை. மீண்டும் முயல்வதற்கு முன் இந்தப் பக்கத்தில் உள்ள பட்டியலைப் பாருங்கள். உங்களுக்கு ஒருபோதும் காட்டப்படாத குறியீடுகள் அதில் இருந்தால், அவை உருவாக்கப்பட்டுவிட்டன, அவற்றைக் காட்ட முடியாது: அவற்றைத் திரும்பப் பெற்று எங்களுக்கு எழுதுங்கள்.',
    'seat.eUnsureVoid':
      'குறியீடு திரும்பப் பெறப்பட்டதா என்பதை எங்களால் உறுதிப்படுத்த முடியவில்லை. மீண்டும் முயல்வதற்கு முன் இந்தப் பக்கத்தில் உள்ள பட்டியலைப் பாருங்கள்.',
  },
  ne: {
    'seat.what':
      'एउटा कोड भनेको एउटा कोर्सको एउटा संस्करणका लागि एक जना सिकारु हो। विद्यालयले केही सङ्ख्यामा कोड किन्छ, तिनलाई यही पृष्ठमा बनाउँछ र हरेक सिकारुलाई एउटा दिन्छ; जसले कोड प्रयोग गर्छ उसले कोर्स पाउँछ। विद्यालयले आफ्ना कुन कोड कहिले प्रयोग भए भनेर देख्छ। त्यसलाई सिकारु वा कुनै नाम कहिल्यै देखाइँदैन। कुन कोड कसलाई दिइएको थियो भनेर टिपेर राखेको विद्यालयले कसको कोड प्रयोग भयो भनेर थाहा पाउन सक्छ।',
    'seat.empty':
      'तपाईंको संस्थाले अहिलेसम्म कुनै कोड किनेको छैन। किनेपछि अर्डर यहाँ सूचीमा देखिन्छ र तपाईंले कोडहरू यही पृष्ठमा बनाउनुहुन्छ।',
    'seat.tBought': 'किनिएका कोड: {count}',
    'seat.tUsed': 'प्रयोगमा रहेका कोड: {count}',
    'seat.tLeft': 'अझै बनाउन बाँकी कोड: {count}',
    'seat.oVersion': 'संस्करण {number}',
    'seat.oInvoice': 'बीजक: {reference}',
    'seat.oRecorded': 'किनेको मिति: {day}',
    'seat.oMade': 'बनाइएका कोड: {count}',
    'seat.oUsed': 'प्रयोग भएका कोड: {count}',
    'seat.oWithdrawn': 'फिर्ता लिइएका कोड: {count}',
    'seat.iLabel': 'अहिले कति वटा कोड बनाउने?',
    'seat.iHelp':
      'तपाईंले तिनलाई थोरै-थोरै गरेर बनाउन सक्नुहुन्छ: अहिले एउटा कक्षा, बाँकी पछि। एक पटकमा {max} भन्दा बढी होइन। कोडहरू बन्नेबित्तिकै, एक पटक मात्र देखाइन्छन्।',
    'seat.iDo': 'कोड बनाउनुहोस्',
    'seat.iDoing': 'कोड बनाइँदै छन्…',
    'seat.iAll': 'यो अर्डरका सबै कोड बनाइसकिएका छन्।',
    'seat.nTitle': 'नयाँ कोडहरू',
    'seat.nOnce': 'यी कोडहरू यही एक पटक मात्र देखाइँदै छन्।',
    'seat.nBody':
      'हरेक कोडको छाप मात्र राखिन्छ, त्यसैले कसैले पनि त्यसलाई फेरि पढ्न सक्दैन, यो साइट चलाउनेहरूले पनि। यो पृष्ठ छोड्नुअघि तिनलाई प्रिन्ट गर्नुहोस्, प्रतिलिपि गर्नुहोस् वा टिप्नुहोस्।',
    'seat.nLost':
      'हराएको कोड फेरि देखाउन पनि सकिँदैन, फेरि बनाउन पनि सकिँदैन। भेट्टाउनेले प्रयोग गर्न नसकोस् भनेर त्यसलाई तलको सूचीमा फिर्ता लिनुहोस्, र हामीलाई लेख्नुहोस्।',
    'seat.nLocked':
      'यी कोडहरू नलुकाइएसम्म यो पृष्ठमा अरू केही गर्न सकिँदैन, र तलका सङ्ख्या र सूचीले यिनलाई अझै गनेका छैनन्।',
    'seat.nCopy': 'सबै प्रतिलिपि गर्नुहोस्',
    'seat.nCopied': 'प्रतिलिपि भयो',
    'seat.nCopyFailed': 'कोडहरू प्रतिलिपि गर्न सकिएन। तिनलाई छानेर हातैले प्रतिलिपि गर्नुहोस्।',
    'seat.nPrint': 'यो पृष्ठ प्रिन्ट गर्नुहोस्',
    'seat.nHide': 'मैले यिनलाई राखिसकेँ। लुकाउनुहोस्।',
    'seat.nTail':
      'हरेक कोडले एक पटक मात्र काम गर्छ। त्यसका अन्तिम चार अक्षर यो पृष्ठमा रहन्छन्, त्यसैले कसैले {tail} मा टुङ्गिने कोडबारे सोध्यो भने तपाईंले त्यसलाई तलको सूचीमा भेट्टाउन सक्नुहुन्छ।',
    'seat.cTitle': 'अहिलेसम्म बनाइएका कोड',
    'seat.cUnused': 'अझै प्रयोग भएको छैन',
    'seat.cUsed': 'प्रयोग भइसकेको',
    'seat.cWithdrawn': 'फिर्ता लिइएको',
    'seat.cWithdrawnUsed': 'प्रयोग भएपछि फिर्ता लिइएको',
    'seat.cMade': 'बनाइएको समय: {when}',
    'seat.cUsedOn': 'प्रयोग भएको समय: {when}',
    'seat.cWhy': 'फिर्ता लिनुको कारण:',
    'seat.wOpen': 'यो कोड फिर्ता लिनुहोस्',
    'seat.wLabel': 'यो कोड किन फिर्ता लिइँदै छ?',
    'seat.wUnused': 'कोडले काम गर्न छोड्नेछ। अरू केही परिवर्तन हुँदैन।',
    'seat.wUsed':
      'यो कोड प्रयोग भइसकेको छ। यसलाई फिर्ता लिँदा यसलाई प्रयोग गर्ने सिकारुबाट कोर्स हटाइन्छ। उसले गरिसकेको काम राखिन्छ।',
    'seat.wKept':
      'कारण राखिन्छ र यो पृष्ठमा देखाइन्छ। फिर्ता लिइएको कोडको सट्टा अर्को दिइँदैन: त्यसको ठाउँमा नयाँ कोड बनाइँदैन।',
    'seat.wDo': 'फिर्ता लिनुहोस्',
    'seat.wCancel': 'रद्द गर्नुहोस्',
    'seat.wDone': 'कोड फिर्ता लिइयो।',
    'seat.wDoneUsed': 'कोड फिर्ता लिइयो, र यसलाई प्रयोग गर्ने सिकारुले अब कोर्स खोल्न सक्दैन।',
    'seat.wAlready': 'यो कोड पहिले नै फिर्ता लिइसकिएको थियो। केही पनि परिवर्तन भएन।',
    'seat.bTitle': 'विद्यालयले कोड कसरी किन्छ',
    'seat.bBody':
      'यो साइटमा कुनै भुक्तानी लिइँदैन। विद्यालयले बैंक ट्रान्सफरबाट वा बीजकअनुसार तिर्छ, र हाम्रा कर्मचारीमध्ये एक जनाले अर्डरलाई बीजकको सन्दर्भसहित यहाँ दर्ता गर्छन्। यो पृष्ठको कुनै पनि कुराले कसैबाट पैसा लिँदैन, र यहाँको कुनै पनि कुराले पैसा फिर्ता गर्न सक्दैन।',
    'seat.bHow':
      'कोड किन्न {address} मा लेख्नुहोस् र कुन कोर्स, कति जना सिकारु र विद्यालयले कसरी तिर्छ भनेर भन्नुहोस्। अर्डर दर्ता भएपछि त्यो यही पृष्ठमा सूचीमा देखिन्छ।',
    'seat.eSignedOut': 'तपाईं साइन आउट हुनुहुन्छ। साइन इन गरेर फेरि प्रयास गर्नुहोस्।',
    'seat.eNotAdmin': 'यो यस संस्थाको प्रशासकले मात्र गर्न सक्छ। केही पनि परिवर्तन भएन।',
    'seat.eClosed': 'विद्यालयका कोडहरू अहिले बन्द छन्। केही पनि परिवर्तन भएन।',
    'seat.eOrderGone': 'त्यो अर्डर भेटिएन। कुनै कोड बनाइएन।',
    'seat.eCodeGone': 'त्यो कोड भेटिएन। केही पनि परिवर्तन भएन।',
    'seat.eNotEnough':
      'यो अर्डरमा बनाउनका लागि त्यति धेरै कोड बाँकी छैनन्। कुनै कोड बनाइएन। माथिको सङ्ख्या हेरेर फेरि प्रयास गर्नुहोस्।',
    'seat.eCount': '{min} देखि {max} सम्मको पूर्ण सङ्ख्या लेख्नुहोस्।',
    'seat.eReason': 'कारण लेख्नुहोस्। कारण कोडसँगै राखिन्छ।',
    'seat.eRefused': 'त्यो गर्न सकिएन। केही पनि परिवर्तन भएन।',
    'seat.eUnsureIssue':
      'कोडहरू बने कि बनेनन् भन्ने हामीलाई थाहा छैन। फेरि प्रयास गर्नुअघि यो पृष्ठको सूची हेर्नुहोस्। त्यसमा तपाईंलाई कहिल्यै नदेखाइएका कोड छन् भने, ती बनिसकेका छन् र देखाउन सकिँदैन: तिनलाई फिर्ता लिनुहोस् र हामीलाई लेख्नुहोस्।',
    'seat.eUnsureVoid':
      'कोड फिर्ता लिइएको हामीले पुष्टि गर्न सकेनौँ। फेरि प्रयास गर्नुअघि यो पृष्ठको सूची हेर्नुहोस्।',
  },
};
