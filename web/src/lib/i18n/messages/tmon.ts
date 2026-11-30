import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * A teacher's money: `/teach/earnings` (what the courses have earned, in
 * each currency, and the sales behind it) and `/teach/payouts` (what can be
 * asked for, the request form, the earlier requests), with every refusal of
 * a request or of a cancellation said by name.
 *
 * Written on 2026-11-30, in the same twenty-seven languages as the other
 * `/teach` pages. **Written by the people who built the site and read by no
 * speaker.** These sentences are about somebody's income, and several say
 * what a teacher can rely on: that nothing has been paid and the page cannot
 * pay, that an earning waits so that a refund can come first, that the
 * amount on a request is an estimate and what is paid is what the ledger
 * owes on the day it is sent, that cancelling moves no money, that
 * declaring the income is the teacher's own responsibility and the platform
 * withholds no tax, and what to do when nobody can say whether something
 * was recorded. A wrong one misdescribes money. Nothing here enforces any of
 * it: the database decides, whatever the sentence says. The sentence the
 * teacher ticks about tax is the one a speaker, and somebody who knows the
 * tax law of the country, should read first.
 *
 * An "earning" is said with each language's word for money earned from
 * work, as `teach.lEarnings` says it. "Reversed" is said as taken back or
 * turned back, and never with the word for a refund, which is what causes
 * it: the teacher is not refunded anything. The "hold" is said as
 * `teach.nPayouts` says it. "Finance" is the people who send the money; in
 * most languages that is "the finance section" so that it cannot be read as
 * the subject of study. The "ledger" is each language's word for a book of
 * accounts.
 *
 * Every count and every amount is a name, a colon and a gap, so that no
 * language needs a plural form and an amount, which is written in Latin
 * letters and digits ("USD 19.99"), always stands at the end of its line.
 * `{count}`, `{percent}`, `{min}`, `{max}` and `{day}` arrive in the
 * reader's digits and calendar; `{amount}` and `{reference}` in Latin
 * letters; `{destination}` and `{reason}` are somebody's own words.
 *
 * French puts a no-break space before `:`, `;` and `?`. Uzbek writes oʻ and
 * gʻ with U+02BB and the glottal mark with U+02BC. Thai has no full stops.
 * Chinese never says 您. Dari is the Persian with the words the older parts
 * use in Afghanistan (among them the word for an earning and the word for a
 * currency).
 *
 * Eight sentences are copies, letter for letter, of what older parts say in
 * every one of the languages: "Teaching", "Apply to teach", "Paid", "Getting
 * paid", "Working…", the refusal for somebody signed out, "That was not
 * recorded. Nothing was changed." and "Cancelled". They are copied rather
 * than borrowed so that this part is whole on its own.
 *
 * Not here: a course's title, where the teacher said the money should go,
 * and what finance wrote when a payout did not go through, which are
 * somebody's own words in whatever language they were typed. Nothing the
 * database says in its own words is here either: a refusal reaches the
 * reader as one of the `tmon.e…` sentences or not at all. `/admin/payouts`,
 * where finance works the queue, is not in this part and is still English.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/tmon.txt`.
 */
export const TMON: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'tmon.eyebrow': 'التدريس',
    'tmon.back': 'العودة إلى التدريس',
    'tmon.apply': 'التقدّم للتدريس',
    'tmon.notTeacher':
      'لم يُسجَّل لك أي ربح، وأنت لا تدرّس هنا. من يريد التدريس يتقدّم بطلب أولًا.',
    'tmon.amountUnread': 'مبلغ تعذّرت قراءته',
    'tmon.latest': 'المعروض هنا هو الأحدث فقط: {count}',
    'tmon.paid': 'مدفوع',
    'tmon.stOther': 'حالة لا تعرف هذه الصفحة لها اسمًا',
    'tmon.ask': 'اطلب استلام مستحقاتك',
    'tmon.earnTitle': 'ما كسبته',
    'tmon.earnLede':
      'كل عملية بيع مدفوعة لإحدى دوراتك تسجّل حصتك بالنسبة السارية في ذلك اليوم. النسبة مكتوبة في كل قيد، فلا يغيّر تعديلٌ لاحق سعر بيع مضى.',
    'tmon.earnRate': 'النسبة اليوم: {percent}',
    'tmon.earnUnread':
      'تعذّرت الآن قراءة ما كسبته، فلم يُعرض أي رقم. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tmon.earnOffLead': 'لم يُدفع شيء بعد، وهذه الصفحة لا تستطيع أن تدفع لك.',
    'tmon.earnOffBody':
      'هذه هي المبالغ التي سجّلتها المنصة على أنها مكتسبة. إرسال المال يحتاج إلى مزوّد للدفع، وجهة يُرسل إليها، ومعاملة ضريبية، ولا شيء من ذلك موجود بعد، فلا رصيد يمكن سحبه.',
    'tmon.earnNone': 'لم تُسجَّل أي عملية بيع بعد.',
    'tmon.earnOwed': 'المكتسب الذي لم يُعكس: {amount}',
    'tmon.earnSales': 'عمليات البيع المحسوبة: {count}',
    'tmon.earnGross': 'مبيعات الدورات التي جاء منها: {amount}',
    'tmon.earnReversed': 'ما عكسته عمليات الاسترداد: {amount}',
    'tmon.earnPaid': 'ما دُفع لك: {amount}',
    'tmon.earnNoSum':
      'العملات لا تُجمع معًا أبدًا. سوقان تدفعان بعملتين، والرقم المجموع يكون سعر صرف لم يسجّله أحد.',
    'tmon.earnBehind': 'المبيعات التي وراءه',
    'tmon.earnASale': 'بيع دورة',
    'tmon.earnSale': 'البيع: {amount}',
    'tmon.earnShare': 'حصتك: {percent}',
    'tmon.earnYours': 'لك: {amount}',
    'tmon.esAccrued': 'مكتسب',
    'tmon.esPayable': 'جاهز للدفع',
    'tmon.esReversed': 'عكسه استرداد',
    'tmon.earnToPayouts': 'ما خرج من مدة حجز الاسترداد، وأين وصل كل طلب سابق.',
    'tmon.payTitle': 'استلام مستحقاتك',
    'tmon.payLede':
      'اطلب المال الذي كسبته دوراتك، واعرف ما جرى لكل طلب سابق. ينتظر الربح مدة قبل أن يمكن طلبه، حتى يقع الاسترداد أولًا إن وقع. وما يُدفع هو ما يستحقه السجل يوم الإرسال، لا التقدير المكتوب في الطلب.',
    'tmon.payHold': 'أيام انتظار الربح: {count}',
    'tmon.payOffLead': 'لم يُرسل أي مال من هذه المنصة قط، وهذه الصفحة لا تستطيع إرسال شيء.',
    'tmon.payOffBody':
      'الطلب وقائمة الانتظار ومدة الحجز تعمل. أما مزوّد الدفع، وتفاصيل الجهة التي يُدفع فيها لكل معلّم، والمعاملة الضريبية لكل بلد، فغير موجودة بعد. وحين توجد يفعّل المالك المدفوعات ويُفتح النموذج هنا.',
    'tmon.payOptionsUnread':
      'تعذّرت الآن قراءة ما يمكن طلبه، فلم يُعرض أي رقم ولا يمكن طلب شيء. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tmon.payNone': 'لم يُسجَّل أي ربح بعد.',
    'tmon.payToEarnings': 'كشف الأرباح',
    'tmon.payToEarningsWhat': 'المبيعات التي وراء هذه الأرقام.',
    'tmon.payable': 'ما يمكن دفعه',
    'tmon.payNow': 'يمكن طلبه الآن: {amount}',
    'tmon.payNowCount': 'أرباح خرجت من مدة حجز الاسترداد: {count}',
    'tmon.payHeld': 'ما زال داخل مدة حجز الاسترداد: {amount}',
    'tmon.payHeldCount': 'أرباح ما زالت محجوزة: {count}',
    'tmon.payNext': 'التالي يخرج من الحجز في: {day}',
    'tmon.payOpen': 'مطلوب من قبل، وينتظر: {amount}',
    'tmon.payAsked': 'تاريخ الطلب: {day}',
    'tmon.formOff': 'طلب استلام المستحقات متوقف.',
    'tmon.formOffBody': 'إلى أن تُفعَّل المدفوعات، لن يجمع نموذج هنا إلا وعودًا، فلا نموذج.',
    'tmon.formNothing': 'لا شيء يمكن طلبه الآن.',
    'tmon.formCurrency': 'العملة',
    'tmon.formEstimate':
      'المبلغ تقديري. الربح الذي يُعكس والطلب ينتظر يخرج منه، فما يُدفع هو ما يستحقه السجل يوم ترسله المالية.',
    'tmon.formWhere': 'إلى أين يذهب المال؟',
    'tmon.formWhereHint':
      'رقم محفظة هاتف محمول، أو حساب مصرفي، أو ما يحتاج إليه شخص ليرسله. يقرأ هذا موظفو المالية.',
    'tmon.formTax':
      'أفهم أن التصريح بهذا الدخل مسؤوليتي أنا في البلد الذي أعيش فيه، وأن المنصة لا تقتطع الضريبة عني.',
    'tmon.formSubmit': 'اطلب الدفع',
    'tmon.working': 'جارٍ العمل…',
    'tmon.cancel': 'ألغِ الطلب',
    'tmon.nRequested':
      'طُلب. لم يتحرك أي مال. ترى المالية الطلب في قائمة الانتظار، والمبلغ هو ما يستحقه السجل حين يُدفع.',
    'tmon.nCancelled': 'أُلغي. لم يكن أي مال قد تحرك، فلا شيء يُعكس، والأرباح ما زالت مستحقة.',
    'tmon.eSignedOut': 'سجّل الدخول من جديد أولًا.',
    'tmon.eOff': 'المدفوعات لم تُفعَّل بعد. لم يُطلب شيء.',
    'tmon.eCurrency': 'اختر العملة التي تريد أن يُدفع لك بها.',
    'tmon.eDestination': 'اكتب إلى أين يذهب المال، بما لا يقل عن {min} ولا يزيد على {max} حرفًا.',
    'tmon.eAcknowledge': 'أكّد أولًا أن التصريح بهذا الدخل مسؤوليتك أنت.',
    'tmon.eNothing':
      'لا شيء يمكن دفعه بتلك العملة بعد. الربح الذي داخل مدة حجز الاسترداد، أو الذي دُفع من قبل، لا يُحسب.',
    'tmon.eWaiting': 'هناك طلب بتلك العملة ينتظر من قبل. ألغِه قبل أن تطلب من جديد.',
    'tmon.eGone': 'ذلك الطلب لم يعد موجودًا. حمّل الصفحة من جديد.',
    'tmon.eNotYours': 'ذلك الطلب ليس لك. لم يتغيّر شيء.',
    'tmon.eTooLate':
      'ذلك الطلب لم يعد ينتظر، فلا يمكن إلغاؤه هنا. حمّل الصفحة من جديد لترى أين وصل.',
    'tmon.eRefused': 'لم يُسجَّل ذلك. لم يتغيّر شيء.',
    'tmon.eUnsure':
      'لا أحد يستطيع أن يقول هل سُجّل ذلك. حمّل الصفحة من جديد وانظر في طلباتك قبل أن تفعله مرة ثانية.',
    'tmon.reqTitle': 'طلباتك',
    'tmon.reqUnread': 'تعذّرت الآن قراءة طلباتك، فلم يُعرض أي منها. حمّل الصفحة من جديد.',
    'tmon.reqNone': 'لم يُطلب أي دفع بعد.',
    'tmon.reqTo': 'يُرسل إلى: {destination}',
    'tmon.reqCount': 'الأرباح التي فيه: {count}',
    'tmon.reqReference': 'أُرسل بالمرجع: {reference}',
    'tmon.reqPaidOn': 'دُفع في: {day}',
    'tmon.reqCancelledOn': 'أُلغي في: {day}',
    'tmon.reqWhy': 'ما كتبته المالية: {reason}',
    'tmon.psScheduled': 'ينتظر المالية',
    'tmon.psProcessing': 'قيد الإرسال',
    'tmon.psFailed': 'لم يتم',
    'tmon.psCancelled': 'ملغى',
    'tmon.payFoot': 'الأرقام هنا أرباح مسجّلة. موظفو المالية يعالجون قائمة الطلبات.',
  },
  ur: {
    'tmon.eyebrow': 'تدریس',
    'tmon.back': 'تدریس پر واپس',
    'tmon.apply': 'پڑھانے کی درخواست دیں',
    'tmon.notTeacher':
      'آپ کے نام کوئی کمائی درج نہیں، اور آپ یہاں نہیں پڑھاتے۔ جو پڑھانا چاہے وہ پہلے درخواست دیتا ہے۔',
    'tmon.amountUnread': 'ایک رقم جو پڑھی نہ جا سکی',
    'tmon.latest': 'یہاں صرف تازہ ترین درج ہیں: {count}',
    'tmon.paid': 'ادا شدہ',
    'tmon.stOther': 'ایسی حالت جس کے لیے اس صفحے کے پاس کوئی لفظ نہیں',
    'tmon.ask': 'ادائیگی مانگیں',
    'tmon.earnTitle': 'آپ نے کیا کمایا',
    'tmon.earnLede':
      'آپ کے کسی کورس کی ہر ادا شدہ فروخت آپ کا حصہ اس شرح پر درج کرتی ہے جو اس دن نافذ تھی۔ شرح ہر اندراج پر لکھی ہے، اس لیے بعد کی تبدیلی کسی پچھلی فروخت کی قیمت نہیں بدل سکتی۔',
    'tmon.earnRate': 'آج کی شرح: {percent}',
    'tmon.earnUnread':
      'آپ کی کمائی ابھی پڑھی نہ جا سکی، اس لیے کوئی عدد نہیں دکھایا گیا۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tmon.earnOffLead': 'ابھی تک کچھ ادا نہیں کیا گیا، اور یہ صفحہ آپ کو ادائیگی نہیں کر سکتا۔',
    'tmon.earnOffBody':
      'یہ وہ رقوم ہیں جو پلیٹ فارم نے کمائی کے طور پر درج کی ہیں۔ رقم بھیجنے کے لیے ادائیگی کا فراہم کنندہ، بھیجنے کی جگہ اور ٹیکس کا طریقہ درکار ہے، اور ان میں سے کوئی ابھی موجود نہیں، اس لیے نکالنے کے لیے کوئی بیلنس نہیں۔',
    'tmon.earnNone': 'ابھی تک کوئی فروخت درج نہیں ہوئی۔',
    'tmon.earnOwed': 'کمائی جو واپس نہیں ہوئی: {amount}',
    'tmon.earnSales': 'شمار کی گئی فروخت: {count}',
    'tmon.earnGross': 'کورس کی وہ فروخت جس سے یہ آئی: {amount}',
    'tmon.earnReversed': 'رقم واپسی سے واپس ہوئی: {amount}',
    'tmon.earnPaid': 'آپ کو ادا کیا گیا: {amount}',
    'tmon.earnNoSum':
      'کرنسیاں کبھی آپس میں جمع نہیں کی جاتیں۔ دو منڈیاں دو کرنسیوں میں ادا کرتی ہیں، اور مشترکہ عدد ایسی شرح مبادلہ ہوتا جو کسی نے درج نہیں کی۔',
    'tmon.earnBehind': 'اس کے پیچھے کی فروخت',
    'tmon.earnASale': 'ایک کورس کی فروخت',
    'tmon.earnSale': 'فروخت: {amount}',
    'tmon.earnShare': 'آپ کا حصہ: {percent}',
    'tmon.earnYours': 'آپ کے لیے: {amount}',
    'tmon.esAccrued': 'کمایا گیا',
    'tmon.esPayable': 'ادائیگی کے لیے تیار',
    'tmon.esReversed': 'رقم واپسی سے واپس ہوا',
    'tmon.earnToPayouts': 'کیا رقم واپسی کی روک سے نکل آیا ہے، اور ہر پچھلی درخواست کہاں کھڑی ہے۔',
    'tmon.payTitle': 'ادائیگی لینا',
    'tmon.payLede':
      'اپنے کورسز کی کمائی مانگیں، اور دیکھیں کہ ہر پچھلی درخواست کا کیا ہوا۔ کمائی مانگے جانے سے پہلے انتظار کرتی ہے، تاکہ رقم واپسی پہلے ہو سکے۔ جو ادا کیا جاتا ہے وہ وہی ہے جو بھیجنے کے دن کھاتے کے مطابق واجب ہو، نہ کہ درخواست پر لکھا تخمینہ۔',
    'tmon.payHold': 'کمائی کے انتظار کے دن: {count}',
    'tmon.payOffLead':
      'اس پلیٹ فارم سے آج تک کوئی رقم نہیں بھیجی گئی، اور یہ صفحہ کوئی رقم نہیں بھیج سکتا۔',
    'tmon.payOffBody':
      'درخواست، قطار اور روک کام کرتی ہیں۔ ادائیگی کا فراہم کنندہ، ہر استاد کو ادائیگی کی جگہ کی تفصیل اور ہر ملک کے لیے ٹیکس کا طریقہ ابھی موجود نہیں۔ جب ہوں گے تو مالک ادائیگیاں چالو کرے گا اور یہاں فارم کھل جائے گا۔',
    'tmon.payOptionsUnread':
      'جو مانگا جا سکتا ہے وہ ابھی پڑھا نہ جا سکا، اس لیے کوئی عدد نہیں دکھایا گیا اور کچھ مانگا نہیں جا سکتا۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tmon.payNone': 'ابھی تک کوئی کمائی درج نہیں ہوئی۔',
    'tmon.payToEarnings': 'کمائی کا گوشوارہ',
    'tmon.payToEarningsWhat': 'ان اعداد کے پیچھے کی فروخت۔',
    'tmon.payable': 'کیا ادا کیا جا سکتا ہے',
    'tmon.payNow': 'ابھی مانگا جا سکتا ہے: {amount}',
    'tmon.payNowCount': 'رقم واپسی کی روک سے نکلی ہوئی کمائیاں: {count}',
    'tmon.payHeld': 'ابھی رقم واپسی کی روک کے اندر: {amount}',
    'tmon.payHeldCount': 'ابھی روکی ہوئی کمائیاں: {count}',
    'tmon.payNext': 'اگلی کمائی روک سے نکلے گی: {day}',
    'tmon.payOpen': 'پہلے ہی مانگا جا چکا، اور منتظر ہے: {amount}',
    'tmon.payAsked': 'مانگنے کی تاریخ: {day}',
    'tmon.formOff': 'ادائیگی کی درخواست بند ہے۔',
    'tmon.formOffBody':
      'جب تک ادائیگیاں چالو نہیں ہوتیں، یہاں کا فارم صرف وعدے جمع کرتا، اس لیے کوئی فارم نہیں۔',
    'tmon.formNothing': 'ابھی کچھ نہیں مانگا جا سکتا۔',
    'tmon.formCurrency': 'کرنسی',
    'tmon.formEstimate':
      'رقم ایک تخمینہ ہے۔ جو کمائی درخواست کے انتظار کے دوران واپس ہو جائے وہ نکل جاتی ہے، اس لیے جو ادا ہوتا ہے وہ وہی ہے جو اس دن کھاتے کے مطابق واجب ہو جب مالیات اسے بھیجے۔',
    'tmon.formWhere': 'رقم کہاں جائے؟',
    'tmon.formWhereHint':
      'موبائل منی کا نمبر، بینک اکاؤنٹ، یا جو کچھ کسی شخص کو اسے بھیجنے کے لیے درکار ہو۔ اسے مالیات کا عملہ پڑھتا ہے۔',
    'tmon.formTax':
      'مجھے معلوم ہے کہ جس ملک میں میری رہائش ہے وہاں اس آمدنی کا اعلان کرنا میری اپنی ذمہ داری ہے، اور پلیٹ فارم میری طرف سے ٹیکس نہیں کاٹ رہا۔',
    'tmon.formSubmit': 'ادائیگی کی درخواست کریں',
    'tmon.working': 'کام جاری ہے…',
    'tmon.cancel': 'درخواست منسوخ کریں',
    'tmon.nRequested':
      'درخواست ہو گئی۔ کوئی رقم نہیں ہلی۔ مالیات کو درخواست قطار میں نظر آتی ہے، اور رقم وہی ہے جو ادائیگی کے وقت کھاتے کے مطابق واجب ہو۔',
    'tmon.nCancelled':
      'منسوخ ہو گئی۔ کوئی رقم نہیں ہلی تھی، اس لیے کچھ واپس نہیں ہوتا، اور کمائی اب بھی واجب ہے۔',
    'tmon.eSignedOut': 'پہلے دوبارہ سائن ان کریں۔',
    'tmon.eOff': 'ادائیگیاں ابھی چالو نہیں ہوئیں۔ کچھ نہیں مانگا گیا۔',
    'tmon.eCurrency': 'وہ کرنسی چنیں جس میں ادائیگی چاہیے۔',
    'tmon.eDestination':
      'لکھیں کہ رقم کہاں جائے، کم از کم {min} اور زیادہ سے زیادہ {max} حروف میں۔',
    'tmon.eAcknowledge': 'پہلے تصدیق کریں کہ اس آمدنی کا اعلان کرنا آپ کی اپنی ذمہ داری ہے۔',
    'tmon.eNothing':
      'اس کرنسی میں ابھی کچھ قابلِ ادائیگی نہیں۔ جو کمائی رقم واپسی کی روک کے اندر ہو، یا پہلے ادا ہو چکی ہو، وہ شمار نہیں ہوتی۔',
    'tmon.eWaiting':
      'اس کرنسی میں ایک درخواست پہلے سے منتظر ہے۔ دوبارہ مانگنے سے پہلے اسے منسوخ کریں۔',
    'tmon.eGone': 'وہ درخواست اب موجود نہیں۔ صفحہ دوبارہ لوڈ کریں۔',
    'tmon.eNotYours': 'وہ درخواست آپ کی نہیں۔ کچھ نہیں بدلا۔',
    'tmon.eTooLate':
      'وہ درخواست اب منتظر نہیں، اس لیے یہاں منسوخ نہیں ہو سکتی۔ یہ دیکھنے کے لیے کہ وہ کہاں کھڑی ہے صفحہ دوبارہ لوڈ کریں۔',
    'tmon.eRefused': 'یہ درج نہیں ہوا۔ کچھ نہیں بدلا۔',
    'tmon.eUnsure':
      'کوئی نہیں کہہ سکتا کہ وہ درج ہوا یا نہیں۔ دوسری بار کرنے سے پہلے صفحہ دوبارہ لوڈ کریں اور اپنی درخواستیں دیکھیں۔',
    'tmon.reqTitle': 'آپ کی درخواستیں',
    'tmon.reqUnread':
      'آپ کی درخواستیں ابھی پڑھی نہ جا سکیں، اس لیے کوئی درج نہیں۔ صفحہ دوبارہ لوڈ کریں۔',
    'tmon.reqNone': 'ابھی تک کوئی ادائیگی نہیں مانگی گئی۔',
    'tmon.reqTo': 'یہاں بھیجی جائے: {destination}',
    'tmon.reqCount': 'اس میں کمائیاں: {count}',
    'tmon.reqReference': 'اس حوالے کے تحت بھیجی گئی: {reference}',
    'tmon.reqPaidOn': 'ادائیگی کی تاریخ: {day}',
    'tmon.reqCancelledOn': 'منسوخی کی تاریخ: {day}',
    'tmon.reqWhy': 'مالیات نے لکھا: {reason}',
    'tmon.psScheduled': 'مالیات کی منتظر',
    'tmon.psProcessing': 'بھیجی جا رہی ہے',
    'tmon.psFailed': 'نہیں ہو سکی',
    'tmon.psCancelled': 'منسوخ',
    'tmon.payFoot': 'یہاں کے اعداد درج شدہ کمائی ہیں۔ مالیات کا عملہ درخواستوں کی قطار نمٹاتا ہے۔',
  },
  fa: {
    'tmon.eyebrow': 'تدریس',
    'tmon.back': 'بازگشت به تدریس',
    'tmon.apply': 'درخواست تدریس',
    'tmon.notTeacher':
      'هیچ درآمدی به نام شما ثبت نشده است و شما اینجا تدریس نمی‌کنید. کسی که می‌خواهد تدریس کند نخست درخواست می‌دهد.',
    'tmon.amountUnread': 'مبلغی که خوانده نشد',
    'tmon.latest': 'اینجا فقط تازه‌ترین‌ها فهرست شده‌اند: {count}',
    'tmon.paid': 'پرداخت‌شده',
    'tmon.stOther': 'وضعیتی که این صفحه برایش واژه‌ای ندارد',
    'tmon.ask': 'درخواست پرداخت',
    'tmon.earnTitle': 'آنچه به دست آورده‌اید',
    'tmon.earnLede':
      'هر فروشِ پرداخت‌شدهٔ یکی از دوره‌های شما سهمتان را با نرخی که آن روز برقرار بود ثبت می‌کند. نرخ روی هر ثبت نوشته شده است، پس تغییری که بعداً بیاید نمی‌تواند بهای فروش گذشته را عوض کند.',
    'tmon.earnRate': 'نرخ امروز: {percent}',
    'tmon.earnUnread':
      'آنچه به دست آورده‌اید اکنون خوانده نشد، پس هیچ رقمی نشان داده نمی‌شود. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tmon.earnOffLead': 'هنوز چیزی پرداخت نشده است و این صفحه نمی‌تواند به شما پرداخت کند.',
    'tmon.earnOffBody':
      'این‌ها مبلغ‌هایی است که سکو به‌عنوان درآمد ثبت کرده است. فرستادن پول به یک ارائه‌دهندهٔ پرداخت، جایی برای فرستادن و یک روش مالیاتی نیاز دارد و هیچ‌کدام هنوز وجود ندارد، پس موجودی‌ای برای برداشت نیست.',
    'tmon.earnNone': 'هنوز هیچ فروشی ثبت نشده است.',
    'tmon.earnOwed': 'به‌دست‌آمده و برگشت‌نخورده: {amount}',
    'tmon.earnSales': 'فروش‌های شمرده‌شده: {count}',
    'tmon.earnGross': 'فروش دوره‌هایی که از آن آمده است: {amount}',
    'tmon.earnReversed': 'برگشت‌خورده با بازپرداخت‌ها: {amount}',
    'tmon.earnPaid': 'پرداخت‌شده به شما: {amount}',
    'tmon.earnNoSum':
      'ارزها هرگز با هم جمع نمی‌شوند. دو بازار با دو ارز می‌پردازند، و رقمِ جمع‌شده نرخ تبدیلی می‌بود که هیچ‌کس ثبت نکرده است.',
    'tmon.earnBehind': 'فروش‌های پشت آن',
    'tmon.earnASale': 'فروش یک دوره',
    'tmon.earnSale': 'فروش: {amount}',
    'tmon.earnShare': 'سهم شما: {percent}',
    'tmon.earnYours': 'برای شما: {amount}',
    'tmon.esAccrued': 'به‌دست‌آمده',
    'tmon.esPayable': 'آمادهٔ پرداخت',
    'tmon.esReversed': 'برگشت‌خورده با بازپرداخت',
    'tmon.earnToPayouts':
      'آنچه از نگه‌داشتِ بازپرداخت بیرون آمده است، و اینکه هر درخواست پیشین کجاست.',
    'tmon.payTitle': 'دریافت پول',
    'tmon.payLede':
      'پولی را که دوره‌هایتان به دست آورده‌اند بخواهید و ببینید هر درخواست پیشین چه شد. هر درآمد پیش از آنکه بتوان آن را خواست مدتی می‌ماند، تا اگر بازپرداختی هست نخست انجام شود. آنچه پرداخت می‌شود همان است که دفتر در روز فرستادن بدهکار است، نه برآوردی که روی درخواست نوشته شده.',
    'tmon.payHold': 'روزهای انتظار هر درآمد: {count}',
    'tmon.payOffLead':
      'تاکنون هیچ پولی از این سکو فرستاده نشده است و این صفحه نمی‌تواند پولی بفرستد.',
    'tmon.payOffBody':
      'درخواست، صف و نگه‌داشت کار می‌کنند. ارائه‌دهندهٔ پرداخت، جزئیات جایی که به هر مدرس پرداخت می‌شود و روش مالیاتی هر کشور هنوز وجود ندارد. وقتی فراهم شد، مالک پرداخت‌ها را روشن می‌کند و فرم اینجا باز می‌شود.',
    'tmon.payOptionsUnread':
      'آنچه می‌توان خواست اکنون خوانده نشد، پس هیچ رقمی نشان داده نمی‌شود و چیزی نمی‌توان خواست. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tmon.payNone': 'هنوز هیچ درآمدی ثبت نشده است.',
    'tmon.payToEarnings': 'صورت‌حساب درآمد',
    'tmon.payToEarningsWhat': 'فروش‌های پشت این رقم‌ها.',
    'tmon.payable': 'آنچه قابل پرداخت است',
    'tmon.payNow': 'اکنون می‌توان خواست: {amount}',
    'tmon.payNowCount': 'درآمدهای بیرون‌آمده از نگه‌داشتِ بازپرداخت: {count}',
    'tmon.payHeld': 'هنوز درون نگه‌داشتِ بازپرداخت: {amount}',
    'tmon.payHeldCount': 'درآمدهایی که هنوز نگه داشته شده‌اند: {count}',
    'tmon.payNext': 'بعدی در این روز از نگه‌داشت بیرون می‌آید: {day}',
    'tmon.payOpen': 'پیش‌تر خواسته شده و در انتظار است: {amount}',
    'tmon.payAsked': 'تاریخ درخواست: {day}',
    'tmon.formOff': 'درخواست پرداخت خاموش است.',
    'tmon.formOffBody':
      'تا وقتی پرداخت‌ها روشن نشده‌اند، فرمی در اینجا فقط وعده جمع می‌کرد، پس فرمی نیست.',
    'tmon.formNothing': 'اکنون چیزی نمی‌توان خواست.',
    'tmon.formCurrency': 'ارز',
    'tmon.formEstimate':
      'مبلغ یک برآورد است. درآمدی که هنگام انتظارِ درخواست برگشت بخورد کنار می‌رود، پس آنچه پرداخت می‌شود همان است که دفتر در روزی که بخش مالی آن را می‌فرستد بدهکار است.',
    'tmon.formWhere': 'پول به کجا برود؟',
    'tmon.formWhereHint':
      'شمارهٔ کیف پول همراه، حساب بانکی، یا هر چیزی که یک نفر برای فرستادن آن لازم دارد. کارکنان بخش مالی این را می‌خوانند.',
    'tmon.formTax':
      'می‌دانم که اعلام این درآمد در کشوری که در آن زندگی می‌کنم مسئولیت خود من است، و سکو از طرف من مالیات کسر نمی‌کند.',
    'tmon.formSubmit': 'درخواست پرداخت بدهید',
    'tmon.working': 'در حال انجام…',
    'tmon.cancel': 'درخواست را لغو کنید',
    'tmon.nRequested':
      'درخواست شد. هیچ پولی جابه‌جا نشده است. بخش مالی درخواست را در صف می‌بیند، و مبلغ همان است که دفتر هنگام پرداخت بدهکار است.',
    'tmon.nCancelled':
      'لغو شد. هیچ پولی جابه‌جا نشده بود، پس چیزی برگشت نمی‌خورد و درآمدها همچنان طلب شماست.',
    'tmon.eSignedOut': 'نخست دوباره وارد شوید.',
    'tmon.eOff': 'پرداخت‌ها هنوز روشن نشده‌اند. چیزی خواسته نشد.',
    'tmon.eCurrency': 'ارزی را که می‌خواهید با آن به شما پرداخت شود انتخاب کنید.',
    'tmon.eDestination': 'بنویسید پول به کجا برود، با دست‌کم {min} و حداکثر {max} نویسه.',
    'tmon.eAcknowledge': 'نخست تأیید کنید که اعلام این درآمد مسئولیت خود شماست.',
    'tmon.eNothing':
      'هنوز چیزی با آن ارز قابل پرداخت نیست. درآمدی که درون نگه‌داشتِ بازپرداخت است، یا پیش‌تر پرداخت شده، به شمار نمی‌آید.',
    'tmon.eWaiting':
      'درخواستی با آن ارز از پیش در انتظار است. پیش از آنکه دوباره بخواهید آن را لغو کنید.',
    'tmon.eGone': 'آن درخواست دیگر وجود ندارد. صفحه را دوباره بار کنید.',
    'tmon.eNotYours': 'آن درخواست از شما نیست. چیزی تغییر نکرد.',
    'tmon.eTooLate':
      'آن درخواست دیگر در انتظار نیست، پس اینجا نمی‌توان آن را لغو کرد. صفحه را دوباره بار کنید تا ببینید کجاست.',
    'tmon.eRefused': 'ثبت نشد. چیزی تغییر نکرد.',
    'tmon.eUnsure':
      'هیچ‌کس نمی‌تواند بگوید آن ثبت شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره بار کنید و درخواست‌هایتان را ببینید.',
    'tmon.reqTitle': 'درخواست‌های شما',
    'tmon.reqUnread':
      'درخواست‌های شما اکنون خوانده نشد، پس هیچ‌کدام فهرست نشده است. صفحه را دوباره بار کنید.',
    'tmon.reqNone': 'هنوز هیچ پرداختی خواسته نشده است.',
    'tmon.reqTo': 'فرستاده شود به: {destination}',
    'tmon.reqCount': 'درآمدهای درون آن: {count}',
    'tmon.reqReference': 'با این شمارهٔ پیگیری فرستاده شد: {reference}',
    'tmon.reqPaidOn': 'تاریخ پرداخت: {day}',
    'tmon.reqCancelledOn': 'تاریخ لغو: {day}',
    'tmon.reqWhy': 'آنچه بخش مالی نوشت: {reason}',
    'tmon.psScheduled': 'در انتظار بخش مالی',
    'tmon.psProcessing': 'در حال فرستادن',
    'tmon.psFailed': 'انجام نشد',
    'tmon.psCancelled': 'لغو شده',
    'tmon.payFoot':
      'رقم‌های اینجا درآمدِ ثبت‌شده است. کارکنان بخش مالی به صف درخواست‌ها رسیدگی می‌کنند.',
  },
  'fa-af': {
    'tmon.eyebrow': 'تدریس',
    'tmon.back': 'برگشت به تدریس',
    'tmon.apply': 'درخواست تدریس',
    'tmon.notTeacher':
      'هیچ عایدی به نام شما ثبت نشده است و شما این‌جا تدریس نمی‌کنید. کسی که می‌خواهد تدریس کند اول درخواست می‌دهد.',
    'tmon.amountUnread': 'مبلغی که خوانده نشد',
    'tmon.latest': 'این‌جا تنها آخرین‌ها لست شده‌اند: {count}',
    'tmon.paid': 'پرداخت‌شده',
    'tmon.stOther': 'وضعیتی که این صفحه برایش واژه‌ای ندارد',
    'tmon.ask': 'درخواست پرداخت',
    'tmon.earnTitle': 'آنچه به دست آورده‌اید',
    'tmon.earnLede':
      'هر فروشِ پرداخت‌شدهٔ یکی از کورس‌های شما سهمتان را با نرخی که آن روز برقرار بود ثبت می‌کند. نرخ روی هر ثبت نوشته شده است، پس تغییری که بعداً بیاید نمی‌تواند بهای فروش گذشته را عوض کند.',
    'tmon.earnRate': 'نرخ امروز: {percent}',
    'tmon.earnUnread':
      'آنچه به دست آورده‌اید فعلاً خوانده نشد، پس هیچ رقمی نشان داده نمی‌شود. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tmon.earnOffLead': 'هنوز چیزی پرداخت نشده است و این صفحه نمی‌تواند به شما پرداخت کند.',
    'tmon.earnOffBody':
      'این‌ها مبلغ‌هایی است که پلتفرم به‌عنوان عاید ثبت کرده است. فرستادن پول به یک ارائه‌دهندهٔ پرداخت، جایی برای فرستادن و یک روش مالیه نیاز دارد و هیچ‌کدام هنوز وجود ندارد، پس بیلانسی برای برداشت نیست.',
    'tmon.earnNone': 'هنوز هیچ فروشی ثبت نشده است.',
    'tmon.earnOwed': 'به‌دست‌آمده و برگشت‌نخورده: {amount}',
    'tmon.earnSales': 'فروش‌های شمرده‌شده: {count}',
    'tmon.earnGross': 'فروش کورس‌هایی که از آن آمده است: {amount}',
    'tmon.earnReversed': 'برگشت‌خورده با بازپرداخت‌ها: {amount}',
    'tmon.earnPaid': 'پرداخت‌شده به شما: {amount}',
    'tmon.earnNoSum':
      'اسعار هرگز با هم جمع نمی‌شوند. دو بازار با دو اسعار می‌پردازند، و رقمِ جمع‌شده نرخ تبدیلی می‌بود که هیچ‌کس ثبت نکرده است.',
    'tmon.earnBehind': 'فروش‌های پشت آن',
    'tmon.earnASale': 'فروش یک کورس',
    'tmon.earnSale': 'فروش: {amount}',
    'tmon.earnShare': 'سهم شما: {percent}',
    'tmon.earnYours': 'برای شما: {amount}',
    'tmon.esAccrued': 'به‌دست‌آمده',
    'tmon.esPayable': 'آمادهٔ پرداخت',
    'tmon.esReversed': 'برگشت‌خورده با بازپرداخت',
    'tmon.earnToPayouts':
      'آنچه از نگه‌داشتِ بازپرداخت بیرون شده است، و اینکه هر درخواست پیشین کجاست.',
    'tmon.payTitle': 'گرفتن پول',
    'tmon.payLede':
      'پولی را که کورس‌هایتان به دست آورده‌اند بخواهید و ببینید هر درخواست پیشین چه شد. هر عاید پیش از آنکه خواسته شود مدتی می‌ماند، تا اگر بازپرداختی هست اول انجام شود. آنچه پرداخت می‌شود همان است که دفتر در روز فرستادن بدهکار است، نه برآوردی که روی درخواست نوشته شده.',
    'tmon.payHold': 'روزهای انتظار هر عاید: {count}',
    'tmon.payOffLead':
      'تا حال هیچ پولی از این پلتفرم فرستاده نشده است و این صفحه نمی‌تواند پولی بفرستد.',
    'tmon.payOffBody':
      'درخواست، صف و نگه‌داشت کار می‌کنند. ارائه‌دهندهٔ پرداخت، جزئیات جایی که به هر استاد پرداخت می‌شود و روش مالیه هر کشور هنوز وجود ندارد. وقتی فراهم شد، مالک پرداخت‌ها را روشن می‌کند و فرم این‌جا باز می‌شود.',
    'tmon.payOptionsUnread':
      'آنچه خواسته شده می‌تواند فعلاً خوانده نشد، پس هیچ رقمی نشان داده نمی‌شود و چیزی خواسته شده نمی‌تواند. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tmon.payNone': 'هنوز هیچ عایدی ثبت نشده است.',
    'tmon.payToEarnings': 'گزارش عاید',
    'tmon.payToEarningsWhat': 'فروش‌های پشت این رقم‌ها.',
    'tmon.payable': 'آنچه قابل پرداخت است',
    'tmon.payNow': 'فعلاً خواسته شده می‌تواند: {amount}',
    'tmon.payNowCount': 'عایدهای بیرون‌شده از نگه‌داشتِ بازپرداخت: {count}',
    'tmon.payHeld': 'هنوز درون نگه‌داشتِ بازپرداخت: {amount}',
    'tmon.payHeldCount': 'عایدهایی که هنوز نگه داشته شده‌اند: {count}',
    'tmon.payNext': 'بعدی در این روز از نگه‌داشت بیرون می‌شود: {day}',
    'tmon.payOpen': 'قبلاً خواسته شده و در انتظار است: {amount}',
    'tmon.payAsked': 'تاریخ درخواست: {day}',
    'tmon.formOff': 'درخواست پرداخت خاموش است.',
    'tmon.formOffBody':
      'تا وقتی پرداخت‌ها روشن نشده‌اند، فرمی در این‌جا تنها وعده جمع می‌کرد، پس فرمی نیست.',
    'tmon.formNothing': 'فعلاً چیزی خواسته شده نمی‌تواند.',
    'tmon.formCurrency': 'اسعار',
    'tmon.formEstimate':
      'مبلغ یک برآورد است. عایدی که هنگام انتظارِ درخواست برگشت بخورد کنار می‌رود، پس آنچه پرداخت می‌شود همان است که دفتر در روزی که بخش مالی آن را می‌فرستد بدهکار است.',
    'tmon.formWhere': 'پول به کجا برود؟',
    'tmon.formWhereHint':
      'شمارهٔ پول موبایل، حساب بانکی، یا هر چیزی که یک نفر برای فرستادن آن لازم دارد. کارمندان بخش مالی این را می‌خوانند.',
    'tmon.formTax':
      'می‌دانم که اعلام این عاید در کشوری که در آن زندگی می‌کنم مسئولیت خود من است، و پلتفرم از طرف من مالیه کسر نمی‌کند.',
    'tmon.formSubmit': 'درخواست پرداخت بدهید',
    'tmon.working': 'در حال اجرا…',
    'tmon.cancel': 'درخواست را لغو کنید',
    'tmon.nRequested':
      'درخواست شد. هیچ پولی جابه‌جا نشده است. بخش مالی درخواست را در صف می‌بیند، و مبلغ همان است که دفتر هنگام پرداخت بدهکار است.',
    'tmon.nCancelled':
      'لغو شد. هیچ پولی جابه‌جا نشده بود، پس چیزی برگشت نمی‌خورد و عایدها همچنان طلب شماست.',
    'tmon.eSignedOut': 'اول دوباره داخل شوید.',
    'tmon.eOff': 'پرداخت‌ها هنوز روشن نشده‌اند. چیزی خواسته نشد.',
    'tmon.eCurrency': 'اسعاری را که می‌خواهید با آن به شما پرداخت شود انتخاب کنید.',
    'tmon.eDestination': 'بنویسید پول به کجا برود، با دست‌کم {min} و حداکثر {max} حرف.',
    'tmon.eAcknowledge': 'اول تأیید کنید که اعلام این عاید مسئولیت خود شماست.',
    'tmon.eNothing':
      'هنوز چیزی با آن اسعار قابل پرداخت نیست. عایدی که درون نگه‌داشتِ بازپرداخت است، یا قبلاً پرداخت شده، به شمار نمی‌آید.',
    'tmon.eWaiting':
      'درخواستی با آن اسعار از پیش در انتظار است. پیش از آنکه دوباره بخواهید آن را لغو کنید.',
    'tmon.eGone': 'آن درخواست دیگر وجود ندارد. صفحه را دوباره باز کنید.',
    'tmon.eNotYours': 'آن درخواست از شما نیست. چیزی تغییر نکرد.',
    'tmon.eTooLate':
      'آن درخواست دیگر در انتظار نیست، پس این‌جا لغو شده نمی‌تواند. صفحه را دوباره باز کنید تا ببینید کجاست.',
    'tmon.eRefused': 'ثبت نشد. چیزی تغییر نکرد.',
    'tmon.eUnsure':
      'هیچ‌کس گفته نمی‌تواند که آن ثبت شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره باز کنید و درخواست‌هایتان را ببینید.',
    'tmon.reqTitle': 'درخواست‌های شما',
    'tmon.reqUnread':
      'درخواست‌های شما فعلاً خوانده نشد، پس هیچ‌کدام لست نشده است. صفحه را دوباره باز کنید.',
    'tmon.reqNone': 'هنوز هیچ پرداختی خواسته نشده است.',
    'tmon.reqTo': 'فرستاده شود به: {destination}',
    'tmon.reqCount': 'عایدهای درون آن: {count}',
    'tmon.reqReference': 'با این شمارهٔ پیگیری فرستاده شد: {reference}',
    'tmon.reqPaidOn': 'تاریخ پرداخت: {day}',
    'tmon.reqCancelledOn': 'تاریخ لغو: {day}',
    'tmon.reqWhy': 'آنچه بخش مالی نوشت: {reason}',
    'tmon.psScheduled': 'در انتظار بخش مالی',
    'tmon.psProcessing': 'در حال فرستادن',
    'tmon.psFailed': 'انجام نشد',
    'tmon.psCancelled': 'لغو شده',
    'tmon.payFoot':
      'رقم‌های این‌جا عایدِ ثبت‌شده است. کارمندان بخش مالی به صف درخواست‌ها رسیدگی می‌کنند.',
  },
  tr: {
    'tmon.eyebrow': 'Öğretim',
    'tmon.back': 'Öğretmenliğe dön',
    'tmon.apply': 'Öğretmek için başvur',
    'tmon.notTeacher':
      'Adınıza kaydedilmiş bir kazanç yok ve burada ders vermiyorsunuz. Ders vermek isteyen önce başvurur.',
    'tmon.amountUnread': 'okunamayan bir tutar',
    'tmon.latest': 'Burada yalnızca en yeniler listelenir: {count}',
    'tmon.paid': 'Ödendi',
    'tmon.stOther': 'Bu sayfanın adını bilmediği bir durum',
    'tmon.ask': 'Ödeme isteyin',
    'tmon.earnTitle': 'Kazandıklarınız',
    'tmon.earnLede':
      'Bir kursunuzun ödenmiş her satışı, payınızı o gün geçerli olan oranla kaydeder. Oran her kayıtta yazılıdır; bu yüzden sonraki bir değişiklik geçmiş bir satışın değerini değiştiremez.',
    'tmon.earnRate': 'Bugünkü oran: {percent}',
    'tmon.earnUnread':
      'Kazandıklarınız şu anda okunamadı, bu yüzden hiçbir rakam gösterilmiyor. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tmon.earnOffLead': 'Henüz hiçbir ödeme yapılmadı ve bu sayfa size ödeme yapamaz.',
    'tmon.earnOffBody':
      'Bunlar, platformun kazanılmış olarak kaydettiği tutarlardır. Para göndermek için bir ödeme sağlayıcısı, gönderilecek bir yer ve bir vergi uygulaması gerekir; bunların hiçbiri henüz yok, bu yüzden çekilecek bir bakiye de yok.',
    'tmon.earnNone': 'Henüz hiçbir satış kaydedilmedi.',
    'tmon.earnOwed': 'Kazanılan ve geri alınmayan: {amount}',
    'tmon.earnSales': 'Sayılan satışlar: {count}',
    'tmon.earnGross': 'Bunun geldiği kurs satışları: {amount}',
    'tmon.earnReversed': 'İadelerle geri alınan: {amount}',
    'tmon.earnPaid': 'Size ödenen: {amount}',
    'tmon.earnNoSum':
      'Para birimleri hiçbir zaman birbirine eklenmez. İki pazar iki para biriminde öder ve birleşik bir rakam, kimsenin kaydetmediği bir döviz kuru olurdu.',
    'tmon.earnBehind': 'Bunun arkasındaki satışlar',
    'tmon.earnASale': 'Bir kurs satışı',
    'tmon.earnSale': 'Satış: {amount}',
    'tmon.earnShare': 'Payınız: {percent}',
    'tmon.earnYours': 'Size: {amount}',
    'tmon.esAccrued': 'Kazanıldı',
    'tmon.esPayable': 'Ödemeye hazır',
    'tmon.esReversed': 'Bir iadeyle geri alındı',
    'tmon.earnToPayouts': 'İade beklemesinden çıkanlar ve önceki her talebin durumu.',
    'tmon.payTitle': 'Ödeme alma',
    'tmon.payLede':
      'Kurslarınızın kazandığı parayı isteyin ve önceki her talebe ne olduğunu görün. Bir kazanç, önce iade gerçekleşebilsin diye istenebilmeden önce bekler. Ödenen tutar, talepteki tahmin değil, gönderildiği gün deftere göre borçlu olunan tutardır.',
    'tmon.payHold': 'Bir kazancın beklediği gün sayısı: {count}',
    'tmon.payOffLead':
      'Bu platformdan bugüne kadar hiç para gönderilmedi ve bu sayfa para gönderemez.',
    'tmon.payOffBody':
      'Talep, sıra ve bekletme çalışıyor. Ödeme sağlayıcısı, her öğretmene nereye ödeme yapılacağının ayrıntıları ve her ülke için vergi uygulaması henüz yok. Bunlar olduğunda platform sahibi ödemeleri açar ve buradaki form açılır.',
    'tmon.payOptionsUnread':
      'İstenebilecek tutar şu anda okunamadı; bu yüzden hiçbir rakam gösterilmiyor ve hiçbir şey istenemiyor. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tmon.payNone': 'Henüz hiçbir kazanç kaydedilmedi.',
    'tmon.payToEarnings': 'Kazanç dökümü',
    'tmon.payToEarningsWhat': 'Bu rakamların arkasındaki satışlar.',
    'tmon.payable': 'Ödenebilecek olan',
    'tmon.payNow': 'Şimdi istenebilir: {amount}',
    'tmon.payNowCount': 'İade beklemesinden çıkan kazançlar: {count}',
    'tmon.payHeld': 'Hâlâ iade beklemesinde: {amount}',
    'tmon.payHeldCount': 'Hâlâ bekletilen kazançlar: {count}',
    'tmon.payNext': 'Sıradaki kazancın beklemeden çıkacağı gün: {day}',
    'tmon.payOpen': 'Zaten istendi ve bekliyor: {amount}',
    'tmon.payAsked': 'İstendiği gün: {day}',
    'tmon.formOff': 'Ödeme talebi kapalı.',
    'tmon.formOffBody':
      'Ödemeler açılana kadar buradaki bir form yalnızca söz toplardı; bu yüzden form yok.',
    'tmon.formNothing': 'Şu anda hiçbir şey istenemez.',
    'tmon.formCurrency': 'Para birimi',
    'tmon.formEstimate':
      'Tutar bir tahmindir. Talep beklerken geri alınan bir kazanç talepten düşer; bu yüzden ödenen, finansın gönderdiği gün deftere göre borçlu olunan tutardır.',
    'tmon.formWhere': 'Para nereye gitsin?',
    'tmon.formWhereHint':
      'Bir mobil para numarası, bir banka hesabı ya da bir kişinin parayı göndermek için ihtiyaç duyacağı ne varsa. Bunu finans görevlileri okur.',
    'tmon.formTax':
      'Bu geliri beyan etmenin, yaşadığım ülkede kendi sorumluluğum olduğunu ve platformun benim adıma vergi kesmediğini anlıyorum.',
    'tmon.formSubmit': 'Ödeme talep edin',
    'tmon.working': 'Çalışıyor…',
    'tmon.cancel': 'Talebi iptal edin',
    'tmon.nRequested':
      'Talep edildi. Hiç para hareket etmedi. Finans talebi sırada görür ve tutar, ödendiği sırada deftere göre borçlu olunan tutardır.',
    'tmon.nCancelled':
      'İptal edildi. Hiç para hareket etmemişti; bu yüzden geri alınan bir şey yok ve kazançlar hâlâ alacağınızdır.',
    'tmon.eSignedOut': 'Önce yeniden oturum açın.',
    'tmon.eOff': 'Ödemeler henüz açılmadı. Hiçbir şey talep edilmedi.',
    'tmon.eCurrency': 'Ödeme almak istediğiniz para birimini seçin.',
    'tmon.eDestination': 'Paranın nereye gideceğini en az {min}, en çok {max} karakterle yazın.',
    'tmon.eAcknowledge': 'Önce bu geliri beyan etmenin kendi sorumluluğunuz olduğunu onaylayın.',
    'tmon.eNothing':
      'O para biriminde henüz ödenebilecek bir şey yok. İade beklemesindeki ya da daha önce ödenmiş bir kazanç sayılmaz.',
    'tmon.eWaiting':
      'O para biriminde bir talep zaten bekliyor. Yeniden istemeden önce onu iptal edin.',
    'tmon.eGone': 'O talep artık yok. Sayfayı yeniden yükleyin.',
    'tmon.eNotYours': 'O talep sizin değil. Hiçbir şey değişmedi.',
    'tmon.eTooLate':
      'O talep artık beklemiyor, bu yüzden burada iptal edilemez. Ne durumda olduğunu görmek için sayfayı yeniden yükleyin.',
    'tmon.eRefused': 'Kaydedilmedi. Hiçbir şey değişmedi.',
    'tmon.eUnsure':
      'Bunun kaydedilip kaydedilmediğini kimse söyleyemez. İkinci kez yapmadan önce sayfayı yeniden yükleyin ve taleplerinize bakın.',
    'tmon.reqTitle': 'Talepleriniz',
    'tmon.reqUnread':
      'Talepleriniz şu anda okunamadı, bu yüzden hiçbiri listelenmiyor. Sayfayı yeniden yükleyin.',
    'tmon.reqNone': 'Henüz hiçbir ödeme talep edilmedi.',
    'tmon.reqTo': 'Gönderileceği yer: {destination}',
    'tmon.reqCount': 'İçindeki kazançlar: {count}',
    'tmon.reqReference': 'Gönderildiği referans: {reference}',
    'tmon.reqPaidOn': 'Ödendiği gün: {day}',
    'tmon.reqCancelledOn': 'İptal edildiği gün: {day}',
    'tmon.reqWhy': 'Finansın yazdığı: {reason}',
    'tmon.psScheduled': 'Finansı bekliyor',
    'tmon.psProcessing': 'Gönderiliyor',
    'tmon.psFailed': 'Gerçekleşmedi',
    'tmon.psCancelled': 'İptal edildi',
    'tmon.payFoot':
      'Buradaki rakamlar kaydedilmiş kazançlardır. Talep sırasını finans görevlileri işler.',
  },
  id: {
    'tmon.eyebrow': 'Pengajaran',
    'tmon.back': 'Kembali ke pengajaran',
    'tmon.apply': 'Melamar untuk mengajar',
    'tmon.notTeacher':
      'Tidak ada pendapatan yang tercatat atas nama Anda, dan Anda tidak mengajar di sini. Siapa pun yang ingin mengajar mendaftar lebih dahulu.',
    'tmon.amountUnread': 'jumlah yang tidak dapat dibaca',
    'tmon.latest': 'Hanya yang terbaru yang ditampilkan di sini: {count}',
    'tmon.paid': 'Dibayar',
    'tmon.stOther': 'Keadaan yang tidak ada katanya di halaman ini',
    'tmon.ask': 'Minta dibayar',
    'tmon.earnTitle': 'Yang telah Anda hasilkan',
    'tmon.earnLede':
      'Setiap penjualan berbayar dari kursus Anda mencatat bagian Anda dengan tarif yang berlaku pada hari itu. Tarif tertulis pada setiap catatan, sehingga perubahan kemudian tidak dapat mengubah nilai penjualan yang sudah lewat.',
    'tmon.earnRate': 'Tarif hari ini: {percent}',
    'tmon.earnUnread':
      'Yang telah Anda hasilkan tidak dapat dibaca saat ini, jadi tidak ada angka yang ditampilkan. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tmon.earnOffLead': 'Belum ada yang dibayarkan, dan halaman ini tidak dapat membayar Anda.',
    'tmon.earnOffBody':
      'Inilah jumlah yang dicatat platform sebagai pendapatan. Mengirim uang memerlukan penyedia pembayaran, tujuan pengiriman, dan perlakuan pajak, dan semuanya belum ada, jadi tidak ada saldo yang dapat ditarik.',
    'tmon.earnNone': 'Belum ada penjualan yang tercatat.',
    'tmon.earnOwed': 'Dihasilkan dan tidak dibatalkan: {amount}',
    'tmon.earnSales': 'Penjualan yang dihitung: {count}',
    'tmon.earnGross': 'Penjualan kursus asalnya: {amount}',
    'tmon.earnReversed': 'Dibatalkan oleh pengembalian dana: {amount}',
    'tmon.earnPaid': 'Dibayarkan kepada Anda: {amount}',
    'tmon.earnNoSum':
      'Mata uang tidak pernah dijumlahkan. Dua pasar membayar dalam dua mata uang, dan angka gabungan berarti kurs yang tidak pernah dicatat siapa pun.',
    'tmon.earnBehind': 'Penjualan di baliknya',
    'tmon.earnASale': 'Penjualan sebuah kursus',
    'tmon.earnSale': 'Penjualan: {amount}',
    'tmon.earnShare': 'Bagian Anda: {percent}',
    'tmon.earnYours': 'Untuk Anda: {amount}',
    'tmon.esAccrued': 'Dihasilkan',
    'tmon.esPayable': 'Siap dibayar',
    'tmon.esReversed': 'Dibatalkan oleh pengembalian dana',
    'tmon.earnToPayouts':
      'Yang sudah keluar dari masa tahan pengembalian dana, dan keadaan setiap permintaan sebelumnya.',
    'tmon.payTitle': 'Menerima pembayaran',
    'tmon.payLede':
      'Minta uang yang dihasilkan kursus Anda, dan lihat apa yang terjadi pada setiap permintaan sebelumnya. Sebuah pendapatan menunggu dahulu sebelum dapat diminta, agar pengembalian dana dapat terjadi lebih dahulu. Yang dibayarkan adalah jumlah yang terutang menurut buku besar pada hari pengiriman, bukan perkiraan pada permintaan.',
    'tmon.payHold': 'Hari tunggu sebuah pendapatan: {count}',
    'tmon.payOffLead':
      'Belum pernah ada uang yang dikirim dari platform ini, dan halaman ini tidak dapat mengirim uang.',
    'tmon.payOffBody':
      'Permintaan, antrean, dan masa tahan sudah berjalan. Penyedia pembayaran, rincian ke mana tiap pengajar dibayar, dan perlakuan pajak untuk tiap negara belum ada. Setelah ada, pemilik menyalakan pembayaran dan formulir di sini dibuka.',
    'tmon.payOptionsUnread':
      'Yang dapat diminta tidak dapat dibaca saat ini, jadi tidak ada angka yang ditampilkan dan tidak ada yang dapat diminta. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tmon.payNone': 'Belum ada pendapatan yang tercatat.',
    'tmon.payToEarnings': 'Laporan pendapatan',
    'tmon.payToEarningsWhat': 'Penjualan di balik angka-angka ini.',
    'tmon.payable': 'Yang dapat dibayarkan',
    'tmon.payNow': 'Dapat diminta sekarang: {amount}',
    'tmon.payNowCount': 'Pendapatan yang sudah keluar dari masa tahan pengembalian dana: {count}',
    'tmon.payHeld': 'Masih dalam masa tahan pengembalian dana: {amount}',
    'tmon.payHeldCount': 'Pendapatan yang masih ditahan: {count}',
    'tmon.payNext': 'Yang berikutnya keluar dari masa tahan pada: {day}',
    'tmon.payOpen': 'Sudah diminta, dan menunggu: {amount}',
    'tmon.payAsked': 'Diminta pada: {day}',
    'tmon.formOff': 'Permintaan pembayaran dimatikan.',
    'tmon.formOffBody':
      'Sebelum pembayaran dinyalakan, formulir di sini hanya akan mengumpulkan janji, jadi tidak ada formulir.',
    'tmon.formNothing': 'Saat ini tidak ada yang dapat diminta.',
    'tmon.formCurrency': 'Mata uang',
    'tmon.formEstimate':
      'Jumlahnya adalah perkiraan. Pendapatan yang dibatalkan selagi permintaan menunggu dikeluarkan, jadi yang dibayarkan adalah jumlah yang terutang menurut buku besar pada hari bagian keuangan mengirimnya.',
    'tmon.formWhere': 'Ke mana uang harus dikirim?',
    'tmon.formWhereHint':
      'Nomor uang seluler, rekening bank, atau apa pun yang diperlukan seseorang untuk mengirimnya. Ini dibaca staf keuangan.',
    'tmon.formTax':
      'Saya mengerti bahwa melaporkan penghasilan ini adalah tanggung jawab saya sendiri di negara tempat saya tinggal, dan bahwa platform tidak memotong pajak untuk saya.',
    'tmon.formSubmit': 'Minta pembayaran',
    'tmon.working': 'Sedang diproses…',
    'tmon.cancel': 'Batalkan permintaan',
    'tmon.nRequested':
      'Sudah diminta. Tidak ada uang yang berpindah. Bagian keuangan melihat permintaan ini dalam antrean, dan jumlahnya adalah yang terutang menurut buku besar saat dibayarkan.',
    'tmon.nCancelled':
      'Dibatalkan. Tidak ada uang yang telah berpindah, jadi tidak ada yang dibalik, dan pendapatan itu masih terutang kepada Anda.',
    'tmon.eSignedOut': 'Masuk lagi terlebih dahulu.',
    'tmon.eOff': 'Pembayaran belum dinyalakan. Tidak ada yang diminta.',
    'tmon.eCurrency': 'Pilih mata uang untuk pembayaran Anda.',
    'tmon.eDestination':
      'Tulis ke mana uang harus dikirim, paling sedikit {min} dan paling banyak {max} karakter.',
    'tmon.eAcknowledge':
      'Pastikan dahulu bahwa melaporkan penghasilan ini adalah tanggung jawab Anda sendiri.',
    'tmon.eNothing':
      'Belum ada yang dapat dibayarkan dalam mata uang itu. Pendapatan yang masih dalam masa tahan pengembalian dana, atau yang sudah dibayarkan, tidak dihitung.',
    'tmon.eWaiting':
      'Permintaan dalam mata uang itu sudah menunggu. Batalkan dahulu sebelum meminta lagi.',
    'tmon.eGone': 'Permintaan itu sudah tidak ada. Muat ulang halaman ini.',
    'tmon.eNotYours': 'Permintaan itu bukan milik Anda. Tidak ada yang berubah.',
    'tmon.eTooLate':
      'Permintaan itu tidak lagi menunggu, jadi tidak dapat dibatalkan di sini. Muat ulang halaman ini untuk melihat keadaannya.',
    'tmon.eRefused': 'Tidak tercatat. Tidak ada yang berubah.',
    'tmon.eUnsure':
      'Tidak ada yang dapat mengatakan apakah itu tercatat. Muat ulang halaman ini dan lihat permintaan Anda sebelum melakukannya untuk kedua kalinya.',
    'tmon.reqTitle': 'Permintaan Anda',
    'tmon.reqUnread':
      'Permintaan Anda tidak dapat dibaca saat ini, jadi tidak ada yang ditampilkan. Muat ulang halaman ini.',
    'tmon.reqNone': 'Belum ada pembayaran yang diminta.',
    'tmon.reqTo': 'Dikirim ke: {destination}',
    'tmon.reqCount': 'Pendapatan di dalamnya: {count}',
    'tmon.reqReference': 'Dikirim dengan nomor rujukan: {reference}',
    'tmon.reqPaidOn': 'Dibayar pada: {day}',
    'tmon.reqCancelledOn': 'Dibatalkan pada: {day}',
    'tmon.reqWhy': 'Yang ditulis bagian keuangan: {reason}',
    'tmon.psScheduled': 'Menunggu bagian keuangan',
    'tmon.psProcessing': 'Sedang dikirim',
    'tmon.psFailed': 'Tidak berhasil',
    'tmon.psCancelled': 'Dibatalkan',
    'tmon.payFoot':
      'Angka-angka di sini adalah pendapatan yang tercatat. Staf keuangan menangani antrean permintaan.',
  },
  ms: {
    'tmon.eyebrow': 'Pengajaran',
    'tmon.back': 'Kembali ke pengajaran',
    'tmon.apply': 'Mohon untuk mengajar',
    'tmon.notTeacher':
      'Tiada pendapatan direkodkan atas nama anda, dan anda tidak mengajar di sini. Sesiapa yang ingin mengajar perlu memohon dahulu.',
    'tmon.amountUnread': 'jumlah yang tidak dapat dibaca',
    'tmon.latest': 'Hanya yang terkini disenaraikan di sini: {count}',
    'tmon.paid': 'Dibayar',
    'tmon.stOther': 'Keadaan yang tiada perkataannya di halaman ini',
    'tmon.ask': 'Minta dibayar',
    'tmon.earnTitle': 'Apa yang telah anda peroleh',
    'tmon.earnLede':
      'Setiap jualan berbayar bagi kursus anda merekodkan bahagian anda pada kadar yang berkuat kuasa pada hari itu. Kadar itu ditulis pada setiap catatan, jadi perubahan kemudian tidak boleh mengubah nilai jualan yang lalu.',
    'tmon.earnRate': 'Kadar hari ini: {percent}',
    'tmon.earnUnread':
      'Apa yang telah anda peroleh tidak dapat dibaca sekarang, jadi tiada angka ditunjukkan. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tmon.earnOffLead':
      'Belum ada apa-apa yang dibayar, dan halaman ini tidak boleh membayar anda.',
    'tmon.earnOffBody':
      'Inilah jumlah yang direkodkan oleh platform sebagai pendapatan. Menghantar wang memerlukan penyedia pembayaran, tempat untuk menghantarnya dan layanan cukai, dan kesemuanya belum wujud, jadi tiada baki untuk dikeluarkan.',
    'tmon.earnNone': 'Belum ada jualan direkodkan.',
    'tmon.earnOwed': 'Diperoleh dan tidak dibatalkan: {amount}',
    'tmon.earnSales': 'Jualan yang dikira: {count}',
    'tmon.earnGross': 'Jualan kursus yang menjadi puncanya: {amount}',
    'tmon.earnReversed': 'Dibatalkan oleh bayaran balik: {amount}',
    'tmon.earnPaid': 'Dibayar kepada anda: {amount}',
    'tmon.earnNoSum':
      'Mata wang tidak pernah dijumlahkan bersama. Dua pasaran membayar dalam dua mata wang, dan angka gabungan bermakna kadar pertukaran yang tidak direkodkan oleh sesiapa.',
    'tmon.earnBehind': 'Jualan di sebaliknya',
    'tmon.earnASale': 'Jualan sebuah kursus',
    'tmon.earnSale': 'Jualan: {amount}',
    'tmon.earnShare': 'Bahagian anda: {percent}',
    'tmon.earnYours': 'Untuk anda: {amount}',
    'tmon.esAccrued': 'Diperoleh',
    'tmon.esPayable': 'Sedia dibayar',
    'tmon.esReversed': 'Dibatalkan oleh bayaran balik',
    'tmon.earnToPayouts':
      'Apa yang telah keluar daripada tempoh tahanan bayaran balik, dan keadaan setiap permintaan terdahulu.',
    'tmon.payTitle': 'Menerima bayaran',
    'tmon.payLede':
      'Minta wang yang diperoleh kursus anda, dan lihat apa yang berlaku kepada setiap permintaan terdahulu. Sesuatu pendapatan menunggu dahulu sebelum boleh diminta, supaya bayaran balik boleh berlaku dahulu. Yang dibayar ialah jumlah yang terhutang mengikut lejar pada hari ia dihantar, bukan anggaran pada permintaan.',
    'tmon.payHold': 'Hari menunggu bagi sesuatu pendapatan: {count}',
    'tmon.payOffLead':
      'Tiada wang pernah dihantar daripada platform ini, dan halaman ini tidak boleh menghantar wang.',
    'tmon.payOffBody':
      'Permintaan, giliran dan tempoh tahanan sudah berfungsi. Penyedia pembayaran, butiran tempat setiap guru dibayar dan layanan cukai bagi setiap negara belum wujud. Apabila sudah ada, pemilik menghidupkan pembayaran dan borang di sini dibuka.',
    'tmon.payOptionsUnread':
      'Apa yang boleh diminta tidak dapat dibaca sekarang, jadi tiada angka ditunjukkan dan tiada apa-apa yang boleh diminta. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tmon.payNone': 'Belum ada pendapatan direkodkan.',
    'tmon.payToEarnings': 'Penyata pendapatan',
    'tmon.payToEarningsWhat': 'Jualan di sebalik angka-angka ini.',
    'tmon.payable': 'Apa yang boleh dibayar',
    'tmon.payNow': 'Boleh diminta sekarang: {amount}',
    'tmon.payNowCount':
      'Pendapatan yang telah keluar daripada tempoh tahanan bayaran balik: {count}',
    'tmon.payHeld': 'Masih dalam tempoh tahanan bayaran balik: {amount}',
    'tmon.payHeldCount': 'Pendapatan yang masih ditahan: {count}',
    'tmon.payNext': 'Yang seterusnya keluar daripada tahanan pada: {day}',
    'tmon.payOpen': 'Sudah diminta, dan sedang menunggu: {amount}',
    'tmon.payAsked': 'Diminta pada: {day}',
    'tmon.formOff': 'Permintaan pembayaran dimatikan.',
    'tmon.formOffBody':
      'Sehingga pembayaran dihidupkan, borang di sini hanya akan mengumpul janji, jadi tiada borang.',
    'tmon.formNothing': 'Tiada apa-apa yang boleh diminta sekarang.',
    'tmon.formCurrency': 'Mata wang',
    'tmon.formEstimate':
      'Jumlah itu ialah anggaran. Pendapatan yang dibatalkan semasa permintaan menunggu akan dikeluarkan, jadi yang dibayar ialah jumlah yang terhutang mengikut lejar pada hari bahagian kewangan menghantarnya.',
    'tmon.formWhere': 'Ke mana wang perlu dihantar?',
    'tmon.formWhereHint':
      'Nombor wang mudah alih, akaun bank, atau apa-apa yang diperlukan oleh seseorang untuk menghantarnya. Kakitangan kewangan membaca ini.',
    'tmon.formTax':
      'Saya faham bahawa mengisytiharkan pendapatan ini ialah tanggungjawab saya sendiri di negara tempat saya tinggal, dan bahawa platform tidak memotong cukai bagi pihak saya.',
    'tmon.formSubmit': 'Minta pembayaran',
    'tmon.working': 'Sedang diproses…',
    'tmon.cancel': 'Batalkan permintaan',
    'tmon.nRequested':
      'Sudah diminta. Tiada wang yang bergerak. Bahagian kewangan melihat permintaan ini dalam giliran, dan jumlahnya ialah yang terhutang mengikut lejar apabila ia dibayar.',
    'tmon.nCancelled':
      'Dibatalkan. Tiada wang yang telah bergerak, jadi tiada apa-apa yang dibalikkan, dan pendapatan itu masih terhutang kepada anda.',
    'tmon.eSignedOut': 'Log masuk semula dahulu.',
    'tmon.eOff': 'Pembayaran belum dihidupkan. Tiada apa-apa yang diminta.',
    'tmon.eCurrency': 'Pilih mata wang untuk pembayaran anda.',
    'tmon.eDestination':
      'Tulis ke mana wang perlu dihantar, sekurang-kurangnya {min} dan tidak lebih daripada {max} aksara.',
    'tmon.eAcknowledge':
      'Sahkan dahulu bahawa mengisytiharkan pendapatan ini ialah tanggungjawab anda sendiri.',
    'tmon.eNothing':
      'Belum ada apa-apa yang boleh dibayar dalam mata wang itu. Pendapatan yang masih dalam tempoh tahanan bayaran balik, atau yang sudah dibayar, tidak dikira.',
    'tmon.eWaiting':
      'Permintaan dalam mata wang itu sudah menunggu. Batalkannya sebelum meminta lagi.',
    'tmon.eGone': 'Permintaan itu sudah tiada. Muatkan halaman ini semula.',
    'tmon.eNotYours': 'Permintaan itu bukan milik anda. Tiada apa-apa yang berubah.',
    'tmon.eTooLate':
      'Permintaan itu tidak lagi menunggu, jadi ia tidak boleh dibatalkan di sini. Muatkan halaman ini semula untuk melihat keadaannya.',
    'tmon.eRefused': 'Itu tidak direkodkan. Tiada apa-apa yang berubah.',
    'tmon.eUnsure':
      'Tiada sesiapa dapat mengatakan sama ada itu direkodkan. Muatkan halaman ini semula dan lihat permintaan anda sebelum melakukannya kali kedua.',
    'tmon.reqTitle': 'Permintaan anda',
    'tmon.reqUnread':
      'Permintaan anda tidak dapat dibaca sekarang, jadi tiada yang disenaraikan. Muatkan halaman ini semula.',
    'tmon.reqNone': 'Belum ada pembayaran diminta.',
    'tmon.reqTo': 'Dihantar ke: {destination}',
    'tmon.reqCount': 'Pendapatan di dalamnya: {count}',
    'tmon.reqReference': 'Dihantar dengan rujukan: {reference}',
    'tmon.reqPaidOn': 'Dibayar pada: {day}',
    'tmon.reqCancelledOn': 'Dibatalkan pada: {day}',
    'tmon.reqWhy': 'Apa yang ditulis oleh bahagian kewangan: {reason}',
    'tmon.psScheduled': 'Menunggu bahagian kewangan',
    'tmon.psProcessing': 'Sedang dihantar',
    'tmon.psFailed': 'Tidak berjaya',
    'tmon.psCancelled': 'Dibatalkan',
    'tmon.payFoot':
      'Angka-angka di sini ialah pendapatan yang direkodkan. Kakitangan kewangan menguruskan giliran permintaan.',
  },
  bn: {
    'tmon.eyebrow': 'শিক্ষাদান',
    'tmon.back': 'শিক্ষকতায় ফিরে যান',
    'tmon.apply': 'পড়ানোর জন্য আবেদন করুন',
    'tmon.notTeacher':
      'আপনার নামে কোনো আয় নথিভুক্ত নেই, এবং আপনি এখানে পড়ান না। যিনি পড়াতে চান তিনি আগে আবেদন করেন।',
    'tmon.amountUnread': 'একটি অঙ্ক যা পড়া যায়নি',
    'tmon.latest': 'এখানে শুধু সাম্প্রতিকগুলো তালিকায় আছে: {count}',
    'tmon.paid': 'পরিশোধিত',
    'tmon.stOther': 'এমন একটি অবস্থা যার জন্য এই পাতার কোনো শব্দ নেই',
    'tmon.ask': 'পরিশোধ চান',
    'tmon.earnTitle': 'আপনি যা আয় করেছেন',
    'tmon.earnLede':
      'আপনার কোনো কোর্সের প্রতিটি পরিশোধিত বিক্রি সেই দিন চালু থাকা হারে আপনার অংশ নথিভুক্ত করে। হারটি প্রতিটি ভুক্তিতে লেখা থাকে, তাই পরের কোনো পরিবর্তন আগের বিক্রির মূল্য বদলাতে পারে না।',
    'tmon.earnRate': 'আজকের হার: {percent}',
    'tmon.earnUnread':
      'আপনি যা আয় করেছেন তা এই মুহূর্তে পড়া যায়নি, তাই কোনো অঙ্ক দেখানো হয়নি। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tmon.earnOffLead': 'এখনো কিছুই পরিশোধ করা হয়নি, এবং এই পাতা আপনাকে পরিশোধ করতে পারে না।',
    'tmon.earnOffBody':
      'এগুলো সেই অঙ্ক যা প্ল্যাটফর্ম আয় হিসেবে নথিভুক্ত করেছে। টাকা পাঠাতে একটি পরিশোধ-সেবাদাতা, পাঠানোর একটি ঠিকানা এবং করের একটি ব্যবস্থা দরকার, আর এর কোনোটিই এখনো নেই, তাই তোলার মতো কোনো ব্যালান্স নেই।',
    'tmon.earnNone': 'এখনো কোনো বিক্রি নথিভুক্ত হয়নি।',
    'tmon.earnOwed': 'আয় হয়েছে এবং ফেরত যায়নি: {amount}',
    'tmon.earnSales': 'গণনা করা বিক্রি: {count}',
    'tmon.earnGross': 'যে কোর্স বিক্রি থেকে এটি এসেছে: {amount}',
    'tmon.earnReversed': 'অর্থ ফেরতের কারণে ফেরত গেছে: {amount}',
    'tmon.earnPaid': 'আপনাকে পরিশোধ করা হয়েছে: {amount}',
    'tmon.earnNoSum':
      'মুদ্রাগুলো কখনো একসঙ্গে যোগ করা হয় না। দুটি বাজার দুটি মুদ্রায় পরিশোধ করে, আর একত্র করা অঙ্ক হতো এমন এক বিনিময় হার যা কেউ নথিভুক্ত করেনি।',
    'tmon.earnBehind': 'এর পেছনের বিক্রি',
    'tmon.earnASale': 'একটি কোর্স বিক্রি',
    'tmon.earnSale': 'বিক্রি: {amount}',
    'tmon.earnShare': 'আপনার অংশ: {percent}',
    'tmon.earnYours': 'আপনার জন্য: {amount}',
    'tmon.esAccrued': 'আয় হয়েছে',
    'tmon.esPayable': 'পরিশোধের জন্য প্রস্তুত',
    'tmon.esReversed': 'অর্থ ফেরতের কারণে ফেরত গেছে',
    'tmon.earnToPayouts':
      'কী অর্থ ফেরতের আটক থেকে বেরিয়েছে, এবং আগের প্রতিটি অনুরোধ কোথায় দাঁড়িয়ে আছে।',
    'tmon.payTitle': 'পরিশোধ নেওয়া',
    'tmon.payLede':
      'আপনার কোর্সগুলো যে টাকা আয় করেছে তা চেয়ে নিন, এবং আগের প্রতিটি অনুরোধের কী হলো তা দেখুন। কোনো আয় চাওয়ার আগে কিছুদিন অপেক্ষা করে, যাতে অর্থ ফেরত আগে হতে পারে। যা পরিশোধ করা হয় তা হলো পাঠানোর দিনে খাতা অনুযায়ী যা পাওনা, অনুরোধে লেখা অনুমান নয়।',
    'tmon.payHold': 'একটি আয় যত দিন অপেক্ষা করে: {count}',
    'tmon.payOffLead':
      'এই প্ল্যাটফর্ম থেকে আজ পর্যন্ত কোনো টাকা পাঠানো হয়নি, এবং এই পাতা কোনো টাকা পাঠাতে পারে না।',
    'tmon.payOffBody':
      'অনুরোধ, সারি এবং আটক কাজ করছে। পরিশোধ-সেবাদাতা, প্রত্যেক শিক্ষককে কোথায় পরিশোধ করা হবে তার বিবরণ এবং প্রতিটি দেশের জন্য করের ব্যবস্থা এখনো নেই। সেগুলো হলে মালিক পরিশোধ চালু করবেন এবং এখানকার ফর্ম খুলে যাবে।',
    'tmon.payOptionsUnread':
      'কী চাওয়া যায় তা এই মুহূর্তে পড়া যায়নি, তাই কোনো অঙ্ক দেখানো হয়নি এবং কিছুই চাওয়া যাচ্ছে না। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tmon.payNone': 'এখনো কোনো আয় নথিভুক্ত হয়নি।',
    'tmon.payToEarnings': 'আয়ের বিবরণী',
    'tmon.payToEarningsWhat': 'এই অঙ্কগুলোর পেছনের বিক্রি।',
    'tmon.payable': 'যা পরিশোধযোগ্য',
    'tmon.payNow': 'এখন চাওয়া যায়: {amount}',
    'tmon.payNowCount': 'অর্থ ফেরতের আটক থেকে বেরোনো আয়: {count}',
    'tmon.payHeld': 'এখনো অর্থ ফেরতের আটকের ভেতরে: {amount}',
    'tmon.payHeldCount': 'এখনো আটকে থাকা আয়: {count}',
    'tmon.payNext': 'পরেরটি আটক থেকে বেরোবে: {day}',
    'tmon.payOpen': 'আগেই চাওয়া হয়েছে, এবং অপেক্ষায় আছে: {amount}',
    'tmon.payAsked': 'চাওয়ার তারিখ: {day}',
    'tmon.formOff': 'পরিশোধের অনুরোধ বন্ধ আছে।',
    'tmon.formOffBody':
      'পরিশোধ চালু না হওয়া পর্যন্ত এখানকার একটি ফর্ম শুধু প্রতিশ্রুতি জমা করত, তাই কোনো ফর্ম নেই।',
    'tmon.formNothing': 'এই মুহূর্তে কিছুই চাওয়া যায় না।',
    'tmon.formCurrency': 'মুদ্রা',
    'tmon.formEstimate':
      'অঙ্কটি একটি অনুমান। অনুরোধ অপেক্ষায় থাকার সময় যে আয় ফেরত যায় তা বাদ পড়ে, তাই যা পরিশোধ করা হয় তা হলো অর্থ বিভাগ যেদিন পাঠায় সেদিন খাতা অনুযায়ী যা পাওনা।',
    'tmon.formWhere': 'টাকা কোথায় যাবে?',
    'tmon.formWhereHint':
      'একটি মোবাইল মানি নম্বর, একটি ব্যাংক হিসাব, অথবা টাকা পাঠাতে একজন মানুষের যা দরকার। অর্থ বিভাগের কর্মীরা এটি পড়েন।',
    'tmon.formTax':
      'আমি বুঝি যে আমি যে দেশে থাকি সেখানে এই আয় ঘোষণা করা আমার নিজের দায়িত্ব, এবং প্ল্যাটফর্ম আমার হয়ে কর কেটে রাখছে না।',
    'tmon.formSubmit': 'পরিশোধের অনুরোধ করুন',
    'tmon.working': 'কাজ চলছে…',
    'tmon.cancel': 'অনুরোধ বাতিল করুন',
    'tmon.nRequested':
      'অনুরোধ করা হয়েছে। কোনো টাকা নড়েনি। অর্থ বিভাগ অনুরোধটি সারিতে দেখতে পায়, আর অঙ্কটি হলো পরিশোধের সময় খাতা অনুযায়ী যা পাওনা।',
    'tmon.nCancelled':
      'বাতিল হয়েছে। কোনো টাকা নড়েনি, তাই কিছুই ফেরত যাচ্ছে না, এবং আয় এখনো আপনার পাওনা।',
    'tmon.eSignedOut': 'আগে আবার সাইন ইন করুন।',
    'tmon.eOff': 'পরিশোধ এখনো চালু হয়নি। কিছুই চাওয়া হয়নি।',
    'tmon.eCurrency': 'যে মুদ্রায় পরিশোধ চান তা বেছে নিন।',
    'tmon.eDestination': 'টাকা কোথায় যাবে তা লিখুন, কমপক্ষে {min} এবং সর্বোচ্চ {max} অক্ষরে।',
    'tmon.eAcknowledge': 'আগে নিশ্চিত করুন যে এই আয় ঘোষণা করা আপনার নিজের দায়িত্ব।',
    'tmon.eNothing':
      'ওই মুদ্রায় এখনো কিছু পরিশোধযোগ্য নয়। অর্থ ফেরতের আটকের ভেতরে থাকা বা আগেই পরিশোধ করা আয় গণনায় আসে না।',
    'tmon.eWaiting':
      'ওই মুদ্রায় একটি অনুরোধ আগে থেকেই অপেক্ষায় আছে। আবার চাওয়ার আগে সেটি বাতিল করুন।',
    'tmon.eGone': 'ওই অনুরোধটি আর নেই। পাতাটি আবার লোড করুন।',
    'tmon.eNotYours': 'ওই অনুরোধটি আপনার নয়। কিছুই বদলায়নি।',
    'tmon.eTooLate':
      'ওই অনুরোধটি আর অপেক্ষায় নেই, তাই এখানে তা বাতিল করা যায় না। সেটি কোথায় দাঁড়িয়ে আছে দেখতে পাতাটি আবার লোড করুন।',
    'tmon.eRefused': 'এটি নথিভুক্ত হয়নি। কিছুই বদলায়নি।',
    'tmon.eUnsure':
      'সেটি নথিভুক্ত হয়েছে কি না কেউ বলতে পারে না। দ্বিতীয়বার করার আগে পাতাটি আবার লোড করুন এবং আপনার অনুরোধগুলো দেখুন।',
    'tmon.reqTitle': 'আপনার অনুরোধ',
    'tmon.reqUnread':
      'আপনার অনুরোধগুলো এই মুহূর্তে পড়া যায়নি, তাই কোনোটিই তালিকায় নেই। পাতাটি আবার লোড করুন।',
    'tmon.reqNone': 'এখনো কোনো পরিশোধ চাওয়া হয়নি।',
    'tmon.reqTo': 'যেখানে পাঠানো হবে: {destination}',
    'tmon.reqCount': 'এতে থাকা আয়: {count}',
    'tmon.reqReference': 'যে রেফারেন্সে পাঠানো হয়েছে: {reference}',
    'tmon.reqPaidOn': 'পরিশোধের তারিখ: {day}',
    'tmon.reqCancelledOn': 'বাতিলের তারিখ: {day}',
    'tmon.reqWhy': 'অর্থ বিভাগ যা লিখেছে: {reason}',
    'tmon.psScheduled': 'অর্থ বিভাগের অপেক্ষায়',
    'tmon.psProcessing': 'পাঠানো হচ্ছে',
    'tmon.psFailed': 'সম্পন্ন হয়নি',
    'tmon.psCancelled': 'বাতিল',
    'tmon.payFoot': 'এখানকার অঙ্কগুলো নথিভুক্ত আয়। অর্থ বিভাগের কর্মীরা অনুরোধের সারি সামলান।',
  },
  hi: {
    'tmon.eyebrow': 'अध्यापन',
    'tmon.back': 'शिक्षण पर वापस',
    'tmon.apply': 'पढ़ाने के लिए आवेदन करें',
    'tmon.notTeacher':
      'आपके नाम कोई कमाई दर्ज नहीं है, और आप यहाँ नहीं पढ़ाते। जो पढ़ाना चाहता है वह पहले आवेदन करता है।',
    'tmon.amountUnread': 'एक राशि जो पढ़ी नहीं जा सकी',
    'tmon.latest': 'यहाँ केवल सबसे नई सूचीबद्ध हैं: {count}',
    'tmon.paid': 'भुगतान हो गया',
    'tmon.stOther': 'ऐसी स्थिति जिसके लिए इस पृष्ठ के पास कोई शब्द नहीं',
    'tmon.ask': 'भुगतान माँगें',
    'tmon.earnTitle': 'आपने क्या कमाया',
    'tmon.earnLede':
      'आपके किसी कोर्स की हर चुकाई गई बिक्री आपका हिस्सा उस दर पर दर्ज करती है जो उस दिन लागू थी। दर हर प्रविष्टि पर लिखी है, इसलिए बाद का कोई बदलाव पिछली बिक्री का मूल्य नहीं बदल सकता।',
    'tmon.earnRate': 'आज की दर: {percent}',
    'tmon.earnUnread':
      'आपकी कमाई अभी पढ़ी नहीं जा सकी, इसलिए कोई अंक नहीं दिखाया गया। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tmon.earnOffLead':
      'अभी तक कुछ भी भुगतान नहीं किया गया है, और यह पृष्ठ आपको भुगतान नहीं कर सकता।',
    'tmon.earnOffBody':
      'ये वे राशियाँ हैं जिन्हें प्लेटफ़ॉर्म ने कमाई के रूप में दर्ज किया है। पैसा भेजने के लिए एक भुगतान प्रदाता, भेजने की जगह और कर की व्यवस्था चाहिए, और इनमें से कोई भी अभी मौजूद नहीं है, इसलिए निकालने के लिए कोई शेष राशि नहीं है।',
    'tmon.earnNone': 'अभी तक कोई बिक्री दर्ज नहीं हुई है।',
    'tmon.earnOwed': 'कमाया गया और वापस नहीं हुआ: {amount}',
    'tmon.earnSales': 'गिनी गई बिक्री: {count}',
    'tmon.earnGross': 'कोर्स की वह बिक्री जिससे यह आई: {amount}',
    'tmon.earnReversed': 'रिफ़ंड से वापस हुआ: {amount}',
    'tmon.earnPaid': 'आपको भुगतान किया गया: {amount}',
    'tmon.earnNoSum':
      'मुद्राएँ कभी आपस में जोड़ी नहीं जातीं। दो बाज़ार दो मुद्राओं में भुगतान करते हैं, और जोड़ा हुआ अंक ऐसी विनिमय दर होता जिसे किसी ने दर्ज नहीं किया।',
    'tmon.earnBehind': 'इसके पीछे की बिक्री',
    'tmon.earnASale': 'एक कोर्स की बिक्री',
    'tmon.earnSale': 'बिक्री: {amount}',
    'tmon.earnShare': 'आपका हिस्सा: {percent}',
    'tmon.earnYours': 'आपके लिए: {amount}',
    'tmon.esAccrued': 'कमाया गया',
    'tmon.esPayable': 'भुगतान के लिए तैयार',
    'tmon.esReversed': 'रिफ़ंड से वापस हुआ',
    'tmon.earnToPayouts': 'क्या रिफ़ंड की रोक से बाहर आ चुका है, और हर पिछला अनुरोध कहाँ खड़ा है।',
    'tmon.payTitle': 'भुगतान पाना',
    'tmon.payLede':
      'अपने कोर्सों की कमाई माँगें, और देखें कि हर पिछले अनुरोध का क्या हुआ। कोई कमाई माँगे जाने से पहले कुछ समय रुकती है, ताकि रिफ़ंड पहले हो सके। जो भुगतान किया जाता है वह वही है जो भेजने के दिन खाते के अनुसार बकाया हो, न कि अनुरोध पर लिखा अनुमान।',
    'tmon.payHold': 'कमाई के रुकने के दिन: {count}',
    'tmon.payOffLead':
      'इस प्लेटफ़ॉर्म से आज तक कोई पैसा नहीं भेजा गया है, और यह पृष्ठ कोई पैसा नहीं भेज सकता।',
    'tmon.payOffBody':
      'अनुरोध, कतार और रोक काम करते हैं। भुगतान प्रदाता, हर शिक्षक को कहाँ भुगतान किया जाए इसका ब्योरा और हर देश के लिए कर की व्यवस्था अभी मौजूद नहीं है। जब होंगे, तब मालिक भुगतान चालू करेगा और यहाँ का फ़ॉर्म खुल जाएगा।',
    'tmon.payOptionsUnread':
      'जो माँगा जा सकता है वह अभी पढ़ा नहीं जा सका, इसलिए कोई अंक नहीं दिखाया गया और कुछ माँगा नहीं जा सकता। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tmon.payNone': 'अभी तक कोई कमाई दर्ज नहीं हुई है।',
    'tmon.payToEarnings': 'कमाई का विवरण',
    'tmon.payToEarningsWhat': 'इन अंकों के पीछे की बिक्री।',
    'tmon.payable': 'क्या भुगतान योग्य है',
    'tmon.payNow': 'अभी माँगा जा सकता है: {amount}',
    'tmon.payNowCount': 'रिफ़ंड की रोक से बाहर आई कमाइयाँ: {count}',
    'tmon.payHeld': 'अभी रिफ़ंड की रोक के भीतर: {amount}',
    'tmon.payHeldCount': 'अभी रोकी हुई कमाइयाँ: {count}',
    'tmon.payNext': 'अगली कमाई रोक से बाहर आएगी: {day}',
    'tmon.payOpen': 'पहले ही माँगा जा चुका, और प्रतीक्षा में है: {amount}',
    'tmon.payAsked': 'माँगने की तारीख़: {day}',
    'tmon.formOff': 'भुगतान का अनुरोध बंद है।',
    'tmon.formOffBody':
      'जब तक भुगतान चालू नहीं होते, यहाँ का फ़ॉर्म केवल वादे इकट्ठा करता, इसलिए कोई फ़ॉर्म नहीं है।',
    'tmon.formNothing': 'अभी कुछ भी माँगा नहीं जा सकता।',
    'tmon.formCurrency': 'मुद्रा',
    'tmon.formEstimate':
      'राशि एक अनुमान है। जो कमाई अनुरोध की प्रतीक्षा के दौरान वापस हो जाए वह निकल जाती है, इसलिए जो भुगतान होता है वह वही है जो उस दिन खाते के अनुसार बकाया हो जब वित्त विभाग उसे भेजे।',
    'tmon.formWhere': 'पैसा कहाँ जाए?',
    'tmon.formWhereHint':
      'मोबाइल मनी का नंबर, बैंक खाता, या जो कुछ किसी व्यक्ति को उसे भेजने के लिए चाहिए। इसे वित्त विभाग के कर्मचारी पढ़ते हैं।',
    'tmon.formTax':
      'मुझे पता है कि जिस देश में मेरा निवास है वहाँ इस आय की घोषणा करना मेरी अपनी ज़िम्मेदारी है, और प्लेटफ़ॉर्म मेरी ओर से कर नहीं काट रहा।',
    'tmon.formSubmit': 'भुगतान का अनुरोध करें',
    'tmon.working': 'काम चल रहा है…',
    'tmon.cancel': 'अनुरोध रद्द करें',
    'tmon.nRequested':
      'अनुरोध हो गया। कोई पैसा नहीं हिला। वित्त विभाग को अनुरोध कतार में दिखता है, और राशि वही है जो भुगतान के समय खाते के अनुसार बकाया हो।',
    'tmon.nCancelled':
      'रद्द हो गया। कोई पैसा नहीं हिला था, इसलिए कुछ वापस नहीं होता, और कमाई अब भी आपकी बकाया है।',
    'tmon.eSignedOut': 'पहले दोबारा साइन इन करें।',
    'tmon.eOff': 'भुगतान अभी चालू नहीं हुए हैं। कुछ नहीं माँगा गया।',
    'tmon.eCurrency': 'वह मुद्रा चुनें जिसमें भुगतान चाहिए।',
    'tmon.eDestination':
      'लिखें कि पैसा कहाँ जाए, कम से कम {min} और अधिक से अधिक {max} अक्षरों में।',
    'tmon.eAcknowledge': 'पहले पुष्टि करें कि इस आय की घोषणा करना आपकी अपनी ज़िम्मेदारी है।',
    'tmon.eNothing':
      'उस मुद्रा में अभी कुछ भुगतान योग्य नहीं है। जो कमाई रिफ़ंड की रोक के भीतर है, या पहले भुगतान हो चुकी है, वह नहीं गिनी जाती।',
    'tmon.eWaiting':
      'उस मुद्रा में एक अनुरोध पहले से प्रतीक्षा में है। फिर से माँगने से पहले उसे रद्द करें।',
    'tmon.eGone': 'वह अनुरोध अब नहीं है। पृष्ठ फिर से लोड करें।',
    'tmon.eNotYours': 'वह अनुरोध आपका नहीं है। कुछ नहीं बदला।',
    'tmon.eTooLate':
      'वह अनुरोध अब प्रतीक्षा में नहीं है, इसलिए यहाँ रद्द नहीं हो सकता। वह कहाँ खड़ा है यह देखने के लिए पृष्ठ फिर से लोड करें।',
    'tmon.eRefused': 'यह दर्ज नहीं हुआ। कुछ नहीं बदला।',
    'tmon.eUnsure':
      'कोई नहीं कह सकता कि वह दर्ज हुआ या नहीं। दूसरी बार करने से पहले पृष्ठ फिर से लोड करें और अपने अनुरोध देखें।',
    'tmon.reqTitle': 'आपके अनुरोध',
    'tmon.reqUnread':
      'आपके अनुरोध अभी पढ़े नहीं जा सके, इसलिए कोई सूचीबद्ध नहीं है। पृष्ठ फिर से लोड करें।',
    'tmon.reqNone': 'अभी तक कोई भुगतान नहीं माँगा गया है।',
    'tmon.reqTo': 'यहाँ भेजा जाए: {destination}',
    'tmon.reqCount': 'इसमें कमाइयाँ: {count}',
    'tmon.reqReference': 'इस संदर्भ के अंतर्गत भेजा गया: {reference}',
    'tmon.reqPaidOn': 'भुगतान की तारीख़: {day}',
    'tmon.reqCancelledOn': 'रद्द करने की तारीख़: {day}',
    'tmon.reqWhy': 'वित्त विभाग ने लिखा: {reason}',
    'tmon.psScheduled': 'वित्त विभाग की प्रतीक्षा में',
    'tmon.psProcessing': 'भेजा जा रहा है',
    'tmon.psFailed': 'नहीं हो सका',
    'tmon.psCancelled': 'रद्द',
    'tmon.payFoot':
      'यहाँ के अंक दर्ज की गई कमाई हैं। वित्त विभाग के कर्मचारी अनुरोधों की कतार निपटाते हैं।',
  },
  fr: {
    'tmon.eyebrow': 'Enseignement',
    'tmon.back': 'Retour à l’enseignement',
    'tmon.apply': 'Postuler pour enseigner',
    'tmon.notTeacher':
      'Aucun revenu n’est enregistré à votre nom, et vous n’enseignez pas ici. Qui souhaite enseigner commence par postuler.',
    'tmon.amountUnread': 'un montant qui n’a pas pu être lu',
    'tmon.latest': 'Seuls les plus récents sont affichés ici : {count}',
    'tmon.paid': 'Payée',
    'tmon.stOther': 'Un état pour lequel cette page n’a pas de mot',
    'tmon.ask': 'Demander à être payé',
    'tmon.earnTitle': 'Ce que vous avez gagné',
    'tmon.earnLede':
      'Chaque vente payée d’un de vos cours enregistre votre part au taux en vigueur ce jour-là. Le taux est écrit sur chaque écriture, de sorte qu’un changement ultérieur ne peut pas modifier le prix d’une vente passée.',
    'tmon.earnRate': 'Le taux aujourd’hui : {percent}',
    'tmon.earnUnread':
      'Ce que vous avez gagné n’a pas pu être lu pour le moment, aucun chiffre n’est donc affiché. Rien n’a été modifié. Rechargez la page.',
    'tmon.earnOffLead': 'Rien n’a encore été versé, et cette page ne peut pas vous payer.',
    'tmon.earnOffBody':
      'Voici les montants que la plateforme a enregistrés comme gagnés. Envoyer de l’argent demande un prestataire de paiement, un endroit où l’envoyer et un traitement fiscal, et rien de cela n’existe encore ; il n’y a donc aucun solde à retirer.',
    'tmon.earnNone': 'Aucune vente n’a encore été enregistrée.',
    'tmon.earnOwed': 'Gagné et non annulé : {amount}',
    'tmon.earnSales': 'Ventes comptées : {count}',
    'tmon.earnGross': 'Ventes de cours dont cela provient : {amount}',
    'tmon.earnReversed': 'Annulé par des remboursements : {amount}',
    'tmon.earnPaid': 'Versé à vous : {amount}',
    'tmon.earnNoSum':
      'Les devises ne sont jamais additionnées. Deux marchés paient dans deux devises, et un chiffre global serait un taux de change que personne n’a enregistré.',
    'tmon.earnBehind': 'Les ventes correspondantes',
    'tmon.earnASale': 'Une vente de cours',
    'tmon.earnSale': 'Vente : {amount}',
    'tmon.earnShare': 'Votre part : {percent}',
    'tmon.earnYours': 'Pour vous : {amount}',
    'tmon.esAccrued': 'Gagné',
    'tmon.esPayable': 'Prêt à être versé',
    'tmon.esReversed': 'Annulé par un remboursement',
    'tmon.earnToPayouts':
      'Ce qui est sorti de sa retenue pour remboursement, et où en est chaque demande précédente.',
    'tmon.payTitle': 'Être payé',
    'tmon.payLede':
      'Demandez l’argent que vos cours ont rapporté, et voyez ce qu’il est advenu de chaque demande précédente. Un revenu attend avant de pouvoir être demandé, afin qu’un remboursement puisse intervenir d’abord. Ce qui est versé est ce que le registre doit le jour de l’envoi, et non l’estimation figurant sur la demande.',
    'tmon.payHold': 'Jours d’attente d’un revenu : {count}',
    'tmon.payOffLead':
      'Aucun argent n’a jamais été envoyé depuis cette plateforme, et cette page ne peut en envoyer aucun.',
    'tmon.payOffBody':
      'La demande, la file d’attente et la retenue fonctionnent. Le prestataire de paiement, les coordonnées de paiement de chaque enseignant et un traitement fiscal pour chaque pays n’existent pas encore. Quand ils existeront, le propriétaire activera les versements et le formulaire s’ouvrira ici.',
    'tmon.payOptionsUnread':
      'Ce qui peut être demandé n’a pas pu être lu pour le moment ; aucun chiffre n’est donc affiché et rien ne peut être demandé. Rien n’a été modifié. Rechargez la page.',
    'tmon.payNone': 'Aucun revenu n’a encore été enregistré.',
    'tmon.payToEarnings': 'Le relevé des revenus',
    'tmon.payToEarningsWhat': 'Les ventes derrière ces chiffres.',
    'tmon.payable': 'Ce qui peut être versé',
    'tmon.payNow': 'Peut être demandé maintenant : {amount}',
    'tmon.payNowCount': 'Revenus sortis de la retenue pour remboursement : {count}',
    'tmon.payHeld': 'Encore dans la retenue pour remboursement : {amount}',
    'tmon.payHeldCount': 'Revenus encore retenus : {count}',
    'tmon.payNext': 'Le prochain sort de la retenue le : {day}',
    'tmon.payOpen': 'Déjà demandé, et en attente : {amount}',
    'tmon.payAsked': 'Demandé le : {day}',
    'tmon.formOff': 'La demande de versement est désactivée.',
    'tmon.formOffBody':
      'Tant que les versements ne sont pas activés, un formulaire ici ne recueillerait que des promesses ; il n’y en a donc pas.',
    'tmon.formNothing': 'Rien ne peut être demandé pour le moment.',
    'tmon.formCurrency': 'Devise',
    'tmon.formEstimate':
      'Le montant est une estimation. Un revenu annulé pendant que la demande attend en est retiré ; ce qui est versé est donc ce que le registre doit le jour où le service financier l’envoie.',
    'tmon.formWhere': 'Où l’argent doit-il aller ?',
    'tmon.formWhereHint':
      'Un numéro de mobile money, un compte bancaire, ou ce dont une personne aurait besoin pour l’envoyer. Le personnel du service financier lit ceci.',
    'tmon.formTax':
      'Je comprends que déclarer ce revenu relève de ma seule responsabilité dans le pays où je vis, et que la plateforme ne retient pas d’impôt pour moi.',
    'tmon.formSubmit': 'Demander un versement',
    'tmon.working': 'En cours…',
    'tmon.cancel': 'Annuler la demande',
    'tmon.nRequested':
      'Demandé. Aucun argent n’a bougé. Le service financier voit la demande dans la file d’attente, et le montant est ce que le registre doit au moment du versement.',
    'tmon.nCancelled':
      'Annulée. Aucun argent n’avait bougé, rien n’est donc annulé, et les revenus vous sont toujours dus.',
    'tmon.eSignedOut': 'Reconnectez-vous d’abord.',
    'tmon.eOff': 'Les versements ne sont pas encore activés. Rien n’a été demandé.',
    'tmon.eCurrency': 'Choisissez la devise dans laquelle vous souhaitez être payé.',
    'tmon.eDestination':
      'Écrivez où l’argent doit aller, en au moins {min} et au plus {max} caractères.',
    'tmon.eAcknowledge':
      'Confirmez d’abord que déclarer ce revenu relève de votre seule responsabilité.',
    'tmon.eNothing':
      'Rien ne peut encore être versé dans cette devise. Un revenu encore dans la retenue pour remboursement, ou déjà versé, ne compte pas.',
    'tmon.eWaiting':
      'Une demande dans cette devise est déjà en attente. Annulez-la avant de demander à nouveau.',
    'tmon.eGone': 'Cette demande n’existe plus. Rechargez la page.',
    'tmon.eNotYours': 'Cette demande n’est pas la vôtre. Rien n’a été modifié.',
    'tmon.eTooLate':
      'Cette demande n’est plus en attente, elle ne peut donc pas être annulée ici. Rechargez la page pour voir où elle en est.',
    'tmon.eRefused': 'Cela n’a pas été enregistré. Rien n’a été modifié.',
    'tmon.eUnsure':
      'Personne ne peut dire si cela a été enregistré. Rechargez la page et regardez vos demandes avant de le refaire.',
    'tmon.reqTitle': 'Vos demandes',
    'tmon.reqUnread':
      'Vos demandes n’ont pas pu être lues pour le moment, aucune n’est donc affichée. Rechargez la page.',
    'tmon.reqNone': 'Aucun versement n’a encore été demandé.',
    'tmon.reqTo': 'À envoyer à : {destination}',
    'tmon.reqCount': 'Revenus qu’elle contient : {count}',
    'tmon.reqReference': 'Envoyé sous la référence : {reference}',
    'tmon.reqPaidOn': 'Versé le : {day}',
    'tmon.reqCancelledOn': 'Annulée le : {day}',
    'tmon.reqWhy': 'Ce que le service financier a écrit : {reason}',
    'tmon.psScheduled': 'En attente du service financier',
    'tmon.psProcessing': 'En cours d’envoi',
    'tmon.psFailed': 'N’a pas abouti',
    'tmon.psCancelled': 'Annulée',
    'tmon.payFoot':
      'Les chiffres ici sont des revenus enregistrés. Le personnel du service financier traite la file des demandes.',
  },
  es: {
    'tmon.eyebrow': 'Enseñanza',
    'tmon.back': 'Volver a la enseñanza',
    'tmon.apply': 'Solicitar enseñar',
    'tmon.notTeacher':
      'No hay ningún ingreso registrado a su nombre, y usted no enseña aquí. Quien quiere enseñar presenta primero una solicitud.',
    'tmon.amountUnread': 'un importe que no se pudo leer',
    'tmon.latest': 'Aquí solo se muestran los más recientes: {count}',
    'tmon.paid': 'Pagado',
    'tmon.stOther': 'Un estado para el que esta página no tiene palabra',
    'tmon.ask': 'Pedir el pago',
    'tmon.earnTitle': 'Lo que ha ganado',
    'tmon.earnLede':
      'Cada venta pagada de un curso suyo registra su parte con la tasa vigente ese día. La tasa queda escrita en cada asiento, de modo que un cambio posterior no puede alterar el precio de una venta pasada.',
    'tmon.earnRate': 'La tasa de hoy: {percent}',
    'tmon.earnUnread':
      'Lo que ha ganado no se pudo leer en este momento, así que no se muestra ninguna cifra. No se cambió nada. Vuelva a cargar la página.',
    'tmon.earnOffLead': 'Todavía no se ha pagado nada, y esta página no puede pagarle.',
    'tmon.earnOffBody':
      'Estos son los importes que la plataforma ha registrado como ganados. Enviar dinero requiere un proveedor de pagos, un lugar adonde enviarlo y un tratamiento fiscal, y nada de eso existe todavía, así que no hay saldo que retirar.',
    'tmon.earnNone': 'Todavía no se ha registrado ninguna venta.',
    'tmon.earnOwed': 'Ganado y no revertido: {amount}',
    'tmon.earnSales': 'Ventas contadas: {count}',
    'tmon.earnGross': 'Ventas de cursos de las que procede: {amount}',
    'tmon.earnReversed': 'Revertido por reembolsos: {amount}',
    'tmon.earnPaid': 'Pagado a usted: {amount}',
    'tmon.earnNoSum':
      'Las monedas nunca se suman entre sí. Dos mercados pagan en dos monedas, y una cifra conjunta sería un tipo de cambio que nadie registró.',
    'tmon.earnBehind': 'Las ventas que hay detrás',
    'tmon.earnASale': 'Una venta de un curso',
    'tmon.earnSale': 'Venta: {amount}',
    'tmon.earnShare': 'Su parte: {percent}',
    'tmon.earnYours': 'Para usted: {amount}',
    'tmon.esAccrued': 'Ganado',
    'tmon.esPayable': 'Listo para pagar',
    'tmon.esReversed': 'Revertido por un reembolso',
    'tmon.earnToPayouts':
      'Lo que ha salido de su retención por reembolso, y cómo está cada solicitud anterior.',
    'tmon.payTitle': 'Cobrar',
    'tmon.payLede':
      'Pida el dinero que han ganado sus cursos, y vea qué pasó con cada solicitud anterior. Un ingreso espera antes de poder pedirse, para que un reembolso pueda llegar primero. Lo que se paga es lo que el libro de cuentas debe el día del envío, no la estimación que figura en la solicitud.',
    'tmon.payHold': 'Días que espera un ingreso: {count}',
    'tmon.payOffLead':
      'Nunca se ha enviado dinero desde esta plataforma, y esta página no puede enviar nada.',
    'tmon.payOffBody':
      'La solicitud, la cola y la retención funcionan. El proveedor de pagos, los datos de dónde se paga a cada docente y un tratamiento fiscal para cada país todavía no existen. Cuando existan, el propietario activará los pagos y aquí se abrirá el formulario.',
    'tmon.payOptionsUnread':
      'Lo que se puede pedir no se pudo leer en este momento, así que no se muestra ninguna cifra y no se puede pedir nada. No se cambió nada. Vuelva a cargar la página.',
    'tmon.payNone': 'Todavía no se ha registrado ningún ingreso.',
    'tmon.payToEarnings': 'El extracto de ingresos',
    'tmon.payToEarningsWhat': 'Las ventas que hay detrás de estas cifras.',
    'tmon.payable': 'Lo que se puede pagar',
    'tmon.payNow': 'Se puede pedir ahora: {amount}',
    'tmon.payNowCount': 'Ingresos que ya salieron de la retención por reembolso: {count}',
    'tmon.payHeld': 'Todavía dentro de la retención por reembolso: {amount}',
    'tmon.payHeldCount': 'Ingresos todavía retenidos: {count}',
    'tmon.payNext': 'El siguiente sale de la retención el: {day}',
    'tmon.payOpen': 'Ya solicitado, y en espera: {amount}',
    'tmon.payAsked': 'Solicitado el: {day}',
    'tmon.formOff': 'La solicitud de pago está desactivada.',
    'tmon.formOffBody':
      'Hasta que se activen los pagos, un formulario aquí solo reuniría promesas, así que no hay ninguno.',
    'tmon.formNothing': 'Ahora mismo no se puede pedir nada.',
    'tmon.formCurrency': 'Moneda',
    'tmon.formEstimate':
      'El importe es una estimación. Un ingreso que se revierte mientras la solicitud espera queda fuera, así que lo que se paga es lo que el libro de cuentas debe el día en que finanzas lo envía.',
    'tmon.formWhere': '¿Adónde debe ir el dinero?',
    'tmon.formWhereHint':
      'Un número de dinero móvil, una cuenta bancaria o lo que una persona necesitaría para enviarlo. Esto lo lee el personal de finanzas.',
    'tmon.formTax':
      'Entiendo que declarar este ingreso es responsabilidad mía en el país donde vivo, y que la plataforma no me retiene impuestos.',
    'tmon.formSubmit': 'Solicitar un pago',
    'tmon.working': 'Procesando…',
    'tmon.cancel': 'Cancelar la solicitud',
    'tmon.nRequested':
      'Solicitado. No se ha movido dinero. Finanzas ve la solicitud en la cola, y el importe es lo que el libro de cuentas deba cuando se pague.',
    'tmon.nCancelled':
      'Cancelada. No se había movido dinero, así que no se revierte nada, y los ingresos se le siguen debiendo.',
    'tmon.eSignedOut': 'Inicie sesión de nuevo primero.',
    'tmon.eOff': 'Los pagos todavía no están activados. No se solicitó nada.',
    'tmon.eCurrency': 'Elija la moneda en la que quiere que se le pague.',
    'tmon.eDestination':
      'Escriba adónde debe ir el dinero, con al menos {min} y no más de {max} caracteres.',
    'tmon.eAcknowledge': 'Confirme primero que declarar este ingreso es responsabilidad suya.',
    'tmon.eNothing':
      'Todavía no hay nada que se pueda pagar en esa moneda. Un ingreso que está dentro de la retención por reembolso, o que ya se pagó, no cuenta.',
    'tmon.eWaiting':
      'Ya hay una solicitud en esa moneda en espera. Cancélela antes de pedir de nuevo.',
    'tmon.eGone': 'Esa solicitud ya no existe. Vuelva a cargar la página.',
    'tmon.eNotYours': 'Esa solicitud no es suya. No se cambió nada.',
    'tmon.eTooLate':
      'Esa solicitud ya no está en espera, así que no se puede cancelar aquí. Vuelva a cargar la página para ver cómo está.',
    'tmon.eRefused': 'No se registró. No se cambió nada.',
    'tmon.eUnsure':
      'Nadie puede decir si eso quedó registrado. Vuelva a cargar la página y mire sus solicitudes antes de hacerlo por segunda vez.',
    'tmon.reqTitle': 'Sus solicitudes',
    'tmon.reqUnread':
      'Sus solicitudes no se pudieron leer en este momento, así que no se muestra ninguna. Vuelva a cargar la página.',
    'tmon.reqNone': 'Todavía no se ha solicitado ningún pago.',
    'tmon.reqTo': 'Para enviar a: {destination}',
    'tmon.reqCount': 'Ingresos que contiene: {count}',
    'tmon.reqReference': 'Enviado con la referencia: {reference}',
    'tmon.reqPaidOn': 'Pagado el: {day}',
    'tmon.reqCancelledOn': 'Cancelada el: {day}',
    'tmon.reqWhy': 'Lo que escribió finanzas: {reason}',
    'tmon.psScheduled': 'En espera de finanzas',
    'tmon.psProcessing': 'Enviándose',
    'tmon.psFailed': 'No se completó',
    'tmon.psCancelled': 'Cancelado',
    'tmon.payFoot':
      'Las cifras de aquí son ingresos registrados. El personal de finanzas atiende la cola de solicitudes.',
  },
  pt: {
    'tmon.eyebrow': 'Ensino',
    'tmon.back': 'Voltar ao ensino',
    'tmon.apply': 'Candidatar-se a ensinar',
    'tmon.notTeacher':
      'Não há nenhum ganho registado em seu nome, e não ensina aqui. Quem quer ensinar candidata-se primeiro.',
    'tmon.amountUnread': 'um montante que não foi possível ler',
    'tmon.latest': 'Aqui só aparecem os mais recentes: {count}',
    'tmon.paid': 'Paga',
    'tmon.stOther': 'Um estado para o qual esta página não tem palavra',
    'tmon.ask': 'Pedir o pagamento',
    'tmon.earnTitle': 'O que ganhou',
    'tmon.earnLede':
      'Cada venda paga de um curso seu regista a sua parte à taxa em vigor nesse dia. A taxa fica escrita em cada lançamento, pelo que uma alteração posterior não pode mudar o preço de uma venda passada.',
    'tmon.earnRate': 'A taxa hoje: {percent}',
    'tmon.earnUnread':
      'Não foi possível ler agora o que ganhou, por isso não é mostrado nenhum valor. Nada foi alterado. Volte a carregar a página.',
    'tmon.earnOffLead': 'Ainda nada foi pago, e esta página não lhe pode pagar.',
    'tmon.earnOffBody':
      'Estes são os montantes que a plataforma registou como ganhos. Enviar dinheiro exige um prestador de pagamentos, um destino para o envio e um tratamento fiscal, e nada disso existe ainda, por isso não há saldo para levantar.',
    'tmon.earnNone': 'Ainda não foi registada nenhuma venda.',
    'tmon.earnOwed': 'Ganho e não revertido: {amount}',
    'tmon.earnSales': 'Vendas contadas: {count}',
    'tmon.earnGross': 'Vendas de cursos de que provém: {amount}',
    'tmon.earnReversed': 'Revertido por reembolsos: {amount}',
    'tmon.earnPaid': 'Pago a si: {amount}',
    'tmon.earnNoSum':
      'As moedas nunca são somadas. Dois mercados pagam em duas moedas, e um valor conjunto seria uma taxa de câmbio que ninguém registou.',
    'tmon.earnBehind': 'As vendas por trás disso',
    'tmon.earnASale': 'Uma venda de um curso',
    'tmon.earnSale': 'Venda: {amount}',
    'tmon.earnShare': 'A sua parte: {percent}',
    'tmon.earnYours': 'Para si: {amount}',
    'tmon.esAccrued': 'Ganho',
    'tmon.esPayable': 'Pronto a pagar',
    'tmon.esReversed': 'Revertido por um reembolso',
    'tmon.earnToPayouts':
      'O que já saiu da retenção para reembolso, e em que ponto está cada pedido anterior.',
    'tmon.payTitle': 'Receber',
    'tmon.payLede':
      'Peça o dinheiro que os seus cursos renderam, e veja o que aconteceu a cada pedido anterior. Um ganho espera antes de poder ser pedido, para que um reembolso possa chegar primeiro. O que é pago é o que o livro de contas deve no dia do envio, e não a estimativa que consta do pedido.',
    'tmon.payHold': 'Dias que um ganho espera: {count}',
    'tmon.payOffLead':
      'Nunca foi enviado dinheiro a partir desta plataforma, e esta página não pode enviar nenhum.',
    'tmon.payOffBody':
      'O pedido, a fila e a retenção funcionam. O prestador de pagamentos, os dados de onde cada professor é pago e um tratamento fiscal para cada país ainda não existem. Quando existirem, o proprietário ativa os pagamentos e o formulário abre-se aqui.',
    'tmon.payOptionsUnread':
      'Não foi possível ler agora o que pode ser pedido, por isso não é mostrado nenhum valor e nada pode ser pedido. Nada foi alterado. Volte a carregar a página.',
    'tmon.payNone': 'Ainda não foi registado nenhum ganho.',
    'tmon.payToEarnings': 'O extrato de ganhos',
    'tmon.payToEarningsWhat': 'As vendas por trás destes valores.',
    'tmon.payable': 'O que pode ser pago',
    'tmon.payNow': 'Pode ser pedido agora: {amount}',
    'tmon.payNowCount': 'Ganhos que já saíram da retenção para reembolso: {count}',
    'tmon.payHeld': 'Ainda dentro da retenção para reembolso: {amount}',
    'tmon.payHeldCount': 'Ganhos ainda retidos: {count}',
    'tmon.payNext': 'O próximo sai da retenção em: {day}',
    'tmon.payOpen': 'Já pedido, e à espera: {amount}',
    'tmon.payAsked': 'Pedido em: {day}',
    'tmon.formOff': 'O pedido de pagamento está desligado.',
    'tmon.formOffBody':
      'Enquanto os pagamentos não forem ligados, um formulário aqui só recolheria promessas, por isso não há nenhum.',
    'tmon.formNothing': 'Neste momento nada pode ser pedido.',
    'tmon.formCurrency': 'Moeda',
    'tmon.formEstimate':
      'O montante é uma estimativa. Um ganho que seja revertido enquanto o pedido espera fica de fora, por isso o que é pago é o que o livro de contas deve no dia em que as finanças o enviam.',
    'tmon.formWhere': 'Para onde deve ir o dinheiro?',
    'tmon.formWhereHint':
      'Um número de dinheiro móvel, uma conta bancária, ou o que uma pessoa precisaria para o enviar. Isto é lido pelo pessoal das finanças.',
    'tmon.formTax':
      'Compreendo que declarar este rendimento é da minha própria responsabilidade no país onde vivo, e que a plataforma não retém imposto por mim.',
    'tmon.formSubmit': 'Pedir um pagamento',
    'tmon.working': 'A processar…',
    'tmon.cancel': 'Cancelar o pedido',
    'tmon.nRequested':
      'Pedido. Nenhum dinheiro se moveu. As finanças veem o pedido na fila, e o montante é o que o livro de contas dever quando for pago.',
    'tmon.nCancelled':
      'Cancelado. Nenhum dinheiro se tinha movido, por isso nada é revertido, e os ganhos continuam a ser-lhe devidos.',
    'tmon.eSignedOut': 'Inicie sessão de novo primeiro.',
    'tmon.eOff': 'Os pagamentos ainda não estão ligados. Nada foi pedido.',
    'tmon.eCurrency': 'Escolha a moeda em que quer ser pago.',
    'tmon.eDestination':
      'Escreva para onde deve ir o dinheiro, com pelo menos {min} e não mais de {max} caracteres.',
    'tmon.eAcknowledge':
      'Confirme primeiro que declarar este rendimento é da sua própria responsabilidade.',
    'tmon.eNothing':
      'Ainda nada pode ser pago nessa moeda. Um ganho que está dentro da retenção para reembolso, ou que já foi pago, não conta.',
    'tmon.eWaiting': 'Já há um pedido nessa moeda à espera. Cancele-o antes de pedir de novo.',
    'tmon.eGone': 'Esse pedido já não existe. Volte a carregar a página.',
    'tmon.eNotYours': 'Esse pedido não é seu. Nada foi alterado.',
    'tmon.eTooLate':
      'Esse pedido já não está à espera, por isso não pode ser cancelado aqui. Volte a carregar a página para ver em que ponto está.',
    'tmon.eRefused': 'Não foi registado. Nada foi alterado.',
    'tmon.eUnsure':
      'Ninguém pode dizer se isso ficou registado. Volte a carregar a página e veja os seus pedidos antes de o fazer uma segunda vez.',
    'tmon.reqTitle': 'Os seus pedidos',
    'tmon.reqUnread':
      'Não foi possível ler agora os seus pedidos, por isso nenhum aparece. Volte a carregar a página.',
    'tmon.reqNone': 'Ainda não foi pedido nenhum pagamento.',
    'tmon.reqTo': 'A enviar para: {destination}',
    'tmon.reqCount': 'Ganhos que contém: {count}',
    'tmon.reqReference': 'Enviado com a referência: {reference}',
    'tmon.reqPaidOn': 'Pago em: {day}',
    'tmon.reqCancelledOn': 'Cancelado em: {day}',
    'tmon.reqWhy': 'O que as finanças escreveram: {reason}',
    'tmon.psScheduled': 'À espera das finanças',
    'tmon.psProcessing': 'A ser enviado',
    'tmon.psFailed': 'Não se concretizou',
    'tmon.psCancelled': 'Cancelada',
    'tmon.payFoot':
      'Os valores aqui são ganhos registados. O pessoal das finanças trata da fila de pedidos.',
  },
  sw: {
    'tmon.eyebrow': 'Ufundishaji',
    'tmon.back': 'Rudi kwenye ufundishaji',
    'tmon.apply': 'Omba kufundisha',
    'tmon.notTeacher':
      'Hakuna mapato yaliyorekodiwa kwa jina lako, na hufundishi hapa. Anayetaka kufundisha huomba kwanza.',
    'tmon.amountUnread': 'kiasi ambacho hakikuweza kusomwa',
    'tmon.latest': 'Ni ya hivi karibuni tu yaliyoorodheshwa hapa: {count}',
    'tmon.paid': 'Limelipwa',
    'tmon.stOther': 'Hali ambayo ukurasa huu hauna neno lake',
    'tmon.ask': 'Omba kulipwa',
    'tmon.earnTitle': 'Ulichopata',
    'tmon.earnLede':
      'Kila mauzo yaliyolipwa ya kozi yako hurekodi sehemu yako kwa kiwango kilichotumika siku hiyo. Kiwango kimeandikwa kwenye kila ingizo, kwa hiyo badiliko la baadaye haliwezi kubadilisha thamani ya mauzo yaliyopita.',
    'tmon.earnRate': 'Kiwango cha leo: {percent}',
    'tmon.earnUnread':
      'Ulichopata hakikuweza kusomwa sasa hivi, kwa hiyo hakuna tarakimu inayoonyeshwa. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tmon.earnOffLead': 'Bado hakuna kilicholipwa, na ukurasa huu hauwezi kukulipa.',
    'tmon.earnOffBody':
      'Hivi ni viasi ambavyo jukwaa limerekodi kuwa vimepatikana. Kutuma pesa kunahitaji mtoa huduma wa malipo, mahali pa kuzituma na utaratibu wa kodi, na hakuna kati ya hivyo kilichopo bado, kwa hiyo hakuna salio la kutoa.',
    'tmon.earnNone': 'Bado hakuna mauzo yaliyorekodiwa.',
    'tmon.earnOwed': 'Kilichopatikana na hakijarudishwa: {amount}',
    'tmon.earnSales': 'Mauzo yaliyohesabiwa: {count}',
    'tmon.earnGross': 'Mauzo ya kozi yaliyokileta: {amount}',
    'tmon.earnReversed': 'Kilichorudishwa na marejesho ya pesa: {amount}',
    'tmon.earnPaid': 'Ulicholipwa: {amount}',
    'tmon.earnNoSum':
      'Sarafu hazijumlishwi pamoja kamwe. Masoko mawili hulipa kwa sarafu mbili, na tarakimu ya pamoja ingekuwa kiwango cha ubadilishaji ambacho hakuna aliyekirekodi.',
    'tmon.earnBehind': 'Mauzo yaliyo nyuma yake',
    'tmon.earnASale': 'Mauzo ya kozi',
    'tmon.earnSale': 'Mauzo: {amount}',
    'tmon.earnShare': 'Sehemu yako: {percent}',
    'tmon.earnYours': 'Kwako: {amount}',
    'tmon.esAccrued': 'Yamepatikana',
    'tmon.esPayable': 'Tayari kulipwa',
    'tmon.esReversed': 'Yamerudishwa na marejesho ya pesa',
    'tmon.earnToPayouts':
      'Kilichotoka kwenye zuio la marejesho, na kila ombi la awali limefikia wapi.',
    'tmon.payTitle': 'Kulipwa',
    'tmon.payLede':
      'Omba pesa ambazo kozi zako zimepata, na uone kilichotokea kwa kila ombi la awali. Pato husubiri kabla ya kuweza kuombwa, ili marejesho ya pesa yaweze kutokea kwanza. Kinacholipwa ni kile ambacho daftari linadaiwa siku ya kutuma, si makadirio yaliyoandikwa kwenye ombi.',
    'tmon.payHold': 'Siku ambazo pato husubiri: {count}',
    'tmon.payOffLead':
      'Hakuna pesa iliyowahi kutumwa kutoka jukwaa hili, na ukurasa huu hauwezi kutuma yoyote.',
    'tmon.payOffBody':
      'Ombi, foleni na zuio vinafanya kazi. Mtoa huduma wa malipo, maelezo ya mahali kila mwalimu analipwa na utaratibu wa kodi kwa kila nchi bado havipo. Vikiwepo, mmiliki atawasha malipo na fomu itafunguliwa hapa.',
    'tmon.payOptionsUnread':
      'Kinachoweza kuombwa hakikuweza kusomwa sasa hivi, kwa hiyo hakuna tarakimu inayoonyeshwa na hakuna kinachoweza kuombwa. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tmon.payNone': 'Bado hakuna mapato yaliyorekodiwa.',
    'tmon.payToEarnings': 'Taarifa ya mapato',
    'tmon.payToEarningsWhat': 'Mauzo yaliyo nyuma ya tarakimu hizi.',
    'tmon.payable': 'Kinachoweza kulipwa',
    'tmon.payNow': 'Kinaweza kuombwa sasa: {amount}',
    'tmon.payNowCount': 'Mapato yaliyotoka kwenye zuio la marejesho: {count}',
    'tmon.payHeld': 'Bado ndani ya zuio la marejesho: {amount}',
    'tmon.payHeldCount': 'Mapato ambayo bado yamezuiwa: {count}',
    'tmon.payNext': 'Linalofuata linatoka kwenye zuio tarehe: {day}',
    'tmon.payOpen': 'Kimeshaombwa, na kinasubiri: {amount}',
    'tmon.payAsked': 'Kiliombwa tarehe: {day}',
    'tmon.formOff': 'Kuomba malipo kumezimwa.',
    'tmon.formOffBody':
      'Hadi malipo yawashwe, fomu hapa ingekusanya ahadi tu, kwa hiyo hakuna fomu.',
    'tmon.formNothing': 'Hakuna kinachoweza kuombwa sasa hivi.',
    'tmon.formCurrency': 'Sarafu',
    'tmon.formEstimate':
      'Kiasi ni makadirio. Pato linalorudishwa wakati ombi linasubiri huondolewa, kwa hiyo kinacholipwa ni kile ambacho daftari linadaiwa siku ambayo idara ya fedha inakituma.',
    'tmon.formWhere': 'Pesa ziende wapi?',
    'tmon.formWhereHint':
      'Namba ya pesa za simu, akaunti ya benki, au chochote ambacho mtu angehitaji ili kuzituma. Wafanyakazi wa idara ya fedha husoma hili.',
    'tmon.formTax':
      'Ninaelewa kwamba kutangaza mapato haya ni jukumu langu mwenyewe katika nchi ninayoishi, na kwamba jukwaa halikati kodi kwa niaba yangu.',
    'tmon.formSubmit': 'Omba malipo',
    'tmon.working': 'Inafanya kazi…',
    'tmon.cancel': 'Ghairi ombi',
    'tmon.nRequested':
      'Limeombwa. Hakuna pesa iliyohama. Idara ya fedha inaliona ombi kwenye foleni, na kiasi ni kile ambacho daftari linadaiwa wakati wa kulipa.',
    'tmon.nCancelled':
      'Limeghairiwa. Hakuna pesa iliyokuwa imehama, kwa hiyo hakuna kinachorudishwa, na mapato bado unayadai.',
    'tmon.eSignedOut': 'Ingia tena kwanza.',
    'tmon.eOff': 'Malipo bado hayajawashwa. Hakuna kilichoombwa.',
    'tmon.eCurrency': 'Chagua sarafu unayotaka kulipwa nayo.',
    'tmon.eDestination':
      'Andika pesa ziende wapi, kwa herufi zisizopungua {min} na zisizozidi {max}.',
    'tmon.eAcknowledge': 'Thibitisha kwanza kwamba kutangaza mapato haya ni jukumu lako mwenyewe.',
    'tmon.eNothing':
      'Bado hakuna kinachoweza kulipwa kwa sarafu hiyo. Pato lililo ndani ya zuio la marejesho, au lililokwisha kulipwa, halihesabiwi.',
    'tmon.eWaiting': 'Ombi la sarafu hiyo tayari linasubiri. Lighairi kabla ya kuomba tena.',
    'tmon.eGone': 'Ombi hilo halipo tena. Pakia ukurasa upya.',
    'tmon.eNotYours': 'Ombi hilo si lako. Hakuna kilichobadilishwa.',
    'tmon.eTooLate':
      'Ombi hilo halisubiri tena, kwa hiyo haliwezi kughairiwa hapa. Pakia ukurasa upya ili uone limefikia wapi.',
    'tmon.eRefused': 'Hilo halikurekodiwa. Hakuna kilichobadilishwa.',
    'tmon.eUnsure':
      'Hakuna anayeweza kusema kama hilo lilirekodiwa. Pakia ukurasa upya na uangalie maombi yako kabla ya kulifanya mara ya pili.',
    'tmon.reqTitle': 'Maombi yako',
    'tmon.reqUnread':
      'Maombi yako hayakuweza kusomwa sasa hivi, kwa hiyo hakuna lililoorodheshwa. Pakia ukurasa upya.',
    'tmon.reqNone': 'Bado hakuna malipo yaliyoombwa.',
    'tmon.reqTo': 'Yatumwe kwa: {destination}',
    'tmon.reqCount': 'Mapato yaliyomo: {count}',
    'tmon.reqReference': 'Yalitumwa kwa kumbukumbu: {reference}',
    'tmon.reqPaidOn': 'Yalilipwa tarehe: {day}',
    'tmon.reqCancelledOn': 'Lilighairiwa tarehe: {day}',
    'tmon.reqWhy': 'Kile idara ya fedha iliandika: {reason}',
    'tmon.psScheduled': 'Linasubiri idara ya fedha',
    'tmon.psProcessing': 'Linatumwa',
    'tmon.psFailed': 'Halikukamilika',
    'tmon.psCancelled': 'Limesitishwa',
    'tmon.payFoot':
      'Tarakimu hapa ni mapato yaliyorekodiwa. Wafanyakazi wa idara ya fedha hushughulikia foleni ya maombi.',
  },
  af: {
    'tmon.eyebrow': 'Onderrig',
    'tmon.back': 'Terug na onderrig',
    'tmon.apply': 'Doen aansoek om te onderrig',
    'tmon.notTeacher':
      'Geen verdienste is op jou naam aangeteken nie, en jy gee nie hier onderrig nie. Wie wil onderrig gee, doen eers aansoek.',
    'tmon.amountUnread': '’n bedrag wat nie gelees kon word nie',
    'tmon.latest': 'Net die nuutstes word hier gelys: {count}',
    'tmon.paid': 'Betaal',
    'tmon.stOther': '’n Toestand waarvoor hierdie bladsy geen woord het nie',
    'tmon.ask': 'Vra om betaal te word',
    'tmon.earnTitle': 'Wat jy verdien het',
    'tmon.earnLede':
      'Elke betaalde verkoop van ’n kursus van jou teken jou deel aan teen die koers wat daardie dag gegeld het. Die koers staan op elke inskrywing, sodat ’n latere verandering nie die prys van ’n vorige verkoop kan verander nie.',
    'tmon.earnRate': 'Die koers vandag: {percent}',
    'tmon.earnUnread':
      'Wat jy verdien het, kon nie nou gelees word nie, dus word geen syfer gewys nie. Niks is verander nie. Laai die bladsy weer.',
    'tmon.earnOffLead': 'Niks is nog uitbetaal nie, en hierdie bladsy kan jou nie betaal nie.',
    'tmon.earnOffBody':
      'Hierdie is die bedrae wat die platform as verdien aangeteken het. Om geld te stuur, is ’n betaalverskaffer, ’n plek om dit heen te stuur en ’n belastingbehandeling nodig, en niks daarvan bestaan nog nie, dus is daar geen saldo om te onttrek nie.',
    'tmon.earnNone': 'Geen verkope is nog aangeteken nie.',
    'tmon.earnOwed': 'Verdien en nie omgekeer nie: {amount}',
    'tmon.earnSales': 'Verkope getel: {count}',
    'tmon.earnGross': 'Kursusverkope waaruit dit kom: {amount}',
    'tmon.earnReversed': 'Deur terugbetalings omgekeer: {amount}',
    'tmon.earnPaid': 'Aan jou uitbetaal: {amount}',
    'tmon.earnNoSum':
      'Geldeenhede word nooit bymekaargetel nie. Twee markte betaal in twee geldeenhede, en ’n gesamentlike syfer sou ’n wisselkoers wees wat niemand aangeteken het nie.',
    'tmon.earnBehind': 'Die verkope daaragter',
    'tmon.earnASale': '’n Kursusverkoop',
    'tmon.earnSale': 'Verkoop: {amount}',
    'tmon.earnShare': 'Jou deel: {percent}',
    'tmon.earnYours': 'Vir jou: {amount}',
    'tmon.esAccrued': 'Verdien',
    'tmon.esPayable': 'Gereed om uit te betaal',
    'tmon.esReversed': 'Deur ’n terugbetaling omgekeer',
    'tmon.earnToPayouts': 'Wat uit sy terugbetalingshouvas is, en waar elke vorige versoek staan.',
    'tmon.payTitle': 'Om betaal te word',
    'tmon.payLede':
      'Vra die geld wat jou kursusse verdien het, en sien wat met elke vorige versoek gebeur het. ’n Verdienste wag voordat dit gevra kan word, sodat ’n terugbetaling eers kan plaasvind. Wat uitbetaal word, is wat die grootboek skuld op die dag wat dit gestuur word, nie die skatting op die versoek nie.',
    'tmon.payHold': 'Dae wat ’n verdienste wag: {count}',
    'tmon.payOffLead':
      'Geen geld is nog ooit van hierdie platform af gestuur nie, en hierdie bladsy kan niks stuur nie.',
    'tmon.payOffBody':
      'Die versoek, die tou en die houvas werk. Die betaalverskaffer, die besonderhede van waar elke onderwyser betaal word en ’n belastingbehandeling vir elke land bestaan nog nie. Wanneer hulle bestaan, skakel die eienaar uitbetalings aan en die vorm gaan hier oop.',
    'tmon.payOptionsUnread':
      'Wat gevra kan word, kon nie nou gelees word nie, dus word geen syfer gewys nie en kan niks gevra word nie. Niks is verander nie. Laai die bladsy weer.',
    'tmon.payNone': 'Geen verdienste is nog aangeteken nie.',
    'tmon.payToEarnings': 'Die verdienstestaat',
    'tmon.payToEarningsWhat': 'Die verkope agter hierdie syfers.',
    'tmon.payable': 'Wat uitbetaal kan word',
    'tmon.payNow': 'Kan nou gevra word: {amount}',
    'tmon.payNowCount': 'Verdienstes wat uit die terugbetalingshouvas is: {count}',
    'tmon.payHeld': 'Nog binne die terugbetalingshouvas: {amount}',
    'tmon.payHeldCount': 'Verdienstes wat nog teruggehou word: {count}',
    'tmon.payNext': 'Die volgende kom uit die houvas op: {day}',
    'tmon.payOpen': 'Reeds gevra, en wag: {amount}',
    'tmon.payAsked': 'Gevra op: {day}',
    'tmon.formOff': 'Die versoek om uitbetaling is afgeskakel.',
    'tmon.formOffBody':
      'Totdat uitbetalings aangeskakel is, sou ’n vorm hier net beloftes versamel, dus is daar geen vorm nie.',
    'tmon.formNothing': 'Niks kan op die oomblik gevra word nie.',
    'tmon.formCurrency': 'Geldeenheid',
    'tmon.formEstimate':
      'Die bedrag is ’n skatting. ’n Verdienste wat omgekeer word terwyl die versoek wag, val daaruit, dus is wat uitbetaal word wat die grootboek skuld op die dag wat finansies dit stuur.',
    'tmon.formWhere': 'Waarheen moet die geld gaan?',
    'tmon.formWhereHint':
      '’n Selfoongeldnommer, ’n bankrekening, of wat ’n mens ook al sou nodig hê om dit te stuur. Finansiële personeel lees dit.',
    'tmon.formTax':
      'Ek verstaan dat dit my eie verantwoordelikheid is om hierdie inkomste te verklaar in die land waar ek woon, en dat die platform nie belasting namens my terughou nie.',
    'tmon.formSubmit': 'Vra ’n uitbetaling',
    'tmon.working': 'Besig…',
    'tmon.cancel': 'Kanselleer die versoek',
    'tmon.nRequested':
      'Gevra. Geen geld het beweeg nie. Finansies sien die versoek in die tou, en die bedrag is wat die grootboek skuld wanneer dit betaal word.',
    'tmon.nCancelled':
      'Gekanselleer. Geen geld het beweeg nie, dus word niks omgekeer nie, en die verdienste is steeds aan jou verskuldig.',
    'tmon.eSignedOut': 'Meld eers weer aan.',
    'tmon.eOff': 'Uitbetalings is nog nie aangeskakel nie. Niks is gevra nie.',
    'tmon.eCurrency': 'Kies die geldeenheid waarin jy betaal wil word.',
    'tmon.eDestination':
      'Skryf waarheen die geld moet gaan, in minstens {min} en hoogstens {max} karakters.',
    'tmon.eAcknowledge':
      'Bevestig eers dat dit jou eie verantwoordelikheid is om hierdie inkomste te verklaar.',
    'tmon.eNothing':
      'Niks kan nog in daardie geldeenheid uitbetaal word nie. ’n Verdienste wat binne die terugbetalingshouvas is, of reeds uitbetaal is, tel nie.',
    'tmon.eWaiting':
      '’n Versoek in daardie geldeenheid wag reeds. Kanselleer dit voordat jy weer vra.',
    'tmon.eGone': 'Daardie versoek bestaan nie meer nie. Laai die bladsy weer.',
    'tmon.eNotYours': 'Daardie versoek is nie joune nie. Niks is verander nie.',
    'tmon.eTooLate':
      'Daardie versoek wag nie meer nie, dus kan dit nie hier gekanselleer word nie. Laai die bladsy weer om te sien waar dit staan.',
    'tmon.eRefused': 'Dit is nie aangeteken nie. Niks is verander nie.',
    'tmon.eUnsure':
      'Niemand kan sê of dit aangeteken is nie. Laai die bladsy weer en kyk na jou versoeke voordat jy dit ’n tweede keer doen.',
    'tmon.reqTitle': 'Jou versoeke',
    'tmon.reqUnread':
      'Jou versoeke kon nie nou gelees word nie, dus word geeneen gelys nie. Laai die bladsy weer.',
    'tmon.reqNone': 'Geen uitbetaling is nog gevra nie.',
    'tmon.reqTo': 'Om te stuur na: {destination}',
    'tmon.reqCount': 'Verdienstes daarin: {count}',
    'tmon.reqReference': 'Gestuur onder die verwysing: {reference}',
    'tmon.reqPaidOn': 'Uitbetaal op: {day}',
    'tmon.reqCancelledOn': 'Gekanselleer op: {day}',
    'tmon.reqWhy': 'Wat finansies geskryf het: {reason}',
    'tmon.psScheduled': 'Wag vir finansies',
    'tmon.psProcessing': 'Word gestuur',
    'tmon.psFailed': 'Het nie deurgegaan nie',
    'tmon.psCancelled': 'Gekanselleer',
    'tmon.payFoot':
      'Die syfers hier is aangetekende verdienste. Finansiële personeel hanteer die tou van versoeke.',
  },
  'zh-hans': {
    'tmon.eyebrow': '教学',
    'tmon.back': '返回教学',
    'tmon.apply': '申请任教',
    'tmon.notTeacher': '没有以你的名义记录的收入，你也不在这里任教。想要任教的人需先提出申请。',
    'tmon.amountUnread': '一笔无法读取的金额',
    'tmon.latest': '这里只列出最新的：{count}',
    'tmon.paid': '已付款',
    'tmon.stOther': '本页面没有对应说法的一种状态',
    'tmon.ask': '申请支付',
    'tmon.earnTitle': '你的收入',
    'tmon.earnLede': '你的课程每售出一笔已付款的订单，都会按当天有效的比例记下你的份额。比例写在每一条记录上，所以以后的调整无法改变过去一笔销售的价值。',
    'tmon.earnRate': '今天的比例：{percent}',
    'tmon.earnUnread': '目前无法读取你的收入，所以没有显示任何数字。没有任何更改。请重新加载页面。',
    'tmon.earnOffLead': '目前尚未支付任何款项，本页面也无法向你付款。',
    'tmon.earnOffBody': '这些是平台记为已赚得的金额。汇出款项需要支付服务商、收款去处和税务处理方式，而这些都还不存在，所以没有可提取的余额。',
    'tmon.earnNone': '尚未记录任何销售。',
    'tmon.earnOwed': '已赚得且未冲回：{amount}',
    'tmon.earnSales': '计入的销售笔数：{count}',
    'tmon.earnGross': '其来源的课程销售额：{amount}',
    'tmon.earnReversed': '因退款冲回：{amount}',
    'tmon.earnPaid': '已支付给你：{amount}',
    'tmon.earnNoSum': '不同货币从不相加。两个市场用两种货币付款，合并的数字就等于一个没有人记录过的汇率。',
    'tmon.earnBehind': '背后的销售记录',
    'tmon.earnASale': '一笔课程销售',
    'tmon.earnSale': '销售额：{amount}',
    'tmon.earnShare': '你的份额：{percent}',
    'tmon.earnYours': '归你：{amount}',
    'tmon.esAccrued': '已赚得',
    'tmon.esPayable': '可以支付',
    'tmon.esReversed': '因退款冲回',
    'tmon.earnToPayouts': '哪些已过退款保留期，以及以前每一次申请的进展。',
    'tmon.payTitle': '收款',
    'tmon.payLede':
      '申请你的课程赚得的款项，并查看以前每一次申请的结果。一笔收入要先等待一段时间才能申请，以便退款可以先发生。实际支付的是汇出当天账簿上应付的金额，而不是申请上的估算。',
    'tmon.payHold': '一笔收入等待的天数：{count}',
    'tmon.payOffLead': '本平台从未汇出过任何款项，本页面也无法汇出款项。',
    'tmon.payOffBody': '申请、队列和保留期都已可用。支付服务商、每位教师的收款信息以及各国的税务处理方式都还不存在。等这些具备后，所有者会开启支付，这里的表单也会开放。',
    'tmon.payOptionsUnread': '目前无法读取可申请的金额，所以没有显示任何数字，也无法申请。没有任何更改。请重新加载页面。',
    'tmon.payNone': '尚未记录任何收入。',
    'tmon.payToEarnings': '收入明细',
    'tmon.payToEarningsWhat': '这些数字背后的销售记录。',
    'tmon.payable': '可支付的款项',
    'tmon.payNow': '现在可以申请：{amount}',
    'tmon.payNowCount': '已过退款保留期的收入笔数：{count}',
    'tmon.payHeld': '仍在退款保留期内：{amount}',
    'tmon.payHeldCount': '仍被保留的收入笔数：{count}',
    'tmon.payNext': '下一笔过保留期的日期：{day}',
    'tmon.payOpen': '已申请，正在等待：{amount}',
    'tmon.payAsked': '申请日期：{day}',
    'tmon.formOff': '支付申请已关闭。',
    'tmon.formOffBody': '在支付开启之前，这里的表单只会收集承诺，所以没有表单。',
    'tmon.formNothing': '目前没有可以申请的款项。',
    'tmon.formCurrency': '货币',
    'tmon.formEstimate': '金额是估算。申请等待期间被冲回的收入会从中剔除，所以实际支付的是财务汇出当天账簿上应付的金额。',
    'tmon.formWhere': '款项应汇往哪里？',
    'tmon.formWhereHint': '移动支付号码、银行账户，或经办人汇款所需的任何信息。财务人员会阅读这些内容。',
    'tmon.formTax': '我明白，在我居住的国家申报这笔收入是我自己的责任，平台不会替我代扣税款。',
    'tmon.formSubmit': '申请支付',
    'tmon.working': '处理中…',
    'tmon.cancel': '取消申请',
    'tmon.nRequested': '已申请。没有任何款项变动。财务可在队列中看到这次申请，金额以支付时账簿上应付的为准。',
    'tmon.nCancelled': '已取消。此前没有任何款项变动，所以无需冲回，这些收入仍然应付给你。',
    'tmon.eSignedOut': '请先重新登录。',
    'tmon.eOff': '支付尚未开启。没有提出任何申请。',
    'tmon.eCurrency': '请选择你希望收款的货币。',
    'tmon.eDestination': '请写明款项汇往哪里，至少 {min} 个字符，最多 {max} 个字符。',
    'tmon.eAcknowledge': '请先确认申报这笔收入是你自己的责任。',
    'tmon.eNothing': '该货币下目前没有可支付的款项。仍在退款保留期内或已经支付的收入不计入。',
    'tmon.eWaiting': '该货币下已有一笔申请在等待。请先取消它，再重新申请。',
    'tmon.eGone': '那笔申请已不存在。请重新加载页面。',
    'tmon.eNotYours': '那笔申请不是你的。没有任何更改。',
    'tmon.eTooLate': '那笔申请已不在等待中，所以无法在这里取消。请重新加载页面查看它的进展。',
    'tmon.eRefused': '未记录。没有任何更改。',
    'tmon.eUnsure': '无法确定这是否已被记录。请重新加载页面并查看你的申请，然后再决定是否重做一次。',
    'tmon.reqTitle': '你的申请',
    'tmon.reqUnread': '目前无法读取你的申请，所以没有列出任何一笔。请重新加载页面。',
    'tmon.reqNone': '尚未申请任何支付。',
    'tmon.reqTo': '汇往：{destination}',
    'tmon.reqCount': '其中的收入笔数：{count}',
    'tmon.reqReference': '汇出时的参考编号：{reference}',
    'tmon.reqPaidOn': '支付日期：{day}',
    'tmon.reqCancelledOn': '取消日期：{day}',
    'tmon.reqWhy': '财务写下的说明：{reason}',
    'tmon.psScheduled': '等待财务处理',
    'tmon.psProcessing': '正在汇出',
    'tmon.psFailed': '未能完成',
    'tmon.psCancelled': '已取消',
    'tmon.payFoot': '这里的数字是已记录的收入。财务人员负责处理申请队列。',
  },
  'zh-hant': {
    'tmon.eyebrow': '教學',
    'tmon.back': '返回教學',
    'tmon.apply': '申請任教',
    'tmon.notTeacher': '沒有以你的名義記錄的收入，你也不在這裡任教。想要任教的人需先提出申請。',
    'tmon.amountUnread': '一筆無法讀取的金額',
    'tmon.latest': '這裡只列出最新的：{count}',
    'tmon.paid': '已付款',
    'tmon.stOther': '本頁面沒有對應說法的一種狀態',
    'tmon.ask': '申請支付',
    'tmon.earnTitle': '你的收入',
    'tmon.earnLede': '你的課程每售出一筆已付款的訂單，都會按當天有效的比例記下你的份額。比例寫在每一筆紀錄上，所以日後的調整無法改變過去一筆銷售的價值。',
    'tmon.earnRate': '今天的比例：{percent}',
    'tmon.earnUnread': '目前無法讀取你的收入，所以沒有顯示任何數字。沒有任何變更。請重新載入頁面。',
    'tmon.earnOffLead': '目前尚未支付任何款項，本頁面也無法向你付款。',
    'tmon.earnOffBody': '這些是平台記為已賺得的金額。匯出款項需要支付服務商、收款去處和稅務處理方式，而這些都還不存在，所以沒有可提領的餘額。',
    'tmon.earnNone': '尚未記錄任何銷售。',
    'tmon.earnOwed': '已賺得且未沖回：{amount}',
    'tmon.earnSales': '計入的銷售筆數：{count}',
    'tmon.earnGross': '其來源的課程銷售額：{amount}',
    'tmon.earnReversed': '因退款沖回：{amount}',
    'tmon.earnPaid': '已支付給你：{amount}',
    'tmon.earnNoSum': '不同貨幣從不相加。兩個市場用兩種貨幣付款，合併的數字就等於一個沒有人記錄過的匯率。',
    'tmon.earnBehind': '背後的銷售紀錄',
    'tmon.earnASale': '一筆課程銷售',
    'tmon.earnSale': '銷售額：{amount}',
    'tmon.earnShare': '你的份額：{percent}',
    'tmon.earnYours': '歸你：{amount}',
    'tmon.esAccrued': '已賺得',
    'tmon.esPayable': '可以支付',
    'tmon.esReversed': '因退款沖回',
    'tmon.earnToPayouts': '哪些已過退款保留期，以及以前每一次申請的進展。',
    'tmon.payTitle': '收款',
    'tmon.payLede':
      '申請你的課程賺得的款項，並查看以前每一次申請的結果。一筆收入要先等待一段時間才能申請，以便退款可以先發生。實際支付的是匯出當天帳簿上應付的金額，而不是申請上的估算。',
    'tmon.payHold': '一筆收入等待的天數：{count}',
    'tmon.payOffLead': '本平台從未匯出過任何款項，本頁面也無法匯出款項。',
    'tmon.payOffBody': '申請、佇列和保留期都已可用。支付服務商、每位教師的收款資訊以及各國的稅務處理方式都還不存在。等這些具備後，擁有者會開啟支付，這裡的表單也會開放。',
    'tmon.payOptionsUnread': '目前無法讀取可申請的金額，所以沒有顯示任何數字，也無法申請。沒有任何變更。請重新載入頁面。',
    'tmon.payNone': '尚未記錄任何收入。',
    'tmon.payToEarnings': '收入明細',
    'tmon.payToEarningsWhat': '這些數字背後的銷售紀錄。',
    'tmon.payable': '可支付的款項',
    'tmon.payNow': '現在可以申請：{amount}',
    'tmon.payNowCount': '已過退款保留期的收入筆數：{count}',
    'tmon.payHeld': '仍在退款保留期內：{amount}',
    'tmon.payHeldCount': '仍被保留的收入筆數：{count}',
    'tmon.payNext': '下一筆過保留期的日期：{day}',
    'tmon.payOpen': '已申請，正在等待：{amount}',
    'tmon.payAsked': '申請日期：{day}',
    'tmon.formOff': '支付申請已關閉。',
    'tmon.formOffBody': '在支付開啟之前，這裡的表單只會收集承諾，所以沒有表單。',
    'tmon.formNothing': '目前沒有可以申請的款項。',
    'tmon.formCurrency': '貨幣',
    'tmon.formEstimate': '金額是估算。申請等待期間被沖回的收入會從中剔除，所以實際支付的是財務匯出當天帳簿上應付的金額。',
    'tmon.formWhere': '款項應匯往哪裡？',
    'tmon.formWhereHint': '行動支付號碼、銀行帳戶，或經辦人匯款所需的任何資訊。財務人員會閱讀這些內容。',
    'tmon.formTax': '我明白，在我居住的國家申報這筆收入是我自己的責任，平台不會替我代扣稅款。',
    'tmon.formSubmit': '申請支付',
    'tmon.working': '處理中…',
    'tmon.cancel': '取消申請',
    'tmon.nRequested': '已申請。沒有任何款項變動。財務可在佇列中看到這次申請，金額以支付時帳簿上應付的為準。',
    'tmon.nCancelled': '已取消。此前沒有任何款項變動，所以無需沖回，這些收入仍然應付給你。',
    'tmon.eSignedOut': '請先重新登入。',
    'tmon.eOff': '支付尚未開啟。沒有提出任何申請。',
    'tmon.eCurrency': '請選擇你希望收款的貨幣。',
    'tmon.eDestination': '請寫明款項匯往哪裡，至少 {min} 個字元，最多 {max} 個字元。',
    'tmon.eAcknowledge': '請先確認申報這筆收入是你自己的責任。',
    'tmon.eNothing': '該貨幣下目前沒有可支付的款項。仍在退款保留期內或已經支付的收入不計入。',
    'tmon.eWaiting': '該貨幣下已有一筆申請在等待。請先取消它，再重新申請。',
    'tmon.eGone': '那筆申請已不存在。請重新載入頁面。',
    'tmon.eNotYours': '那筆申請不是你的。沒有任何變更。',
    'tmon.eTooLate': '那筆申請已不在等待中，所以無法在這裡取消。請重新載入頁面查看它的進展。',
    'tmon.eRefused': '未記錄。沒有任何變更。',
    'tmon.eUnsure': '無法確定這是否已被記錄。請重新載入頁面並查看你的申請，然後再決定是否重做一次。',
    'tmon.reqTitle': '你的申請',
    'tmon.reqUnread': '目前無法讀取你的申請，所以沒有列出任何一筆。請重新載入頁面。',
    'tmon.reqNone': '尚未申請任何支付。',
    'tmon.reqTo': '匯往：{destination}',
    'tmon.reqCount': '其中的收入筆數：{count}',
    'tmon.reqReference': '匯出時的參考編號：{reference}',
    'tmon.reqPaidOn': '支付日期：{day}',
    'tmon.reqCancelledOn': '取消日期：{day}',
    'tmon.reqWhy': '財務寫下的說明：{reason}',
    'tmon.psScheduled': '等待財務處理',
    'tmon.psProcessing': '正在匯出',
    'tmon.psFailed': '未能完成',
    'tmon.psCancelled': '已取消',
    'tmon.payFoot': '這裡的數字是已記錄的收入。財務人員負責處理申請佇列。',
  },
  vi: {
    'tmon.eyebrow': 'Giảng dạy',
    'tmon.back': 'Quay lại phần giảng dạy',
    'tmon.apply': 'Đăng ký giảng dạy',
    'tmon.notTeacher':
      'Không có khoản thu nhập nào được ghi dưới tên bạn, và bạn không giảng dạy ở đây. Ai muốn giảng dạy thì nộp đơn trước.',
    'tmon.amountUnread': 'một số tiền không đọc được',
    'tmon.latest': 'Ở đây chỉ liệt kê những mục mới nhất: {count}',
    'tmon.paid': 'Đã thanh toán',
    'tmon.stOther': 'Một trạng thái mà trang này không có từ để gọi',
    'tmon.ask': 'Yêu cầu được trả tiền',
    'tmon.earnTitle': 'Những gì bạn đã kiếm được',
    'tmon.earnLede':
      'Mỗi lần bán đã thanh toán của một khoá học của bạn ghi lại phần của bạn theo tỷ lệ có hiệu lực vào ngày đó. Tỷ lệ được viết trên từng mục ghi, nên một thay đổi về sau không thể làm thay đổi giá trị của một lần bán đã qua.',
    'tmon.earnRate': 'Tỷ lệ hôm nay: {percent}',
    'tmon.earnUnread':
      'Hiện không đọc được những gì bạn đã kiếm được, nên không có con số nào được hiển thị. Không có gì thay đổi. Hãy tải lại trang.',
    'tmon.earnOffLead': 'Chưa có gì được chi trả, và trang này không thể trả tiền cho bạn.',
    'tmon.earnOffBody':
      'Đây là những số tiền mà nền tảng đã ghi là đã kiếm được. Việc gửi tiền cần một nhà cung cấp thanh toán, một nơi để gửi đến và một cách xử lý thuế, mà chưa có thứ nào trong số đó, nên không có số dư nào để rút.',
    'tmon.earnNone': 'Chưa có lần bán nào được ghi lại.',
    'tmon.earnOwed': 'Đã kiếm được và chưa bị đảo lại: {amount}',
    'tmon.earnSales': 'Số lần bán được tính: {count}',
    'tmon.earnGross': 'Doanh số khoá học tạo ra khoản này: {amount}',
    'tmon.earnReversed': 'Bị đảo lại do hoàn tiền: {amount}',
    'tmon.earnPaid': 'Đã trả cho bạn: {amount}',
    'tmon.earnNoSum':
      'Các loại tiền không bao giờ được cộng chung. Hai thị trường trả bằng hai loại tiền, và một con số gộp sẽ là một tỷ giá mà không ai ghi lại.',
    'tmon.earnBehind': 'Các lần bán đứng sau đó',
    'tmon.earnASale': 'Một lần bán khoá học',
    'tmon.earnSale': 'Lần bán: {amount}',
    'tmon.earnShare': 'Phần của bạn: {percent}',
    'tmon.earnYours': 'Cho bạn: {amount}',
    'tmon.esAccrued': 'Đã kiếm được',
    'tmon.esPayable': 'Sẵn sàng chi trả',
    'tmon.esReversed': 'Bị đảo lại do hoàn tiền',
    'tmon.earnToPayouts':
      'Những gì đã ra khỏi khoảng giữ lại để hoàn tiền, và mỗi yêu cầu trước đây đang ở đâu.',
    'tmon.payTitle': 'Nhận tiền',
    'tmon.payLede':
      'Yêu cầu số tiền các khoá học của bạn đã kiếm được, và xem mỗi yêu cầu trước đây đã ra sao. Một khoản thu nhập phải chờ trước khi có thể được yêu cầu, để việc hoàn tiền có thể xảy ra trước. Số được chi trả là số mà sổ cái còn nợ vào ngày gửi đi, chứ không phải con số ước tính trên yêu cầu.',
    'tmon.payHold': 'Số ngày một khoản thu nhập phải chờ: {count}',
    'tmon.payOffLead':
      'Chưa từng có khoản tiền nào được gửi đi từ nền tảng này, và trang này không thể gửi khoản nào.',
    'tmon.payOffBody':
      'Yêu cầu, hàng chờ và khoảng giữ lại đều hoạt động. Nhà cung cấp thanh toán, thông tin về nơi trả tiền cho từng giáo viên và cách xử lý thuế cho từng quốc gia thì chưa có. Khi đã có, chủ sở hữu sẽ bật việc chi trả và biểu mẫu sẽ mở ở đây.',
    'tmon.payOptionsUnread':
      'Hiện không đọc được những gì có thể yêu cầu, nên không có con số nào được hiển thị và không thể yêu cầu gì. Không có gì thay đổi. Hãy tải lại trang.',
    'tmon.payNone': 'Chưa có khoản thu nhập nào được ghi lại.',
    'tmon.payToEarnings': 'Bảng kê thu nhập',
    'tmon.payToEarningsWhat': 'Các lần bán đứng sau những con số này.',
    'tmon.payable': 'Những gì có thể chi trả',
    'tmon.payNow': 'Có thể yêu cầu ngay: {amount}',
    'tmon.payNowCount': 'Số khoản thu nhập đã ra khỏi khoảng giữ lại để hoàn tiền: {count}',
    'tmon.payHeld': 'Vẫn trong khoảng giữ lại để hoàn tiền: {amount}',
    'tmon.payHeldCount': 'Số khoản thu nhập còn bị giữ lại: {count}',
    'tmon.payNext': 'Khoản tiếp theo ra khỏi khoảng giữ lại vào: {day}',
    'tmon.payOpen': 'Đã yêu cầu, và đang chờ: {amount}',
    'tmon.payAsked': 'Yêu cầu vào: {day}',
    'tmon.formOff': 'Việc yêu cầu chi trả đang tắt.',
    'tmon.formOffBody':
      'Cho đến khi việc chi trả được bật, một biểu mẫu ở đây sẽ chỉ gom những lời hứa, nên không có biểu mẫu.',
    'tmon.formNothing': 'Hiện không có gì để yêu cầu.',
    'tmon.formCurrency': 'Loại tiền',
    'tmon.formEstimate':
      'Số tiền là ước tính. Khoản thu nhập bị đảo lại trong lúc yêu cầu đang chờ sẽ bị loại ra, nên số được chi trả là số mà sổ cái còn nợ vào ngày bộ phận tài chính gửi đi.',
    'tmon.formWhere': 'Tiền nên được gửi đến đâu?',
    'tmon.formWhereHint':
      'Một số tiền di động, một tài khoản ngân hàng, hoặc bất cứ thông tin gì một người cần để gửi tiền. Nhân viên tài chính sẽ đọc nội dung này.',
    'tmon.formTax':
      'Tôi hiểu rằng việc kê khai khoản thu nhập này là trách nhiệm của chính tôi tại quốc gia nơi tôi sống, và nền tảng không khấu trừ thuế thay tôi.',
    'tmon.formSubmit': 'Yêu cầu chi trả',
    'tmon.working': 'Đang xử lý…',
    'tmon.cancel': 'Huỷ yêu cầu',
    'tmon.nRequested':
      'Đã yêu cầu. Chưa có khoản tiền nào di chuyển. Bộ phận tài chính thấy yêu cầu trong hàng chờ, và số tiền là số mà sổ cái còn nợ vào lúc chi trả.',
    'tmon.nCancelled':
      'Đã huỷ. Chưa có khoản tiền nào di chuyển, nên không có gì bị đảo lại, và các khoản thu nhập vẫn còn nợ bạn.',
    'tmon.eSignedOut': 'Hãy đăng nhập lại trước.',
    'tmon.eOff': 'Việc chi trả chưa được bật. Không có gì được yêu cầu.',
    'tmon.eCurrency': 'Hãy chọn loại tiền mà bạn muốn được trả.',
    'tmon.eDestination':
      'Hãy viết tiền nên được gửi đến đâu, ít nhất {min} và nhiều nhất {max} ký tự.',
    'tmon.eAcknowledge':
      'Trước hết hãy xác nhận rằng việc kê khai khoản thu nhập này là trách nhiệm của chính bạn.',
    'tmon.eNothing':
      'Chưa có gì có thể chi trả bằng loại tiền đó. Khoản thu nhập còn trong khoảng giữ lại để hoàn tiền, hoặc đã được trả rồi, thì không được tính.',
    'tmon.eWaiting':
      'Một yêu cầu bằng loại tiền đó đang chờ sẵn. Hãy huỷ nó trước khi yêu cầu lại.',
    'tmon.eGone': 'Yêu cầu đó không còn tồn tại. Hãy tải lại trang.',
    'tmon.eNotYours': 'Yêu cầu đó không phải của bạn. Không có gì thay đổi.',
    'tmon.eTooLate':
      'Yêu cầu đó không còn đang chờ, nên không thể huỷ ở đây. Hãy tải lại trang để xem nó đang ở đâu.',
    'tmon.eRefused': 'Việc đó chưa được ghi lại. Không có gì bị thay đổi.',
    'tmon.eUnsure':
      'Không ai có thể nói việc đó đã được ghi lại hay chưa. Hãy tải lại trang và xem các yêu cầu của bạn trước khi làm lần thứ hai.',
    'tmon.reqTitle': 'Các yêu cầu của bạn',
    'tmon.reqUnread':
      'Hiện không đọc được các yêu cầu của bạn, nên không có yêu cầu nào được liệt kê. Hãy tải lại trang.',
    'tmon.reqNone': 'Chưa có khoản chi trả nào được yêu cầu.',
    'tmon.reqTo': 'Gửi đến: {destination}',
    'tmon.reqCount': 'Số khoản thu nhập trong đó: {count}',
    'tmon.reqReference': 'Đã gửi với mã tham chiếu: {reference}',
    'tmon.reqPaidOn': 'Trả vào: {day}',
    'tmon.reqCancelledOn': 'Huỷ vào: {day}',
    'tmon.reqWhy': 'Bộ phận tài chính đã viết: {reason}',
    'tmon.psScheduled': 'Đang chờ bộ phận tài chính',
    'tmon.psProcessing': 'Đang được gửi',
    'tmon.psFailed': 'Không thành',
    'tmon.psCancelled': 'Đã huỷ',
    'tmon.payFoot':
      'Các con số ở đây là thu nhập đã được ghi lại. Nhân viên tài chính xử lý hàng chờ yêu cầu.',
  },
  th: {
    'tmon.eyebrow': 'การสอน',
    'tmon.back': 'กลับไปที่การสอน',
    'tmon.apply': 'สมัครเป็นผู้สอน',
    'tmon.notTeacher':
      'ไม่มีรายได้ที่บันทึกไว้ในชื่อของคุณ และคุณไม่ได้สอนที่นี่ ผู้ที่ต้องการสอนต้องสมัครก่อน',
    'tmon.amountUnread': 'จำนวนเงินที่อ่านไม่ได้',
    'tmon.latest': 'ที่นี่แสดงเฉพาะรายการล่าสุด: {count}',
    'tmon.paid': 'ชำระแล้ว',
    'tmon.stOther': 'สถานะที่หน้านี้ไม่มีคำเรียก',
    'tmon.ask': 'ขอรับเงิน',
    'tmon.earnTitle': 'สิ่งที่คุณทำรายได้',
    'tmon.earnLede':
      'การขายที่ชำระเงินแล้วแต่ละครั้งของหลักสูตรของคุณจะบันทึกส่วนแบ่งของคุณตามอัตราที่ใช้อยู่ในวันนั้น อัตราเขียนไว้ในทุกรายการ การเปลี่ยนแปลงภายหลังจึงเปลี่ยนมูลค่าของการขายที่ผ่านมาไม่ได้',
    'tmon.earnRate': 'อัตราวันนี้: {percent}',
    'tmon.earnUnread':
      'ขณะนี้อ่านรายได้ของคุณไม่ได้ จึงไม่แสดงตัวเลขใด ๆ ไม่มีอะไรเปลี่ยนแปลง โปรดโหลดหน้านี้ใหม่',
    'tmon.earnOffLead': 'ยังไม่มีการจ่ายเงินออก และหน้านี้จ่ายเงินให้คุณไม่ได้',
    'tmon.earnOffBody':
      'นี่คือจำนวนเงินที่แพลตฟอร์มบันทึกว่าเป็นรายได้ การส่งเงินต้องมีผู้ให้บริการชำระเงิน ที่หมายสำหรับส่ง และวิธีจัดการภาษี ซึ่งยังไม่มีสักอย่าง จึงไม่มียอดคงเหลือให้ถอน',
    'tmon.earnNone': 'ยังไม่มีการขายที่บันทึกไว้',
    'tmon.earnOwed': 'ทำรายได้แล้วและไม่ถูกกลับรายการ: {amount}',
    'tmon.earnSales': 'จำนวนการขายที่นับ: {count}',
    'tmon.earnGross': 'ยอดขายหลักสูตรที่เป็นที่มา: {amount}',
    'tmon.earnReversed': 'ถูกกลับรายการเพราะการคืนเงิน: {amount}',
    'tmon.earnPaid': 'จ่ายให้คุณแล้ว: {amount}',
    'tmon.earnNoSum':
      'สกุลเงินไม่เคยถูกนำมารวมกัน ตลาดสองแห่งจ่ายด้วยสองสกุลเงิน และตัวเลขรวมก็คืออัตราแลกเปลี่ยนที่ไม่มีใครบันทึกไว้',
    'tmon.earnBehind': 'รายการขายที่อยู่เบื้องหลัง',
    'tmon.earnASale': 'การขายหลักสูตรหนึ่งรายการ',
    'tmon.earnSale': 'ยอดขาย: {amount}',
    'tmon.earnShare': 'ส่วนแบ่งของคุณ: {percent}',
    'tmon.earnYours': 'สำหรับคุณ: {amount}',
    'tmon.esAccrued': 'ทำรายได้แล้ว',
    'tmon.esPayable': 'พร้อมจ่าย',
    'tmon.esReversed': 'ถูกกลับรายการเพราะการคืนเงิน',
    'tmon.earnToPayouts':
      'สิ่งที่พ้นช่วงพักเงินไว้เผื่อคืนเงินแล้ว และคำขอก่อนหน้าแต่ละครั้งอยู่ที่ขั้นใด',
    'tmon.payTitle': 'การรับเงิน',
    'tmon.payLede':
      'ขอรับเงินที่หลักสูตรของคุณทำรายได้ และดูว่าคำขอก่อนหน้าแต่ละครั้งเป็นอย่างไร รายได้แต่ละรายการต้องรอก่อนจึงจะขอได้ เพื่อให้การคืนเงินเกิดขึ้นก่อนได้ สิ่งที่จ่ายคือยอดที่บัญชีแยกประเภทค้างจ่ายในวันที่ส่ง ไม่ใช่ยอดประมาณการในคำขอ',
    'tmon.payHold': 'จำนวนวันที่รายได้ต้องรอ: {count}',
    'tmon.payOffLead': 'ยังไม่เคยมีการส่งเงินออกจากแพลตฟอร์มนี้ และหน้านี้ส่งเงินไม่ได้',
    'tmon.payOffBody':
      'คำขอ คิว และช่วงพักเงินใช้งานได้แล้ว ส่วนผู้ให้บริการชำระเงิน รายละเอียดว่าจะจ่ายให้ครูแต่ละคนที่ใด และวิธีจัดการภาษีของแต่ละประเทศยังไม่มี เมื่อมีแล้ว เจ้าของจะเปิดการจ่ายเงินและแบบฟอร์มจะเปิดที่นี่',
    'tmon.payOptionsUnread':
      'ขณะนี้อ่านยอดที่ขอได้ไม่ได้ จึงไม่แสดงตัวเลขใด ๆ และขออะไรไม่ได้ ไม่มีอะไรเปลี่ยนแปลง โปรดโหลดหน้านี้ใหม่',
    'tmon.payNone': 'ยังไม่มีรายได้ที่บันทึกไว้',
    'tmon.payToEarnings': 'รายการแสดงรายได้',
    'tmon.payToEarningsWhat': 'รายการขายที่อยู่เบื้องหลังตัวเลขเหล่านี้',
    'tmon.payable': 'สิ่งที่จ่ายได้',
    'tmon.payNow': 'ขอได้ตอนนี้: {amount}',
    'tmon.payNowCount': 'จำนวนรายได้ที่พ้นช่วงพักเงินไว้เผื่อคืนเงินแล้ว: {count}',
    'tmon.payHeld': 'ยังอยู่ในช่วงพักเงินไว้เผื่อคืนเงิน: {amount}',
    'tmon.payHeldCount': 'จำนวนรายได้ที่ยังถูกพักไว้: {count}',
    'tmon.payNext': 'รายการถัดไปพ้นช่วงพักเงินในวันที่: {day}',
    'tmon.payOpen': 'ขอไว้แล้ว และกำลังรอ: {amount}',
    'tmon.payAsked': 'ขอเมื่อ: {day}',
    'tmon.formOff': 'การขอรับเงินปิดอยู่',
    'tmon.formOffBody':
      'จนกว่าจะเปิดการจ่ายเงิน แบบฟอร์มที่นี่จะรวบรวมได้เพียงคำสัญญา จึงไม่มีแบบฟอร์ม',
    'tmon.formNothing': 'ขณะนี้ไม่มีอะไรให้ขอ',
    'tmon.formCurrency': 'สกุลเงิน',
    'tmon.formEstimate':
      'จำนวนเงินเป็นยอดประมาณการ รายได้ที่ถูกกลับรายการระหว่างที่คำขอรออยู่จะถูกตัดออก สิ่งที่จ่ายจึงเป็นยอดที่บัญชีแยกประเภทค้างจ่ายในวันที่ฝ่ายการเงินส่ง',
    'tmon.formWhere': 'เงินควรส่งไปที่ใด',
    'tmon.formWhereHint':
      'หมายเลขโมบายมันนี่ บัญชีธนาคาร หรือสิ่งใดก็ตามที่คนคนหนึ่งต้องใช้เพื่อส่งเงิน เจ้าหน้าที่ฝ่ายการเงินจะอ่านข้อความนี้',
    'tmon.formTax':
      'ฉันเข้าใจว่าการแจ้งรายได้นี้เป็นความรับผิดชอบของฉันเองในประเทศที่ฉันอาศัยอยู่ และแพลตฟอร์มไม่ได้หักภาษีแทนฉัน',
    'tmon.formSubmit': 'ขอรับการจ่ายเงิน',
    'tmon.working': 'กำลังดำเนินการ…',
    'tmon.cancel': 'ยกเลิกคำขอ',
    'tmon.nRequested':
      'ขอแล้ว ไม่มีเงินเคลื่อนไหว ฝ่ายการเงินเห็นคำขอในคิว และจำนวนเงินคือยอดที่บัญชีแยกประเภทค้างจ่ายเมื่อถึงเวลาจ่าย',
    'tmon.nCancelled':
      'ยกเลิกแล้ว ไม่เคยมีเงินเคลื่อนไหว จึงไม่มีอะไรถูกกลับรายการ และรายได้ยังคงค้างจ่ายให้คุณ',
    'tmon.eSignedOut': 'โปรดเข้าสู่ระบบอีกครั้งก่อน',
    'tmon.eOff': 'ยังไม่ได้เปิดการจ่ายเงิน ไม่มีการขอใด ๆ',
    'tmon.eCurrency': 'โปรดเลือกสกุลเงินที่ต้องการรับเงิน',
    'tmon.eDestination': 'โปรดเขียนว่าเงินควรส่งไปที่ใด อย่างน้อย {min} และไม่เกิน {max} ตัวอักษร',
    'tmon.eAcknowledge': 'โปรดยืนยันก่อนว่าการแจ้งรายได้นี้เป็นความรับผิดชอบของคุณเอง',
    'tmon.eNothing':
      'ยังไม่มีอะไรจ่ายได้ในสกุลเงินนั้น รายได้ที่ยังอยู่ในช่วงพักเงินไว้เผื่อคืนเงิน หรือจ่ายไปแล้ว จะไม่ถูกนับ',
    'tmon.eWaiting': 'มีคำขอในสกุลเงินนั้นรออยู่แล้ว โปรดยกเลิกก่อนขอใหม่',
    'tmon.eGone': 'คำขอนั้นไม่มีอยู่แล้ว โปรดโหลดหน้านี้ใหม่',
    'tmon.eNotYours': 'คำขอนั้นไม่ใช่ของคุณ ไม่มีอะไรเปลี่ยนแปลง',
    'tmon.eTooLate':
      'คำขอนั้นไม่ได้รออยู่แล้ว จึงยกเลิกที่นี่ไม่ได้ โปรดโหลดหน้านี้ใหม่เพื่อดูว่าอยู่ที่ขั้นใด',
    'tmon.eRefused': 'ไม่ได้บันทึก ไม่มีอะไรถูกเปลี่ยน',
    'tmon.eUnsure':
      'ไม่มีใครบอกได้ว่าสิ่งนั้นถูกบันทึกแล้วหรือไม่ โปรดโหลดหน้านี้ใหม่และดูคำขอของคุณก่อนทำเป็นครั้งที่สอง',
    'tmon.reqTitle': 'คำขอของคุณ',
    'tmon.reqUnread': 'ขณะนี้อ่านคำขอของคุณไม่ได้ จึงไม่แสดงรายการใด โปรดโหลดหน้านี้ใหม่',
    'tmon.reqNone': 'ยังไม่มีการขอรับการจ่ายเงิน',
    'tmon.reqTo': 'ส่งไปที่: {destination}',
    'tmon.reqCount': 'จำนวนรายได้ในคำขอ: {count}',
    'tmon.reqReference': 'ส่งโดยใช้เลขอ้างอิง: {reference}',
    'tmon.reqPaidOn': 'จ่ายเมื่อ: {day}',
    'tmon.reqCancelledOn': 'ยกเลิกเมื่อ: {day}',
    'tmon.reqWhy': 'สิ่งที่ฝ่ายการเงินเขียนไว้: {reason}',
    'tmon.psScheduled': 'รอฝ่ายการเงิน',
    'tmon.psProcessing': 'กำลังส่ง',
    'tmon.psFailed': 'ไม่สำเร็จ',
    'tmon.psCancelled': 'ยกเลิกแล้ว',
    'tmon.payFoot': 'ตัวเลขที่นี่คือรายได้ที่บันทึกไว้ เจ้าหน้าที่ฝ่ายการเงินจัดการคิวคำขอ',
  },
  fil: {
    'tmon.eyebrow': 'Pagtuturo',
    'tmon.back': 'Bumalik sa pagtuturo',
    'tmon.apply': 'Mag-apply para magturo',
    'tmon.notTeacher':
      'Walang kitang nakatala sa pangalan mo, at hindi ka nagtuturo rito. Ang gustong magturo ay nag-a-apply muna.',
    'tmon.amountUnread': 'isang halagang hindi nabasa',
    'tmon.latest': 'Ang mga pinakabago lang ang nakalista rito: {count}',
    'tmon.paid': 'Bayad na',
    'tmon.stOther': 'Isang kalagayang walang salita ang pahinang ito',
    'tmon.ask': 'Humiling na mabayaran',
    'tmon.earnTitle': 'Ang kinita mo',
    'tmon.earnLede':
      'Bawat bayad na benta ng kurso mo ay nagtatala ng bahagi mo sa rate na umiiral noong araw na iyon. Nakasulat ang rate sa bawat tala, kaya hindi mababago ng pagbabago sa hinaharap ang halaga ng nakaraang benta.',
    'tmon.earnRate': 'Ang rate ngayon: {percent}',
    'tmon.earnUnread':
      'Hindi nabasa ngayon ang kinita mo, kaya walang ipinapakitang numero. Walang nabago. I-load muli ang pahina.',
    'tmon.earnOffLead': 'Wala pang naibabayad, at hindi ka mababayaran ng pahinang ito.',
    'tmon.earnOffBody':
      'Ito ang mga halagang itinala ng plataporma bilang kinita. Ang pagpapadala ng pera ay nangangailangan ng payment provider, lugar na padadalhan at pagtrato sa buwis, at wala pa ni isa sa mga iyon, kaya walang balanseng mawi-withdraw.',
    'tmon.earnNone': 'Wala pang naitalang benta.',
    'tmon.earnOwed': 'Kinita at hindi binawi: {amount}',
    'tmon.earnSales': 'Mga bentang binilang: {count}',
    'tmon.earnGross': 'Mga benta ng kurso na pinagmulan nito: {amount}',
    'tmon.earnReversed': 'Binawi dahil sa mga refund: {amount}',
    'tmon.earnPaid': 'Naibayad sa iyo: {amount}',
    'tmon.earnNoSum':
      'Hindi kailanman pinagsasama ang mga pera. Dalawang merkado ang nagbabayad sa dalawang pera, at ang pinagsamang numero ay magiging palitan na walang nagtala.',
    'tmon.earnBehind': 'Ang mga bentang nasa likod nito',
    'tmon.earnASale': 'Isang benta ng kurso',
    'tmon.earnSale': 'Benta: {amount}',
    'tmon.earnShare': 'Ang bahagi mo: {percent}',
    'tmon.earnYours': 'Para sa iyo: {amount}',
    'tmon.esAccrued': 'Kinita',
    'tmon.esPayable': 'Handa nang ibayad',
    'tmon.esReversed': 'Binawi dahil sa refund',
    'tmon.earnToPayouts':
      'Kung ano ang wala na sa pagpigil para sa refund, at kung nasaan na ang bawat naunang hiling.',
    'tmon.payTitle': 'Pagtanggap ng bayad',
    'tmon.payLede':
      'Hingin ang perang kinita ng iyong mga kurso, at tingnan kung ano ang nangyari sa bawat naunang hiling. Naghihintay muna ang isang kita bago ito mahingi, para mauna ang refund kung mayroon. Ang ibinabayad ay kung ano ang utang ng ledger sa araw ng pagpapadala, hindi ang tantiyang nasa hiling.',
    'tmon.payHold': 'Mga araw na naghihintay ang isang kita: {count}',
    'tmon.payOffLead':
      'Wala pang perang naipadala mula sa platapormang ito, at walang maipapadala ang pahinang ito.',
    'tmon.payOffBody':
      'Gumagana ang hiling, ang pila at ang pagpigil. Wala pa ang payment provider, ang mga detalye kung saan binabayaran ang bawat guro, at ang pagtrato sa buwis para sa bawat bansa. Kapag mayroon na, bubuksan ng may-ari ang mga payout at magbubukas ang form dito.',
    'tmon.payOptionsUnread':
      'Hindi nabasa ngayon kung ano ang mahihingi, kaya walang ipinapakitang numero at walang mahihingi. Walang nabago. I-load muli ang pahina.',
    'tmon.payNone': 'Wala pang naitalang kita.',
    'tmon.payToEarnings': 'Ang talaan ng kita',
    'tmon.payToEarningsWhat': 'Ang mga bentang nasa likod ng mga numerong ito.',
    'tmon.payable': 'Kung ano ang maibabayad',
    'tmon.payNow': 'Mahihingi na ngayon: {amount}',
    'tmon.payNowCount': 'Mga kitang wala na sa pagpigil para sa refund: {count}',
    'tmon.payHeld': 'Nasa loob pa ng pagpigil para sa refund: {amount}',
    'tmon.payHeldCount': 'Mga kitang pinipigil pa: {count}',
    'tmon.payNext': 'Ang susunod ay lalabas sa pagpigil sa: {day}',
    'tmon.payOpen': 'Nahingi na, at naghihintay: {amount}',
    'tmon.payAsked': 'Hiningi noong: {day}',
    'tmon.formOff': 'Nakapatay ang paghiling ng payout.',
    'tmon.formOffBody':
      'Hangga’t hindi binubuksan ang mga payout, mga pangako lang ang maiipon ng form dito, kaya walang form.',
    'tmon.formNothing': 'Walang mahihingi sa ngayon.',
    'tmon.formCurrency': 'Pera',
    'tmon.formEstimate':
      'Tantiya ang halaga. Natatanggal ang kitang binawi habang naghihintay ang hiling, kaya ang ibinabayad ay kung ano ang utang ng ledger sa araw na ipadala ito ng finance.',
    'tmon.formWhere': 'Saan dapat mapunta ang pera?',
    'tmon.formWhereHint':
      'Isang numero ng mobile money, isang bank account, o anumang kakailanganin ng isang tao para maipadala ito. Binabasa ito ng mga kawani ng finance.',
    'tmon.formTax':
      'Nauunawaan kong sarili kong pananagutan ang pagdedeklara ng kitang ito sa bansang tinitirhan ko, at hindi nagkakaltas ng buwis ang plataporma para sa akin.',
    'tmon.formSubmit': 'Humiling ng payout',
    'tmon.working': 'Ginagawa…',
    'tmon.cancel': 'Kanselahin ang hiling',
    'tmon.nRequested':
      'Nahiling na. Walang perang gumalaw. Nakikita ng finance ang hiling sa pila, at ang halaga ay kung ano ang utang ng ledger kapag binayaran ito.',
    'tmon.nCancelled':
      'Nakansela. Walang perang gumalaw, kaya walang binabawi, at utang pa rin sa iyo ang mga kita.',
    'tmon.eSignedOut': 'Mag-sign in muna ulit.',
    'tmon.eOff': 'Hindi pa nakabukas ang mga payout. Walang nahiling.',
    'tmon.eCurrency': 'Piliin ang perang gusto mong ibayad sa iyo.',
    'tmon.eDestination':
      'Isulat kung saan dapat mapunta ang pera, sa hindi bababa sa {min} at hindi hihigit sa {max} character.',
    'tmon.eAcknowledge':
      'Kumpirmahin muna na sarili mong pananagutan ang pagdedeklara ng kitang ito.',
    'tmon.eNothing':
      'Wala pang maibabayad sa perang iyon. Hindi binibilang ang kitang nasa loob pa ng pagpigil para sa refund, o nabayaran na.',
    'tmon.eWaiting':
      'May hiling na sa perang iyon na naghihintay. Kanselahin ito bago humiling ulit.',
    'tmon.eGone': 'Wala na ang hiling na iyon. I-load muli ang pahina.',
    'tmon.eNotYours': 'Hindi sa iyo ang hiling na iyon. Walang nabago.',
    'tmon.eTooLate':
      'Hindi na naghihintay ang hiling na iyon, kaya hindi ito makakansela rito. I-load muli ang pahina para makita kung nasaan na ito.',
    'tmon.eRefused': 'Hindi iyon naitala. Walang nabago.',
    'tmon.eUnsure':
      'Walang makapagsasabi kung naitala iyon. I-load muli ang pahina at tingnan ang mga hiling mo bago ito gawin sa ikalawang pagkakataon.',
    'tmon.reqTitle': 'Ang mga hiling mo',
    'tmon.reqUnread':
      'Hindi nabasa ngayon ang mga hiling mo, kaya walang nakalista. I-load muli ang pahina.',
    'tmon.reqNone': 'Wala pang nahihiling na payout.',
    'tmon.reqTo': 'Ipapadala sa: {destination}',
    'tmon.reqCount': 'Mga kitang nasa loob nito: {count}',
    'tmon.reqReference': 'Ipinadala sa ilalim ng reference: {reference}',
    'tmon.reqPaidOn': 'Binayaran noong: {day}',
    'tmon.reqCancelledOn': 'Kinansela noong: {day}',
    'tmon.reqWhy': 'Ang isinulat ng finance: {reason}',
    'tmon.psScheduled': 'Naghihintay sa finance',
    'tmon.psProcessing': 'Ipinapadala',
    'tmon.psFailed': 'Hindi natuloy',
    'tmon.psCancelled': 'Kinansela',
    'tmon.payFoot':
      'Ang mga numero rito ay naitalang kita. Ang mga kawani ng finance ang humahawak sa pila ng mga hiling.',
  },
  uz: {
    'tmon.eyebrow': 'Oʻqitish',
    'tmon.back': 'Oʻqituvchilikka qaytish',
    'tmon.apply': 'Dars berishga ariza topshirish',
    'tmon.notTeacher':
      'Sizning nomingizga hech qanday daromad qayd etilmagan va siz bu yerda dars bermaysiz. Dars bermoqchi boʻlgan kishi avval ariza beradi.',
    'tmon.amountUnread': 'oʻqib boʻlmagan summa',
    'tmon.latest': 'Bu yerda faqat eng yangilari koʻrsatilgan: {count}',
    'tmon.paid': 'Toʻlangan',
    'tmon.stOther': 'Bu sahifada soʻzi yoʻq holat',
    'tmon.ask': 'Toʻlov soʻrash',
    'tmon.earnTitle': 'Topgan daromadingiz',
    'tmon.earnLede':
      'Kursingizning har bir toʻlangan savdosi ulushingizni oʻsha kuni amalda boʻlgan stavka boʻyicha qayd etadi. Stavka har bir yozuvda yozilgan, shuning uchun keyingi oʻzgarish oʻtgan savdoning qiymatini oʻzgartira olmaydi.',
    'tmon.earnRate': 'Bugungi stavka: {percent}',
    'tmon.earnUnread':
      'Topgan daromadingizni hozir oʻqib boʻlmadi, shuning uchun hech qanday raqam koʻrsatilmagan. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tmon.earnOffLead': 'Hali hech narsa toʻlanmagan va bu sahifa sizga toʻlay olmaydi.',
    'tmon.earnOffBody':
      'Bular platforma topilgan deb qayd etgan summalardir. Pul yuborish uchun toʻlov provayderi, yuboriladigan joy va soliq tartibi kerak, ularning hech biri hali yoʻq, shuning uchun yechib olinadigan qoldiq ham yoʻq.',
    'tmon.earnNone': 'Hali hech qanday savdo qayd etilmagan.',
    'tmon.earnOwed': 'Topilgan va bekor qilinmagan: {amount}',
    'tmon.earnSales': 'Hisobga olingan savdolar: {count}',
    'tmon.earnGross': 'Bu kelib chiqqan kurs savdolari: {amount}',
    'tmon.earnReversed': 'Pul qaytarish tufayli bekor qilingan: {amount}',
    'tmon.earnPaid': 'Sizga toʻlangan: {amount}',
    'tmon.earnNoSum':
      'Valyutalar hech qachon bir-biriga qoʻshilmaydi. Ikki bozor ikki valyutada toʻlaydi va umumiy raqam hech kim qayd etmagan ayirboshlash kursi boʻlib qolardi.',
    'tmon.earnBehind': 'Uning ortidagi savdolar',
    'tmon.earnASale': 'Kurs savdosi',
    'tmon.earnSale': 'Savdo: {amount}',
    'tmon.earnShare': 'Sizning ulushingiz: {percent}',
    'tmon.earnYours': 'Sizga: {amount}',
    'tmon.esAccrued': 'Topilgan',
    'tmon.esPayable': 'Toʻlashga tayyor',
    'tmon.esReversed': 'Pul qaytarish tufayli bekor qilingan',
    'tmon.earnToPayouts':
      'Pul qaytarish uchun ushlab turishdan nima chiqqani va oldingi har bir soʻrov qayerda turgani.',
    'tmon.payTitle': 'Toʻlov olish',
    'tmon.payLede':
      'Kurslaringiz topgan pulni soʻrang va oldingi har bir soʻrov nima boʻlganini koʻring. Daromad soʻralishidan oldin kutadi, toki pul qaytarish avval amalga oshishi mumkin boʻlsin. Toʻlanadigan summa soʻrovdagi taxmin emas, balki yuborilgan kuni daftar boʻyicha qarz boʻlgan summadir.',
    'tmon.payHold': 'Daromad kutadigan kunlar: {count}',
    'tmon.payOffLead':
      'Bu platformadan hali hech qachon pul yuborilmagan va bu sahifa pul yubora olmaydi.',
    'tmon.payOffBody':
      'Soʻrov, navbat va ushlab turish ishlaydi. Toʻlov provayderi, har bir oʻqituvchiga qayerga toʻlanishi haqidagi maʼlumot va har bir mamlakat uchun soliq tartibi hali yoʻq. Ular paydo boʻlgach, egasi toʻlovlarni yoqadi va bu yerda forma ochiladi.',
    'tmon.payOptionsUnread':
      'Nima soʻralishi mumkinligini hozir oʻqib boʻlmadi, shuning uchun hech qanday raqam koʻrsatilmagan va hech narsa soʻrab boʻlmaydi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tmon.payNone': 'Hali hech qanday daromad qayd etilmagan.',
    'tmon.payToEarnings': 'Daromad hisoboti',
    'tmon.payToEarningsWhat': 'Bu raqamlar ortidagi savdolar.',
    'tmon.payable': 'Nima toʻlanishi mumkin',
    'tmon.payNow': 'Hozir soʻrash mumkin: {amount}',
    'tmon.payNowCount': 'Pul qaytarish uchun ushlab turishdan chiqqan daromadlar: {count}',
    'tmon.payHeld': 'Hali pul qaytarish uchun ushlab turilmoqda: {amount}',
    'tmon.payHeldCount': 'Hali ushlab turilgan daromadlar: {count}',
    'tmon.payNext': 'Keyingisi ushlab turishdan chiqadigan kun: {day}',
    'tmon.payOpen': 'Allaqachon soʻralgan va kutmoqda: {amount}',
    'tmon.payAsked': 'Soʻralgan kun: {day}',
    'tmon.formOff': 'Toʻlov soʻrash oʻchirilgan.',
    'tmon.formOffBody':
      'Toʻlovlar yoqilmaguncha bu yerdagi forma faqat vaʼdalarni yigʻgan boʻlardi, shuning uchun forma yoʻq.',
    'tmon.formNothing': 'Hozir hech narsa soʻrab boʻlmaydi.',
    'tmon.formCurrency': 'Valyuta',
    'tmon.formEstimate':
      'Summa taxminiy. Soʻrov kutayotgan paytda bekor qilingan daromad undan chiqib ketadi, shuning uchun toʻlanadigan summa moliya boʻlimi uni yuborgan kuni daftar boʻyicha qarz boʻlgan summadir.',
    'tmon.formWhere': 'Pul qayerga borishi kerak?',
    'tmon.formWhereHint':
      'Mobil pul raqami, bank hisobi yoki bir kishiga uni yuborish uchun kerak boʻladigan har qanday maʼlumot. Buni moliya xodimlari oʻqiydi.',
    'tmon.formTax':
      'Bu daromadni deklaratsiya qilish men yashaydigan mamlakatda oʻzimning masʼuliyatim ekanini va platforma men uchun soliq ushlab qolmayotganini tushunaman.',
    'tmon.formSubmit': 'Toʻlov soʻrang',
    'tmon.working': 'Bajarilmoqda…',
    'tmon.cancel': 'Soʻrovni bekor qiling',
    'tmon.nRequested':
      'Soʻraldi. Hech qanday pul harakatlanmadi. Moliya boʻlimi soʻrovni navbatda koʻradi, summa esa toʻlanayotgan paytda daftar boʻyicha qarz boʻlgan summadir.',
    'tmon.nCancelled':
      'Bekor qilindi. Hech qanday pul harakatlanmagan edi, shuning uchun hech narsa qaytarilmaydi va daromadlar hali ham sizga tegishli.',
    'tmon.eSignedOut': 'Avval qayta kiring.',
    'tmon.eOff': 'Toʻlovlar hali yoqilmagan. Hech narsa soʻralmadi.',
    'tmon.eCurrency': 'Toʻlov olmoqchi boʻlgan valyutangizni tanlang.',
    'tmon.eDestination':
      'Pul qayerga borishi kerakligini kamida {min} va koʻpi bilan {max} belgida yozing.',
    'tmon.eAcknowledge':
      'Avval bu daromadni deklaratsiya qilish oʻzingizning masʼuliyatingiz ekanini tasdiqlang.',
    'tmon.eNothing':
      'U valyutada hali toʻlanadigan hech narsa yoʻq. Pul qaytarish uchun ushlab turilgan yoki allaqachon toʻlangan daromad hisobga olinmaydi.',
    'tmon.eWaiting':
      'U valyutadagi soʻrov allaqachon kutmoqda. Qayta soʻrashdan oldin uni bekor qiling.',
    'tmon.eGone': 'U soʻrov endi mavjud emas. Sahifani qayta yuklang.',
    'tmon.eNotYours': 'U soʻrov sizniki emas. Hech narsa oʻzgarmadi.',
    'tmon.eTooLate':
      'U soʻrov endi kutmayapti, shuning uchun uni bu yerda bekor qilib boʻlmaydi. U qayerda turganini koʻrish uchun sahifani qayta yuklang.',
    'tmon.eRefused': 'Bu qayd etilmadi. Hech narsa oʻzgarmadi.',
    'tmon.eUnsure':
      'Bu qayd etilgan-etilmaganini hech kim ayta olmaydi. Sahifani qayta yuklang va ikkinchi marta qilishdan oldin soʻrovlaringizga qarang.',
    'tmon.reqTitle': 'Soʻrovlaringiz',
    'tmon.reqUnread':
      'Soʻrovlaringizni hozir oʻqib boʻlmadi, shuning uchun hech biri koʻrsatilmagan. Sahifani qayta yuklang.',
    'tmon.reqNone': 'Hali hech qanday toʻlov soʻralmagan.',
    'tmon.reqTo': 'Yuboriladigan joy: {destination}',
    'tmon.reqCount': 'Undagi daromadlar: {count}',
    'tmon.reqReference': 'Shu maʼlumotnoma raqami bilan yuborilgan: {reference}',
    'tmon.reqPaidOn': 'Toʻlangan kun: {day}',
    'tmon.reqCancelledOn': 'Bekor qilingan kun: {day}',
    'tmon.reqWhy': 'Moliya boʻlimi yozgani: {reason}',
    'tmon.psScheduled': 'Moliya boʻlimini kutmoqda',
    'tmon.psProcessing': 'Yuborilmoqda',
    'tmon.psFailed': 'Amalga oshmadi',
    'tmon.psCancelled': 'Bekor qilingan',
    'tmon.payFoot':
      'Bu yerdagi raqamlar qayd etilgan daromaddir. Soʻrovlar navbatini moliya xodimlari koʻrib chiqadi.',
  },
  kk: {
    'tmon.eyebrow': 'Оқыту',
    'tmon.back': 'Оқытуға оралу',
    'tmon.apply': 'Сабақ беруге өтінім беру',
    'tmon.notTeacher':
      'Сіздің атыңызға ешқандай табыс жазылмаған және сіз мұнда сабақ бермейсіз. Сабақ бергісі келген адам алдымен өтінім береді.',
    'tmon.amountUnread': 'оқылмаған сома',
    'tmon.latest': 'Мұнда тек ең жаңалары көрсетілген: {count}',
    'tmon.paid': 'Төленген',
    'tmon.stOther': 'Бұл бетте сөзі жоқ күй',
    'tmon.ask': 'Төлем сұрау',
    'tmon.earnTitle': 'Тапқан табысыңыз',
    'tmon.earnLede':
      'Курсыңыздың әрбір төленген сатылымы сіздің үлесіңізді сол күні қолданыста болған мөлшерлеме бойынша жазады. Мөлшерлеме әр жазбада жазылған, сондықтан кейінгі өзгеріс өткен сатылымның құнын өзгерте алмайды.',
    'tmon.earnRate': 'Бүгінгі мөлшерлеме: {percent}',
    'tmon.earnUnread':
      'Тапқан табысыңызды қазір оқу мүмкін болмады, сондықтан ешқандай сан көрсетілмеген. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tmon.earnOffLead': 'Әзірге ештеңе төленген жоқ және бұл бет сізге төлей алмайды.',
    'tmon.earnOffBody':
      'Бұлар — платформа табылған деп жазған сомалар. Ақша жіберу үшін төлем провайдері, жіберетін орын және салық тәртібі қажет, олардың ешқайсысы әзірге жоқ, сондықтан шығарып алатын қалдық та жоқ.',
    'tmon.earnNone': 'Әзірге ешқандай сатылым жазылмаған.',
    'tmon.earnOwed': 'Табылған және кері қайтарылмаған: {amount}',
    'tmon.earnSales': 'Есепке алынған сатылымдар: {count}',
    'tmon.earnGross': 'Бұл шыққан курс сатылымдары: {amount}',
    'tmon.earnReversed': 'Ақша қайтару салдарынан кері қайтарылған: {amount}',
    'tmon.earnPaid': 'Сізге төленген: {amount}',
    'tmon.earnNoSum':
      'Валюталар ешқашан бір-біріне қосылмайды. Екі нарық екі валютада төлейді, ал біріктірілген сан ешкім жазбаған айырбас бағамы болар еді.',
    'tmon.earnBehind': 'Оның артындағы сатылымдар',
    'tmon.earnASale': 'Курс сатылымы',
    'tmon.earnSale': 'Сатылым: {amount}',
    'tmon.earnShare': 'Сіздің үлесіңіз: {percent}',
    'tmon.earnYours': 'Сізге: {amount}',
    'tmon.esAccrued': 'Табылған',
    'tmon.esPayable': 'Төлеуге дайын',
    'tmon.esReversed': 'Ақша қайтару салдарынан кері қайтарылған',
    'tmon.earnToPayouts':
      'Ақша қайтаруға арналған ұстап тұрудан не шыққаны және бұрынғы әр сұраудың қай жерде тұрғаны.',
    'tmon.payTitle': 'Төлем алу',
    'tmon.payLede':
      'Курстарыңыз тапқан ақшаны сұраңыз және бұрынғы әр сұраудың не болғанын көріңіз. Табыс сұралмас бұрын күтеді, сонда ақша қайтару алдымен орындала алады. Төленетін сома — сұраудағы болжам емес, жіберілген күні бас кітап бойынша берешек сома.',
    'tmon.payHold': 'Табыс күтетін күндер: {count}',
    'tmon.payOffLead':
      'Бұл платформадан әлі ешқашан ақша жіберілмеген және бұл бет ақша жібере алмайды.',
    'tmon.payOffBody':
      'Сұрау, кезек және ұстап тұру жұмыс істейді. Төлем провайдері, әр мұғалімге қайда төленетіні туралы мәліметтер және әр елге арналған салық тәртібі әзірге жоқ. Олар пайда болғанда иесі төлемдерді қосады және мұнда форма ашылады.',
    'tmon.payOptionsUnread':
      'Нені сұрауға болатынын қазір оқу мүмкін болмады, сондықтан ешқандай сан көрсетілмеген және ештеңе сұрау мүмкін емес. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tmon.payNone': 'Әзірге ешқандай табыс жазылмаған.',
    'tmon.payToEarnings': 'Табыс есебі',
    'tmon.payToEarningsWhat': 'Осы сандардың артындағы сатылымдар.',
    'tmon.payable': 'Нені төлеуге болады',
    'tmon.payNow': 'Қазір сұрауға болады: {amount}',
    'tmon.payNowCount': 'Ақша қайтаруға арналған ұстап тұрудан шыққан табыстар: {count}',
    'tmon.payHeld': 'Әлі ақша қайтаруға арналған ұстап тұруда: {amount}',
    'tmon.payHeldCount': 'Әлі ұсталып тұрған табыстар: {count}',
    'tmon.payNext': 'Келесісі ұстап тұрудан шығатын күн: {day}',
    'tmon.payOpen': 'Сұралып қойған және күтуде: {amount}',
    'tmon.payAsked': 'Сұралған күн: {day}',
    'tmon.formOff': 'Төлем сұрау өшірілген.',
    'tmon.formOffBody':
      'Төлемдер қосылғанша мұндағы форма тек уәделерді жинар еді, сондықтан форма жоқ.',
    'tmon.formNothing': 'Қазір ештеңе сұрау мүмкін емес.',
    'tmon.formCurrency': 'Валюта',
    'tmon.formEstimate':
      'Сома — болжам. Сұрау күтіп тұрғанда кері қайтарылған табыс одан шығып қалады, сондықтан төленетін сома — қаржы бөлімі оны жіберген күні бас кітап бойынша берешек сома.',
    'tmon.formWhere': 'Ақша қайда баруы керек?',
    'tmon.formWhereHint':
      'Мобильді ақша нөмірі, банк шоты немесе оны жіберу үшін адамға қажет болатын кез келген мәлімет. Мұны қаржы қызметкерлері оқиды.',
    'tmon.formTax':
      'Бұл табысты декларациялау мен тұратын елде өз жауапкершілігім екенін және платформа мен үшін салық ұстамайтынын түсінемін.',
    'tmon.formSubmit': 'Төлем сұраңыз',
    'tmon.working': 'Орындалып жатыр…',
    'tmon.cancel': 'Сұраудан бас тартыңыз',
    'tmon.nRequested':
      'Сұралды. Ешқандай ақша қозғалған жоқ. Қаржы бөлімі сұрауды кезектен көреді, ал сома — төленген сәтте бас кітап бойынша берешек сома.',
    'tmon.nCancelled':
      'Күші жойылды. Ешқандай ақша қозғалмаған еді, сондықтан ештеңе кері қайтарылмайды және табыстар әлі де сізге тиесілі.',
    'tmon.eSignedOut': 'Алдымен қайта кіріңіз.',
    'tmon.eOff': 'Төлемдер әлі қосылмаған. Ештеңе сұралған жоқ.',
    'tmon.eCurrency': 'Төлем алғыңыз келетін валютаны таңдаңыз.',
    'tmon.eDestination':
      'Ақша қайда баруы керегін кемінде {min} және ең көбі {max} таңбамен жазыңыз.',
    'tmon.eAcknowledge': 'Алдымен бұл табысты декларациялау өз жауапкершілігіңіз екенін растаңыз.',
    'tmon.eNothing':
      'Ол валютада әзірге төленетін ештеңе жоқ. Ақша қайтаруға арналған ұстап тұрудағы немесе төленіп қойған табыс есепке алынбайды.',
    'tmon.eWaiting': 'Ол валютадағы сұрау күтіп тұр. Қайта сұрамас бұрын одан бас тартыңыз.',
    'tmon.eGone': 'Ол сұрау енді жоқ. Бетті қайта жүктеңіз.',
    'tmon.eNotYours': 'Ол сұрау сіздікі емес. Ештеңе өзгерген жоқ.',
    'tmon.eTooLate':
      'Ол сұрау енді күтіп тұрған жоқ, сондықтан одан мұнда бас тарту мүмкін емес. Оның қай жерде тұрғанын көру үшін бетті қайта жүктеңіз.',
    'tmon.eRefused': 'Бұл жазылмады. Ештеңе өзгерген жоқ.',
    'tmon.eUnsure':
      'Мұның жазылған-жазылмағанын ешкім айта алмайды. Бетті қайта жүктеп, екінші рет жасамас бұрын сұрауларыңызды қараңыз.',
    'tmon.reqTitle': 'Сұрауларыңыз',
    'tmon.reqUnread':
      'Сұрауларыңызды қазір оқу мүмкін болмады, сондықтан ешқайсысы көрсетілмеген. Бетті қайта жүктеңіз.',
    'tmon.reqNone': 'Әзірге ешқандай төлем сұралмаған.',
    'tmon.reqTo': 'Жіберілетін орын: {destination}',
    'tmon.reqCount': 'Ішіндегі табыстар: {count}',
    'tmon.reqReference': 'Осы анықтамалық нөмірмен жіберілген: {reference}',
    'tmon.reqPaidOn': 'Төленген күн: {day}',
    'tmon.reqCancelledOn': 'Күші жойылған күн: {day}',
    'tmon.reqWhy': 'Қаржы бөлімінің жазғаны: {reason}',
    'tmon.psScheduled': 'Қаржы бөлімін күтуде',
    'tmon.psProcessing': 'Жіберілуде',
    'tmon.psFailed': 'Орындалмады',
    'tmon.psCancelled': 'Күші жойылған',
    'tmon.payFoot':
      'Мұндағы сандар — жазылған табыс. Сұраулар кезегін қаржы қызметкерлері қарайды.',
  },
  az: {
    'tmon.eyebrow': 'Tədris',
    'tmon.back': 'Müəllimliyə qayıt',
    'tmon.apply': 'Dərs demək üçün müraciət et',
    'tmon.notTeacher':
      'Adınıza heç bir qazanc qeydə alınmayıb və siz burada dərs demirsiniz. Dərs demək istəyən əvvəlcə müraciət edir.',
    'tmon.amountUnread': 'oxuna bilməyən məbləğ',
    'tmon.latest': 'Burada yalnız ən yeniləri göstərilir: {count}',
    'tmon.paid': 'Ödənilib',
    'tmon.stOther': 'Bu səhifənin sözü olmayan vəziyyət',
    'tmon.ask': 'Ödəniş istəmək',
    'tmon.earnTitle': 'Qazandıqlarınız',
    'tmon.earnLede':
      'Kursunuzun hər ödənilmiş satışı payınızı həmin gün qüvvədə olan dərəcə ilə qeydə alır. Dərəcə hər qeyddə yazılıb, ona görə sonrakı dəyişiklik keçmiş satışın dəyərini dəyişə bilməz.',
    'tmon.earnRate': 'Bugünkü dərəcə: {percent}',
    'tmon.earnUnread':
      'Qazandıqlarınızı hazırda oxumaq mümkün olmadı, ona görə heç bir rəqəm göstərilmir. Heç nə dəyişməyib. Səhifəni yenidən yükləyin.',
    'tmon.earnOffLead': 'Hələ heç nə ödənilməyib və bu səhifə sizə ödəniş edə bilməz.',
    'tmon.earnOffBody':
      'Bunlar platformanın qazanılmış kimi qeydə aldığı məbləğlərdir. Pul göndərmək üçün ödəniş provayderi, göndəriləcək yer və vergi qaydası lazımdır, bunların heç biri hələ yoxdur, ona görə çıxarılacaq qalıq da yoxdur.',
    'tmon.earnNone': 'Hələ heç bir satış qeydə alınmayıb.',
    'tmon.earnOwed': 'Qazanılıb və geri çevrilməyib: {amount}',
    'tmon.earnSales': 'Sayılan satışlar: {count}',
    'tmon.earnGross': 'Bunun gəldiyi kurs satışları: {amount}',
    'tmon.earnReversed': 'Geri qaytarmalarla geri çevrilib: {amount}',
    'tmon.earnPaid': 'Sizə ödənilib: {amount}',
    'tmon.earnNoSum':
      'Valyutalar heç vaxt bir-birinə əlavə edilmir. İki bazar iki valyutada ödəyir və birləşmiş rəqəm heç kimin qeydə almadığı məzənnə olardı.',
    'tmon.earnBehind': 'Onun arxasındakı satışlar',
    'tmon.earnASale': 'Kurs satışı',
    'tmon.earnSale': 'Satış: {amount}',
    'tmon.earnShare': 'Sizin payınız: {percent}',
    'tmon.earnYours': 'Sizə: {amount}',
    'tmon.esAccrued': 'Qazanılıb',
    'tmon.esPayable': 'Ödənişə hazırdır',
    'tmon.esReversed': 'Geri qaytarma ilə geri çevrilib',
    'tmon.earnToPayouts':
      'Geri qaytarma üçün saxlamadan nəyin çıxdığı və əvvəlki hər sorğunun harada dayandığı.',
    'tmon.payTitle': 'Ödəniş almaq',
    'tmon.payLede':
      'Kurslarınızın qazandığı pulu istəyin və əvvəlki hər sorğunun nə olduğuna baxın. Qazanc istənilməzdən əvvəl gözləyir ki, geri qaytarma əvvəlcə baş verə bilsin. Ödənilən məbləğ sorğudakı təxmin deyil, göndərildiyi gün dəftərə görə borc olan məbləğdir.',
    'tmon.payHold': 'Qazancın gözlədiyi günlər: {count}',
    'tmon.payOffLead':
      'Bu platformadan indiyədək heç vaxt pul göndərilməyib və bu səhifə pul göndərə bilməz.',
    'tmon.payOffBody':
      'Sorğu, növbə və saxlama işləyir. Ödəniş provayderi, hər müəllimə haraya ödənildiyi barədə məlumat və hər ölkə üçün vergi qaydası hələ yoxdur. Onlar olanda sahib ödənişləri açacaq və forma burada açılacaq.',
    'tmon.payOptionsUnread':
      'Nəyin istənilə biləcəyini hazırda oxumaq mümkün olmadı, ona görə heç bir rəqəm göstərilmir və heç nə istəmək olmur. Heç nə dəyişməyib. Səhifəni yenidən yükləyin.',
    'tmon.payNone': 'Hələ heç bir qazanc qeydə alınmayıb.',
    'tmon.payToEarnings': 'Qazanc çıxarışı',
    'tmon.payToEarningsWhat': 'Bu rəqəmlərin arxasındakı satışlar.',
    'tmon.payable': 'Nə ödənilə bilər',
    'tmon.payNow': 'İndi istənilə bilər: {amount}',
    'tmon.payNowCount': 'Geri qaytarma üçün saxlamadan çıxmış qazanclar: {count}',
    'tmon.payHeld': 'Hələ geri qaytarma üçün saxlamadadır: {amount}',
    'tmon.payHeldCount': 'Hələ saxlanılan qazanclar: {count}',
    'tmon.payNext': 'Növbətisinin saxlamadan çıxacağı gün: {day}',
    'tmon.payOpen': 'Artıq istənilib və gözləyir: {amount}',
    'tmon.payAsked': 'İstənildiyi gün: {day}',
    'tmon.formOff': 'Ödəniş istəmək söndürülüb.',
    'tmon.formOffBody':
      'Ödənişlər açılana qədər buradakı forma yalnız vədlər toplayardı, ona görə forma yoxdur.',
    'tmon.formNothing': 'Hazırda heç nə istəmək olmur.',
    'tmon.formCurrency': 'Valyuta',
    'tmon.formEstimate':
      'Məbləğ təxminidir. Sorğu gözləyərkən geri çevrilən qazanc ondan çıxır, ona görə ödənilən məbləğ maliyyə şöbəsinin onu göndərdiyi gün dəftərə görə borc olan məbləğdir.',
    'tmon.formWhere': 'Pul haraya getməlidir?',
    'tmon.formWhereHint':
      'Mobil pul nömrəsi, bank hesabı və ya bir nəfərə onu göndərmək üçün lazım olan hər hansı məlumat. Bunu maliyyə əməkdaşları oxuyur.',
    'tmon.formTax':
      'Bu gəliri bəyan etməyin yaşadığım ölkədə öz məsuliyyətim olduğunu və platformanın mənim əvəzimə vergi tutmadığını başa düşürəm.',
    'tmon.formSubmit': 'Ödəniş istəyin',
    'tmon.working': 'İcra olunur…',
    'tmon.cancel': 'Sorğunu ləğv edin',
    'tmon.nRequested':
      'İstənildi. Heç bir pul hərəkət etməyib. Maliyyə şöbəsi sorğunu növbədə görür və məbləğ ödənilən vaxt dəftərə görə borc olan məbləğdir.',
    'tmon.nCancelled':
      'Ləğv edildi. Heç bir pul hərəkət etməmişdi, ona görə heç nə geri çevrilmir və qazanclar hələ də sizə çatmalıdır.',
    'tmon.eSignedOut': 'Əvvəlcə yenidən daxil olun.',
    'tmon.eOff': 'Ödənişlər hələ açılmayıb. Heç nə istənilmədi.',
    'tmon.eCurrency': 'Ödəniş almaq istədiyiniz valyutanı seçin.',
    'tmon.eDestination':
      'Pulun haraya getməli olduğunu ən azı {min}, ən çoxu {max} simvolla yazın.',
    'tmon.eAcknowledge': 'Əvvəlcə bu gəliri bəyan etməyin öz məsuliyyətiniz olduğunu təsdiqləyin.',
    'tmon.eNothing':
      'Həmin valyutada hələ ödənilə biləcək heç nə yoxdur. Geri qaytarma üçün saxlamada olan və ya artıq ödənilmiş qazanc sayılmır.',
    'tmon.eWaiting':
      'Həmin valyutada bir sorğu artıq gözləyir. Yenidən istəməzdən əvvəl onu ləğv edin.',
    'tmon.eGone': 'Həmin sorğu artıq yoxdur. Səhifəni yenidən yükləyin.',
    'tmon.eNotYours': 'Həmin sorğu sizin deyil. Heç nə dəyişməyib.',
    'tmon.eTooLate':
      'Həmin sorğu artıq gözləmir, ona görə onu burada ləğv etmək olmur. Harada dayandığını görmək üçün səhifəni yenidən yükləyin.',
    'tmon.eRefused': 'Bu qeydə alınmadı. Heç nə dəyişmədi.',
    'tmon.eUnsure':
      'Bunun qeydə alınıb-alınmadığını heç kim deyə bilməz. Səhifəni yenidən yükləyin və ikinci dəfə etməzdən əvvəl sorğularınıza baxın.',
    'tmon.reqTitle': 'Sorğularınız',
    'tmon.reqUnread':
      'Sorğularınızı hazırda oxumaq mümkün olmadı, ona görə heç biri göstərilmir. Səhifəni yenidən yükləyin.',
    'tmon.reqNone': 'Hələ heç bir ödəniş istənilməyib.',
    'tmon.reqTo': 'Göndəriləcəyi yer: {destination}',
    'tmon.reqCount': 'İçindəki qazanclar: {count}',
    'tmon.reqReference': 'Bu istinad nömrəsi ilə göndərilib: {reference}',
    'tmon.reqPaidOn': 'Ödənildiyi gün: {day}',
    'tmon.reqCancelledOn': 'Ləğv edildiyi gün: {day}',
    'tmon.reqWhy': 'Maliyyə şöbəsinin yazdığı: {reason}',
    'tmon.psScheduled': 'Maliyyə şöbəsini gözləyir',
    'tmon.psProcessing': 'Göndərilir',
    'tmon.psFailed': 'Baş tutmadı',
    'tmon.psCancelled': 'Ləğv edilib',
    'tmon.payFoot':
      'Buradakı rəqəmlər qeydə alınmış qazanclardır. Sorğular növbəsinə maliyyə əməkdaşları baxır.',
  },
  tg: {
    'tmon.eyebrow': 'Таълим',
    'tmon.back': 'Бозгашт ба таълим',
    'tmon.apply': 'Барои дарс додан ариза додан',
    'tmon.notTeacher':
      'Ба номи шумо ягон даромад сабт нашудааст ва шумо дар ин ҷо дарс намедиҳед. Касе ки дарс додан мехоҳад, аввал ариза медиҳад.',
    'tmon.amountUnread': 'маблағе, ки хонда нашуд',
    'tmon.latest': 'Дар ин ҷо танҳо навтаринҳо номбар шудаанд: {count}',
    'tmon.paid': 'Пардохт шудааст',
    'tmon.stOther': 'Ҳолате, ки ин саҳифа барояш калима надорад',
    'tmon.ask': 'Талаби пардохт',
    'tmon.earnTitle': 'Он чи шумо ба даст овардаед',
    'tmon.earnLede':
      'Ҳар фурӯши пардохтшудаи курси шумо ҳиссаи шуморо бо меъёре сабт мекунад, ки он рӯз амал мекард. Меъёр дар ҳар сабт навишта шудааст, бинобар ин тағйироти баъдина арзиши фурӯши гузаштаро иваз карда наметавонад.',
    'tmon.earnRate': 'Меъёри имрӯза: {percent}',
    'tmon.earnUnread':
      'Он чи шумо ба даст овардаед, ҳоло хонда нашуд, бинобар ин ягон рақам нишон дода намешавад. Ҳеҷ чиз тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tmon.earnOffLead':
      'Ҳанӯз ҳеҷ чиз пардохт нашудааст ва ин саҳифа ба шумо пардохт карда наметавонад.',
    'tmon.earnOffBody':
      'Инҳо маблағҳое мебошанд, ки платформа ҳамчун бадастомада сабт кардааст. Барои фиристодани пул таъминкунандаи пардохт, ҷойи фиристодан ва тартиби андоз лозим аст, ва ҳеҷ кадоми онҳо ҳанӯз вуҷуд надорад, бинобар ин бақияе барои гирифтан нест.',
    'tmon.earnNone': 'Ҳанӯз ягон фурӯш сабт нашудааст.',
    'tmon.earnOwed': 'Ба даст омада ва баргардонида нашудааст: {amount}',
    'tmon.earnSales': 'Фурӯшҳои ҳисобшуда: {count}',
    'tmon.earnGross': 'Фурӯши курсҳое, ки ин аз он омадааст: {amount}',
    'tmon.earnReversed': 'Бо баргардонидани маблағ бекор шудааст: {amount}',
    'tmon.earnPaid': 'Ба шумо пардохт шудааст: {amount}',
    'tmon.earnNoSum':
      'Асъорҳо ҳеҷ гоҳ бо ҳам ҷамъ карда намешаванд. Ду бозор бо ду асъор пардохт мекунанд ва рақами якҷоя қурби мубодилае мебуд, ки ҳеҷ кас сабт накардааст.',
    'tmon.earnBehind': 'Фурӯшҳое, ки дар паси он ҳастанд',
    'tmon.earnASale': 'Фурӯши курс',
    'tmon.earnSale': 'Фурӯш: {amount}',
    'tmon.earnShare': 'Ҳиссаи шумо: {percent}',
    'tmon.earnYours': 'Барои шумо: {amount}',
    'tmon.esAccrued': 'Ба даст омадааст',
    'tmon.esPayable': 'Барои пардохт омода',
    'tmon.esReversed': 'Бо баргардонидани маблағ бекор шудааст',
    'tmon.earnToPayouts':
      'Он чи аз нигоҳдорӣ барои баргардонидани маблағ баромадааст ва ҳар дархости пешина дар куҷост.',
    'tmon.payTitle': 'Гирифтани пардохт',
    'tmon.payLede':
      'Пулеро, ки курсҳои шумо ба даст овардаанд, талаб кунед ва бинед, ки бо ҳар дархости пешина чӣ шуд. Даромад пеш аз он ки талаб карда шавад, интизор мешавад, то баргардонидани маблағ аввал рух дода тавонад. Он чи пардохт мешавад, ҳамонест, ки дафтар дар рӯзи фиристодан қарздор аст, на тахмине, ки дар дархост навишта шудааст.',
    'tmon.payHold': 'Рӯзҳое, ки даромад интизор мешавад: {count}',
    'tmon.payOffLead':
      'Аз ин платформа то ҳол ҳеҷ гоҳ пул фиристода нашудааст ва ин саҳифа пул фиристода наметавонад.',
    'tmon.payOffBody':
      'Дархост, навбат ва нигоҳдорӣ кор мекунанд. Таъминкунандаи пардохт, маълумот дар бораи он ки ба ҳар муаллим дар куҷо пардохт мешавад ва тартиби андоз барои ҳар кишвар ҳанӯз вуҷуд надоранд. Вақте ки онҳо пайдо мешаванд, соҳиб пардохтҳоро фаъол мекунад ва форма дар ин ҷо кушода мешавад.',
    'tmon.payOptionsUnread':
      'Он чи талаб кардан мумкин аст, ҳоло хонда нашуд, бинобар ин ягон рақам нишон дода намешавад ва ҳеҷ чизро талаб кардан мумкин нест. Ҳеҷ чиз тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tmon.payNone': 'Ҳанӯз ягон даромад сабт нашудааст.',
    'tmon.payToEarnings': 'Ҳисоботи даромад',
    'tmon.payToEarningsWhat': 'Фурӯшҳое, ки дар паси ин рақамҳо ҳастанд.',
    'tmon.payable': 'Он чи пардохт шуданаш мумкин аст',
    'tmon.payNow': 'Ҳоло талаб кардан мумкин аст: {amount}',
    'tmon.payNowCount':
      'Даромадҳое, ки аз нигоҳдорӣ барои баргардонидани маблағ баромадаанд: {count}',
    'tmon.payHeld': 'Ҳанӯз дар нигоҳдорӣ барои баргардонидани маблағ: {amount}',
    'tmon.payHeldCount': 'Даромадҳое, ки ҳанӯз нигоҳ дошта мешаванд: {count}',
    'tmon.payNext': 'Навбатӣ дар ин рӯз аз нигоҳдорӣ мебарояд: {day}',
    'tmon.payOpen': 'Аллакай талаб шудааст ва интизор аст: {amount}',
    'tmon.payAsked': 'Рӯзи талаб: {day}',
    'tmon.formOff': 'Талаби пардохт хомӯш аст.',
    'tmon.formOffBody':
      'То он даме ки пардохтҳо фаъол нашаванд, форма дар ин ҷо танҳо ваъдаҳоро ҷамъ мекард, бинобар ин форма нест.',
    'tmon.formNothing': 'Ҳоло ҳеҷ чизро талаб кардан мумкин нест.',
    'tmon.formCurrency': 'Асъор',
    'tmon.formEstimate':
      'Маблағ тахминӣ аст. Даромаде, ки ҳангоми интизории дархост бекор мешавад, аз он мебарояд, бинобар ин он чи пардохт мешавад, ҳамонест, ки дафтар дар рӯзе қарздор аст, ки шуъбаи молия онро мефиристад.',
    'tmon.formWhere': 'Пул ба куҷо равад?',
    'tmon.formWhereHint':
      'Рақами пули мобилӣ, ҳисоби бонкӣ ё ҳар чизе, ки ба як шахс барои фиристодани он лозим мешавад. Инро кормандони молия мехонанд.',
    'tmon.formTax':
      'Ман мефаҳмам, ки эъломи ин даромад дар кишваре, ки ман зиндагӣ мекунам, масъулияти худи ман аст ва платформа аз номи ман андоз намегирад.',
    'tmon.formSubmit': 'Пардохтро талаб кунед',
    'tmon.working': 'Кор карда истодааст…',
    'tmon.cancel': 'Дархостро бекор кунед',
    'tmon.nRequested':
      'Талаб шуд. Ягон пул ҳаракат накардааст. Шуъбаи молия дархостро дар навбат мебинад ва маблағ ҳамонест, ки дафтар ҳангоми пардохт қарздор аст.',
    'tmon.nCancelled':
      'Бекор шуд. Ягон пул ҳаракат накарда буд, бинобар ин ҳеҷ чиз баргардонида намешавад ва даромадҳо ҳанӯз ҳам ба шумо тааллуқ доранд.',
    'tmon.eSignedOut': 'Аввал аз нав ворид шавед.',
    'tmon.eOff': 'Пардохтҳо ҳанӯз фаъол нашудаанд. Ҳеҷ чиз талаб нашуд.',
    'tmon.eCurrency': 'Асъореро интихоб кунед, ки бо он пардохт гирифтан мехоҳед.',
    'tmon.eDestination':
      'Нависед, ки пул ба куҷо равад, бо камаш {min} ва на зиёда аз {max} аломат.',
    'tmon.eAcknowledge': 'Аввал тасдиқ кунед, ки эъломи ин даромад масъулияти худи шумост.',
    'tmon.eNothing':
      'Бо он асъор ҳанӯз чизе барои пардохт нест. Даромаде, ки дар нигоҳдорӣ барои баргардонидани маблағ аст ё аллакай пардохт шудааст, ҳисоб намешавад.',
    'tmon.eWaiting':
      'Дархост бо он асъор аллакай интизор аст. Пеш аз дубора талаб кардан онро бекор кунед.',
    'tmon.eGone': 'Он дархост дигар вуҷуд надорад. Саҳифаро аз нав бор кунед.',
    'tmon.eNotYours': 'Он дархост аз они шумо нест. Ҳеҷ чиз тағйир наёфт.',
    'tmon.eTooLate':
      'Он дархост дигар интизор нест, бинобар ин онро дар ин ҷо бекор кардан мумкин нест. Саҳифаро аз нав бор кунед, то бинед, ки он дар куҷост.',
    'tmon.eRefused': 'Ин сабт нашуд. Чизе тағйир наёфт.',
    'tmon.eUnsure':
      'Ҳеҷ кас гуфта наметавонад, ки ин сабт шуд ё не. Саҳифаро аз нав бор кунед ва пеш аз бори дуюм иҷро кардан ба дархостҳои худ нигаред.',
    'tmon.reqTitle': 'Дархостҳои шумо',
    'tmon.reqUnread':
      'Дархостҳои шумо ҳоло хонда нашуданд, бинобар ин ҳеҷ кадоме номбар нашудааст. Саҳифаро аз нав бор кунед.',
    'tmon.reqNone': 'Ҳанӯз ягон пардохт талаб нашудааст.',
    'tmon.reqTo': 'Ба ин ҷо фиристода мешавад: {destination}',
    'tmon.reqCount': 'Даромадҳои дохили он: {count}',
    'tmon.reqReference': 'Бо ин рақами истинод фиристода шуд: {reference}',
    'tmon.reqPaidOn': 'Рӯзи пардохт: {day}',
    'tmon.reqCancelledOn': 'Рӯзи бекоркунӣ: {day}',
    'tmon.reqWhy': 'Он чи шуъбаи молия навишт: {reason}',
    'tmon.psScheduled': 'Дар интизори шуъбаи молия',
    'tmon.psProcessing': 'Фиристода мешавад',
    'tmon.psFailed': 'Иҷро нашуд',
    'tmon.psCancelled': 'Бекор шудааст',
    'tmon.payFoot':
      'Рақамҳои ин ҷо даромади сабтшуда мебошанд. Навбати дархостҳоро кормандони молия баррасӣ мекунанд.',
  },
  ky: {
    'tmon.eyebrow': 'Окутуу',
    'tmon.back': 'Окутууга кайтуу',
    'tmon.apply': 'Сабак берүүгө арыз берүү',
    'tmon.notTeacher':
      'Сиздин атыңызга эч кандай киреше жазылган эмес жана сиз бул жерде сабак бербейсиз. Сабак бергиси келген адам адегенде арыз берет.',
    'tmon.amountUnread': 'окулбай калган сумма',
    'tmon.latest': 'Бул жерде эң жаңылары гана көрсөтүлгөн: {count}',
    'tmon.paid': 'Төлөнгөн',
    'tmon.stOther': 'Бул баракта сөзү жок абал',
    'tmon.ask': 'Төлөм суроо',
    'tmon.earnTitle': 'Тапкан кирешеңиз',
    'tmon.earnLede':
      'Курсуңуздун ар бир төлөнгөн сатуусу сиздин үлүшүңүздү ошол күнү колдонулган чен боюнча жазат. Чен ар бир жазууда жазылган, ошондуктан кийинки өзгөртүү өткөн сатуунун наркын өзгөртө албайт.',
    'tmon.earnRate': 'Бүгүнкү чен: {percent}',
    'tmon.earnUnread':
      'Тапкан кирешеңизди азыр окуу мүмкүн болгон жок, ошондуктан эч кандай сан көрсөтүлгөн жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tmon.earnOffLead': 'Азырынча эч нерсе төлөнө элек жана бул барак сизге төлөй албайт.',
    'tmon.earnOffBody':
      'Булар — платформа табылган деп жазган суммалар. Акча жөнөтүү үчүн төлөм провайдери, жөнөтүлө турган жер жана салык тартиби керек, алардын бири да азырынча жок, ошондуктан чыгарып ала турган калдык да жок.',
    'tmon.earnNone': 'Азырынча эч кандай сатуу жазыла элек.',
    'tmon.earnOwed': 'Табылган жана артка кайтарылбаган: {amount}',
    'tmon.earnSales': 'Эсепке алынган сатуулар: {count}',
    'tmon.earnGross': 'Бул келип чыккан курс сатуулары: {amount}',
    'tmon.earnReversed': 'Акча кайтаруудан улам артка кайтарылган: {amount}',
    'tmon.earnPaid': 'Сизге төлөнгөн: {amount}',
    'tmon.earnNoSum':
      'Валюталар эч качан бири-бирине кошулбайт. Эки базар эки валютада төлөйт, ал эми бириктирилген сан эч ким жазбаган алмашуу курсу болмок.',
    'tmon.earnBehind': 'Анын артындагы сатуулар',
    'tmon.earnASale': 'Курс сатуусу',
    'tmon.earnSale': 'Сатуу: {amount}',
    'tmon.earnShare': 'Сиздин үлүшүңүз: {percent}',
    'tmon.earnYours': 'Сизге: {amount}',
    'tmon.esAccrued': 'Табылган',
    'tmon.esPayable': 'Төлөөгө даяр',
    'tmon.esReversed': 'Акча кайтаруудан улам артка кайтарылган',
    'tmon.earnToPayouts':
      'Акча кайтаруу үчүн кармап туруудан эмне чыкканы жана мурунку ар бир сурамдын кайсы жерде турганы.',
    'tmon.payTitle': 'Төлөм алуу',
    'tmon.payLede':
      'Курстарыңыз тапкан акчаны сураңыз жана мурунку ар бир сурамдын эмне болгонун көрүңүз. Киреше суралаардан мурда күтөт, ошондо акча кайтаруу адегенде боло алат. Төлөнө турган сумма — сурамдагы болжол эмес, жөнөтүлгөн күнү эсеп китеби боюнча карыз болгон сумма.',
    'tmon.payHold': 'Киреше күткөн күндөр: {count}',
    'tmon.payOffLead':
      'Бул платформадан азырга чейин эч качан акча жөнөтүлгөн эмес жана бул барак акча жөнөтө албайт.',
    'tmon.payOffBody':
      'Сурам, кезек жана кармап туруу иштейт. Төлөм провайдери, ар бир мугалимге кайда төлөнөрү тууралуу маалымат жана ар бир өлкө үчүн салык тартиби азырынча жок. Алар пайда болгондо ээси төлөмдөрдү күйгүзөт жана бул жерде форма ачылат.',
    'tmon.payOptionsUnread':
      'Эмнени суроого болорун азыр окуу мүмкүн болгон жок, ошондуктан эч кандай сан көрсөтүлгөн жок жана эч нерсе суроого болбойт. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tmon.payNone': 'Азырынча эч кандай киреше жазыла элек.',
    'tmon.payToEarnings': 'Киреше отчету',
    'tmon.payToEarningsWhat': 'Бул сандардын артындагы сатуулар.',
    'tmon.payable': 'Эмнени төлөөгө болот',
    'tmon.payNow': 'Азыр суроого болот: {amount}',
    'tmon.payNowCount': 'Акча кайтаруу үчүн кармап туруудан чыккан кирешелер: {count}',
    'tmon.payHeld': 'Дагы эле акча кайтаруу үчүн кармап турууда: {amount}',
    'tmon.payHeldCount': 'Дагы эле кармалып турган кирешелер: {count}',
    'tmon.payNext': 'Кийинкиси кармап туруудан чыга турган күн: {day}',
    'tmon.payOpen': 'Буга чейин суралган жана күтүп турат: {amount}',
    'tmon.payAsked': 'Суралган күн: {day}',
    'tmon.formOff': 'Төлөм суроо өчүрүлгөн.',
    'tmon.formOffBody':
      'Төлөмдөр күйгүзүлмөйүнчө бул жердеги форма убадаларды гана чогултмак, ошондуктан форма жок.',
    'tmon.formNothing': 'Азыр эч нерсе суроого болбойт.',
    'tmon.formCurrency': 'Валюта',
    'tmon.formEstimate':
      'Сумма — болжол. Сурам күтүп турганда артка кайтарылган киреше андан чыгып калат, ошондуктан төлөнө турган сумма — каржы бөлүмү аны жөнөткөн күнү эсеп китеби боюнча карыз болгон сумма.',
    'tmon.formWhere': 'Акча кайда барышы керек?',
    'tmon.formWhereHint':
      'Мобилдик акча номери, банк эсеби же аны жөнөтүү үчүн адамга керек боло турган кандай болбосун маалымат. Муну каржы кызматкерлери окушат.',
    'tmon.formTax':
      'Бул кирешени декларациялоо мен жашаган өлкөдө өз жоопкерчилигим экенин жана платформа мен үчүн салык кармабай турганын түшүнөм.',
    'tmon.formSubmit': 'Төлөм сураңыз',
    'tmon.working': 'Иштеп жатат…',
    'tmon.cancel': 'Сурамды жокко чыгарыңыз',
    'tmon.nRequested':
      'Суралды. Эч кандай акча которулган жок. Каржы бөлүмү сурамды кезектен көрөт, ал эми сумма — төлөнгөн учурда эсеп китеби боюнча карыз болгон сумма.',
    'tmon.nCancelled':
      'Жокко чыгарылды. Эч кандай акча которулган эмес болчу, ошондуктан эч нерсе артка кайтарылбайт жана кирешелер дагы эле сизге тиешелүү.',
    'tmon.eSignedOut': 'Адегенде кайра кириңиз.',
    'tmon.eOff': 'Төлөмдөр азырынча күйгүзүлө элек. Эч нерсе суралган жок.',
    'tmon.eCurrency': 'Төлөм алгыңыз келген валютаны тандаңыз.',
    'tmon.eDestination':
      'Акча кайда барышы керектигин кеминде {min} жана эң көп {max} белги менен жазыңыз.',
    'tmon.eAcknowledge':
      'Адегенде бул кирешени декларациялоо өз жоопкерчилигиңиз экенин ырастаңыз.',
    'tmon.eNothing':
      'Ал валютада азырынча төлөнө турган эч нерсе жок. Акча кайтаруу үчүн кармап туруудагы же буга чейин төлөнгөн киреше эсепке алынбайт.',
    'tmon.eWaiting': 'Ал валютадагы сурам күтүп турат. Кайра суроодон мурда аны жокко чыгарыңыз.',
    'tmon.eGone': 'Ал сурам эми жок. Баракты кайра жүктөңүз.',
    'tmon.eNotYours': 'Ал сурам сиздики эмес. Эч нерсе өзгөргөн жок.',
    'tmon.eTooLate':
      'Ал сурам эми күтүп турган жок, ошондуктан аны бул жерде жокко чыгарууга болбойт. Анын кайсы жерде турганын көрүү үчүн баракты кайра жүктөңүз.',
    'tmon.eRefused': 'Бул жазылган жок. Эч нерсе өзгөргөн жок.',
    'tmon.eUnsure':
      'Мунун жазылганын же жазылбаганын эч ким айта албайт. Баракты кайра жүктөп, экинчи жолу жасаардан мурда сурамдарыңызды караңыз.',
    'tmon.reqTitle': 'Сурамдарыңыз',
    'tmon.reqUnread':
      'Сурамдарыңызды азыр окуу мүмкүн болгон жок, ошондуктан бири да көрсөтүлгөн жок. Баракты кайра жүктөңүз.',
    'tmon.reqNone': 'Азырынча эч кандай төлөм сурала элек.',
    'tmon.reqTo': 'Жөнөтүлө турган жер: {destination}',
    'tmon.reqCount': 'Ичиндеги кирешелер: {count}',
    'tmon.reqReference': 'Ушул шилтеме номери менен жөнөтүлгөн: {reference}',
    'tmon.reqPaidOn': 'Төлөнгөн күн: {day}',
    'tmon.reqCancelledOn': 'Жокко чыгарылган күн: {day}',
    'tmon.reqWhy': 'Каржы бөлүмү жазганы: {reason}',
    'tmon.psScheduled': 'Каржы бөлүмүн күтүп турат',
    'tmon.psProcessing': 'Жөнөтүлүүдө',
    'tmon.psFailed': 'Ишке ашкан жок',
    'tmon.psCancelled': 'Жокко чыгарылган',
    'tmon.payFoot':
      'Бул жердеги сандар — жазылган киреше. Сурамдардын кезегин каржы кызматкерлери карайт.',
  },
  tk: {
    'tmon.eyebrow': 'Okatmak',
    'tmon.back': 'Okatmaga dolanmak',
    'tmon.apply': 'Sapak bermek üçin ýüz tut',
    'tmon.notTeacher':
      'Siziň adyňyza hiç hili girdeji ýazylmandyr we siz bu ýerde sapak bermeýärsiňiz. Sapak bermek isleýän adam ilki ýüz tutýar.',
    'tmon.amountUnread': 'okap bolmadyk mukdar',
    'tmon.latest': 'Bu ýerde diňe iň täzeleri görkezilýär: {count}',
    'tmon.paid': 'Tölenen',
    'tmon.stOther': 'Bu sahypanyň sözi ýok ýagdaý',
    'tmon.ask': 'Töleg soramak',
    'tmon.earnTitle': 'Gazanan girdejiňiz',
    'tmon.earnLede':
      'Kursuňyzyň her bir tölenen satuwy siziň paýyňyzy şol gün hereket eden möçber boýunça ýazýar. Möçber her ýazgyda ýazylan, şonuň üçin soňraky üýtgeşme geçen satuwyň bahasyny üýtgedip bilmeýär.',
    'tmon.earnRate': 'Şu günki möçber: {percent}',
    'tmon.earnUnread':
      'Gazanan girdejiňizi häzir okap bolmady, şonuň üçin hiç hili san görkezilmeýär. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tmon.earnOffLead': 'Entek hiç zat tölenmedi we bu sahypa size töläp bilmeýär.',
    'tmon.earnOffBody':
      'Bular platformanyň gazanylan diýip ýazan mukdarlarydyr. Pul ibermek üçin töleg üpjün ediji, iberiljek ýer we salgyt tertibi gerek, olaryň hiç biri entek ýok, şonuň üçin çykaryp aljak galyndy hem ýok.',
    'tmon.earnNone': 'Entek hiç hili satuw ýazylmady.',
    'tmon.earnOwed': 'Gazanylan we yzyna öwrülmedik: {amount}',
    'tmon.earnSales': 'Hasaba alnan satuwlar: {count}',
    'tmon.earnGross': 'Munuň gelip çykan kurs satuwlary: {amount}',
    'tmon.earnReversed': 'Pul gaýtarmalar sebäpli yzyna öwrülen: {amount}',
    'tmon.earnPaid': 'Size tölenen: {amount}',
    'tmon.earnNoSum':
      'Walýutalar hiç haçan biri-birine goşulmaýar. Iki bazar iki walýutada töleýär we birleşdirilen san hiç kimiň ýazmadyk alyş-çalyş kursy bolardy.',
    'tmon.earnBehind': 'Onuň arkasyndaky satuwlar',
    'tmon.earnASale': 'Kurs satuwy',
    'tmon.earnSale': 'Satuw: {amount}',
    'tmon.earnShare': 'Siziň paýyňyz: {percent}',
    'tmon.earnYours': 'Size: {amount}',
    'tmon.esAccrued': 'Gazanylan',
    'tmon.esPayable': 'Tölemäge taýýar',
    'tmon.esReversed': 'Pul gaýtarma sebäpli yzyna öwrülen',
    'tmon.earnToPayouts':
      'Pul gaýtarylmak üçin saklawdan näme çykandygy we öňki her haýyşyň nirede durandygy.',
    'tmon.payTitle': 'Töleg almak',
    'tmon.payLede':
      'Kurslaryňyzyň gazanan puluny soraň we öňki her haýyşyň näme bolandygyny görüň. Girdeji soralmazdan öň garaşýar, şeýdip pul gaýtarma ilki bolup biler. Tölenýän mukdar haýyşdaky çak däl-de, iberilen güni hasap kitaby boýunça bergi bolan mukdardyr.',
    'tmon.payHold': 'Girdejiniň garaşýan günleri: {count}',
    'tmon.payOffLead':
      'Bu platformadan şu wagta çenli hiç haçan pul iberilmedi we bu sahypa pul iberip bilmeýär.',
    'tmon.payOffBody':
      'Haýyş, nobat we saklaw işleýär. Töleg üpjün ediji, her mugallyma nirä tölenýändigi baradaky maglumat we her ýurt üçin salgyt tertibi entek ýok. Olar bolanda eýesi tölegleri açar we bu ýerde forma açylar.',
    'tmon.payOptionsUnread':
      'Nämäni sorap bolýandygyny häzir okap bolmady, şonuň üçin hiç hili san görkezilmeýär we hiç zat sorap bolmaýar. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tmon.payNone': 'Entek hiç hili girdeji ýazylmady.',
    'tmon.payToEarnings': 'Girdeji hasabaty',
    'tmon.payToEarningsWhat': 'Bu sanlaryň arkasyndaky satuwlar.',
    'tmon.payable': 'Nämäni töläp bolýar',
    'tmon.payNow': 'Häzir sorap bolýar: {amount}',
    'tmon.payNowCount': 'Pul gaýtarylmak üçin saklawdan çykan girdejiler: {count}',
    'tmon.payHeld': 'Entek pul gaýtarylmak üçin saklawda: {amount}',
    'tmon.payHeldCount': 'Entek saklanýan girdejiler: {count}',
    'tmon.payNext': 'Indikisiniň saklawdan çykjak güni: {day}',
    'tmon.payOpen': 'Eýýäm soralan we garaşýar: {amount}',
    'tmon.payAsked': 'Soralan güni: {day}',
    'tmon.formOff': 'Töleg soramak öçürilen.',
    'tmon.formOffBody':
      'Tölegler açylýança bu ýerdäki forma diňe wadalary ýygnardy, şonuň üçin forma ýok.',
    'tmon.formNothing': 'Häzir hiç zat sorap bolmaýar.',
    'tmon.formCurrency': 'Walýuta',
    'tmon.formEstimate':
      'Mukdar çak edilýän sandyr. Haýyş garaşýarka yzyna öwrülen girdeji ondan çykýar, şonuň üçin tölenýän mukdar maliýe bölüminiň ony iberen güni hasap kitaby boýunça bergi bolan mukdardyr.',
    'tmon.formWhere': 'Pul nirä gitmeli?',
    'tmon.formWhereHint':
      'Mobil pul belgisi, bank hasaby ýa-da ony ibermek üçin bir adama gerek boljak islendik maglumat. Muny maliýe işgärleri okaýar.',
    'tmon.formTax':
      'Bu girdejini yglan etmegiň ýaşaýan ýurdumda öz jogapkärçiligimdigine we platformanyň meniň üçin salgyt tutmaýandygyna düşünýärin.',
    'tmon.formSubmit': 'Töleg soraň',
    'tmon.working': 'Işlenýär…',
    'tmon.cancel': 'Haýyşy ýatyryň',
    'tmon.nRequested':
      'Soraldy. Hiç hili pul hereket etmedi. Maliýe bölümi haýyşy nobatda görýär we mukdar tölenýän wagty hasap kitaby boýunça bergi bolan mukdardyr.',
    'tmon.nCancelled':
      'Ýatyryldy. Hiç hili pul hereket etmändi, şonuň üçin hiç zat yzyna öwrülmeýär we girdejiler henizem size degişlidir.',
    'tmon.eSignedOut': 'Ilki täzeden giriň.',
    'tmon.eOff': 'Tölegler entek açylmady. Hiç zat soralmady.',
    'tmon.eCurrency': 'Töleg almak isleýän walýutaňyzy saýlaň.',
    'tmon.eDestination':
      'Puluň nirä gitmelidigini azyndan {min} we iň köp {max} nyşan bilen ýazyň.',
    'tmon.eAcknowledge': 'Ilki bu girdejini yglan etmegiň öz jogapkärçiligiňizdigini tassyklaň.',
    'tmon.eNothing':
      'Şol walýutada entek tölenip biljek zat ýok. Pul gaýtarylmak üçin saklawdaky ýa-da eýýäm tölenen girdeji hasaba alynmaýar.',
    'tmon.eWaiting': 'Şol walýutadaky haýyş eýýäm garaşýar. Täzeden soramazdan öň ony ýatyryň.',
    'tmon.eGone': 'Şol haýyş indi ýok. Sahypany täzeden ýükläň.',
    'tmon.eNotYours': 'Şol haýyş siziňki däl. Hiç zat üýtgemedi.',
    'tmon.eTooLate':
      'Şol haýyş indi garaşmaýar, şonuň üçin ony bu ýerde ýatyryp bolmaýar. Onuň nirede durandygyny görmek üçin sahypany täzeden ýükläň.',
    'tmon.eRefused': 'Bu ýazylmady. Hiç zat üýtgemedi.',
    'tmon.eUnsure':
      'Munuň ýazylandygyny ýa-da ýazylmandygyny hiç kim aýdyp bilmez. Sahypany täzeden ýükläň we ikinji gezek etmezden öň haýyşlaryňyza serediň.',
    'tmon.reqTitle': 'Haýyşlaryňyz',
    'tmon.reqUnread':
      'Haýyşlaryňyzy häzir okap bolmady, şonuň üçin hiç biri görkezilmeýär. Sahypany täzeden ýükläň.',
    'tmon.reqNone': 'Entek hiç hili töleg soralmady.',
    'tmon.reqTo': 'Iberiljek ýeri: {destination}',
    'tmon.reqCount': 'Içindäki girdejiler: {count}',
    'tmon.reqReference': 'Şu salgylanma belgisi bilen iberildi: {reference}',
    'tmon.reqPaidOn': 'Tölenen güni: {day}',
    'tmon.reqCancelledOn': 'Ýatyrylan güni: {day}',
    'tmon.reqWhy': 'Maliýe bölüminiň ýazany: {reason}',
    'tmon.psScheduled': 'Maliýe bölümine garaşýar',
    'tmon.psProcessing': 'Iberilýär',
    'tmon.psFailed': 'Amala aşmady',
    'tmon.psCancelled': 'Ýatyrylan',
    'tmon.payFoot':
      'Bu ýerdäki sanlar ýazylan girdejidir. Haýyşlar nobatyna maliýe işgärleri seredýär.',
  },
  ta: {
    'tmon.eyebrow': 'கற்பித்தல்',
    'tmon.back': 'கற்பித்தலுக்குத் திரும்புக',
    'tmon.apply': 'கற்பிக்க விண்ணப்பிக்க',
    'tmon.notTeacher':
      'உங்கள் பெயரில் எந்த வருவாயும் பதிவாகவில்லை, நீங்கள் இங்கே கற்பிக்கவும் இல்லை. கற்பிக்க விரும்புபவர் முதலில் விண்ணப்பிக்கிறார்.',
    'tmon.amountUnread': 'படிக்க முடியாத ஒரு தொகை',
    'tmon.latest': 'இங்கே மிகச் சமீபத்தியவை மட்டுமே பட்டியலிடப்பட்டுள்ளன: {count}',
    'tmon.paid': 'செலுத்தப்பட்டது',
    'tmon.stOther': 'இந்தப் பக்கத்திடம் சொல் இல்லாத ஒரு நிலை',
    'tmon.ask': 'பணம் செலுத்தக் கேளுங்கள்',
    'tmon.earnTitle': 'நீங்கள் ஈட்டியது',
    'tmon.earnLede':
      'உங்கள் பாடநெறியின் ஒவ்வொரு பணம் செலுத்தப்பட்ட விற்பனையும், அன்று நடைமுறையில் இருந்த விகிதத்தில் உங்கள் பங்கைப் பதிவு செய்கிறது. விகிதம் ஒவ்வொரு பதிவிலும் எழுதப்பட்டுள்ளது, எனவே பிந்தைய மாற்றம் கடந்த விற்பனையின் மதிப்பை மாற்ற முடியாது.',
    'tmon.earnRate': 'இன்றைய விகிதம்: {percent}',
    'tmon.earnUnread':
      'நீங்கள் ஈட்டியதை இப்போது படிக்க முடியவில்லை, எனவே எந்த எண்ணும் காட்டப்படவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tmon.earnOffLead':
      'இன்னும் எதுவும் செலுத்தப்படவில்லை, இந்தப் பக்கத்தால் உங்களுக்குப் பணம் செலுத்த முடியாது.',
    'tmon.earnOffBody':
      'இவை தளம் ஈட்டப்பட்டதாகப் பதிவு செய்த தொகைகள். பணம் அனுப்ப ஒரு கட்டண சேவை வழங்குநர், அனுப்ப வேண்டிய இடம், வரி நடைமுறை ஆகியவை தேவை; அவற்றில் எதுவும் இன்னும் இல்லை, எனவே எடுக்கக்கூடிய இருப்புத் தொகை இல்லை.',
    'tmon.earnNone': 'இன்னும் எந்த விற்பனையும் பதிவாகவில்லை.',
    'tmon.earnOwed': 'ஈட்டப்பட்டு திருப்பப்படாதது: {amount}',
    'tmon.earnSales': 'கணக்கிடப்பட்ட விற்பனைகள்: {count}',
    'tmon.earnGross': 'இது வந்த பாடநெறி விற்பனைகள்: {amount}',
    'tmon.earnReversed': 'பணத்திருப்புகளால் திருப்பப்பட்டது: {amount}',
    'tmon.earnPaid': 'உங்களுக்குச் செலுத்தப்பட்டது: {amount}',
    'tmon.earnNoSum':
      'நாணயங்கள் ஒருபோதும் ஒன்றாகக் கூட்டப்படுவதில்லை. இரண்டு சந்தைகள் இரண்டு நாணயங்களில் செலுத்துகின்றன; ஒன்றிணைந்த எண் என்பது யாரும் பதிவு செய்யாத மாற்று விகிதமாக இருக்கும்.',
    'tmon.earnBehind': 'அதன் பின்னாலுள்ள விற்பனைகள்',
    'tmon.earnASale': 'ஒரு பாடநெறி விற்பனை',
    'tmon.earnSale': 'விற்பனை: {amount}',
    'tmon.earnShare': 'உங்கள் பங்கு: {percent}',
    'tmon.earnYours': 'உங்களுக்கு: {amount}',
    'tmon.esAccrued': 'ஈட்டப்பட்டது',
    'tmon.esPayable': 'செலுத்தத் தயார்',
    'tmon.esReversed': 'பணத்திருப்பால் திருப்பப்பட்டது',
    'tmon.earnToPayouts':
      'பணத்திருப்புக்கான நிறுத்திவைப்பிலிருந்து எது வெளிவந்துள்ளது, முந்தைய ஒவ்வொரு கோரிக்கையும் எங்கே நிற்கிறது.',
    'tmon.payTitle': 'பணம் பெறுதல்',
    'tmon.payLede':
      'உங்கள் பாடநெறிகள் ஈட்டிய பணத்தைக் கேளுங்கள்; முந்தைய ஒவ்வொரு கோரிக்கைக்கும் என்ன ஆனது என்று பாருங்கள். ஒரு வருவாய் கேட்கப்படுவதற்கு முன் காத்திருக்கிறது; அதனால் பணத்திருப்பு முதலில் நடக்க முடியும். செலுத்தப்படுவது அனுப்பப்படும் நாளில் பேரேட்டின்படி செலுத்த வேண்டிய தொகை, கோரிக்கையிலுள்ள மதிப்பீடு அல்ல.',
    'tmon.payHold': 'ஒரு வருவாய் காத்திருக்கும் நாட்கள்: {count}',
    'tmon.payOffLead':
      'இந்தத் தளத்திலிருந்து இதுவரை எந்தப் பணமும் அனுப்பப்படவில்லை, இந்தப் பக்கத்தால் எதையும் அனுப்ப முடியாது.',
    'tmon.payOffBody':
      'கோரிக்கை, வரிசை, நிறுத்திவைப்பு ஆகியவை செயல்படுகின்றன. கட்டண சேவை வழங்குநர், ஒவ்வொரு ஆசிரியருக்கும் எங்கே செலுத்தப்படும் என்ற விவரங்கள், ஒவ்வொரு நாட்டுக்குமான வரி நடைமுறை ஆகியவை இன்னும் இல்லை. அவை வந்ததும் உரிமையாளர் பணம் செலுத்தல்களை இயக்குவார்; இங்கே படிவம் திறக்கும்.',
    'tmon.payOptionsUnread':
      'எதைக் கேட்கலாம் என்பதை இப்போது படிக்க முடியவில்லை, எனவே எந்த எண்ணும் காட்டப்படவில்லை, எதையும் கேட்க முடியாது. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tmon.payNone': 'இன்னும் எந்த வருவாயும் பதிவாகவில்லை.',
    'tmon.payToEarnings': 'வருவாய் அறிக்கை',
    'tmon.payToEarningsWhat': 'இந்த எண்களின் பின்னாலுள்ள விற்பனைகள்.',
    'tmon.payable': 'எது செலுத்தப்படலாம்',
    'tmon.payNow': 'இப்போது கேட்கலாம்: {amount}',
    'tmon.payNowCount': 'பணத்திருப்புக்கான நிறுத்திவைப்பிலிருந்து வெளிவந்த வருவாய்கள்: {count}',
    'tmon.payHeld': 'இன்னும் பணத்திருப்புக்கான நிறுத்திவைப்பில் உள்ளது: {amount}',
    'tmon.payHeldCount': 'இன்னும் நிறுத்திவைக்கப்பட்டுள்ள வருவாய்கள்: {count}',
    'tmon.payNext': 'அடுத்தது நிறுத்திவைப்பிலிருந்து வெளிவரும் நாள்: {day}',
    'tmon.payOpen': 'ஏற்கெனவே கேட்கப்பட்டு காத்திருக்கிறது: {amount}',
    'tmon.payAsked': 'கேட்கப்பட்ட நாள்: {day}',
    'tmon.formOff': 'பணம் செலுத்தக் கேட்பது அணைக்கப்பட்டுள்ளது.',
    'tmon.formOffBody':
      'பணம் செலுத்தல்கள் இயக்கப்படும் வரை, இங்குள்ள படிவம் வாக்குறுதிகளை மட்டுமே சேகரிக்கும், எனவே படிவம் இல்லை.',
    'tmon.formNothing': 'இப்போது எதையும் கேட்க முடியாது.',
    'tmon.formCurrency': 'நாணயம்',
    'tmon.formEstimate':
      'தொகை ஒரு மதிப்பீடு. கோரிக்கை காத்திருக்கும்போது திருப்பப்படும் வருவாய் அதிலிருந்து நீங்கிவிடும்; எனவே செலுத்தப்படுவது நிதிப் பிரிவு அதை அனுப்பும் நாளில் பேரேட்டின்படி செலுத்த வேண்டிய தொகை.',
    'tmon.formWhere': 'பணம் எங்கே செல்ல வேண்டும்?',
    'tmon.formWhereHint':
      'ஒரு மொபைல் பண எண், ஒரு வங்கிக் கணக்கு, அல்லது அதை அனுப்ப ஒருவருக்குத் தேவைப்படும் எதுவும். இதை நிதிப் பணியாளர்கள் படிக்கிறார்கள்.',
    'tmon.formTax':
      'நான் வசிக்கும் நாட்டில் இந்த வருமானத்தை அறிவிப்பது என் சொந்தப் பொறுப்பு என்பதையும், தளம் எனக்காக வரி பிடித்தம் செய்யவில்லை என்பதையும் புரிந்துகொள்கிறேன்.',
    'tmon.formSubmit': 'பணம் செலுத்தக் கோருங்கள்',
    'tmon.working': 'செயல்படுகிறது…',
    'tmon.cancel': 'கோரிக்கையை ரத்து செய்யுங்கள்',
    'tmon.nRequested':
      'கோரப்பட்டது. எந்தப் பணமும் நகரவில்லை. நிதிப் பிரிவு கோரிக்கையை வரிசையில் பார்க்கிறது; தொகை என்பது செலுத்தப்படும்போது பேரேட்டின்படி செலுத்த வேண்டியது.',
    'tmon.nCancelled':
      'ரத்து செய்யப்பட்டது. எந்தப் பணமும் நகர்ந்திருக்கவில்லை, எனவே எதுவும் திருப்பப்படவில்லை; வருவாய்கள் இன்னும் உங்களுக்குச் சேர வேண்டியவை.',
    'tmon.eSignedOut': 'முதலில் மீண்டும் உள்நுழையுங்கள்.',
    'tmon.eOff': 'பணம் செலுத்தல்கள் இன்னும் இயக்கப்படவில்லை. எதுவும் கோரப்படவில்லை.',
    'tmon.eCurrency': 'பணம் பெற விரும்பும் நாணயத்தைத் தேர்ந்தெடுங்கள்.',
    'tmon.eDestination':
      'பணம் எங்கே செல்ல வேண்டும் என்பதைக் குறைந்தது {min}, அதிகபட்சம் {max} எழுத்துகளில் எழுதுங்கள்.',
    'tmon.eAcknowledge':
      'இந்த வருமானத்தை அறிவிப்பது உங்கள் சொந்தப் பொறுப்பு என்பதை முதலில் உறுதிப்படுத்துங்கள்.',
    'tmon.eNothing':
      'அந்த நாணயத்தில் செலுத்தக்கூடியது இன்னும் எதுவும் இல்லை. பணத்திருப்புக்கான நிறுத்திவைப்பில் உள்ள அல்லது ஏற்கெனவே செலுத்தப்பட்ட வருவாய் கணக்கில் வராது.',
    'tmon.eWaiting':
      'அந்த நாணயத்தில் ஒரு கோரிக்கை ஏற்கெனவே காத்திருக்கிறது. மீண்டும் கேட்கும் முன் அதை ரத்து செய்யுங்கள்.',
    'tmon.eGone': 'அந்தக் கோரிக்கை இப்போது இல்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tmon.eNotYours': 'அந்தக் கோரிக்கை உங்களுடையது அல்ல. எதுவும் மாற்றப்படவில்லை.',
    'tmon.eTooLate':
      'அந்தக் கோரிக்கை இனி காத்திருக்கவில்லை, எனவே அதை இங்கே ரத்து செய்ய முடியாது. அது எங்கே நிற்கிறது என்று பார்க்க பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tmon.eRefused': 'அது பதிவாகவில்லை. எதுவும் மாற்றப்படவில்லை.',
    'tmon.eUnsure':
      'அது பதிவானதா என்று யாராலும் சொல்ல முடியாது. பக்கத்தை மீண்டும் ஏற்றி, இரண்டாவது முறை செய்யும் முன் உங்கள் கோரிக்கைகளைப் பாருங்கள்.',
    'tmon.reqTitle': 'உங்கள் கோரிக்கைகள்',
    'tmon.reqUnread':
      'உங்கள் கோரிக்கைகளை இப்போது படிக்க முடியவில்லை, எனவே எதுவும் பட்டியலிடப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tmon.reqNone': 'இன்னும் எந்தப் பணம் செலுத்தலும் கோரப்படவில்லை.',
    'tmon.reqTo': 'அனுப்ப வேண்டிய இடம்: {destination}',
    'tmon.reqCount': 'இதிலுள்ள வருவாய்கள்: {count}',
    'tmon.reqReference': 'இந்தக் குறிப்பு எண்ணின் கீழ் அனுப்பப்பட்டது: {reference}',
    'tmon.reqPaidOn': 'செலுத்தப்பட்ட நாள்: {day}',
    'tmon.reqCancelledOn': 'ரத்து செய்யப்பட்ட நாள்: {day}',
    'tmon.reqWhy': 'நிதிப் பிரிவு எழுதியது: {reason}',
    'tmon.psScheduled': 'நிதிப் பிரிவுக்காகக் காத்திருக்கிறது',
    'tmon.psProcessing': 'அனுப்பப்படுகிறது',
    'tmon.psFailed': 'நிறைவேறவில்லை',
    'tmon.psCancelled': 'ரத்து செய்யப்பட்டது',
    'tmon.payFoot':
      'இங்குள்ள எண்கள் பதிவான வருவாய்கள். கோரிக்கைகளின் வரிசையை நிதிப் பணியாளர்கள் கையாளுகிறார்கள்.',
  },
  ne: {
    'tmon.eyebrow': 'शिक्षण',
    'tmon.back': 'शिक्षणमा फर्कनुहोस्',
    'tmon.apply': 'पढाउन आवेदन दिनुहोस्',
    'tmon.notTeacher':
      'तपाईंको नाममा कुनै आम्दानी अभिलेख गरिएको छैन, र तपाईं यहाँ पढाउनुहुन्न। पढाउन चाहनेले पहिले आवेदन दिन्छ।',
    'tmon.amountUnread': 'पढ्न नसकिएको रकम',
    'tmon.latest': 'यहाँ सबैभन्दा नयाँ मात्र सूचीमा छन्: {count}',
    'tmon.paid': 'भुक्तानी भएको',
    'tmon.stOther': 'यो पृष्ठसँग शब्द नभएको अवस्था',
    'tmon.ask': 'भुक्तानी माग्नुहोस्',
    'tmon.earnTitle': 'तपाईंले कमाएको',
    'tmon.earnLede':
      'तपाईंको कोर्सको हरेक भुक्तानी भएको बिक्रीले त्यस दिन लागू रहेको दरमा तपाईंको हिस्सा अभिलेख गर्छ। दर हरेक प्रविष्टिमा लेखिएको छ, त्यसैले पछिको परिवर्तनले अघिको बिक्रीको मूल्य बदल्न सक्दैन।',
    'tmon.earnRate': 'आजको दर: {percent}',
    'tmon.earnUnread':
      'तपाईंले कमाएको अहिले पढ्न सकिएन, त्यसैले कुनै अङ्क देखाइएको छैन। केही पनि परिवर्तन भएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tmon.earnOffLead':
      'अझै केही पनि भुक्तानी गरिएको छैन, र यो पृष्ठले तपाईंलाई भुक्तानी गर्न सक्दैन।',
    'tmon.earnOffBody':
      'यी प्लेटफर्मले कमाइएको भनी अभिलेख गरेका रकम हुन्। पैसा पठाउन भुक्तानी प्रदायक, पठाउने ठाउँ र करको व्यवस्था चाहिन्छ, र तीमध्ये कुनै पनि अझै छैन, त्यसैले झिक्न मिल्ने मौज्दात छैन।',
    'tmon.earnNone': 'अझै कुनै बिक्री अभिलेख गरिएको छैन।',
    'tmon.earnOwed': 'कमाइएको र उल्ट्याइएको छैन: {amount}',
    'tmon.earnSales': 'गनिएका बिक्री: {count}',
    'tmon.earnGross': 'यो आएको कोर्स बिक्री: {amount}',
    'tmon.earnReversed': 'रकम फिर्ताले उल्ट्याइएको: {amount}',
    'tmon.earnPaid': 'तपाईंलाई भुक्तानी गरिएको: {amount}',
    'tmon.earnNoSum':
      'मुद्राहरू कहिल्यै एकसाथ जोडिँदैनन्। दुई बजारले दुई मुद्रामा भुक्तानी गर्छन्, र जोडिएको अङ्क कसैले अभिलेख नगरेको विनिमय दर हुने थियो।',
    'tmon.earnBehind': 'यसका पछाडिका बिक्रीहरू',
    'tmon.earnASale': 'एउटा कोर्स बिक्री',
    'tmon.earnSale': 'बिक्री: {amount}',
    'tmon.earnShare': 'तपाईंको हिस्सा: {percent}',
    'tmon.earnYours': 'तपाईंका लागि: {amount}',
    'tmon.esAccrued': 'कमाइएको',
    'tmon.esPayable': 'भुक्तानीका लागि तयार',
    'tmon.esReversed': 'रकम फिर्ताले उल्ट्याइएको',
    'tmon.earnToPayouts':
      'रकम फिर्ताका लागि रोक्काबाट के बाहिर आएको छ, र अघिल्लो हरेक अनुरोध कहाँ पुगेको छ।',
    'tmon.payTitle': 'भुक्तानी पाउने',
    'tmon.payLede':
      'तपाईंका कोर्सहरूले कमाएको पैसा माग्नुहोस्, र अघिल्लो हरेक अनुरोधको के भयो हेर्नुहोस्। कुनै आम्दानी माग्न सकिनुअघि पर्खन्छ, ताकि रकम फिर्ता पहिले हुन सकोस्। भुक्तानी गरिने भनेको पठाइने दिन खाताबहीअनुसार तिर्न बाँकी रकम हो, अनुरोधमा लेखिएको अनुमान होइन।',
    'tmon.payHold': 'आम्दानीले पर्खने दिन: {count}',
    'tmon.payOffLead':
      'यो प्लेटफर्मबाट अहिलेसम्म कहिल्यै पैसा पठाइएको छैन, र यो पृष्ठले पैसा पठाउन सक्दैन।',
    'tmon.payOffBody':
      'अनुरोध, लाम र रोक्काले काम गर्छन्। भुक्तानी प्रदायक, हरेक शिक्षकलाई कहाँ भुक्तानी गरिन्छ भन्ने विवरण र हरेक देशका लागि करको व्यवस्था अझै छैनन्। ती भएपछि मालिकले भुक्तानी खोल्नुहुन्छ र यहाँ फारम खुल्छ।',
    'tmon.payOptionsUnread':
      'के माग्न सकिन्छ भन्ने अहिले पढ्न सकिएन, त्यसैले कुनै अङ्क देखाइएको छैन र केही पनि माग्न सकिँदैन। केही पनि परिवर्तन भएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tmon.payNone': 'अझै कुनै आम्दानी अभिलेख गरिएको छैन।',
    'tmon.payToEarnings': 'आम्दानीको विवरण',
    'tmon.payToEarningsWhat': 'यी अङ्कका पछाडिका बिक्रीहरू।',
    'tmon.payable': 'के भुक्तानी गर्न सकिन्छ',
    'tmon.payNow': 'अहिले माग्न सकिन्छ: {amount}',
    'tmon.payNowCount': 'रकम फिर्ताका लागि रोक्काबाट बाहिर आएका आम्दानी: {count}',
    'tmon.payHeld': 'अझै रकम फिर्ताका लागि रोक्काभित्र: {amount}',
    'tmon.payHeldCount': 'अझै रोकिएका आम्दानी: {count}',
    'tmon.payNext': 'अर्को रोक्काबाट बाहिर आउने दिन: {day}',
    'tmon.payOpen': 'पहिले नै मागिएको, र पर्खिरहेको: {amount}',
    'tmon.payAsked': 'मागिएको दिन: {day}',
    'tmon.formOff': 'भुक्तानी माग्ने काम बन्द छ।',
    'tmon.formOffBody':
      'भुक्तानी नखुलेसम्म यहाँको फारमले वाचा मात्र जम्मा गर्ने थियो, त्यसैले फारम छैन।',
    'tmon.formNothing': 'अहिले केही पनि माग्न सकिँदैन।',
    'tmon.formCurrency': 'मुद्रा',
    'tmon.formEstimate':
      'रकम एउटा अनुमान हो। अनुरोध पर्खिरहेका बेला उल्ट्याइएको आम्दानी त्यसबाट हट्छ, त्यसैले भुक्तानी गरिने भनेको वित्त शाखाले पठाउने दिन खाताबहीअनुसार तिर्न बाँकी रकम हो।',
    'tmon.formWhere': 'पैसा कहाँ जानुपर्छ?',
    'tmon.formWhereHint':
      'मोबाइल मनी नम्बर, बैंक खाता, वा त्यो पठाउन कुनै व्यक्तिलाई चाहिने जे पनि। यो वित्त कर्मचारीले पढ्नुहुन्छ।',
    'tmon.formTax':
      'म बुझ्छु कि म बस्ने देशमा यो आयको घोषणा गर्नु मेरो आफ्नै जिम्मेवारी हो, र प्लेटफर्मले मेरा लागि कर कट्टी गरिरहेको छैन।',
    'tmon.formSubmit': 'भुक्तानी अनुरोध गर्नुहोस्',
    'tmon.working': 'काम भइरहेको छ…',
    'tmon.cancel': 'अनुरोध रद्द गर्नुहोस्',
    'tmon.nRequested':
      'अनुरोध गरियो। कुनै पैसा सरेको छैन। वित्त शाखाले अनुरोध लाममा देख्छ, र रकम भनेको भुक्तानी हुँदा खाताबहीअनुसार तिर्न बाँकी रकम हो।',
    'tmon.nCancelled':
      'रद्द गरियो। कुनै पैसा सरेको थिएन, त्यसैले केही पनि उल्ट्याइँदैन, र आम्दानी अझै तपाईंलाई तिर्न बाँकी छ।',
    'tmon.eSignedOut': 'पहिले फेरि साइन इन गर्नुहोस्।',
    'tmon.eOff': 'भुक्तानी अझै खोलिएको छैन। केही पनि मागिएन।',
    'tmon.eCurrency': 'भुक्तानी पाउन चाहेको मुद्रा छान्नुहोस्।',
    'tmon.eDestination': 'पैसा कहाँ जानुपर्छ लेख्नुहोस्, कम्तीमा {min} र बढीमा {max} अक्षरमा।',
    'tmon.eAcknowledge':
      'यो आयको घोषणा गर्नु तपाईंको आफ्नै जिम्मेवारी हो भनी पहिले पुष्टि गर्नुहोस्।',
    'tmon.eNothing':
      'त्यो मुद्रामा अझै भुक्तानी गर्न मिल्ने केही छैन। रकम फिर्ताका लागि रोक्काभित्र रहेको वा पहिले नै भुक्तानी भइसकेको आम्दानी गनिँदैन।',
    'tmon.eWaiting':
      'त्यो मुद्रामा एउटा अनुरोध पहिले नै पर्खिरहेको छ। फेरि माग्नुअघि त्यसलाई रद्द गर्नुहोस्।',
    'tmon.eGone': 'त्यो अनुरोध अब छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tmon.eNotYours': 'त्यो अनुरोध तपाईंको होइन। केही पनि परिवर्तन भएन।',
    'tmon.eTooLate':
      'त्यो अनुरोध अब पर्खिरहेको छैन, त्यसैले यहाँ रद्द गर्न सकिँदैन। त्यो कहाँ पुगेको छ हेर्न पृष्ठ फेरि लोड गर्नुहोस्।',
    'tmon.eRefused': 'त्यो अभिलेख भएन। केही फेरिएन।',
    'tmon.eUnsure':
      'त्यो अभिलेख भयो कि भएन कसैले भन्न सक्दैन। पृष्ठ फेरि लोड गर्नुहोस् र दोस्रो पटक गर्नुअघि आफ्ना अनुरोध हेर्नुहोस्।',
    'tmon.reqTitle': 'तपाईंका अनुरोध',
    'tmon.reqUnread':
      'तपाईंका अनुरोध अहिले पढ्न सकिएन, त्यसैले कुनै पनि सूचीमा छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tmon.reqNone': 'अझै कुनै भुक्तानी मागिएको छैन।',
    'tmon.reqTo': 'पठाइने ठाउँ: {destination}',
    'tmon.reqCount': 'यसभित्रका आम्दानी: {count}',
    'tmon.reqReference': 'यो सन्दर्भ नम्बरमा पठाइएको: {reference}',
    'tmon.reqPaidOn': 'भुक्तानी भएको दिन: {day}',
    'tmon.reqCancelledOn': 'रद्द गरिएको दिन: {day}',
    'tmon.reqWhy': 'वित्त शाखाले लेखेको: {reason}',
    'tmon.psScheduled': 'वित्त शाखालाई पर्खिरहेको',
    'tmon.psProcessing': 'पठाइँदै छ',
    'tmon.psFailed': 'सम्पन्न भएन',
    'tmon.psCancelled': 'रद्द',
    'tmon.payFoot':
      'यहाँका अङ्क अभिलेख गरिएको आम्दानी हुन्। अनुरोधको लाम वित्त कर्मचारीले हेर्नुहुन्छ।',
  },
};
