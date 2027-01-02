import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * Finance's payout desk, `/admin/payouts`: what is owed to teachers in each
 * currency, the requests waiting with what the ledger owes on each today,
 * the three things finance can record about one (paid, did not go through,
 * cancelled), the requests that have finished, and the refund hold with the
 * form that changes it. Every refusal of one of those is said by name.
 *
 * Written on 2026-11-30, in the same twenty-seven languages as the teacher's
 * side of the same money (`tmon.ts`). **Written by the people who built the
 * site and read by no speaker.** The people who read this page move money
 * for other people, and several sentences say what they can rely on: that
 * nothing on the page sends money, that recording a payment records what
 * the ledger owes today and not what was asked for, that it cannot be
 * undone here and so is recorded only after the money has left, that a
 * teacher is told when a request is paid, fails or is cancelled, that the
 * hold applies to every earning not yet paid from the moment it is saved,
 * and what to do when nobody can say whether something was recorded. A
 * wrong one of those gets a payment recorded twice, or recorded before it
 * was sent. Nothing here enforces any of it: the database decides, whatever
 * the sentence says. `apay.payWarn`, `apay.less`, `apay.more` and
 * `apay.eUnsure` are the ones a speaker should read first.
 *
 * Twenty-seven of the ninety-three sentences say in English exactly what an
 * older sentence says (a state's name, "Cancel the request", the hold's
 * days, three of the refusals, the links at the foot), and are that
 * sentence's translation copied, so that the teacher and finance read one
 * word for one thing. The other sixty-six were written here, with the words
 * `tmon.ts` uses: its "earning", its "reversed" (never the word for a
 * refund), its "hold", its "ledger", its "finance". A "reference" is the
 * sender's own number for a payment, as `tmon.reqReference` says it. A
 * "notice" is said with each language's word for what the site sends a
 * person, as `footer.notifications` says it, except where an older page
 * already calls it something else.
 *
 * A sentence that ends in a figure, a date, a name or a list ends with it in
 * every language, so that no language needs the figure in the middle of a
 * clause whose grammar depends on it. No sentence here counts anything with
 * a noun after the number.
 *
 * Not here: a teacher's name, where the teacher said the money should go,
 * who sent a payment and under what reference, and what finance wrote when
 * one did not go through, which are somebody's own words in whatever
 * language they were typed. Nothing the database says in its own words is
 * here either: a refusal reaches the reader as one of the `apay.e…`
 * sentences or not at all. The sentence the route sends beside a refusal's
 * name is English and is for whoever reads the network log; the page does
 * not show it.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/apay.txt`.
 */
export const APAY: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'apay.eyebrow': 'الإدارة',
    'apay.back': 'العودة إلى الإدارة',
    'apay.title': 'مدفوعات المعلمين',
    'apay.lede':
      'ما طلب المعلّمون أن يُدفع لهم، وما يستحقونه في السجل اليوم. تسجيل الدفعة يجعل الأرباح مدفوعة ويحفظ المرجع الذي أُرسلت به. لا شيء في هذه الصفحة يرسل مالًا، ولا مزوّد دفع موصول.',
    'apay.offLead': 'المدفوعات متوقفة، فلا يستطيع أي معلّم أن يطلب دفعة.',
    'apay.offBody':
      'هذا المكتب يعمل مع ذلك. حين يوجد مزوّد دفع، وجهة يُرسل إليها المال، ومعاملة ضريبية، يفعّل المالك المدفوعات وتصل الطلبات إلى هنا.',
    'apay.queueUnread':
      'تعذّرت الآن قراءة الطلبات، فلم يُعرض أي منها ولا يمكن تسجيل شيء. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'apay.waiting': 'طلبات تنتظر: {count}',
    'apay.hold': 'أيام انتظار الربح: {count}',
    'apay.amountUnread': 'مبلغ تعذّرت قراءته',
    'apay.stOther': 'حالة لا تعرف هذه الصفحة لها اسمًا',
    'apay.latest': 'المعروض هنا هو الأحدث فقط: {count}',
    'apay.working': 'جارٍ العمل…',
    'apay.owedTitle': 'المستحق للمعلّمين اليوم',
    'apay.owedLede':
      'ما كُسب ولم يُعكس ولم يُدفع، وكم منه ما زال داخل مدة حجز الاسترداد. يُعرض الطلب بجانبه لأنه المال نفسه منظورًا إليه من الجهة الأخرى: الطلب لا يغيّر المستحق.',
    'apay.owedUnread': 'تعذّرت الآن قراءة المستحق، فلم يُعرض أي رقم. حمّل الصفحة من جديد.',
    'apay.owedNone': 'لا شيء مستحق لأي معلّم.',
    'apay.owed': 'المستحق: {amount}',
    'apay.owedNow': 'خرج من مدة حجز الاسترداد: {amount}',
    'apay.owedHeld': 'ما زال داخل مدة حجز الاسترداد: {amount}',
    'apay.owedTeachers': 'معلّمون لهم مستحقات: {count}',
    'apay.owedAsked': 'مطلوب ولم يُرسل بعد: {amount}',
    'apay.owedPaid': 'المدفوع حتى الآن: {amount}',
    'apay.owedReversed': 'ما عكسته عمليات الاسترداد: {amount}',
    'apay.total': 'الكل بعد التحويل: {amount}',
    'apay.totalAsOf': 'بالأسعار المسجّلة في: {day}',
    'apay.totalNone':
      'لا يُعرض مجموع. إحدى العملات هنا ليس لها سعر صرف مسجّل، وجمع البقية من دونها يكون مجموعًا يُسقط مالًا.',
    'apay.totalMissing': 'عملات بلا سعر مسجّل: {codes}',
    'apay.totalRate': 'أسعار الصرف',
    'apay.waitTitle': 'في الانتظار',
    'apay.waitNone': 'لا طلب ينتظر.',
    'apay.noName': 'معلّم لم يُسجَّل له اسم',
    'apay.asked': 'المبلغ المطلوب: {amount}',
    'apay.askedOn': 'تاريخ الطلب: {day}',
    'apay.owesToday': 'المستحق في السجل اليوم: {amount}',
    'apay.sendTo': 'يُرسل إلى: {destination}',
    'apay.noDestination': 'لم تُكتب أي وجهة.',
    'apay.less':
      'المستحق في السجل أقل مما طُلب: وقع استرداد أو عكس منذ ذلك الحين. تسجيل هذا مدفوعًا يسجّل رقم اليوم لا رقم الطلب.',
    'apay.more':
      'المستحق في السجل أكثر مما طُلب: خرجت أرباح أخرى من مدة حجز الاسترداد منذ ذلك الحين. تسجيل هذا مدفوعًا يسجّل رقم اليوم كله.',
    'apay.zero':
      'لم يعد في هذا الطلب ما يمكن دفعه، فلا يمكن تسجيله مدفوعًا. ألغِه، أو سجّل أن الدفعة لم تتم، وللمعلّم أن يطلب من جديد.',
    'apay.pay': 'سجّله مدفوعًا',
    'apay.fail': 'الدفعة لم تتم',
    'apay.cancel': 'ألغِ الطلب',
    'apay.who': 'من أرسلها',
    'apay.whoHint': 'خدمة محفظة هاتف محمول، أو مصرف، أو أيّ جهة حرّكت المال.',
    'apay.reference': 'المرجع الذي أُرسلت به',
    'apay.referenceHint': 'مرجع المرسِل نفسه، ليمكن التحقق من الدفعة لاحقًا.',
    'apay.payWarn':
      'هذا يجعل الأرباح مدفوعة ويرسل إلى المعلّم إشعارًا بأن المال أُرسل. لا يمكن التراجع عنه في هذه الصفحة، فلا تسجّله إلا بعد خروج المال.',
    'apay.payConfirm': 'أكّد أنه أُرسل: {amount}',
    'apay.what': 'ماذا حدث؟',
    'apay.whatHint': 'يقرأ المعلّم هذا.',
    'apay.failNote': 'تبقى الأرباح مستحقة، وللمعلّم أن يطلب من جديد.',
    'apay.failConfirm': 'سجّل أن الدفعة لم تتم',
    'apay.cancelNote':
      'يُرسل إلى المعلّم إشعار بأن المنصة ألغت الطلب. تبقى الأرباح مستحقة، وللمعلّم أن يطلب من جديد.',
    'apay.cancelConfirm': 'ألغِه',
    'apay.psScheduled': 'ينتظر الإرسال',
    'apay.psProcessing': 'قيد الإرسال',
    'apay.psCompleted': 'مدفوع',
    'apay.psFailed': 'لم يتم',
    'apay.psCancelled': 'ملغى',
    'apay.closedTitle': 'المنتهية',
    'apay.closedNone': 'لم ينتهِ أي طلب بعد.',
    'apay.sentBy': 'المرسِل: {provider}',
    'apay.underReference': 'أُرسل بالمرجع: {reference}',
    'apay.paidOn': 'دُفع في: {day}',
    'apay.cancelledOn': 'أُلغي في: {day}',
    'apay.why': 'ما كتبته المالية: {reason}',
    'apay.holdTitle': 'مدة حجز الاسترداد',
    'apay.holdBody':
      'كم ينتظر الربح قبل أن يجوز للمعلّم أن يطلب دفعه. وُضعت ليقع الاسترداد قبل أن يخرج المال: من دونها قد تدفع المنصة لمعلّم عن بيع تضطر لاحقًا إلى ردّه.',
    'apay.days': 'الأيام',
    'apay.daysHint': 'عدد صحيح من {min} إلى {max}. يسري على كل ربح لم يُدفع بعد، من لحظة حفظه.',
    'apay.reasonLabel': 'لماذا تتغيّر؟',
    'apay.reasonHint': 'يُحفظ في سجل التدقيق.',
    'apay.holdSave': 'احفظ المدة',
    'apay.nPaid': 'سُجّل مدفوعًا. الأرباح التي فيه صارت مدفوعة، وأُرسل إشعار إلى المعلّم.',
    'apay.nPaidAmount': 'المبلغ المسجّل: {amount}',
    'apay.nPaidCount': 'الأرباح التي فيه: {count}',
    'apay.nFailed':
      'سُجّل أن الدفعة لم تتم. الأرباح ما زالت مستحقة، وأُرسل إلى المعلّم إشعار يذكر السبب.',
    'apay.nCancelled':
      'أُلغي. لم يكن أي مال قد تحرك، والأرباح ما زالت مستحقة، وأُرسل إشعار إلى المعلّم.',
    'apay.nPolicy': 'حُفظ. أيام انتظار الربح من الآن: {count}',
    'apay.eSignedOut': 'سجّل الدخول من جديد أولًا.',
    'apay.eNotStaff': 'لا يفعل ذلك إلا موظفو المالية أو مدير المنصة. لم يتغيّر شيء.',
    'apay.eProvider':
      'اكتب من أرسلها والمرجع الذي أُرسلت به، كلًّا منهما بما لا يقل عن {min} ولا يزيد على {max} حرفًا. من دونهما لا يمكن التحقق من الدفعة لاحقًا.',
    'apay.eReason': 'اكتب ما حدث، بما لا يقل عن {min} ولا يزيد على {max} حرفًا. يقرؤه المعلّم.',
    'apay.eDays': 'المدة عدد صحيح من الأيام، من {min} إلى {max}.',
    'apay.eWhy': 'اكتب لماذا تتغيّر المدة، بما لا يزيد على {max} حرفًا. يُحفظ في سجل التدقيق.',
    'apay.eGone': 'ذلك الطلب لم يعد موجودًا. حمّل الصفحة من جديد.',
    'apay.eNotWaiting':
      'ذلك الطلب لم يعد ينتظر، فلم يُسجَّل شيء. حمّل الصفحة من جديد لترى أين وصل.',
    'apay.eNothing':
      'لم يعد في ذلك الطلب ما يمكن دفعه، فلم يُسجَّل شيء. ألغِه، أو سجّل أن الدفعة لم تتم، وللمعلّم أن يطلب من جديد.',
    'apay.eRefused': 'لم يُسجَّل ذلك. لم يتغيّر شيء.',
    'apay.eUnsure':
      'لا أحد يستطيع أن يقول هل سُجّل ذلك. حمّل الصفحة من جديد وانظر ما تعرضه قبل أن تفعله مرة ثانية.',
    'apay.toReport': 'تقرير المال',
    'apay.toRefunds': 'طلبات الاسترداد',
  },
  ur: {
    'apay.eyebrow': 'انتظامیہ',
    'apay.back': 'انتظامیہ پر واپس',
    'apay.title': 'اساتذہ کی ادائیگیاں',
    'apay.lede':
      'اساتذہ نے جو ادائیگی مانگی ہے، اور جو آج کھاتے کے مطابق ان کا واجب ہے۔ ادائیگی درج کرنے سے کمائی ادا شدہ ہو جاتی ہے اور وہ حوالہ محفوظ رہتا ہے جس کے تحت اسے بھیجا گیا۔ اس صفحے کی کوئی چیز رقم نہیں بھیجتی، اور ادائیگی کا کوئی فراہم کنندہ جڑا ہوا نہیں۔',
    'apay.offLead': 'ادائیگیاں بند ہیں، اس لیے کوئی استاد ادائیگی نہیں مانگ سکتا۔',
    'apay.offBody':
      'یہ ڈیسک پھر بھی کام کرتا ہے۔ جب ادائیگی کا فراہم کنندہ، رقم بھیجنے کی جگہ اور ٹیکس کا طریقہ موجود ہوں گے تو مالک ادائیگیاں چالو کرے گا اور درخواستیں یہاں آئیں گی۔',
    'apay.queueUnread':
      'درخواستیں ابھی پڑھی نہ جا سکیں، اس لیے کوئی نہیں دکھائی گئی اور کچھ درج نہیں کیا جا سکتا۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'apay.waiting': 'منتظر درخواستیں: {count}',
    'apay.hold': 'کمائی کے انتظار کے دن: {count}',
    'apay.amountUnread': 'ایک رقم جو پڑھی نہ جا سکی',
    'apay.stOther': 'ایسی حالت جس کے لیے اس صفحے کے پاس کوئی لفظ نہیں',
    'apay.latest': 'یہاں صرف تازہ ترین درج ہیں: {count}',
    'apay.working': 'کام جاری ہے…',
    'apay.owedTitle': 'آج اساتذہ کا واجب',
    'apay.owedLede':
      'جو کمایا گیا اور نہ واپس ہوا نہ ادا ہوا، اور اس میں سے کتنا ابھی رقم واپسی کی روک کے اندر ہے۔ درخواست اس کے ساتھ اس لیے دکھائی جاتی ہے کہ یہ وہی رقم ہے جو دوسری طرف سے دیکھی گئی ہے: مانگنے سے واجب رقم نہیں بدلتی۔',
    'apay.owedUnread':
      'جو واجب ہے وہ ابھی پڑھا نہ جا سکا، اس لیے کوئی عدد نہیں دکھایا گیا۔ صفحہ دوبارہ لوڈ کریں۔',
    'apay.owedNone': 'کسی استاد کا کچھ واجب نہیں۔',
    'apay.owed': 'واجب: {amount}',
    'apay.owedNow': 'رقم واپسی کی روک سے باہر: {amount}',
    'apay.owedHeld': 'ابھی رقم واپسی کی روک کے اندر: {amount}',
    'apay.owedTeachers': 'اساتذہ جن کا کچھ واجب ہے: {count}',
    'apay.owedAsked': 'مانگا گیا، اور ابھی بھیجا نہیں گیا: {amount}',
    'apay.owedPaid': 'اب تک ادا شدہ: {amount}',
    'apay.owedReversed': 'رقم واپسی سے واپس ہوئی: {amount}',
    'apay.total': 'سب کچھ، تبدیل کر کے: {amount}',
    'apay.totalAsOf': 'ان شرحوں پر جو اس دن درج تھیں: {day}',
    'apay.totalNone':
      'کوئی مجموعہ نہیں دکھایا گیا۔ یہاں ایک کرنسی کی کوئی شرحِ مبادلہ درج نہیں، اور اس کے بغیر باقی کو جمع کرنا ایسا مجموعہ ہوتا جس میں رقم چھوٹ جاتی۔',
    'apay.totalMissing': 'جن کی کوئی شرح درج نہیں: {codes}',
    'apay.totalRate': 'شرحِ مبادلہ',
    'apay.waitTitle': 'منتظر',
    'apay.waitNone': 'کوئی درخواست منتظر نہیں۔',
    'apay.noName': 'ایک استاد جس کا نام درج نہیں',
    'apay.asked': 'مانگی گئی رقم: {amount}',
    'apay.askedOn': 'مانگنے کی تاریخ: {day}',
    'apay.owesToday': 'کھاتے کے مطابق آج واجب: {amount}',
    'apay.sendTo': 'یہاں بھیجی جائے: {destination}',
    'apay.noDestination': 'رقم بھیجنے کی کوئی جگہ نہیں لکھی گئی۔',
    'apay.less':
      'کھاتے کے مطابق واجب رقم مانگی گئی رقم سے کم ہے: اس کے بعد کوئی رقم واپسی ہوئی ہے یا کوئی کمائی واپس ہو گئی ہے۔ اسے ادا شدہ درج کرنے سے آج کا عدد درج ہوتا ہے، درخواست کا نہیں۔',
    'apay.more':
      'کھاتے کے مطابق واجب رقم مانگی گئی رقم سے زیادہ ہے: اس کے بعد مزید کمائیاں رقم واپسی کی روک سے نکل چکی ہیں۔ اسے ادا شدہ درج کرنے سے آج کا پورا عدد درج ہوتا ہے۔',
    'apay.zero':
      'اس درخواست پر اب کچھ قابلِ ادائیگی نہیں، اس لیے اسے ادا شدہ درج نہیں کیا جا سکتا۔ اسے منسوخ کریں، یا درج کریں کہ ادائیگی نہیں ہو سکی، اور استاد دوبارہ مانگ سکتا ہے۔',
    'apay.pay': 'ادا شدہ درج کریں',
    'apay.fail': 'ادائیگی نہیں ہو سکی',
    'apay.cancel': 'درخواست منسوخ کریں',
    'apay.who': 'کس نے بھیجی',
    'apay.whoHint': 'موبائل منی کی کوئی سروس، کوئی بینک، یا جس نے بھی رقم منتقل کی۔',
    'apay.reference': 'وہ حوالہ جس کے تحت بھیجی گئی',
    'apay.referenceHint': 'بھیجنے والے کا اپنا حوالہ، تاکہ ادائیگی بعد میں جانچی جا سکے۔',
    'apay.payWarn':
      'اس سے کمائی ادا شدہ ہو جاتی ہے اور استاد کو اطلاع جاتی ہے کہ رقم بھیج دی گئی۔ اسے اس صفحے پر واپس نہیں کیا جا سکتا، اس لیے رقم نکل جانے کے بعد ہی درج کریں۔',
    'apay.payConfirm': 'تصدیق کریں کہ بھیج دی گئی: {amount}',
    'apay.what': 'کیا ہوا؟',
    'apay.whatHint': 'استاد اسے پڑھتا ہے۔',
    'apay.failNote': 'کمائی واجب رہتی ہے، اور استاد دوبارہ مانگ سکتا ہے۔',
    'apay.failConfirm': 'درج کریں کہ ادائیگی نہیں ہو سکی',
    'apay.cancelNote':
      'استاد کو اطلاع بھیجی جاتی ہے کہ پلیٹ فارم نے درخواست منسوخ کر دی۔ کمائی واجب رہتی ہے، اور استاد دوبارہ مانگ سکتا ہے۔',
    'apay.cancelConfirm': 'منسوخ کریں',
    'apay.psScheduled': 'بھیجے جانے کی منتظر',
    'apay.psProcessing': 'بھیجی جا رہی ہے',
    'apay.psCompleted': 'ادا شدہ',
    'apay.psFailed': 'نہیں ہو سکی',
    'apay.psCancelled': 'منسوخ',
    'apay.closedTitle': 'نمٹ چکی',
    'apay.closedNone': 'ابھی کوئی درخواست نمٹی نہیں۔',
    'apay.sentBy': 'بھیجنے والا: {provider}',
    'apay.underReference': 'اس حوالے کے تحت بھیجی گئی: {reference}',
    'apay.paidOn': 'ادائیگی کی تاریخ: {day}',
    'apay.cancelledOn': 'منسوخی کی تاریخ: {day}',
    'apay.why': 'مالیات نے لکھا: {reason}',
    'apay.holdTitle': 'رقم واپسی کی روک',
    'apay.holdBody':
      'کمائی کتنی دیر انتظار کرتی ہے اس سے پہلے کہ استاد اس کی ادائیگی مانگ سکے۔ یہ اس لیے ہے کہ رقم واپسی رقم کے نکلنے سے پہلے ہو جائے: اس کے بغیر پلیٹ فارم کسی استاد کو ایسی فروخت کی ادائیگی کر سکتا ہے جسے بعد میں لوٹانا پڑے۔',
    'apay.days': 'دن',
    'apay.daysHint':
      '{min} سے {max} تک ایک پورا عدد۔ یہ ہر اس کمائی پر لاگو ہوتا ہے جو ابھی ادا نہیں ہوئی، محفوظ ہوتے ہی۔',
    'apay.reasonLabel': 'یہ کیوں بدل رہی ہے؟',
    'apay.reasonHint': 'آڈٹ ریکارڈ میں محفوظ رہتا ہے۔',
    'apay.holdSave': 'روک محفوظ کریں',
    'apay.nPaid':
      'ادا شدہ درج ہو گئی۔ اس کی کمائیاں ادا شدہ ہو گئیں، اور استاد کو اطلاع بھیج دی گئی۔',
    'apay.nPaidAmount': 'درج شدہ رقم: {amount}',
    'apay.nPaidCount': 'اس میں کمائیاں: {count}',
    'apay.nFailed':
      'درج ہو گیا کہ ادائیگی نہیں ہو سکی۔ کمائی اب بھی واجب ہے، اور استاد کو وجہ بتانے والی اطلاع بھیج دی گئی۔',
    'apay.nCancelled':
      'منسوخ ہو گئی۔ کوئی رقم نہیں ہلی تھی، کمائی اب بھی واجب ہے، اور استاد کو اطلاع بھیج دی گئی۔',
    'apay.nPolicy': 'محفوظ ہو گیا۔ اب سے کمائی کے انتظار کے دن: {count}',
    'apay.eSignedOut': 'پہلے دوبارہ سائن ان کریں۔',
    'apay.eNotStaff': 'یہ صرف مالیات کا عملہ یا پلیٹ فارم کا منتظم کر سکتا ہے۔ کچھ نہیں بدلا۔',
    'apay.eProvider':
      'لکھیں کہ کس نے بھیجی اور کس حوالے کے تحت، ہر ایک کم از کم {min} اور زیادہ سے زیادہ {max} حروف میں۔ ان کے بغیر ادائیگی بعد میں جانچی نہیں جا سکتی۔',
    'apay.eReason':
      'لکھیں کہ کیا ہوا، کم از کم {min} اور زیادہ سے زیادہ {max} حروف میں۔ استاد اسے پڑھتا ہے۔',
    'apay.eDays': 'روک دنوں کا ایک پورا عدد ہے، {min} سے {max} تک۔',
    'apay.eWhy':
      'لکھیں کہ روک کیوں بدل رہی ہے، زیادہ سے زیادہ {max} حروف میں۔ یہ آڈٹ ریکارڈ میں محفوظ رہتا ہے۔',
    'apay.eGone': 'وہ درخواست اب موجود نہیں۔ صفحہ دوبارہ لوڈ کریں۔',
    'apay.eNotWaiting':
      'وہ درخواست اب منتظر نہیں، اس لیے کچھ درج نہیں ہوا۔ یہ دیکھنے کے لیے کہ وہ کہاں کھڑی ہے صفحہ دوبارہ لوڈ کریں۔',
    'apay.eNothing':
      'اس درخواست پر اب کچھ قابلِ ادائیگی نہیں، اس لیے کچھ درج نہیں ہوا۔ اسے منسوخ کریں، یا درج کریں کہ ادائیگی نہیں ہو سکی، اور استاد دوبارہ مانگ سکتا ہے۔',
    'apay.eRefused': 'یہ درج نہیں ہوا۔ کچھ نہیں بدلا۔',
    'apay.eUnsure':
      'کوئی نہیں کہہ سکتا کہ وہ درج ہوا یا نہیں۔ دوسری بار کرنے سے پہلے صفحہ دوبارہ لوڈ کریں اور دیکھیں کہ وہ کیا دکھاتا ہے۔',
    'apay.toReport': 'رقم کی رپورٹ',
    'apay.toRefunds': 'رقم واپسی کی درخواستیں',
  },
  fa: {
    'apay.eyebrow': 'مدیریت',
    'apay.back': 'بازگشت به مدیریت',
    'apay.title': 'پرداخت‌ها به معلمان',
    'apay.lede':
      'آنچه مدرسان خواسته‌اند به آنها پرداخت شود، و آنچه دفتر امروز به آنها بدهکار است. ثبت پرداخت، درآمدها را پرداخت‌شده می‌کند و شمارهٔ پیگیری‌ای را که با آن فرستاده شد نگه می‌دارد. هیچ چیز در این صفحه پول نمی‌فرستد، و هیچ ارائه‌دهندهٔ پرداختی وصل نیست.',
    'apay.offLead': 'پرداخت‌ها خاموش است، پس هیچ مدرسی نمی‌تواند پرداخت بخواهد.',
    'apay.offBody':
      'این میز با این حال کار می‌کند. وقتی ارائه‌دهندهٔ پرداخت، جایی برای فرستادن پول و روش مالیاتی فراهم شد، مالک پرداخت‌ها را روشن می‌کند و درخواست‌ها به اینجا می‌رسد.',
    'apay.queueUnread':
      'درخواست‌ها اکنون خوانده نشد، پس هیچ‌کدام فهرست نشده و چیزی نمی‌توان ثبت کرد. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'apay.waiting': 'درخواست‌های در انتظار: {count}',
    'apay.hold': 'روزهای انتظار هر درآمد: {count}',
    'apay.amountUnread': 'مبلغی که خوانده نشد',
    'apay.stOther': 'وضعیتی که این صفحه برایش واژه‌ای ندارد',
    'apay.latest': 'اینجا فقط تازه‌ترین‌ها فهرست شده‌اند: {count}',
    'apay.working': 'در حال انجام…',
    'apay.owedTitle': 'طلب مدرسان در امروز',
    'apay.owedLede':
      'آنچه به دست آمده و نه برگشت خورده و نه پرداخت شده، و اینکه چه مقدارش هنوز درون نگه‌داشتِ بازپرداخت است. درخواست کنار آن نشان داده می‌شود چون همان پول است که از سوی دیگر دیده می‌شود: خواستن، آنچه را طلب است تغییر نمی‌دهد.',
    'apay.owedUnread':
      'آنچه طلب است اکنون خوانده نشد، پس هیچ رقمی نشان داده نمی‌شود. صفحه را دوباره بار کنید.',
    'apay.owedNone': 'هیچ مدرسی طلبی ندارد.',
    'apay.owed': 'طلب: {amount}',
    'apay.owedNow': 'بیرون از نگه‌داشتِ بازپرداخت: {amount}',
    'apay.owedHeld': 'هنوز درون نگه‌داشتِ بازپرداخت: {amount}',
    'apay.owedTeachers': 'مدرسانِ طلبکار: {count}',
    'apay.owedAsked': 'خواسته‌شده و هنوز فرستاده‌نشده: {amount}',
    'apay.owedPaid': 'تاکنون پرداخت‌شده: {amount}',
    'apay.owedReversed': 'برگشت‌خورده با بازپرداخت‌ها: {amount}',
    'apay.total': 'همهٔ آن، پس از تبدیل: {amount}',
    'apay.totalAsOf': 'با نرخ‌های ثبت‌شده در: {day}',
    'apay.totalNone':
      'جمعی نشان داده نمی‌شود. یکی از ارزهای اینجا نرخ تبدیل ثبت‌شده ندارد، و جمع کردن بقیه بدون آن جمعی می‌بود که پولی را جا می‌اندازد.',
    'apay.totalMissing': 'نرخی ثبت نشده است برای: {codes}',
    'apay.totalRate': 'نرخ‌های ارز',
    'apay.waitTitle': 'در انتظار',
    'apay.waitNone': 'هیچ درخواستی در انتظار نیست.',
    'apay.noName': 'مدرسی که نامی برایش ثبت نشده',
    'apay.asked': 'مبلغ خواسته‌شده: {amount}',
    'apay.askedOn': 'تاریخ درخواست: {day}',
    'apay.owesToday': 'بدهی امروزِ دفتر: {amount}',
    'apay.sendTo': 'فرستاده شود به: {destination}',
    'apay.noDestination': 'مقصدی نوشته نشده است.',
    'apay.less':
      'دفتر کمتر از آنچه خواسته شده بدهکار است: از آن زمان بازپرداخت یا برگشتی ثبت شده است. ثبت این به‌عنوان پرداخت‌شده، رقم امروز را ثبت می‌کند، نه رقم درخواست را.',
    'apay.more':
      'دفتر بیشتر از آنچه خواسته شده بدهکار است: از آن زمان درآمدهای بیشتری از نگه‌داشتِ بازپرداخت بیرون آمده است. ثبت این به‌عنوان پرداخت‌شده، همهٔ رقم امروز را ثبت می‌کند.',
    'apay.zero':
      'دیگر چیزی در این درخواست قابل پرداخت نیست، پس نمی‌توان آن را پرداخت‌شده ثبت کرد. آن را لغو کنید، یا ثبت کنید که پرداخت انجام نشد، و مدرس می‌تواند دوباره بخواهد.',
    'apay.pay': 'ثبت به‌عنوان پرداخت‌شده',
    'apay.fail': 'پرداخت انجام نشد',
    'apay.cancel': 'درخواست را لغو کنید',
    'apay.who': 'چه کسی آن را فرستاد',
    'apay.whoHint': 'یک سرویس کیف پول همراه، یک بانک، یا هر کسی که پول را جابه‌جا کرد.',
    'apay.reference': 'شمارهٔ پیگیری‌ای که با آن فرستاده شد',
    'apay.referenceHint': 'شمارهٔ پیگیریِ خودِ فرستنده، تا بتوان پرداخت را بعداً بررسی کرد.',
    'apay.payWarn':
      'این کار درآمدها را پرداخت‌شده می‌کند و به مدرس اعلانی می‌فرستد که پول فرستاده شد. در این صفحه نمی‌توان آن را برگرداند، پس تنها پس از خارج شدن پول ثبتش کنید.',
    'apay.payConfirm': 'تأیید کنید که فرستاده شد: {amount}',
    'apay.what': 'چه شد؟',
    'apay.whatHint': 'مدرس این را می‌خواند.',
    'apay.failNote': 'درآمدها همچنان طلب می‌ماند، و مدرس می‌تواند دوباره بخواهد.',
    'apay.failConfirm': 'ثبت کنید که پرداخت انجام نشد',
    'apay.cancelNote':
      'به مدرس اعلانی فرستاده می‌شود که سکو درخواست را لغو کرد. درآمدها همچنان طلب می‌ماند، و مدرس می‌تواند دوباره بخواهد.',
    'apay.cancelConfirm': 'لغوش کنید',
    'apay.psScheduled': 'در انتظار فرستادن',
    'apay.psProcessing': 'در حال فرستادن',
    'apay.psCompleted': 'پرداخت‌شده',
    'apay.psFailed': 'انجام نشد',
    'apay.psCancelled': 'لغو شده',
    'apay.closedTitle': 'پایان‌یافته',
    'apay.closedNone': 'هنوز هیچ درخواستی پایان نیافته است.',
    'apay.sentBy': 'فرستنده: {provider}',
    'apay.underReference': 'با این شمارهٔ پیگیری فرستاده شد: {reference}',
    'apay.paidOn': 'تاریخ پرداخت: {day}',
    'apay.cancelledOn': 'تاریخ لغو: {day}',
    'apay.why': 'آنچه بخش مالی نوشت: {reason}',
    'apay.holdTitle': 'نگه‌داشتِ بازپرداخت',
    'apay.holdBody':
      'هر درآمد چه مدت منتظر می‌ماند تا مدرس بتواند پرداختش را بخواهد. برای این است که بازپرداخت پیش از رفتن پول انجام شود: بدون آن، سکو ممکن است برای فروشی به مدرس پول بدهد که بعداً ناچار است پس بدهد.',
    'apay.days': 'روزها',
    'apay.daysHint':
      'عددی صحیح از {min} تا {max}. از لحظهٔ ذخیره، بر هر درآمدی که هنوز پرداخت نشده اعمال می‌شود.',
    'apay.reasonLabel': 'چرا تغییر می‌کند؟',
    'apay.reasonHint': 'در سابقهٔ ممیزی نگه داشته می‌شود.',
    'apay.holdSave': 'ذخیرهٔ نگه‌داشت',
    'apay.nPaid':
      'به‌عنوان پرداخت‌شده ثبت شد. درآمدهای آن پرداخت‌شده شد، و اعلانی برای مدرس فرستاده شد.',
    'apay.nPaidAmount': 'مبلغ ثبت‌شده: {amount}',
    'apay.nPaidCount': 'درآمدهای درون آن: {count}',
    'apay.nFailed':
      'ثبت شد که پرداخت انجام نشد. درآمدها همچنان طلب است، و اعلانی که دلیل را می‌گوید برای مدرس فرستاده شد.',
    'apay.nCancelled':
      'لغو شد. هیچ پولی جابه‌جا نشده بود، درآمدها همچنان طلب است، و اعلانی برای مدرس فرستاده شد.',
    'apay.nPolicy': 'ذخیره شد. روزهای انتظار هر درآمد از این پس: {count}',
    'apay.eSignedOut': 'نخست دوباره وارد شوید.',
    'apay.eNotStaff':
      'این کار را فقط کارکنان بخش مالی یا مدیر سکو می‌توانند انجام دهند. چیزی تغییر نکرد.',
    'apay.eProvider':
      'بنویسید چه کسی آن را فرستاد و با چه شمارهٔ پیگیری، هر کدام با دست‌کم {min} و حداکثر {max} نویسه. بدون آنها نمی‌توان پرداخت را بعداً بررسی کرد.',
    'apay.eReason': 'بنویسید چه شد، با دست‌کم {min} و حداکثر {max} نویسه. مدرس آن را می‌خواند.',
    'apay.eDays': 'نگه‌داشت عددی صحیح از روزهاست، از {min} تا {max}.',
    'apay.eWhy':
      'بنویسید چرا نگه‌داشت تغییر می‌کند، با حداکثر {max} نویسه. در سابقهٔ ممیزی نگه داشته می‌شود.',
    'apay.eGone': 'آن درخواست دیگر وجود ندارد. صفحه را دوباره بار کنید.',
    'apay.eNotWaiting':
      'آن درخواست دیگر در انتظار نیست، پس چیزی ثبت نشد. صفحه را دوباره بار کنید تا ببینید کجاست.',
    'apay.eNothing':
      'دیگر چیزی در آن درخواست قابل پرداخت نیست، پس چیزی ثبت نشد. آن را لغو کنید، یا ثبت کنید که پرداخت انجام نشد، و مدرس می‌تواند دوباره بخواهد.',
    'apay.eRefused': 'ثبت نشد. چیزی تغییر نکرد.',
    'apay.eUnsure':
      'هیچ‌کس نمی‌تواند بگوید آن ثبت شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره بار کنید و ببینید چه نشان می‌دهد.',
    'apay.toReport': 'گزارش پول',
    'apay.toRefunds': 'درخواست‌های بازپرداخت',
  },
  'fa-af': {
    'apay.eyebrow': 'اداره',
    'apay.back': 'برگشت به اداره',
    'apay.title': 'پرداخت‌ها به آموزگاران',
    'apay.lede':
      'آنچه استادان خواسته‌اند برایشان پرداخت شود، و آنچه دفتر امروز به آنان بدهکار است. ثبت پرداخت، عایدها را پرداخت‌شده می‌سازد و شمارهٔ پیگیری‌ای را که با آن فرستاده شد نگه می‌دارد. هیچ چیز در این صفحه پول نمی‌فرستد، و هیچ ارائه‌دهندهٔ پرداختی وصل نیست.',
    'apay.offLead': 'پرداخت‌ها خاموش است، پس هیچ استادی پرداخت خواسته نمی‌تواند.',
    'apay.offBody':
      'این میز با آن هم کار می‌کند. وقتی ارائه‌دهندهٔ پرداخت، جایی برای فرستادن پول و روش مالیه فراهم شد، مالک پرداخت‌ها را روشن می‌کند و درخواست‌ها به این‌جا می‌رسد.',
    'apay.queueUnread':
      'درخواست‌ها فعلاً خوانده نشد، پس هیچ‌کدام فهرست نشده و چیزی ثبت شده نمی‌تواند. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'apay.waiting': 'درخواست‌های در انتظار: {count}',
    'apay.hold': 'روزهای انتظار هر عاید: {count}',
    'apay.amountUnread': 'مبلغی که خوانده نشد',
    'apay.stOther': 'وضعیتی که این صفحه برایش واژه‌ای ندارد',
    'apay.latest': 'این‌جا تنها آخرین‌ها لست شده‌اند: {count}',
    'apay.working': 'در حال اجرا…',
    'apay.owedTitle': 'طلب استادان در امروز',
    'apay.owedLede':
      'آنچه به دست آمده و نه برگشت خورده و نه پرداخت شده، و این‌که چه مقدارش هنوز درون نگه‌داشتِ بازپرداخت است. درخواست در کنار آن نشان داده می‌شود چون همان پول است که از سوی دیگر دیده می‌شود: خواستن، آنچه را طلب است تغییر نمی‌دهد.',
    'apay.owedUnread':
      'آنچه طلب است فعلاً خوانده نشد، پس هیچ رقمی نشان داده نمی‌شود. صفحه را دوباره باز کنید.',
    'apay.owedNone': 'هیچ استادی طلبی ندارد.',
    'apay.owed': 'طلب: {amount}',
    'apay.owedNow': 'بیرون از نگه‌داشتِ بازپرداخت: {amount}',
    'apay.owedHeld': 'هنوز درون نگه‌داشتِ بازپرداخت: {amount}',
    'apay.owedTeachers': 'استادانِ طلبکار: {count}',
    'apay.owedAsked': 'خواسته‌شده و هنوز فرستاده‌نشده: {amount}',
    'apay.owedPaid': 'تا حال پرداخت‌شده: {amount}',
    'apay.owedReversed': 'برگشت‌خورده با بازپرداخت‌ها: {amount}',
    'apay.total': 'همهٔ آن، پس از تبدیل: {amount}',
    'apay.totalAsOf': 'با نرخ‌های ثبت‌شده در: {day}',
    'apay.totalNone':
      'جمعی نشان داده نمی‌شود. یکی از اسعار این‌جا نرخ تبدیل ثبت‌شده ندارد، و جمع کردن باقی بدون آن جمعی می‌بود که پولی را از قلم می‌اندازد.',
    'apay.totalMissing': 'نرخی ثبت نشده است برای: {codes}',
    'apay.totalRate': 'نرخ‌های اسعار',
    'apay.waitTitle': 'در انتظار',
    'apay.waitNone': 'هیچ درخواستی در انتظار نیست.',
    'apay.noName': 'استادی که نامی برایش ثبت نشده',
    'apay.asked': 'مبلغ خواسته‌شده: {amount}',
    'apay.askedOn': 'تاریخ درخواست: {day}',
    'apay.owesToday': 'بدهی امروزِ دفتر: {amount}',
    'apay.sendTo': 'فرستاده شود به: {destination}',
    'apay.noDestination': 'مقصدی نوشته نشده است.',
    'apay.less':
      'دفتر کمتر از آنچه خواسته شده بدهکار است: از آن وقت بازپرداخت یا برگشتی ثبت شده است. ثبت این به حیث پرداخت‌شده، رقم امروز را ثبت می‌کند، نه رقم درخواست را.',
    'apay.more':
      'دفتر بیشتر از آنچه خواسته شده بدهکار است: از آن وقت عایدهای بیشتری از نگه‌داشتِ بازپرداخت بیرون شده است. ثبت این به حیث پرداخت‌شده، همهٔ رقم امروز را ثبت می‌کند.',
    'apay.zero':
      'دیگر چیزی در این درخواست قابل پرداخت نیست، پس به حیث پرداخت‌شده ثبت شده نمی‌تواند. آن را لغو کنید، یا ثبت کنید که پرداخت انجام نشد، و استاد دوباره خواسته می‌تواند.',
    'apay.pay': 'ثبت به حیث پرداخت‌شده',
    'apay.fail': 'پرداخت انجام نشد',
    'apay.cancel': 'درخواست را لغو کنید',
    'apay.who': 'چه کسی آن را فرستاد',
    'apay.whoHint': 'یک خدمت پول موبایل، یک بانک، یا هر کسی که پول را انتقال داد.',
    'apay.reference': 'شمارهٔ پیگیری‌ای که با آن فرستاده شد',
    'apay.referenceHint': 'شمارهٔ پیگیریِ خودِ فرستنده، تا پرداخت بعداً بررسی شده بتواند.',
    'apay.payWarn':
      'این کار عایدها را پرداخت‌شده می‌سازد و به استاد اطلاعیه‌ای می‌فرستد که پول فرستاده شد. در این صفحه برگردانده شده نمی‌تواند، پس تنها پس از بیرون شدن پول ثبتش کنید.',
    'apay.payConfirm': 'تأیید کنید که فرستاده شد: {amount}',
    'apay.what': 'چه شد؟',
    'apay.whatHint': 'استاد این را می‌خواند.',
    'apay.failNote': 'عایدها همچنان طلب می‌ماند، و استاد دوباره خواسته می‌تواند.',
    'apay.failConfirm': 'ثبت کنید که پرداخت انجام نشد',
    'apay.cancelNote':
      'به استاد اطلاعیه‌ای فرستاده می‌شود که پلتفرم درخواست را لغو کرد. عایدها همچنان طلب می‌ماند، و استاد دوباره خواسته می‌تواند.',
    'apay.cancelConfirm': 'لغوش کنید',
    'apay.psScheduled': 'در انتظار فرستادن',
    'apay.psProcessing': 'در حال فرستادن',
    'apay.psCompleted': 'پرداخت‌شده',
    'apay.psFailed': 'انجام نشد',
    'apay.psCancelled': 'لغو شده',
    'apay.closedTitle': 'پایان‌یافته',
    'apay.closedNone': 'هنوز هیچ درخواستی پایان نیافته است.',
    'apay.sentBy': 'فرستنده: {provider}',
    'apay.underReference': 'با این شمارهٔ پیگیری فرستاده شد: {reference}',
    'apay.paidOn': 'تاریخ پرداخت: {day}',
    'apay.cancelledOn': 'تاریخ لغو: {day}',
    'apay.why': 'آنچه بخش مالی نوشت: {reason}',
    'apay.holdTitle': 'نگه‌داشتِ بازپرداخت',
    'apay.holdBody':
      'هر عاید چه مدت انتظار می‌کشد تا استاد پرداختش را خواسته بتواند. برای این است که بازپرداخت پیش از رفتن پول انجام شود: بدون آن، پلتفرم ممکن است برای فروشی به استاد پول بدهد که بعداً ناچار است پس بدهد.',
    'apay.days': 'روزها',
    'apay.daysHint':
      'عددی صحیح از {min} تا {max}. از لحظهٔ ذخیره، بر هر عایدی که هنوز پرداخت نشده تطبیق می‌شود.',
    'apay.reasonLabel': 'چرا تغییر می‌کند؟',
    'apay.reasonHint': 'در سابقهٔ بازرسی نگه داشته می‌شود.',
    'apay.holdSave': 'ذخیرهٔ نگه‌داشت',
    'apay.nPaid':
      'به حیث پرداخت‌شده ثبت شد. عایدهای آن پرداخت‌شده شد، و اطلاعیه‌ای برای استاد فرستاده شد.',
    'apay.nPaidAmount': 'مبلغ ثبت‌شده: {amount}',
    'apay.nPaidCount': 'عایدهای درون آن: {count}',
    'apay.nFailed':
      'ثبت شد که پرداخت انجام نشد. عایدها همچنان طلب است، و اطلاعیه‌ای که دلیل را می‌گوید برای استاد فرستاده شد.',
    'apay.nCancelled':
      'لغو شد. هیچ پولی جابه‌جا نشده بود، عایدها همچنان طلب است، و اطلاعیه‌ای برای استاد فرستاده شد.',
    'apay.nPolicy': 'ذخیره شد. روزهای انتظار هر عاید از این پس: {count}',
    'apay.eSignedOut': 'اول دوباره داخل شوید.',
    'apay.eNotStaff':
      'این کار را تنها کارمندان بخش مالی یا مدیر پلتفرم انجام داده می‌توانند. چیزی تغییر نکرد.',
    'apay.eProvider':
      'بنویسید چه کسی آن را فرستاد و با چه شمارهٔ پیگیری، هر کدام با دست‌کم {min} و حداکثر {max} حرف. بدون آن‌ها پرداخت بعداً بررسی شده نمی‌تواند.',
    'apay.eReason': 'بنویسید چه شد، با دست‌کم {min} و حداکثر {max} حرف. استاد آن را می‌خواند.',
    'apay.eDays': 'نگه‌داشت عددی صحیح از روزهاست، از {min} تا {max}.',
    'apay.eWhy':
      'بنویسید چرا نگه‌داشت تغییر می‌کند، با حداکثر {max} حرف. در سابقهٔ بازرسی نگه داشته می‌شود.',
    'apay.eGone': 'آن درخواست دیگر وجود ندارد. صفحه را دوباره باز کنید.',
    'apay.eNotWaiting':
      'آن درخواست دیگر در انتظار نیست، پس چیزی ثبت نشد. صفحه را دوباره باز کنید تا ببینید کجاست.',
    'apay.eNothing':
      'دیگر چیزی در آن درخواست قابل پرداخت نیست، پس چیزی ثبت نشد. آن را لغو کنید، یا ثبت کنید که پرداخت انجام نشد، و استاد دوباره خواسته می‌تواند.',
    'apay.eRefused': 'ثبت نشد. چیزی تغییر نکرد.',
    'apay.eUnsure':
      'هیچ‌کس گفته نمی‌تواند که آن ثبت شد یا نه. پیش از آنکه بار دوم انجامش دهید، صفحه را دوباره باز کنید و ببینید چه نشان می‌دهد.',
    'apay.toReport': 'گزارش پول',
    'apay.toRefunds': 'درخواست‌های بازپرداخت',
  },
  tr: {
    'apay.eyebrow': 'Yönetim',
    'apay.back': 'Yönetime dön',
    'apay.title': 'Öğretmen ödemeleri',
    'apay.lede':
      'Öğretmenlerin ödenmesini istediği tutarlar ve defterin bugün onlara borçlu olduğu tutar. Bir ödemeyi kaydetmek kazançları ödendi olarak işaretler ve gönderildiği referansı saklar. Bu sayfadaki hiçbir şey para göndermez ve bağlı bir ödeme sağlayıcısı yoktur.',
    'apay.offLead': 'Ödemeler kapalı, bu yüzden hiçbir öğretmen ödeme isteyemez.',
    'apay.offBody':
      'Bu masa yine de çalışır. Bir ödeme sağlayıcısı, paranın gönderileceği bir yer ve bir vergi uygulaması olduğunda platform sahibi ödemeleri açar ve talepler buraya gelir.',
    'apay.queueUnread':
      'Talepler şu anda okunamadı; bu yüzden hiçbiri listelenmiyor ve hiçbir şey kaydedilemiyor. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'apay.waiting': 'Bekleyen talepler: {count}',
    'apay.hold': 'Bir kazancın beklediği gün sayısı: {count}',
    'apay.amountUnread': 'okunamayan bir tutar',
    'apay.stOther': 'Bu sayfanın adını bilmediği bir durum',
    'apay.latest': 'Burada yalnızca en yeniler listelenir: {count}',
    'apay.working': 'Çalışıyor…',
    'apay.owedTitle': 'Bugün öğretmenlere borçlu olunan',
    'apay.owedLede':
      'Kazanılıp ne geri alınmış ne de ödenmiş olan tutar ve bunun ne kadarının hâlâ iade beklemesinde olduğu. Talep bunun yanında gösterilir, çünkü öbür taraftan görülen aynı paradır: istemek borçlu olunanı değiştirmez.',
    'apay.owedUnread':
      'Borçlu olunan tutar şu anda okunamadı; bu yüzden hiçbir rakam gösterilmiyor. Sayfayı yeniden yükleyin.',
    'apay.owedNone': 'Hiçbir öğretmene borç yok.',
    'apay.owed': 'Borçlu olunan: {amount}',
    'apay.owedNow': 'İade beklemesinden çıkan: {amount}',
    'apay.owedHeld': 'Hâlâ iade beklemesinde: {amount}',
    'apay.owedTeachers': 'Alacaklı öğretmenler: {count}',
    'apay.owedAsked': 'İstenen ve henüz gönderilmeyen: {amount}',
    'apay.owedPaid': 'Şimdiye kadar ödenen: {amount}',
    'apay.owedReversed': 'İadelerle geri alınan: {amount}',
    'apay.total': 'Tümü, çevrilmiş olarak: {amount}',
    'apay.totalAsOf': 'Şu gün kaydedilen kurlarla: {day}',
    'apay.totalNone':
      'Toplam gösterilmiyor. Buradaki bir para biriminin kayıtlı döviz kuru yok ve ötekileri onsuz toplamak, parayı dışarıda bırakan bir toplam olurdu.',
    'apay.totalMissing': 'Kuru kayıtlı olmayanlar: {codes}',
    'apay.totalRate': 'Döviz kurları',
    'apay.waitTitle': 'Bekleyenler',
    'apay.waitNone': 'Bekleyen talep yok.',
    'apay.noName': 'Adı kaydedilmemiş bir öğretmen',
    'apay.asked': 'İstenen tutar: {amount}',
    'apay.askedOn': 'İstendiği gün: {day}',
    'apay.owesToday': 'Defterin bugün borçlu olduğu: {amount}',
    'apay.sendTo': 'Gönderileceği yer: {destination}',
    'apay.noDestination': 'Gönderilecek yer yazılmamış.',
    'apay.less':
      'Defter istenenden azını borçlu: o günden beri bir iade ya da geri alma işlendi. Bunu ödendi olarak kaydetmek talebin değil, bugünün rakamını kaydeder.',
    'apay.more':
      'Defter istenenden fazlasını borçlu: o günden beri başka kazançlar iade beklemesinden çıktı. Bunu ödendi olarak kaydetmek bugünün rakamının tamamını kaydeder.',
    'apay.zero':
      'Bu talepte artık ödenebilecek bir şey yok, bu yüzden ödendi olarak kaydedilemez. İptal edin ya da gerçekleşmediğini kaydedin; öğretmen yeniden isteyebilir.',
    'apay.pay': 'Ödendi olarak kaydet',
    'apay.fail': 'Ödeme gerçekleşmedi',
    'apay.cancel': 'Talebi iptal edin',
    'apay.who': 'Kim gönderdi',
    'apay.whoHint': 'Bir mobil para hizmeti, bir banka ya da parayı kim aktardıysa.',
    'apay.reference': 'Gönderildiği referans',
    'apay.referenceHint': 'Gönderenin kendi referansı; ödeme sonradan denetlenebilsin diye.',
    'apay.payWarn':
      'Bu, kazançları ödendi olarak işaretler ve öğretmene paranın gönderildiğine dair bir bildirim yollar. Bu sayfada geri alınamaz; bu yüzden yalnızca para çıktıktan sonra kaydedin.',
    'apay.payConfirm': 'Gönderildiğini onaylayın: {amount}',
    'apay.what': 'Ne oldu?',
    'apay.whatHint': 'Bunu öğretmen okur.',
    'apay.failNote': 'Kazançlar alacak olarak kalır ve öğretmen yeniden isteyebilir.',
    'apay.failConfirm': 'Gerçekleşmediğini kaydet',
    'apay.cancelNote':
      'Öğretmene, platformun talebi iptal ettiğine dair bir bildirim gönderilir. Kazançlar alacak olarak kalır ve öğretmen yeniden isteyebilir.',
    'apay.cancelConfirm': 'İptal et',
    'apay.psScheduled': 'Gönderilmeyi bekliyor',
    'apay.psProcessing': 'Gönderiliyor',
    'apay.psCompleted': 'Ödendi',
    'apay.psFailed': 'Gerçekleşmedi',
    'apay.psCancelled': 'İptal edildi',
    'apay.closedTitle': 'Sonuçlananlar',
    'apay.closedNone': 'Henüz sonuçlanan bir talep yok.',
    'apay.sentBy': 'Gönderen: {provider}',
    'apay.underReference': 'Gönderildiği referans: {reference}',
    'apay.paidOn': 'Ödendiği gün: {day}',
    'apay.cancelledOn': 'İptal edildiği gün: {day}',
    'apay.why': 'Finansın yazdığı: {reason}',
    'apay.holdTitle': 'İade beklemesi',
    'apay.holdBody':
      'Bir öğretmen ödenmesini isteyebilmeden önce bir kazancın ne kadar beklediği. Bir iade para çıkmadan önce işlensin diye vardır: o olmadan platform, sonradan geri vermek zorunda kalacağı bir satış için öğretmene ödeme yapabilir.',
    'apay.days': 'Gün sayısı',
    'apay.daysHint':
      '{min} ile {max} arasında bir tam sayı. Kaydedildiği andan başlayarak henüz ödenmemiş her kazanca uygulanır.',
    'apay.reasonLabel': 'Neden değişiyor?',
    'apay.reasonHint': 'Denetim kaydında saklanır.',
    'apay.holdSave': 'Beklemeyi kaydet',
    'apay.nPaid':
      'Ödendi olarak kaydedildi. İçindeki kazançlar ödendi olarak işaretlendi ve öğretmene bir bildirim gönderildi.',
    'apay.nPaidAmount': 'Kaydedilen tutar: {amount}',
    'apay.nPaidCount': 'İçindeki kazançlar: {count}',
    'apay.nFailed':
      'Gerçekleşmediği kaydedildi. Kazançlar hâlâ alacak ve öğretmene nedenini söyleyen bir bildirim gönderildi.',
    'apay.nCancelled':
      'İptal edildi. Hiç para hareket etmemişti, kazançlar hâlâ alacak ve öğretmene bir bildirim gönderildi.',
    'apay.nPolicy': 'Kaydedildi. Bundan sonra bir kazancın beklediği gün sayısı: {count}',
    'apay.eSignedOut': 'Önce yeniden oturum açın.',
    'apay.eNotStaff':
      'Bunu yalnızca finans görevlileri ya da bir platform yöneticisi yapabilir. Hiçbir şey değişmedi.',
    'apay.eProvider':
      'Kimin gönderdiğini ve gönderildiği referansı, her birini en az {min}, en çok {max} karakterle yazın. Bunlar olmadan ödeme sonradan denetlenemez.',
    'apay.eReason': 'Ne olduğunu en az {min}, en çok {max} karakterle yazın. Bunu öğretmen okur.',
    'apay.eDays': 'Bekleme, {min} ile {max} arasında tam bir gün sayısıdır.',
    'apay.eWhy':
      'Beklemenin neden değiştiğini en çok {max} karakterle yazın. Denetim kaydında saklanır.',
    'apay.eGone': 'O talep artık yok. Sayfayı yeniden yükleyin.',
    'apay.eNotWaiting':
      'O talep artık beklemiyor, bu yüzden hiçbir şey kaydedilmedi. Ne durumda olduğunu görmek için sayfayı yeniden yükleyin.',
    'apay.eNothing':
      'O talepte artık ödenebilecek bir şey yok, bu yüzden hiçbir şey kaydedilmedi. İptal edin ya da gerçekleşmediğini kaydedin; öğretmen yeniden isteyebilir.',
    'apay.eRefused': 'Kaydedilmedi. Hiçbir şey değişmedi.',
    'apay.eUnsure':
      'Bunun kaydedilip kaydedilmediğini kimse söyleyemez. İkinci kez yapmadan önce sayfayı yeniden yükleyin ve ne gösterdiğine bakın.',
    'apay.toReport': 'Para raporu',
    'apay.toRefunds': 'İade talepleri',
  },
  id: {
    'apay.eyebrow': 'Administrasi',
    'apay.back': 'Kembali ke administrasi',
    'apay.title': 'Pembayaran pengajar',
    'apay.lede':
      'Yang diminta para pengajar untuk dibayarkan, dan yang terutang kepada mereka menurut buku besar hari ini. Mencatat pembayaran menandai pendapatan sebagai dibayar dan menyimpan nomor rujukan pengirimannya. Tidak ada apa pun di halaman ini yang mengirim uang, dan tidak ada penyedia pembayaran yang terhubung.',
    'apay.offLead': 'Pembayaran dimatikan, jadi tidak ada pengajar yang dapat memintanya.',
    'apay.offBody':
      'Meja ini tetap berjalan. Setelah ada penyedia pembayaran, tempat mengirim uang, dan perlakuan pajak, pemilik menyalakan pembayaran dan permintaan tiba di sini.',
    'apay.queueUnread':
      'Permintaan tidak dapat dibaca saat ini, jadi tidak ada yang ditampilkan dan tidak ada yang dapat dicatat. Tidak ada yang berubah. Muat ulang halaman ini.',
    'apay.waiting': 'Permintaan yang menunggu: {count}',
    'apay.hold': 'Hari tunggu sebuah pendapatan: {count}',
    'apay.amountUnread': 'jumlah yang tidak dapat dibaca',
    'apay.stOther': 'Keadaan yang tidak ada katanya di halaman ini',
    'apay.latest': 'Hanya yang terbaru yang ditampilkan di sini: {count}',
    'apay.working': 'Sedang diproses…',
    'apay.owedTitle': 'Terutang kepada pengajar hari ini',
    'apay.owedLede':
      'Yang sudah diperoleh dan belum dibatalkan maupun dibayar, dan berapa di antaranya yang masih dalam masa tahan pengembalian dana. Permintaan ditampilkan di sampingnya karena itu uang yang sama dilihat dari sisi lain: meminta tidak mengubah jumlah yang terutang.',
    'apay.owedUnread':
      'Jumlah yang terutang tidak dapat dibaca saat ini, jadi tidak ada angka yang ditampilkan. Muat ulang halaman ini.',
    'apay.owedNone': 'Tidak ada yang terutang kepada pengajar mana pun.',
    'apay.owed': 'Terutang: {amount}',
    'apay.owedNow': 'Sudah keluar dari masa tahan pengembalian dana: {amount}',
    'apay.owedHeld': 'Masih dalam masa tahan pengembalian dana: {amount}',
    'apay.owedTeachers': 'Pengajar yang berpiutang: {count}',
    'apay.owedAsked': 'Diminta, dan belum dikirim: {amount}',
    'apay.owedPaid': 'Dibayar sejauh ini: {amount}',
    'apay.owedReversed': 'Dibatalkan oleh pengembalian dana: {amount}',
    'apay.total': 'Semuanya, setelah dikonversi: {amount}',
    'apay.totalAsOf': 'Dengan kurs yang tercatat pada: {day}',
    'apay.totalNone':
      'Tidak ada total yang ditampilkan. Salah satu mata uang di sini tidak memiliki kurs yang tercatat, dan menjumlahkan yang lain tanpanya akan menjadi total yang meninggalkan sebagian uang.',
    'apay.totalMissing': 'Tidak ada kurs tercatat untuk: {codes}',
    'apay.totalRate': 'Kurs mata uang',
    'apay.waitTitle': 'Menunggu',
    'apay.waitNone': 'Tidak ada permintaan yang menunggu.',
    'apay.noName': 'Pengajar yang namanya tidak tercatat',
    'apay.asked': 'Yang diminta: {amount}',
    'apay.askedOn': 'Diminta pada: {day}',
    'apay.owesToday': 'Terutang menurut buku besar hari ini: {amount}',
    'apay.sendTo': 'Dikirim ke: {destination}',
    'apay.noDestination': 'Tidak ada tujuan yang ditulis.',
    'apay.less':
      'Buku besar berutang kurang dari yang diminta: ada pengembalian dana atau pembatalan yang masuk sejak itu. Mencatat ini sebagai dibayar mencatat angka hari ini, bukan angka permintaan.',
    'apay.more':
      'Buku besar berutang lebih dari yang diminta: ada pendapatan lain yang keluar dari masa tahan pengembalian dana sejak itu. Mencatat ini sebagai dibayar mencatat seluruh angka hari ini.',
    'apay.zero':
      'Tidak ada lagi yang dapat dibayarkan atas permintaan ini, jadi tidak dapat dicatat sebagai dibayar. Batalkan, atau catat bahwa pembayarannya tidak berhasil, dan pengajar dapat meminta lagi.',
    'apay.pay': 'Catat sebagai dibayar',
    'apay.fail': 'Pembayarannya tidak berhasil',
    'apay.cancel': 'Batalkan permintaan',
    'apay.who': 'Siapa yang mengirimnya',
    'apay.whoHint': 'Layanan uang seluler, bank, atau siapa pun yang memindahkan uangnya.',
    'apay.reference': 'Nomor rujukan pengirimannya',
    'apay.referenceHint':
      'Nomor rujukan milik pengirim sendiri, agar pembayaran dapat diperiksa nanti.',
    'apay.payWarn':
      'Ini menandai pendapatan sebagai dibayar dan mengirim pemberitahuan kepada pengajar bahwa uangnya telah dikirim. Ini tidak dapat diurungkan di halaman ini, jadi catatlah hanya setelah uangnya keluar.',
    'apay.payConfirm': 'Konfirmasi bahwa sudah dikirim: {amount}',
    'apay.what': 'Apa yang terjadi?',
    'apay.whatHint': 'Pengajar membaca ini.',
    'apay.failNote': 'Pendapatan tetap terutang, dan pengajar dapat meminta lagi.',
    'apay.failConfirm': 'Catat bahwa pembayarannya tidak berhasil',
    'apay.cancelNote':
      'Pengajar dikirimi pemberitahuan bahwa platform membatalkan permintaan itu. Pendapatan tetap terutang, dan pengajar dapat meminta lagi.',
    'apay.cancelConfirm': 'Batalkan',
    'apay.psScheduled': 'Menunggu dikirim',
    'apay.psProcessing': 'Sedang dikirim',
    'apay.psCompleted': 'Dibayar',
    'apay.psFailed': 'Tidak berhasil',
    'apay.psCancelled': 'Dibatalkan',
    'apay.closedTitle': 'Selesai',
    'apay.closedNone': 'Belum ada permintaan yang selesai.',
    'apay.sentBy': 'Dikirim oleh: {provider}',
    'apay.underReference': 'Dikirim dengan nomor rujukan: {reference}',
    'apay.paidOn': 'Dibayar pada: {day}',
    'apay.cancelledOn': 'Dibatalkan pada: {day}',
    'apay.why': 'Yang ditulis bagian keuangan: {reason}',
    'apay.holdTitle': 'Masa tahan pengembalian dana',
    'apay.holdBody':
      'Berapa lama sebuah pendapatan menunggu sebelum pengajar boleh meminta pembayarannya. Ini ada agar pengembalian dana masuk sebelum uangnya keluar: tanpanya, platform dapat membayar pengajar untuk penjualan yang kemudian harus dikembalikannya.',
    'apay.days': 'Hari',
    'apay.daysHint':
      'Bilangan bulat dari {min} sampai {max}. Berlaku untuk setiap pendapatan yang belum dibayar, sejak saat disimpan.',
    'apay.reasonLabel': 'Mengapa diubah?',
    'apay.reasonHint': 'Disimpan dalam jejak audit.',
    'apay.holdSave': 'Simpan masa tahan',
    'apay.nPaid':
      'Dicatat sebagai dibayar. Pendapatan di dalamnya ditandai dibayar, dan pemberitahuan telah dikirim kepada pengajar.',
    'apay.nPaidAmount': 'Jumlah yang dicatat: {amount}',
    'apay.nPaidCount': 'Pendapatan di dalamnya: {count}',
    'apay.nFailed':
      'Dicatat bahwa pembayarannya tidak berhasil. Pendapatan masih terutang, dan pemberitahuan yang menyebutkan alasannya telah dikirim kepada pengajar.',
    'apay.nCancelled':
      'Dibatalkan. Tidak ada uang yang telah berpindah, pendapatan masih terutang, dan pemberitahuan telah dikirim kepada pengajar.',
    'apay.nPolicy': 'Disimpan. Hari tunggu sebuah pendapatan mulai sekarang: {count}',
    'apay.eSignedOut': 'Masuk lagi terlebih dahulu.',
    'apay.eNotStaff':
      'Hanya staf keuangan atau administrator platform yang dapat melakukan itu. Tidak ada yang berubah.',
    'apay.eProvider':
      'Tulis siapa yang mengirimnya dan nomor rujukan pengirimannya, masing-masing paling sedikit {min} dan paling banyak {max} karakter. Tanpa keduanya pembayaran tidak dapat diperiksa nanti.',
    'apay.eReason':
      'Tulis apa yang terjadi, paling sedikit {min} dan paling banyak {max} karakter. Pengajar membacanya.',
    'apay.eDays': 'Masa tahan adalah bilangan bulat hari, dari {min} sampai {max}.',
    'apay.eWhy':
      'Tulis mengapa masa tahan diubah, paling banyak {max} karakter. Ini disimpan dalam jejak audit.',
    'apay.eGone': 'Permintaan itu sudah tidak ada. Muat ulang halaman ini.',
    'apay.eNotWaiting':
      'Permintaan itu tidak lagi menunggu, jadi tidak ada yang dicatat. Muat ulang halaman ini untuk melihat keadaannya.',
    'apay.eNothing':
      'Tidak ada lagi yang dapat dibayarkan atas permintaan itu, jadi tidak ada yang dicatat. Batalkan, atau catat bahwa pembayarannya tidak berhasil, dan pengajar dapat meminta lagi.',
    'apay.eRefused': 'Tidak tercatat. Tidak ada yang berubah.',
    'apay.eUnsure':
      'Tidak ada yang dapat mengatakan apakah itu tercatat. Muat ulang halaman ini dan lihat apa yang ditampilkannya sebelum melakukannya untuk kedua kalinya.',
    'apay.toReport': 'Laporan uang',
    'apay.toRefunds': 'Permintaan pengembalian dana',
  },
  ms: {
    'apay.eyebrow': 'Pentadbiran',
    'apay.back': 'Kembali ke pentadbiran',
    'apay.title': 'Bayaran kepada guru',
    'apay.lede':
      'Apa yang diminta oleh guru untuk dibayar, dan apa yang terhutang kepada mereka mengikut lejar hari ini. Merekodkan bayaran menandakan pendapatan sebagai dibayar dan menyimpan rujukan penghantarannya. Tiada apa-apa di halaman ini yang menghantar wang, dan tiada penyedia pembayaran yang disambungkan.',
    'apay.offLead': 'Pembayaran dimatikan, jadi tiada guru yang boleh memintanya.',
    'apay.offBody':
      'Meja ini masih berfungsi. Apabila sudah ada penyedia pembayaran, tempat untuk menghantar wang dan layanan cukai, pemilik menghidupkan pembayaran dan permintaan tiba di sini.',
    'apay.queueUnread':
      'Permintaan tidak dapat dibaca sekarang, jadi tiada satu pun disenaraikan dan tiada apa-apa yang boleh direkodkan. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'apay.waiting': 'Permintaan yang menunggu: {count}',
    'apay.hold': 'Hari menunggu bagi sesuatu pendapatan: {count}',
    'apay.amountUnread': 'jumlah yang tidak dapat dibaca',
    'apay.stOther': 'Keadaan yang tiada perkataannya di halaman ini',
    'apay.latest': 'Hanya yang terkini disenaraikan di sini: {count}',
    'apay.working': 'Sedang diproses…',
    'apay.owedTitle': 'Terhutang kepada guru hari ini',
    'apay.owedLede':
      'Apa yang telah diperoleh dan belum dibatalkan mahupun dibayar, dan berapa banyak daripadanya masih dalam tempoh tahanan bayaran balik. Permintaan ditunjukkan di sebelahnya kerana itu wang yang sama dilihat dari sisi lain: meminta tidak mengubah apa yang terhutang.',
    'apay.owedUnread':
      'Apa yang terhutang tidak dapat dibaca sekarang, jadi tiada angka ditunjukkan. Muatkan halaman ini semula.',
    'apay.owedNone': 'Tiada apa-apa yang terhutang kepada mana-mana guru.',
    'apay.owed': 'Terhutang: {amount}',
    'apay.owedNow': 'Sudah keluar daripada tempoh tahanan bayaran balik: {amount}',
    'apay.owedHeld': 'Masih dalam tempoh tahanan bayaran balik: {amount}',
    'apay.owedTeachers': 'Guru yang berhak dibayar: {count}',
    'apay.owedAsked': 'Diminta, dan belum dihantar: {amount}',
    'apay.owedPaid': 'Dibayar setakat ini: {amount}',
    'apay.owedReversed': 'Dibatalkan oleh bayaran balik: {amount}',
    'apay.total': 'Semuanya, selepas ditukar: {amount}',
    'apay.totalAsOf': 'Pada kadar yang direkodkan pada: {day}',
    'apay.totalNone':
      'Tiada jumlah ditunjukkan. Satu mata wang di sini tidak mempunyai kadar pertukaran yang direkodkan, dan menjumlahkan yang lain tanpanya akan menjadi jumlah yang meninggalkan sebahagian wang.',
    'apay.totalMissing': 'Tiada kadar direkodkan untuk: {codes}',
    'apay.totalRate': 'Kadar pertukaran',
    'apay.waitTitle': 'Menunggu',
    'apay.waitNone': 'Tiada permintaan yang menunggu.',
    'apay.noName': 'Guru yang namanya tidak direkodkan',
    'apay.asked': 'Yang diminta: {amount}',
    'apay.askedOn': 'Diminta pada: {day}',
    'apay.owesToday': 'Terhutang mengikut lejar hari ini: {amount}',
    'apay.sendTo': 'Dihantar ke: {destination}',
    'apay.noDestination': 'Tiada destinasi ditulis.',
    'apay.less':
      'Lejar berhutang kurang daripada yang diminta: ada bayaran balik atau pembatalan yang masuk sejak itu. Merekodkan ini sebagai dibayar merekodkan angka hari ini, bukan angka permintaan.',
    'apay.more':
      'Lejar berhutang lebih daripada yang diminta: ada pendapatan lain yang keluar daripada tempoh tahanan bayaran balik sejak itu. Merekodkan ini sebagai dibayar merekodkan seluruh angka hari ini.',
    'apay.zero':
      'Tiada lagi yang boleh dibayar atas permintaan ini, jadi ia tidak boleh direkodkan sebagai dibayar. Batalkannya, atau rekodkan bahawa bayarannya tidak berjaya, dan guru boleh meminta lagi.',
    'apay.pay': 'Rekodkan sebagai dibayar',
    'apay.fail': 'Bayarannya tidak berjaya',
    'apay.cancel': 'Batalkan permintaan',
    'apay.who': 'Siapa yang menghantarnya',
    'apay.whoHint':
      'Perkhidmatan wang mudah alih, bank, atau sesiapa sahaja yang memindahkan wang itu.',
    'apay.reference': 'Rujukan penghantarannya',
    'apay.referenceHint':
      'Rujukan milik penghantar sendiri, supaya bayaran boleh disemak kemudian.',
    'apay.payWarn':
      'Ini menandakan pendapatan sebagai dibayar dan menghantar pemberitahuan kepada guru bahawa wang telah dihantar. Ia tidak boleh dibuat asal di halaman ini, jadi rekodkannya hanya selepas wang itu keluar.',
    'apay.payConfirm': 'Sahkan bahawa ia telah dihantar: {amount}',
    'apay.what': 'Apa yang berlaku?',
    'apay.whatHint': 'Guru membaca ini.',
    'apay.failNote': 'Pendapatan kekal terhutang, dan guru boleh meminta lagi.',
    'apay.failConfirm': 'Rekodkan bahawa bayarannya tidak berjaya',
    'apay.cancelNote':
      'Guru dihantar pemberitahuan bahawa platform membatalkan permintaan itu. Pendapatan kekal terhutang, dan guru boleh meminta lagi.',
    'apay.cancelConfirm': 'Batalkannya',
    'apay.psScheduled': 'Menunggu untuk dihantar',
    'apay.psProcessing': 'Sedang dihantar',
    'apay.psCompleted': 'Dibayar',
    'apay.psFailed': 'Tidak berjaya',
    'apay.psCancelled': 'Dibatalkan',
    'apay.closedTitle': 'Selesai',
    'apay.closedNone': 'Belum ada permintaan yang selesai.',
    'apay.sentBy': 'Dihantar oleh: {provider}',
    'apay.underReference': 'Dihantar dengan rujukan: {reference}',
    'apay.paidOn': 'Dibayar pada: {day}',
    'apay.cancelledOn': 'Dibatalkan pada: {day}',
    'apay.why': 'Apa yang ditulis oleh bahagian kewangan: {reason}',
    'apay.holdTitle': 'Tempoh tahanan bayaran balik',
    'apay.holdBody':
      'Berapa lama sesuatu pendapatan menunggu sebelum guru boleh meminta bayarannya. Ia ada supaya bayaran balik masuk sebelum wang keluar: tanpanya, platform boleh membayar guru untuk jualan yang kemudian terpaksa dipulangkannya.',
    'apay.days': 'Hari',
    'apay.daysHint':
      'Nombor bulat daripada {min} hingga {max}. Ia terpakai kepada setiap pendapatan yang belum dibayar, dari saat ia disimpan.',
    'apay.reasonLabel': 'Mengapa ia berubah?',
    'apay.reasonHint': 'Disimpan dalam jejak audit.',
    'apay.holdSave': 'Simpan tempoh tahanan',
    'apay.nPaid':
      'Direkodkan sebagai dibayar. Pendapatan di dalamnya ditandakan dibayar, dan pemberitahuan telah dihantar kepada guru.',
    'apay.nPaidAmount': 'Jumlah yang direkodkan: {amount}',
    'apay.nPaidCount': 'Pendapatan di dalamnya: {count}',
    'apay.nFailed':
      'Direkodkan bahawa bayarannya tidak berjaya. Pendapatan masih terhutang, dan pemberitahuan yang menyatakan sebabnya telah dihantar kepada guru.',
    'apay.nCancelled':
      'Dibatalkan. Tiada wang yang telah bergerak, pendapatan masih terhutang, dan pemberitahuan telah dihantar kepada guru.',
    'apay.nPolicy': 'Disimpan. Hari menunggu bagi sesuatu pendapatan mulai sekarang: {count}',
    'apay.eSignedOut': 'Log masuk semula dahulu.',
    'apay.eNotStaff':
      'Hanya kakitangan kewangan atau pentadbir platform yang boleh melakukan itu. Tiada apa-apa yang berubah.',
    'apay.eProvider':
      'Tulis siapa yang menghantarnya dan rujukan penghantarannya, setiap satu sekurang-kurangnya {min} dan tidak lebih daripada {max} aksara. Tanpa kedua-duanya bayaran tidak boleh disemak kemudian.',
    'apay.eReason':
      'Tulis apa yang berlaku, sekurang-kurangnya {min} dan tidak lebih daripada {max} aksara. Guru membacanya.',
    'apay.eDays': 'Tempoh tahanan ialah bilangan bulat hari, daripada {min} hingga {max}.',
    'apay.eWhy':
      'Tulis mengapa tempoh tahanan berubah, tidak lebih daripada {max} aksara. Ia disimpan dalam jejak audit.',
    'apay.eGone': 'Permintaan itu sudah tiada. Muatkan halaman ini semula.',
    'apay.eNotWaiting':
      'Permintaan itu tidak lagi menunggu, jadi tiada apa-apa yang direkodkan. Muatkan halaman ini semula untuk melihat keadaannya.',
    'apay.eNothing':
      'Tiada lagi yang boleh dibayar atas permintaan itu, jadi tiada apa-apa yang direkodkan. Batalkannya, atau rekodkan bahawa bayarannya tidak berjaya, dan guru boleh meminta lagi.',
    'apay.eRefused': 'Itu tidak direkodkan. Tiada apa-apa yang berubah.',
    'apay.eUnsure':
      'Tiada sesiapa dapat mengatakan sama ada itu direkodkan. Muatkan halaman ini semula dan lihat apa yang ditunjukkannya sebelum melakukannya kali kedua.',
    'apay.toReport': 'Laporan wang',
    'apay.toRefunds': 'Permintaan bayaran balik',
  },
  bn: {
    'apay.eyebrow': 'প্রশাসন',
    'apay.back': 'প্রশাসনে ফিরে যান',
    'apay.title': 'শিক্ষকদের পরিশোধ',
    'apay.lede':
      'শিক্ষকেরা যা পরিশোধ চেয়েছেন, এবং খাতা অনুযায়ী আজ তাঁদের যা পাওনা। পরিশোধ নথিভুক্ত করলে আয় পরিশোধিত বলে চিহ্নিত হয় এবং যে রেফারেন্সে তা পাঠানো হয়েছে সেটি রাখা হয়। এই পাতার কিছুই টাকা পাঠায় না, এবং কোনো পরিশোধ-সেবাদাতা যুক্ত নেই।',
    'apay.offLead': 'পরিশোধ বন্ধ আছে, তাই কোনো শিক্ষক তা চাইতে পারেন না।',
    'apay.offBody':
      'এই ডেস্ক তবু কাজ করে। পরিশোধ-সেবাদাতা, টাকা পাঠানোর জায়গা এবং করের ব্যবস্থা হলে মালিক পরিশোধ চালু করবেন এবং অনুরোধ এখানে আসবে।',
    'apay.queueUnread':
      'অনুরোধগুলো এই মুহূর্তে পড়া যায়নি, তাই কোনোটি দেখানো হয়নি এবং কিছুই নথিভুক্ত করা যাচ্ছে না। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'apay.waiting': 'অপেক্ষমাণ অনুরোধ: {count}',
    'apay.hold': 'একটি আয় যত দিন অপেক্ষা করে: {count}',
    'apay.amountUnread': 'একটি অঙ্ক যা পড়া যায়নি',
    'apay.stOther': 'এমন একটি অবস্থা যার জন্য এই পাতার কোনো শব্দ নেই',
    'apay.latest': 'এখানে শুধু সাম্প্রতিকগুলো তালিকায় আছে: {count}',
    'apay.working': 'কাজ চলছে…',
    'apay.owedTitle': 'আজ শিক্ষকদের পাওনা',
    'apay.owedLede':
      'যা আয় হয়েছে এবং ফেরতও যায়নি, পরিশোধও হয়নি, আর তার কতটা এখনো অর্থ ফেরতের আটকের ভেতরে আছে। অনুরোধ তার পাশে দেখানো হয় কারণ এটি অন্য দিক থেকে দেখা একই টাকা: চাইলে পাওনা বদলায় না।',
    'apay.owedUnread':
      'কী পাওনা তা এই মুহূর্তে পড়া যায়নি, তাই কোনো অঙ্ক দেখানো হয়নি। পাতাটি আবার লোড করুন।',
    'apay.owedNone': 'কোনো শিক্ষকের কিছু পাওনা নেই।',
    'apay.owed': 'পাওনা: {amount}',
    'apay.owedNow': 'অর্থ ফেরতের আটক থেকে বেরিয়েছে: {amount}',
    'apay.owedHeld': 'এখনো অর্থ ফেরতের আটকের ভেতরে: {amount}',
    'apay.owedTeachers': 'যে শিক্ষকদের পাওনা আছে: {count}',
    'apay.owedAsked': 'চাওয়া হয়েছে, এখনো পাঠানো হয়নি: {amount}',
    'apay.owedPaid': 'এ পর্যন্ত পরিশোধিত: {amount}',
    'apay.owedReversed': 'অর্থ ফেরতের কারণে ফেরত গেছে: {amount}',
    'apay.total': 'সবটা, রূপান্তরের পরে: {amount}',
    'apay.totalAsOf': 'যে দিনের নথিভুক্ত হারে: {day}',
    'apay.totalNone':
      'কোনো মোট দেখানো হয়নি। এখানকার একটি মুদ্রার কোনো নথিভুক্ত বিনিময় হার নেই, আর সেটি ছাড়া বাকিগুলো যোগ করলে এমন মোট হতো যাতে টাকা বাদ পড়ে।',
    'apay.totalMissing': 'যেগুলোর কোনো হার নথিভুক্ত নেই: {codes}',
    'apay.totalRate': 'বিনিময় হার',
    'apay.waitTitle': 'অপেক্ষমাণ',
    'apay.waitNone': 'কোনো অনুরোধ অপেক্ষায় নেই।',
    'apay.noName': 'একজন শিক্ষক যাঁর নাম নথিভুক্ত নেই',
    'apay.asked': 'যা চাওয়া হয়েছে: {amount}',
    'apay.askedOn': 'চাওয়ার তারিখ: {day}',
    'apay.owesToday': 'খাতা অনুযায়ী আজ পাওনা: {amount}',
    'apay.sendTo': 'যেখানে পাঠানো হবে: {destination}',
    'apay.noDestination': 'কোনো গন্তব্য লেখা হয়নি।',
    'apay.less':
      'খাতা অনুযায়ী পাওনা চাওয়া অঙ্কের চেয়ে কম: এর মধ্যে কোনো অর্থ ফেরত হয়েছে বা কোনো আয় ফেরত গেছে। এটি পরিশোধিত বলে নথিভুক্ত করলে আজকের অঙ্ক নথিভুক্ত হয়, অনুরোধের অঙ্ক নয়।',
    'apay.more':
      'খাতা অনুযায়ী পাওনা চাওয়া অঙ্কের চেয়ে বেশি: এর মধ্যে আরও আয় অর্থ ফেরতের আটক থেকে বেরিয়েছে। এটি পরিশোধিত বলে নথিভুক্ত করলে আজকের পুরো অঙ্ক নথিভুক্ত হয়।',
    'apay.zero':
      'এই অনুরোধে আর কিছু পরিশোধযোগ্য নেই, তাই এটি পরিশোধিত বলে নথিভুক্ত করা যায় না। এটি বাতিল করুন, অথবা নথিভুক্ত করুন যে পরিশোধ সম্পন্ন হয়নি, তাহলে শিক্ষক আবার চাইতে পারবেন।',
    'apay.pay': 'পরিশোধিত বলে নথিভুক্ত করুন',
    'apay.fail': 'পরিশোধ সম্পন্ন হয়নি',
    'apay.cancel': 'অনুরোধ বাতিল করুন',
    'apay.who': 'কে পাঠিয়েছে',
    'apay.whoHint': 'কোনো মোবাইল মানি সেবা, কোনো ব্যাংক, অথবা যে-ই টাকা সরিয়েছে।',
    'apay.reference': 'যে রেফারেন্সে পাঠানো হয়েছে',
    'apay.referenceHint': 'প্রেরকের নিজের রেফারেন্স, যাতে পরিশোধটি পরে যাচাই করা যায়।',
    'apay.payWarn':
      'এতে আয় পরিশোধিত বলে চিহ্নিত হয় এবং শিক্ষকের কাছে বিজ্ঞপ্তি যায় যে টাকা পাঠানো হয়েছে। এই পাতায় তা ফিরিয়ে নেওয়া যায় না, তাই টাকা বেরিয়ে যাওয়ার পরেই নথিভুক্ত করুন।',
    'apay.payConfirm': 'নিশ্চিত করুন যে পাঠানো হয়েছে: {amount}',
    'apay.what': 'কী হয়েছিল?',
    'apay.whatHint': 'শিক্ষক এটি পড়েন।',
    'apay.failNote': 'আয় পাওনাই থাকে, এবং শিক্ষক আবার চাইতে পারেন।',
    'apay.failConfirm': 'নথিভুক্ত করুন যে পরিশোধ সম্পন্ন হয়নি',
    'apay.cancelNote':
      'শিক্ষককে বিজ্ঞপ্তি পাঠানো হয় যে প্ল্যাটফর্ম অনুরোধটি বাতিল করেছে। আয় পাওনাই থাকে, এবং শিক্ষক আবার চাইতে পারেন।',
    'apay.cancelConfirm': 'বাতিল করুন',
    'apay.psScheduled': 'পাঠানোর অপেক্ষায়',
    'apay.psProcessing': 'পাঠানো হচ্ছে',
    'apay.psCompleted': 'পরিশোধিত',
    'apay.psFailed': 'সম্পন্ন হয়নি',
    'apay.psCancelled': 'বাতিল',
    'apay.closedTitle': 'নিষ্পন্ন',
    'apay.closedNone': 'এখনো কোনো অনুরোধ নিষ্পন্ন হয়নি।',
    'apay.sentBy': 'যে পাঠিয়েছে: {provider}',
    'apay.underReference': 'যে রেফারেন্সে পাঠানো হয়েছে: {reference}',
    'apay.paidOn': 'পরিশোধের তারিখ: {day}',
    'apay.cancelledOn': 'বাতিলের তারিখ: {day}',
    'apay.why': 'অর্থ বিভাগ যা লিখেছে: {reason}',
    'apay.holdTitle': 'অর্থ ফেরতের আটক',
    'apay.holdBody':
      'শিক্ষক পরিশোধ চাইতে পারার আগে একটি আয় কত দিন অপেক্ষা করে। এটি আছে যাতে টাকা বেরোনোর আগেই অর্থ ফেরত হয়ে যায়: এটি না থাকলে প্ল্যাটফর্ম এমন বিক্রির জন্য শিক্ষককে পরিশোধ করতে পারে যা পরে তাকে ফেরত দিতে হয়।',
    'apay.days': 'দিন',
    'apay.daysHint':
      '{min} থেকে {max} পর্যন্ত একটি পূর্ণসংখ্যা। সংরক্ষণের মুহূর্ত থেকে এটি এখনো পরিশোধ না হওয়া প্রতিটি আয়ে প্রযোজ্য।',
    'apay.reasonLabel': 'এটি কেন বদলাচ্ছে?',
    'apay.reasonHint': 'অডিট লগে রাখা হয়।',
    'apay.holdSave': 'আটক সংরক্ষণ করুন',
    'apay.nPaid':
      'পরিশোধিত বলে নথিভুক্ত হয়েছে। এতে থাকা আয় পরিশোধিত বলে চিহ্নিত হয়েছে, এবং শিক্ষককে একটি বিজ্ঞপ্তি পাঠানো হয়েছে।',
    'apay.nPaidAmount': 'নথিভুক্ত অঙ্ক: {amount}',
    'apay.nPaidCount': 'এতে থাকা আয়: {count}',
    'apay.nFailed':
      'নথিভুক্ত হয়েছে যে পরিশোধ সম্পন্ন হয়নি। আয় এখনো পাওনা, এবং কারণ জানিয়ে শিক্ষককে একটি বিজ্ঞপ্তি পাঠানো হয়েছে।',
    'apay.nCancelled':
      'বাতিল হয়েছে। কোনো টাকা নড়েনি, আয় এখনো পাওনা, এবং শিক্ষককে একটি বিজ্ঞপ্তি পাঠানো হয়েছে।',
    'apay.nPolicy': 'সংরক্ষিত হয়েছে। এখন থেকে একটি আয় যত দিন অপেক্ষা করে: {count}',
    'apay.eSignedOut': 'আগে আবার সাইন ইন করুন।',
    'apay.eNotStaff':
      'এটি কেবল অর্থ বিভাগের কর্মীরা বা প্ল্যাটফর্মের একজন প্রশাসক করতে পারেন। কিছুই বদলায়নি।',
    'apay.eProvider':
      'কে পাঠিয়েছে এবং কোন রেফারেন্সে পাঠানো হয়েছে তা লিখুন, প্রতিটি কমপক্ষে {min} এবং সর্বোচ্চ {max} অক্ষরে। এগুলো ছাড়া পরিশোধটি পরে যাচাই করা যায় না।',
    'apay.eReason':
      'কী হয়েছিল তা লিখুন, কমপক্ষে {min} এবং সর্বোচ্চ {max} অক্ষরে। শিক্ষক এটি পড়েন।',
    'apay.eDays': 'আটক হলো দিনের একটি পূর্ণসংখ্যা, {min} থেকে {max}।',
    'apay.eWhy': 'আটক কেন বদলাচ্ছে তা লিখুন, সর্বোচ্চ {max} অক্ষরে। এটি অডিট লগে রাখা হয়।',
    'apay.eGone': 'ওই অনুরোধটি আর নেই। পাতাটি আবার লোড করুন।',
    'apay.eNotWaiting':
      'ওই অনুরোধটি আর অপেক্ষায় নেই, তাই কিছুই নথিভুক্ত হয়নি। সেটি কোথায় দাঁড়িয়ে আছে দেখতে পাতাটি আবার লোড করুন।',
    'apay.eNothing':
      'ওই অনুরোধে আর কিছু পরিশোধযোগ্য নেই, তাই কিছুই নথিভুক্ত হয়নি। এটি বাতিল করুন, অথবা নথিভুক্ত করুন যে পরিশোধ সম্পন্ন হয়নি, তাহলে শিক্ষক আবার চাইতে পারবেন।',
    'apay.eRefused': 'এটি নথিভুক্ত হয়নি। কিছুই বদলায়নি।',
    'apay.eUnsure':
      'সেটি নথিভুক্ত হয়েছে কি না কেউ বলতে পারে না। দ্বিতীয়বার করার আগে পাতাটি আবার লোড করুন এবং সেটি কী দেখাচ্ছে দেখুন।',
    'apay.toReport': 'অর্থের প্রতিবেদন',
    'apay.toRefunds': 'অর্থ ফেরতের অনুরোধ',
  },
  hi: {
    'apay.eyebrow': 'प्रशासन',
    'apay.back': 'प्रशासन पर वापस',
    'apay.title': 'शिक्षकों के भुगतान',
    'apay.lede':
      'शिक्षकों ने जो भुगतान माँगा है, और जो आज खाते के अनुसार उनका बकाया है। भुगतान दर्ज करने से कमाई भुगतान की हुई मानी जाती है और वह संदर्भ सुरक्षित रहता है जिसके अंतर्गत उसे भेजा गया। इस पृष्ठ की कोई चीज़ पैसा नहीं भेजती, और कोई भुगतान प्रदाता जुड़ा नहीं है।',
    'apay.offLead': 'भुगतान बंद हैं, इसलिए कोई शिक्षक भुगतान नहीं माँग सकता।',
    'apay.offBody':
      'यह डेस्क फिर भी काम करता है। जब भुगतान प्रदाता, पैसा भेजने की जगह और कर की व्यवस्था होंगे, तब मालिक भुगतान चालू करेगा और अनुरोध यहाँ आएँगे।',
    'apay.queueUnread':
      'अनुरोध अभी पढ़े नहीं जा सके, इसलिए कोई नहीं दिखाया गया और कुछ दर्ज नहीं किया जा सकता। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'apay.waiting': 'प्रतीक्षा में अनुरोध: {count}',
    'apay.hold': 'कमाई के रुकने के दिन: {count}',
    'apay.amountUnread': 'एक राशि जो पढ़ी नहीं जा सकी',
    'apay.stOther': 'ऐसी स्थिति जिसके लिए इस पृष्ठ के पास कोई शब्द नहीं',
    'apay.latest': 'यहाँ केवल सबसे नई सूचीबद्ध हैं: {count}',
    'apay.working': 'काम चल रहा है…',
    'apay.owedTitle': 'आज शिक्षकों का बकाया',
    'apay.owedLede':
      'जो कमाया गया और न वापस हुआ न भुगतान हुआ, और उसमें से कितना अभी रिफ़ंड की रोक के भीतर है। अनुरोध उसके साथ इसलिए दिखाया जाता है कि यह वही पैसा है जो दूसरी ओर से देखा गया है: माँगने से बकाया नहीं बदलता।',
    'apay.owedUnread':
      'जो बकाया है वह अभी पढ़ा नहीं जा सका, इसलिए कोई अंक नहीं दिखाया गया। पृष्ठ फिर से लोड करें।',
    'apay.owedNone': 'किसी शिक्षक का कुछ बकाया नहीं है।',
    'apay.owed': 'बकाया: {amount}',
    'apay.owedNow': 'रिफ़ंड की रोक से बाहर: {amount}',
    'apay.owedHeld': 'अभी रिफ़ंड की रोक के भीतर: {amount}',
    'apay.owedTeachers': 'शिक्षक जिनका कुछ बकाया है: {count}',
    'apay.owedAsked': 'माँगा गया, और अभी भेजा नहीं गया: {amount}',
    'apay.owedPaid': 'अब तक भुगतान हुआ: {amount}',
    'apay.owedReversed': 'रिफ़ंड से वापस हुआ: {amount}',
    'apay.total': 'सब कुछ, बदलकर: {amount}',
    'apay.totalAsOf': 'उन दरों पर जो इस दिन दर्ज थीं: {day}',
    'apay.totalNone':
      'कोई कुल नहीं दिखाया गया। यहाँ की एक मुद्रा की कोई विनिमय दर दर्ज नहीं है, और उसके बिना बाक़ी को जोड़ना ऐसा कुल होता जिसमें पैसा छूट जाता।',
    'apay.totalMissing': 'जिनकी कोई दर दर्ज नहीं: {codes}',
    'apay.totalRate': 'विनिमय दरें',
    'apay.waitTitle': 'प्रतीक्षा में',
    'apay.waitNone': 'कोई अनुरोध प्रतीक्षा में नहीं है।',
    'apay.noName': 'एक शिक्षक जिसका नाम दर्ज नहीं है',
    'apay.asked': 'माँगी गई राशि: {amount}',
    'apay.askedOn': 'माँगने की तारीख़: {day}',
    'apay.owesToday': 'खाते के अनुसार आज बकाया: {amount}',
    'apay.sendTo': 'यहाँ भेजा जाए: {destination}',
    'apay.noDestination': 'पैसा भेजने की कोई जगह नहीं लिखी गई।',
    'apay.less':
      'खाते के अनुसार बकाया माँगी गई राशि से कम है: तब से कोई रिफ़ंड हुआ है या कोई कमाई वापस हुई है। इसे भुगतान हुआ दर्ज करने से आज का अंक दर्ज होता है, अनुरोध का नहीं।',
    'apay.more':
      'खाते के अनुसार बकाया माँगी गई राशि से अधिक है: तब से और कमाइयाँ रिफ़ंड की रोक से बाहर आई हैं। इसे भुगतान हुआ दर्ज करने से आज का पूरा अंक दर्ज होता है।',
    'apay.zero':
      'इस अनुरोध पर अब कुछ भुगतान योग्य नहीं है, इसलिए इसे भुगतान हुआ दर्ज नहीं किया जा सकता। इसे रद्द करें, या दर्ज करें कि भुगतान नहीं हो सका, और शिक्षक फिर से माँग सकता है।',
    'apay.pay': 'भुगतान हुआ दर्ज करें',
    'apay.fail': 'भुगतान नहीं हो सका',
    'apay.cancel': 'अनुरोध रद्द करें',
    'apay.who': 'किसने भेजा',
    'apay.whoHint': 'कोई मोबाइल मनी सेवा, कोई बैंक, या जिसने भी पैसा पहुँचाया।',
    'apay.reference': 'वह संदर्भ जिसके अंतर्गत भेजा गया',
    'apay.referenceHint': 'भेजने वाले का अपना संदर्भ, ताकि भुगतान बाद में जाँचा जा सके।',
    'apay.payWarn':
      'इससे कमाई भुगतान की हुई मानी जाती है और शिक्षक को सूचना जाती है कि पैसा भेज दिया गया। इसे इस पृष्ठ पर वापस नहीं किया जा सकता, इसलिए पैसा निकल जाने के बाद ही दर्ज करें।',
    'apay.payConfirm': 'पुष्टि करें कि भेज दिया गया: {amount}',
    'apay.what': 'क्या हुआ?',
    'apay.whatHint': 'शिक्षक इसे पढ़ता है।',
    'apay.failNote': 'कमाई बकाया रहती है, और शिक्षक फिर से माँग सकता है।',
    'apay.failConfirm': 'दर्ज करें कि भुगतान नहीं हो सका',
    'apay.cancelNote':
      'शिक्षक को सूचना भेजी जाती है कि प्लेटफ़ॉर्म ने अनुरोध रद्द कर दिया। कमाई बकाया रहती है, और शिक्षक फिर से माँग सकता है।',
    'apay.cancelConfirm': 'रद्द करें',
    'apay.psScheduled': 'भेजे जाने की प्रतीक्षा में',
    'apay.psProcessing': 'भेजा जा रहा है',
    'apay.psCompleted': 'भुगतान हो गया',
    'apay.psFailed': 'नहीं हो सका',
    'apay.psCancelled': 'रद्द',
    'apay.closedTitle': 'निपट चुके',
    'apay.closedNone': 'अभी कोई अनुरोध निपटा नहीं है।',
    'apay.sentBy': 'भेजने वाला: {provider}',
    'apay.underReference': 'इस संदर्भ के अंतर्गत भेजा गया: {reference}',
    'apay.paidOn': 'भुगतान की तारीख़: {day}',
    'apay.cancelledOn': 'रद्द करने की तारीख़: {day}',
    'apay.why': 'वित्त विभाग ने लिखा: {reason}',
    'apay.holdTitle': 'रिफ़ंड की रोक',
    'apay.holdBody':
      'कोई कमाई कितने समय रुकती है, इससे पहले कि शिक्षक उसका भुगतान माँग सके। यह इसलिए है कि रिफ़ंड पैसा निकलने से पहले हो जाए: इसके बिना प्लेटफ़ॉर्म किसी शिक्षक को ऐसी बिक्री का भुगतान कर सकता है जिसे बाद में लौटाना पड़े।',
    'apay.days': 'दिन',
    'apay.daysHint':
      '{min} से {max} तक एक पूर्ण संख्या। सहेजे जाते ही यह हर उस कमाई पर लागू होती है जिसका भुगतान अभी नहीं हुआ।',
    'apay.reasonLabel': 'यह क्यों बदल रही है?',
    'apay.reasonHint': 'ऑडिट रिकॉर्ड में रखा जाता है।',
    'apay.holdSave': 'रोक सहेजें',
    'apay.nPaid':
      'भुगतान हुआ दर्ज हो गया। इसकी कमाइयाँ भुगतान की हुई मानी गईं, और शिक्षक को सूचना भेज दी गई।',
    'apay.nPaidAmount': 'दर्ज की गई राशि: {amount}',
    'apay.nPaidCount': 'इसमें कमाइयाँ: {count}',
    'apay.nFailed':
      'दर्ज हो गया कि भुगतान नहीं हो सका। कमाई अब भी बकाया है, और कारण बताने वाली सूचना शिक्षक को भेज दी गई।',
    'apay.nCancelled':
      'रद्द हो गया। कोई पैसा नहीं हिला था, कमाई अब भी बकाया है, और शिक्षक को सूचना भेज दी गई।',
    'apay.nPolicy': 'सहेज लिया गया। अब से कमाई के रुकने के दिन: {count}',
    'apay.eSignedOut': 'पहले दोबारा साइन इन करें।',
    'apay.eNotStaff':
      'यह केवल वित्त विभाग के कर्मचारी या प्लेटफ़ॉर्म का प्रशासक कर सकता है। कुछ नहीं बदला।',
    'apay.eProvider':
      'लिखें कि किसने भेजा और किस संदर्भ के अंतर्गत, हर एक कम से कम {min} और अधिक से अधिक {max} अक्षरों में। इनके बिना भुगतान बाद में जाँचा नहीं जा सकता।',
    'apay.eReason':
      'लिखें कि क्या हुआ, कम से कम {min} और अधिक से अधिक {max} अक्षरों में। शिक्षक इसे पढ़ता है।',
    'apay.eDays': 'रोक दिनों की पूर्ण संख्या है, {min} से {max} तक।',
    'apay.eWhy':
      'लिखें कि रोक क्यों बदल रही है, अधिक से अधिक {max} अक्षरों में। यह ऑडिट रिकॉर्ड में रखा जाता है।',
    'apay.eGone': 'वह अनुरोध अब नहीं है। पृष्ठ फिर से लोड करें।',
    'apay.eNotWaiting':
      'वह अनुरोध अब प्रतीक्षा में नहीं है, इसलिए कुछ दर्ज नहीं हुआ। वह कहाँ खड़ा है यह देखने के लिए पृष्ठ फिर से लोड करें।',
    'apay.eNothing':
      'उस अनुरोध पर अब कुछ भुगतान योग्य नहीं है, इसलिए कुछ दर्ज नहीं हुआ। इसे रद्द करें, या दर्ज करें कि भुगतान नहीं हो सका, और शिक्षक फिर से माँग सकता है।',
    'apay.eRefused': 'यह दर्ज नहीं हुआ। कुछ नहीं बदला।',
    'apay.eUnsure':
      'कोई नहीं कह सकता कि वह दर्ज हुआ या नहीं। दूसरी बार करने से पहले पृष्ठ फिर से लोड करें और देखें कि वह क्या दिखाता है।',
    'apay.toReport': 'पैसे की रिपोर्ट',
    'apay.toRefunds': 'रिफ़ंड के अनुरोध',
  },
  fr: {
    'apay.eyebrow': 'Administration',
    'apay.back': 'Retour à l’administration',
    'apay.title': 'Versements aux enseignants',
    'apay.lede':
      'Ce que les enseignants ont demandé à se faire verser, et ce que le registre leur doit aujourd’hui. Enregistrer un versement marque les revenus comme payés et conserve la référence sous laquelle il a été envoyé. Rien sur cette page n’envoie d’argent, et aucun prestataire de paiement n’est connecté.',
    'apay.offLead': 'Les versements sont désactivés, aucun enseignant ne peut donc en demander.',
    'apay.offBody':
      'Ce guichet fonctionne quand même. Quand un prestataire de paiement, un endroit où envoyer l’argent et un traitement fiscal existeront, le propriétaire activera les versements et les demandes arriveront ici.',
    'apay.queueUnread':
      'Les demandes n’ont pas pu être lues pour le moment ; aucune n’est donc affichée et rien ne peut être enregistré. Rien n’a été modifié. Rechargez la page.',
    'apay.waiting': 'Demandes en attente : {count}',
    'apay.hold': 'Jours d’attente d’un revenu : {count}',
    'apay.amountUnread': 'un montant qui n’a pas pu être lu',
    'apay.stOther': 'Un état pour lequel cette page n’a pas de mot',
    'apay.latest': 'Seuls les plus récents sont affichés ici : {count}',
    'apay.working': 'En cours…',
    'apay.owedTitle': 'Dû aux enseignants aujourd’hui',
    'apay.owedLede':
      'Ce qui a été gagné sans être ni annulé ni versé, et la part qui se trouve encore dans la retenue pour remboursement. Une demande est affichée à côté parce que c’est le même argent vu de l’autre côté : demander ne change pas ce qui est dû.',
    'apay.owedUnread':
      'Ce qui est dû n’a pas pu être lu pour le moment ; aucun chiffre n’est donc affiché. Rechargez la page.',
    'apay.owedNone': 'Rien n’est dû à aucun enseignant.',
    'apay.owed': 'Dû : {amount}',
    'apay.owedNow': 'Sorti de la retenue pour remboursement : {amount}',
    'apay.owedHeld': 'Encore dans la retenue pour remboursement : {amount}',
    'apay.owedTeachers': 'Enseignants à qui quelque chose est dû : {count}',
    'apay.owedAsked': 'Demandé, et pas encore envoyé : {amount}',
    'apay.owedPaid': 'Versé jusqu’ici : {amount}',
    'apay.owedReversed': 'Annulé par des remboursements : {amount}',
    'apay.total': 'Le tout, converti : {amount}',
    'apay.totalAsOf': 'Aux taux enregistrés le : {day}',
    'apay.totalNone':
      'Aucun total n’est affiché. Une devise ici n’a pas de taux de change enregistré, et additionner les autres sans elle donnerait un total qui laisse de l’argent de côté.',
    'apay.totalMissing': 'Aucun taux n’est enregistré pour : {codes}',
    'apay.totalRate': 'Taux de change',
    'apay.waitTitle': 'En attente',
    'apay.waitNone': 'Aucune demande n’est en attente.',
    'apay.noName': 'Un enseignant sans nom enregistré',
    'apay.asked': 'Montant demandé : {amount}',
    'apay.askedOn': 'Demandé le : {day}',
    'apay.owesToday': 'Ce que le registre doit aujourd’hui : {amount}',
    'apay.sendTo': 'À envoyer à : {destination}',
    'apay.noDestination': 'Aucune destination n’a été écrite.',
    'apay.less':
      'Le registre doit moins que ce qui a été demandé : un remboursement ou une annulation est arrivé depuis. Enregistrer ceci comme payé enregistre le chiffre d’aujourd’hui, pas celui de la demande.',
    'apay.more':
      'Le registre doit plus que ce qui a été demandé : d’autres revenus sont sortis de la retenue pour remboursement depuis. Enregistrer ceci comme payé enregistre tout le chiffre d’aujourd’hui.',
    'apay.zero':
      'Plus rien ne peut être versé sur cette demande, elle ne peut donc pas être enregistrée comme payée. Annulez-la, ou enregistrez que le versement n’a pas abouti, et l’enseignant pourra redemander.',
    'apay.pay': 'Enregistrer comme payée',
    'apay.fail': 'Le versement n’a pas abouti',
    'apay.cancel': 'Annuler la demande',
    'apay.who': 'Qui l’a envoyé',
    'apay.whoHint': 'Un service de mobile money, une banque, ou quiconque a déplacé l’argent.',
    'apay.reference': 'La référence sous laquelle il a été envoyé',
    'apay.referenceHint':
      'La référence de l’expéditeur lui-même, pour que le versement puisse être vérifié plus tard.',
    'apay.payWarn':
      'Cela marque les revenus comme payés et envoie à l’enseignant une notification indiquant que l’argent a été envoyé. Cela ne peut pas être annulé sur cette page ; ne l’enregistrez donc qu’une fois l’argent parti.',
    'apay.payConfirm': 'Confirmer que c’est envoyé : {amount}',
    'apay.what': 'Que s’est-il passé ?',
    'apay.whatHint': 'L’enseignant lit ceci.',
    'apay.failNote': 'Les revenus restent dus, et l’enseignant peut redemander.',
    'apay.failConfirm': 'Enregistrer que le versement n’a pas abouti',
    'apay.cancelNote':
      'L’enseignant reçoit une notification indiquant que la plateforme a annulé la demande. Les revenus restent dus, et l’enseignant peut redemander.',
    'apay.cancelConfirm': 'L’annuler',
    'apay.psScheduled': 'En attente d’envoi',
    'apay.psProcessing': 'En cours d’envoi',
    'apay.psCompleted': 'Payée',
    'apay.psFailed': 'N’a pas abouti',
    'apay.psCancelled': 'Annulée',
    'apay.closedTitle': 'Terminées',
    'apay.closedNone': 'Aucune demande n’est encore terminée.',
    'apay.sentBy': 'Envoyé par : {provider}',
    'apay.underReference': 'Envoyé sous la référence : {reference}',
    'apay.paidOn': 'Versé le : {day}',
    'apay.cancelledOn': 'Annulée le : {day}',
    'apay.why': 'Ce que le service financier a écrit : {reason}',
    'apay.holdTitle': 'La retenue pour remboursement',
    'apay.holdBody':
      'Combien de temps un revenu attend avant qu’un enseignant puisse en demander le versement. Elle existe pour qu’un remboursement arrive avant que l’argent parte : sans elle, la plateforme peut payer un enseignant pour une vente qu’elle devra ensuite rembourser.',
    'apay.days': 'Jours',
    'apay.daysHint':
      'Un nombre entier de {min} à {max}. Il s’applique à chaque revenu pas encore versé, dès qu’il est enregistré.',
    'apay.reasonLabel': 'Pourquoi change-t-elle ?',
    'apay.reasonHint': 'Conservé dans le journal d’audit.',
    'apay.holdSave': 'Enregistrer la retenue',
    'apay.nPaid':
      'Enregistrée comme payée. Les revenus qu’elle contient sont marqués comme payés, et une notification a été envoyée à l’enseignant.',
    'apay.nPaidAmount': 'Montant enregistré : {amount}',
    'apay.nPaidCount': 'Revenus qu’elle contient : {count}',
    'apay.nFailed':
      'Il est enregistré que le versement n’a pas abouti. Les revenus sont toujours dus, et une notification en donnant la raison a été envoyée à l’enseignant.',
    'apay.nCancelled':
      'Annulée. Aucun argent n’avait bougé, les revenus sont toujours dus, et une notification a été envoyée à l’enseignant.',
    'apay.nPolicy': 'Enregistré. Jours d’attente d’un revenu désormais : {count}',
    'apay.eSignedOut': 'Reconnectez-vous d’abord.',
    'apay.eNotStaff':
      'Seuls le personnel du service financier ou un administrateur de la plateforme peuvent faire cela. Rien n’a été modifié.',
    'apay.eProvider':
      'Écrivez qui l’a envoyé et la référence sous laquelle il a été envoyé, chacun en au moins {min} et au plus {max} caractères. Sans eux, le versement ne peut pas être vérifié plus tard.',
    'apay.eReason':
      'Écrivez ce qui s’est passé, en au moins {min} et au plus {max} caractères. L’enseignant le lit.',
    'apay.eDays': 'La retenue est un nombre entier de jours, de {min} à {max}.',
    'apay.eWhy':
      'Écrivez pourquoi la retenue change, en au plus {max} caractères. C’est conservé dans le journal d’audit.',
    'apay.eGone': 'Cette demande n’existe plus. Rechargez la page.',
    'apay.eNotWaiting':
      'Cette demande n’est plus en attente, rien n’a donc été enregistré. Rechargez la page pour voir où elle en est.',
    'apay.eNothing':
      'Plus rien ne peut être versé sur cette demande, rien n’a donc été enregistré. Annulez-la, ou enregistrez que le versement n’a pas abouti, et l’enseignant pourra redemander.',
    'apay.eRefused': 'Cela n’a pas été enregistré. Rien n’a été modifié.',
    'apay.eUnsure':
      'Personne ne peut dire si cela a été enregistré. Rechargez la page et regardez ce qu’elle affiche avant de le refaire.',
    'apay.toReport': 'Rapport sur l’argent',
    'apay.toRefunds': 'Demandes de remboursement',
  },
  es: {
    'apay.eyebrow': 'Administración',
    'apay.back': 'Volver a la administración',
    'apay.title': 'Pagos a docentes',
    'apay.lede':
      'Lo que los docentes han pedido que se les pague, y lo que el libro de cuentas les debe hoy. Registrar un pago marca los ingresos como pagados y conserva la referencia con la que se envió. Nada en esta página envía dinero, y no hay ningún proveedor de pagos conectado.',
    'apay.offLead': 'Los pagos están desactivados, así que ningún docente puede pedir uno.',
    'apay.offBody':
      'Este mostrador funciona igualmente. Cuando existan un proveedor de pagos, un lugar adonde enviar el dinero y un tratamiento fiscal, el propietario activará los pagos y las solicitudes llegarán aquí.',
    'apay.queueUnread':
      'Las solicitudes no se pudieron leer en este momento, así que no se muestra ninguna y no se puede registrar nada. No se cambió nada. Vuelva a cargar la página.',
    'apay.waiting': 'Solicitudes en espera: {count}',
    'apay.hold': 'Días que espera un ingreso: {count}',
    'apay.amountUnread': 'un importe que no se pudo leer',
    'apay.stOther': 'Un estado para el que esta página no tiene palabra',
    'apay.latest': 'Aquí solo se muestran los más recientes: {count}',
    'apay.working': 'Procesando…',
    'apay.owedTitle': 'Lo que se debe hoy a los docentes',
    'apay.owedLede':
      'Lo que se ha ganado y no se ha revertido ni pagado, y cuánto de ello sigue dentro de la retención por reembolso. La solicitud se muestra al lado porque es el mismo dinero visto desde el otro lado: pedir no cambia lo que se debe.',
    'apay.owedUnread':
      'Lo que se debe no se pudo leer en este momento, así que no se muestra ninguna cifra. Vuelva a cargar la página.',
    'apay.owedNone': 'No se le debe nada a ningún docente.',
    'apay.owed': 'Se debe: {amount}',
    'apay.owedNow': 'Fuera de la retención por reembolso: {amount}',
    'apay.owedHeld': 'Todavía dentro de la retención por reembolso: {amount}',
    'apay.owedTeachers': 'Docentes a quienes se debe algo: {count}',
    'apay.owedAsked': 'Solicitado, y todavía sin enviar: {amount}',
    'apay.owedPaid': 'Pagado hasta ahora: {amount}',
    'apay.owedReversed': 'Revertido por reembolsos: {amount}',
    'apay.total': 'Todo ello, convertido: {amount}',
    'apay.totalAsOf': 'Con los tipos de cambio registrados el: {day}',
    'apay.totalNone':
      'No se muestra ningún total. Una moneda de aquí no tiene tipo de cambio registrado, y sumar las demás sin ella daría un total que deja dinero fuera.',
    'apay.totalMissing': 'No hay tipo de cambio registrado para: {codes}',
    'apay.totalRate': 'Tipos de cambio',
    'apay.waitTitle': 'En espera',
    'apay.waitNone': 'Ninguna solicitud está en espera.',
    'apay.noName': 'Un docente sin nombre registrado',
    'apay.asked': 'Importe solicitado: {amount}',
    'apay.askedOn': 'Solicitado el: {day}',
    'apay.owesToday': 'Lo que el libro de cuentas debe hoy: {amount}',
    'apay.sendTo': 'Para enviar a: {destination}',
    'apay.noDestination': 'No se escribió ningún destino.',
    'apay.less':
      'El libro de cuentas debe menos de lo que se pidió: desde entonces ha entrado un reembolso o una reversión. Registrar esto como pagado registra la cifra de hoy, no la de la solicitud.',
    'apay.more':
      'El libro de cuentas debe más de lo que se pidió: desde entonces han salido más ingresos de la retención por reembolso. Registrar esto como pagado registra toda la cifra de hoy.',
    'apay.zero':
      'Ya no hay nada que se pueda pagar por esta solicitud, así que no se puede registrar como pagada. Cancélela, o registre que el pago no se completó, y el docente podrá volver a pedir.',
    'apay.pay': 'Registrar como pagada',
    'apay.fail': 'El pago no se completó',
    'apay.cancel': 'Cancelar la solicitud',
    'apay.who': 'Quién lo envió',
    'apay.whoHint': 'Un servicio de dinero móvil, un banco o quien haya movido el dinero.',
    'apay.reference': 'La referencia con la que se envió',
    'apay.referenceHint':
      'La referencia del propio remitente, para que el pago se pueda comprobar más adelante.',
    'apay.payWarn':
      'Esto marca los ingresos como pagados y envía al docente un aviso de que el dinero se envió. No se puede deshacer en esta página, así que regístrelo solo cuando el dinero haya salido.',
    'apay.payConfirm': 'Confirmar que se envió: {amount}',
    'apay.what': '¿Qué pasó?',
    'apay.whatHint': 'Esto lo lee el docente.',
    'apay.failNote': 'Los ingresos se siguen debiendo, y el docente puede volver a pedir.',
    'apay.failConfirm': 'Registrar que el pago no se completó',
    'apay.cancelNote':
      'Se envía al docente un aviso de que la plataforma canceló la solicitud. Los ingresos se siguen debiendo, y el docente puede volver a pedir.',
    'apay.cancelConfirm': 'Cancelarla',
    'apay.psScheduled': 'En espera de envío',
    'apay.psProcessing': 'Enviándose',
    'apay.psCompleted': 'Pagado',
    'apay.psFailed': 'No se completó',
    'apay.psCancelled': 'Cancelado',
    'apay.closedTitle': 'Terminadas',
    'apay.closedNone': 'Todavía no ha terminado ninguna solicitud.',
    'apay.sentBy': 'Enviado por: {provider}',
    'apay.underReference': 'Enviado con la referencia: {reference}',
    'apay.paidOn': 'Pagado el: {day}',
    'apay.cancelledOn': 'Cancelada el: {day}',
    'apay.why': 'Lo que escribió finanzas: {reason}',
    'apay.holdTitle': 'La retención por reembolso',
    'apay.holdBody':
      'Cuánto espera un ingreso antes de que un docente pueda pedir que se le pague. Existe para que un reembolso llegue antes de que salga el dinero: sin ella, la plataforma puede pagar a un docente por una venta que después tiene que devolver.',
    'apay.days': 'Días',
    'apay.daysHint':
      'Un número entero de {min} a {max}. Se aplica a todo ingreso aún no pagado, desde el momento en que se guarda.',
    'apay.reasonLabel': '¿Por qué cambia?',
    'apay.reasonHint': 'Se conserva en el registro de auditoría.',
    'apay.holdSave': 'Guardar la retención',
    'apay.nPaid':
      'Registrada como pagada. Los ingresos que contiene quedan marcados como pagados, y se ha enviado un aviso al docente.',
    'apay.nPaidAmount': 'Importe registrado: {amount}',
    'apay.nPaidCount': 'Ingresos que contiene: {count}',
    'apay.nFailed':
      'Se registró que el pago no se completó. Los ingresos se siguen debiendo, y se ha enviado al docente un aviso que dice por qué.',
    'apay.nCancelled':
      'Cancelada. No se había movido dinero, los ingresos se siguen debiendo, y se ha enviado un aviso al docente.',
    'apay.nPolicy': 'Guardado. Días que espera un ingreso a partir de ahora: {count}',
    'apay.eSignedOut': 'Inicie sesión de nuevo primero.',
    'apay.eNotStaff':
      'Solo el personal de finanzas o un administrador de la plataforma puede hacer eso. No se cambió nada.',
    'apay.eProvider':
      'Escriba quién lo envió y la referencia con la que se envió, cada uno con al menos {min} y no más de {max} caracteres. Sin ellos el pago no se puede comprobar más adelante.',
    'apay.eReason':
      'Escriba qué pasó, con al menos {min} y no más de {max} caracteres. El docente lo lee.',
    'apay.eDays': 'La retención es un número entero de días, de {min} a {max}.',
    'apay.eWhy':
      'Escriba por qué cambia la retención, con no más de {max} caracteres. Se conserva en el registro de auditoría.',
    'apay.eGone': 'Esa solicitud ya no existe. Vuelva a cargar la página.',
    'apay.eNotWaiting':
      'Esa solicitud ya no está en espera, así que no se registró nada. Vuelva a cargar la página para ver cómo está.',
    'apay.eNothing':
      'Ya no hay nada que se pueda pagar por esa solicitud, así que no se registró nada. Cancélela, o registre que el pago no se completó, y el docente podrá volver a pedir.',
    'apay.eRefused': 'No se registró. No se cambió nada.',
    'apay.eUnsure':
      'Nadie puede decir si eso quedó registrado. Vuelva a cargar la página y mire lo que muestra antes de hacerlo por segunda vez.',
    'apay.toReport': 'Informe de dinero',
    'apay.toRefunds': 'Solicitudes de reembolso',
  },
  pt: {
    'apay.eyebrow': 'Administração',
    'apay.back': 'Voltar à administração',
    'apay.title': 'Pagamentos a professores',
    'apay.lede':
      'O que os professores pediram que lhes fosse pago, e o que o livro de contas lhes deve hoje. Registar um pagamento marca os ganhos como pagos e guarda a referência com que foi enviado. Nada nesta página envia dinheiro, e não há nenhum prestador de pagamentos ligado.',
    'apay.offLead': 'Os pagamentos estão desligados, por isso nenhum professor pode pedir um.',
    'apay.offBody':
      'Este balcão funciona na mesma. Quando existirem um prestador de pagamentos, um sítio para onde enviar o dinheiro e um tratamento fiscal, o proprietário ativa os pagamentos e os pedidos chegam aqui.',
    'apay.queueUnread':
      'Não foi possível ler agora os pedidos, por isso nenhum é mostrado e nada pode ser registado. Nada foi alterado. Volte a carregar a página.',
    'apay.waiting': 'Pedidos à espera: {count}',
    'apay.hold': 'Dias que um ganho espera: {count}',
    'apay.amountUnread': 'um montante que não foi possível ler',
    'apay.stOther': 'Um estado para o qual esta página não tem palavra',
    'apay.latest': 'Aqui só aparecem os mais recentes: {count}',
    'apay.working': 'A processar…',
    'apay.owedTitle': 'Devido hoje aos professores',
    'apay.owedLede':
      'O que foi ganho e não foi revertido nem pago, e quanto disso ainda está dentro da retenção para reembolso. O pedido é mostrado ao lado porque é o mesmo dinheiro visto do outro lado: pedir não altera o que é devido.',
    'apay.owedUnread':
      'Não foi possível ler agora o que é devido, por isso não é mostrado nenhum valor. Volte a carregar a página.',
    'apay.owedNone': 'Nada é devido a nenhum professor.',
    'apay.owed': 'Devido: {amount}',
    'apay.owedNow': 'Fora da retenção para reembolso: {amount}',
    'apay.owedHeld': 'Ainda dentro da retenção para reembolso: {amount}',
    'apay.owedTeachers': 'Professores a quem algo é devido: {count}',
    'apay.owedAsked': 'Pedido, e ainda não enviado: {amount}',
    'apay.owedPaid': 'Pago até agora: {amount}',
    'apay.owedReversed': 'Revertido por reembolsos: {amount}',
    'apay.total': 'Tudo, convertido: {amount}',
    'apay.totalAsOf': 'Às taxas registadas em: {day}',
    'apay.totalNone':
      'Não é mostrado nenhum total. Uma moeda aqui não tem taxa de câmbio registada, e somar as outras sem ela daria um total que deixa dinheiro de fora.',
    'apay.totalMissing': 'Não há taxa registada para: {codes}',
    'apay.totalRate': 'Taxas de câmbio',
    'apay.waitTitle': 'À espera',
    'apay.waitNone': 'Nenhum pedido está à espera.',
    'apay.noName': 'Um professor sem nome registado',
    'apay.asked': 'Montante pedido: {amount}',
    'apay.askedOn': 'Pedido em: {day}',
    'apay.owesToday': 'O que o livro de contas deve hoje: {amount}',
    'apay.sendTo': 'A enviar para: {destination}',
    'apay.noDestination': 'Não foi escrito nenhum destino.',
    'apay.less':
      'O livro de contas deve menos do que foi pedido: desde então entrou um reembolso ou uma reversão. Registar isto como pago regista o valor de hoje, não o do pedido.',
    'apay.more':
      'O livro de contas deve mais do que foi pedido: desde então saíram mais ganhos da retenção para reembolso. Registar isto como pago regista todo o valor de hoje.',
    'apay.zero':
      'Já nada pode ser pago neste pedido, por isso não pode ser registado como pago. Cancele-o, ou registe que o pagamento não se concretizou, e o professor pode voltar a pedir.',
    'apay.pay': 'Registar como pago',
    'apay.fail': 'O pagamento não se concretizou',
    'apay.cancel': 'Cancelar o pedido',
    'apay.who': 'Quem o enviou',
    'apay.whoHint':
      'Um serviço de dinheiro móvel, um banco, ou quem quer que tenha movido o dinheiro.',
    'apay.reference': 'A referência com que foi enviado',
    'apay.referenceHint':
      'A referência do próprio remetente, para que o pagamento possa ser verificado mais tarde.',
    'apay.payWarn':
      'Isto marca os ganhos como pagos e envia ao professor um aviso de que o dinheiro foi enviado. Não pode ser desfeito nesta página, por isso registe-o só depois de o dinheiro ter saído.',
    'apay.payConfirm': 'Confirmar que foi enviado: {amount}',
    'apay.what': 'O que aconteceu?',
    'apay.whatHint': 'O professor lê isto.',
    'apay.failNote': 'Os ganhos continuam devidos, e o professor pode voltar a pedir.',
    'apay.failConfirm': 'Registar que o pagamento não se concretizou',
    'apay.cancelNote':
      'É enviado ao professor um aviso de que a plataforma cancelou o pedido. Os ganhos continuam devidos, e o professor pode voltar a pedir.',
    'apay.cancelConfirm': 'Cancelá-lo',
    'apay.psScheduled': 'À espera de ser enviado',
    'apay.psProcessing': 'A ser enviado',
    'apay.psCompleted': 'Paga',
    'apay.psFailed': 'Não se concretizou',
    'apay.psCancelled': 'Cancelada',
    'apay.closedTitle': 'Terminados',
    'apay.closedNone': 'Ainda nenhum pedido terminou.',
    'apay.sentBy': 'Enviado por: {provider}',
    'apay.underReference': 'Enviado com a referência: {reference}',
    'apay.paidOn': 'Pago em: {day}',
    'apay.cancelledOn': 'Cancelado em: {day}',
    'apay.why': 'O que as finanças escreveram: {reason}',
    'apay.holdTitle': 'A retenção para reembolso',
    'apay.holdBody':
      'Quanto tempo um ganho espera antes de um professor poder pedir que lhe seja pago. Existe para que um reembolso chegue antes de o dinheiro sair: sem ela, a plataforma pode pagar a um professor por uma venda que depois tem de devolver.',
    'apay.days': 'Dias',
    'apay.daysHint':
      'Um número inteiro de {min} a {max}. Aplica-se a todos os ganhos ainda não pagos, a partir do momento em que é guardado.',
    'apay.reasonLabel': 'Porque está a mudar?',
    'apay.reasonHint': 'Fica guardado no registo de auditoria.',
    'apay.holdSave': 'Guardar a retenção',
    'apay.nPaid':
      'Registado como pago. Os ganhos que contém ficam marcados como pagos, e foi enviado um aviso ao professor.',
    'apay.nPaidAmount': 'Montante registado: {amount}',
    'apay.nPaidCount': 'Ganhos que contém: {count}',
    'apay.nFailed':
      'Ficou registado que o pagamento não se concretizou. Os ganhos continuam devidos, e foi enviado ao professor um aviso que diz porquê.',
    'apay.nCancelled':
      'Cancelado. Nenhum dinheiro se tinha movido, os ganhos continuam devidos, e foi enviado um aviso ao professor.',
    'apay.nPolicy': 'Guardado. Dias que um ganho espera a partir de agora: {count}',
    'apay.eSignedOut': 'Inicie sessão de novo primeiro.',
    'apay.eNotStaff':
      'Só o pessoal das finanças ou um administrador da plataforma pode fazer isso. Nada foi alterado.',
    'apay.eProvider':
      'Escreva quem o enviou e a referência com que foi enviado, cada um com pelo menos {min} e não mais de {max} caracteres. Sem eles o pagamento não pode ser verificado mais tarde.',
    'apay.eReason':
      'Escreva o que aconteceu, com pelo menos {min} e não mais de {max} caracteres. O professor lê-o.',
    'apay.eDays': 'A retenção é um número inteiro de dias, de {min} a {max}.',
    'apay.eWhy':
      'Escreva porque está a mudar a retenção, com não mais de {max} caracteres. Fica guardado no registo de auditoria.',
    'apay.eGone': 'Esse pedido já não existe. Volte a carregar a página.',
    'apay.eNotWaiting':
      'Esse pedido já não está à espera, por isso nada foi registado. Volte a carregar a página para ver em que ponto está.',
    'apay.eNothing':
      'Já nada pode ser pago nesse pedido, por isso nada foi registado. Cancele-o, ou registe que o pagamento não se concretizou, e o professor pode voltar a pedir.',
    'apay.eRefused': 'Não foi registado. Nada foi alterado.',
    'apay.eUnsure':
      'Ninguém pode dizer se isso ficou registado. Volte a carregar a página e veja o que ela mostra antes de o fazer uma segunda vez.',
    'apay.toReport': 'Relatório de dinheiro',
    'apay.toRefunds': 'Pedidos de reembolso',
  },
  sw: {
    'apay.eyebrow': 'Usimamizi',
    'apay.back': 'Rudi kwenye usimamizi',
    'apay.title': 'Malipo ya walimu',
    'apay.lede':
      'Kile ambacho walimu wameomba kulipwa, na kile ambacho daftari linawadai leo. Kurekodi malipo huweka alama kwamba mapato yamelipwa na huhifadhi kumbukumbu ambayo yalitumwa kwayo. Hakuna kitu katika ukurasa huu kinachotuma pesa, na hakuna mtoa huduma wa malipo aliyeunganishwa.',
    'apay.offLead': 'Malipo yamezimwa, kwa hiyo hakuna mwalimu anayeweza kuyaomba.',
    'apay.offBody':
      'Dawati hili bado linafanya kazi. Mtoa huduma wa malipo, mahali pa kutuma pesa na utaratibu wa kodi vikiwepo, mmiliki atawasha malipo na maombi yatafika hapa.',
    'apay.queueUnread':
      'Maombi hayakuweza kusomwa sasa hivi, kwa hiyo hakuna lililoorodheshwa na hakuna kinachoweza kurekodiwa. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'apay.waiting': 'Maombi yanayosubiri: {count}',
    'apay.hold': 'Siku ambazo pato husubiri: {count}',
    'apay.amountUnread': 'kiasi ambacho hakikuweza kusomwa',
    'apay.stOther': 'Hali ambayo ukurasa huu hauna neno lake',
    'apay.latest': 'Ni ya hivi karibuni tu yaliyoorodheshwa hapa: {count}',
    'apay.working': 'Inafanya kazi…',
    'apay.owedTitle': 'Wanachodaiwa walimu leo',
    'apay.owedLede':
      'Kile kilichopatikana na hakijarudishwa wala kulipwa, na ni kiasi gani chake bado kiko ndani ya zuio la marejesho. Ombi huonyeshwa kando yake kwa sababu ni pesa zilezile zikitazamwa kutoka upande wa pili: kuomba hakubadilishi kinachodaiwa.',
    'apay.owedUnread':
      'Kinachodaiwa hakikuweza kusomwa sasa hivi, kwa hiyo hakuna tarakimu inayoonyeshwa. Pakia ukurasa upya.',
    'apay.owedNone': 'Hakuna mwalimu anayedai chochote.',
    'apay.owed': 'Kinachodaiwa: {amount}',
    'apay.owedNow': 'Kilichotoka kwenye zuio la marejesho: {amount}',
    'apay.owedHeld': 'Bado ndani ya zuio la marejesho: {amount}',
    'apay.owedTeachers': 'Walimu wanaodai: {count}',
    'apay.owedAsked': 'Kilichoombwa, na bado hakijatumwa: {amount}',
    'apay.owedPaid': 'Kilicholipwa hadi sasa: {amount}',
    'apay.owedReversed': 'Kilichorudishwa na marejesho ya pesa: {amount}',
    'apay.total': 'Yote, baada ya kubadilishwa: {amount}',
    'apay.totalAsOf': 'Kwa viwango vilivyorekodiwa tarehe: {day}',
    'apay.totalNone':
      'Hakuna jumla inayoonyeshwa. Sarafu moja hapa haina kiwango cha ubadilishaji kilichorekodiwa, na kujumlisha nyingine bila hiyo kungekuwa jumla inayoacha pesa nje.',
    'apay.totalMissing': 'Hakuna kiwango kilichorekodiwa kwa: {codes}',
    'apay.totalRate': 'Viwango vya ubadilishaji',
    'apay.waitTitle': 'Yanayosubiri',
    'apay.waitNone': 'Hakuna ombi linalosubiri.',
    'apay.noName': 'Mwalimu ambaye jina lake halijarekodiwa',
    'apay.asked': 'Kilichoombwa: {amount}',
    'apay.askedOn': 'Kiliombwa tarehe: {day}',
    'apay.owesToday': 'Daftari linadaiwa leo: {amount}',
    'apay.sendTo': 'Yatumwe kwa: {destination}',
    'apay.noDestination': 'Hakuna mahali pa kutuma palipoandikwa.',
    'apay.less':
      'Daftari linadaiwa kidogo kuliko kilichoombwa: marejesho ya pesa au urudishaji umeingia tangu hapo. Kurekodi hili kuwa limelipwa hurekodi tarakimu ya leo, si ya ombi.',
    'apay.more':
      'Daftari linadaiwa zaidi ya kilichoombwa: mapato mengine yametoka kwenye zuio la marejesho tangu hapo. Kurekodi hili kuwa limelipwa hurekodi tarakimu yote ya leo.',
    'apay.zero':
      'Hakuna tena kinachoweza kulipwa kwenye ombi hili, kwa hiyo haliwezi kurekodiwa kuwa limelipwa. Lighairi, au rekodi kwamba malipo hayakukamilika, na mwalimu anaweza kuomba tena.',
    'apay.pay': 'Rekodi kuwa limelipwa',
    'apay.fail': 'Malipo hayakukamilika',
    'apay.cancel': 'Ghairi ombi',
    'apay.who': 'Nani aliyatuma',
    'apay.whoHint': 'Huduma ya pesa za simu, benki, au yeyote aliyehamisha pesa.',
    'apay.reference': 'Kumbukumbu ambayo yalitumwa kwayo',
    'apay.referenceHint': 'Kumbukumbu ya mtumaji mwenyewe, ili malipo yaweze kukaguliwa baadaye.',
    'apay.payWarn':
      'Hili huweka alama kwamba mapato yamelipwa na humtumia mwalimu arifa kwamba pesa zimetumwa. Haliwezi kutenduliwa katika ukurasa huu, kwa hiyo lirekodi tu baada ya pesa kuondoka.',
    'apay.payConfirm': 'Thibitisha kwamba zimetumwa: {amount}',
    'apay.what': 'Nini kilitokea?',
    'apay.whatHint': 'Mwalimu husoma hili.',
    'apay.failNote': 'Mapato yanaendelea kudaiwa, na mwalimu anaweza kuomba tena.',
    'apay.failConfirm': 'Rekodi kwamba malipo hayakukamilika',
    'apay.cancelNote':
      'Mwalimu hutumiwa arifa kwamba jukwaa limeghairi ombi. Mapato yanaendelea kudaiwa, na mwalimu anaweza kuomba tena.',
    'apay.cancelConfirm': 'Lighairi',
    'apay.psScheduled': 'Linasubiri kutumwa',
    'apay.psProcessing': 'Linatumwa',
    'apay.psCompleted': 'Limelipwa',
    'apay.psFailed': 'Halikukamilika',
    'apay.psCancelled': 'Limesitishwa',
    'apay.closedTitle': 'Yaliyokwisha',
    'apay.closedNone': 'Bado hakuna ombi lililokwisha.',
    'apay.sentBy': 'Aliyetuma: {provider}',
    'apay.underReference': 'Yalitumwa kwa kumbukumbu: {reference}',
    'apay.paidOn': 'Yalilipwa tarehe: {day}',
    'apay.cancelledOn': 'Lilighairiwa tarehe: {day}',
    'apay.why': 'Kile idara ya fedha iliandika: {reason}',
    'apay.holdTitle': 'Zuio la marejesho',
    'apay.holdBody':
      'Muda ambao pato husubiri kabla mwalimu hajaweza kuomba kulipwa. Lipo ili marejesho ya pesa yaingie kabla pesa hazijaondoka: bila hilo, jukwaa linaweza kumlipa mwalimu kwa mauzo ambayo baadaye linalazimika kuyarudisha.',
    'apay.days': 'Siku',
    'apay.daysHint':
      'Namba kamili kuanzia {min} hadi {max}. Inatumika kwa kila pato ambalo bado halijalipwa, tangu inapohifadhiwa.',
    'apay.reasonLabel': 'Kwa nini linabadilika?',
    'apay.reasonHint': 'Huhifadhiwa kwenye kumbukumbu ya ukaguzi.',
    'apay.holdSave': 'Hifadhi zuio',
    'apay.nPaid':
      'Limerekodiwa kuwa limelipwa. Mapato yaliyomo yamewekwa alama kwamba yamelipwa, na arifa imetumwa kwa mwalimu.',
    'apay.nPaidAmount': 'Kiasi kilichorekodiwa: {amount}',
    'apay.nPaidCount': 'Mapato yaliyomo: {count}',
    'apay.nFailed':
      'Imerekodiwa kwamba malipo hayakukamilika. Mapato bado yanadaiwa, na arifa inayoeleza sababu imetumwa kwa mwalimu.',
    'apay.nCancelled':
      'Limeghairiwa. Hakuna pesa iliyokuwa imehama, mapato bado yanadaiwa, na arifa imetumwa kwa mwalimu.',
    'apay.nPolicy': 'Imehifadhiwa. Siku ambazo pato husubiri kuanzia sasa: {count}',
    'apay.eSignedOut': 'Ingia tena kwanza.',
    'apay.eNotStaff':
      'Ni wafanyakazi wa idara ya fedha au msimamizi wa jukwaa pekee wanaoweza kufanya hilo. Hakuna kilichobadilishwa.',
    'apay.eProvider':
      'Andika nani aliyatuma na kumbukumbu ambayo yalitumwa kwayo, kila kimoja kwa herufi zisizopungua {min} na zisizozidi {max}. Bila hivyo malipo hayawezi kukaguliwa baadaye.',
    'apay.eReason':
      'Andika nini kilitokea, kwa herufi zisizopungua {min} na zisizozidi {max}. Mwalimu hulisoma.',
    'apay.eDays': 'Zuio ni namba kamili ya siku, kuanzia {min} hadi {max}.',
    'apay.eWhy':
      'Andika kwa nini zuio linabadilika, kwa herufi zisizozidi {max}. Huhifadhiwa kwenye kumbukumbu ya ukaguzi.',
    'apay.eGone': 'Ombi hilo halipo tena. Pakia ukurasa upya.',
    'apay.eNotWaiting':
      'Ombi hilo halisubiri tena, kwa hiyo hakuna kilichorekodiwa. Pakia ukurasa upya ili uone limefikia wapi.',
    'apay.eNothing':
      'Hakuna tena kinachoweza kulipwa kwenye ombi hilo, kwa hiyo hakuna kilichorekodiwa. Lighairi, au rekodi kwamba malipo hayakukamilika, na mwalimu anaweza kuomba tena.',
    'apay.eRefused': 'Hilo halikurekodiwa. Hakuna kilichobadilishwa.',
    'apay.eUnsure':
      'Hakuna anayeweza kusema kama hilo lilirekodiwa. Pakia ukurasa upya na uangalie unachoonyesha kabla ya kulifanya mara ya pili.',
    'apay.toReport': 'Ripoti ya pesa',
    'apay.toRefunds': 'Maombi ya marejesho ya pesa',
  },
  af: {
    'apay.eyebrow': 'Administrasie',
    'apay.back': 'Terug na administrasie',
    'apay.title': 'Uitbetalings aan onderwysers',
    'apay.lede':
      'Wat onderwysers gevra het om betaal te word, en wat die grootboek hulle vandag skuld. Om ’n uitbetaling aan te teken, merk die verdienste as betaal en bewaar die verwysing waaronder dit gestuur is. Niks op hierdie bladsy stuur geld nie, en geen betaalverskaffer is gekoppel nie.',
    'apay.offLead': 'Uitbetalings is afgeskakel, dus kan geen onderwyser een vra nie.',
    'apay.offBody':
      'Hierdie toonbank werk steeds. Wanneer ’n betaalverskaffer, ’n plek om die geld heen te stuur en ’n belastingbehandeling bestaan, skakel die eienaar uitbetalings aan en versoeke kom hier aan.',
    'apay.queueUnread':
      'Die versoeke kon nie nou gelees word nie, dus word geeneen gelys nie en kan niks aangeteken word nie. Niks is verander nie. Laai die bladsy weer.',
    'apay.waiting': 'Versoeke wat wag: {count}',
    'apay.hold': 'Dae wat ’n verdienste wag: {count}',
    'apay.amountUnread': '’n bedrag wat nie gelees kon word nie',
    'apay.stOther': '’n Toestand waarvoor hierdie bladsy geen woord het nie',
    'apay.latest': 'Net die nuutstes word hier gelys: {count}',
    'apay.working': 'Besig…',
    'apay.owedTitle': 'Vandag aan onderwysers verskuldig',
    'apay.owedLede':
      'Wat verdien is en nóg omgekeer nóg uitbetaal is, en hoeveel daarvan nog binne die terugbetalingshouvas is. ’n Versoek word daarnaas gewys omdat dit dieselfde geld is, van die ander kant af gesien: om te vra, verander nie wat verskuldig is nie.',
    'apay.owedUnread':
      'Wat verskuldig is, kon nie nou gelees word nie, dus word geen syfer gewys nie. Laai die bladsy weer.',
    'apay.owedNone': 'Niks is aan enige onderwyser verskuldig nie.',
    'apay.owed': 'Verskuldig: {amount}',
    'apay.owedNow': 'Uit die terugbetalingshouvas: {amount}',
    'apay.owedHeld': 'Nog binne die terugbetalingshouvas: {amount}',
    'apay.owedTeachers': 'Onderwysers aan wie iets verskuldig is: {count}',
    'apay.owedAsked': 'Gevra, en nog nie gestuur nie: {amount}',
    'apay.owedPaid': 'Tot dusver betaal: {amount}',
    'apay.owedReversed': 'Deur terugbetalings omgekeer: {amount}',
    'apay.total': 'Alles, omgeskakel: {amount}',
    'apay.totalAsOf': 'Teen die koerse aangeteken op: {day}',
    'apay.totalNone':
      'Geen totaal word gewys nie. ’n Geldeenheid hier het geen aangetekende wisselkoers nie, en om die ander daarsonder bymekaar te tel, sou ’n totaal wees wat geld uitlaat.',
    'apay.totalMissing': 'Geen koers is aangeteken vir: {codes}',
    'apay.totalRate': 'Wisselkoerse',
    'apay.waitTitle': 'Wag',
    'apay.waitNone': 'Geen versoek wag nie.',
    'apay.noName': '’n Onderwyser sonder ’n aangetekende naam',
    'apay.asked': 'Bedrag gevra: {amount}',
    'apay.askedOn': 'Gevra op: {day}',
    'apay.owesToday': 'Wat die grootboek vandag skuld: {amount}',
    'apay.sendTo': 'Om te stuur na: {destination}',
    'apay.noDestination': 'Geen bestemming is geskryf nie.',
    'apay.less':
      'Die grootboek skuld minder as wat gevra is: ’n terugbetaling of ’n omkering het sedertdien ingekom. Om dit as betaal aan te teken, teken vandag se syfer aan, nie die versoek s’n nie.',
    'apay.more':
      'Die grootboek skuld meer as wat gevra is: nog verdienstes het sedertdien uit die terugbetalingshouvas gekom. Om dit as betaal aan te teken, teken die hele syfer van vandag aan.',
    'apay.zero':
      'Niks is meer op hierdie versoek betaalbaar nie, dus kan dit nie as betaal aangeteken word nie. Kanselleer dit, of teken aan dat die betaling nie deurgegaan het nie, en die onderwyser kan weer vra.',
    'apay.pay': 'Teken aan as betaal',
    'apay.fail': 'Die betaling het nie deurgegaan nie',
    'apay.cancel': 'Kanselleer die versoek',
    'apay.who': 'Wie dit gestuur het',
    'apay.whoHint': '’n Selfoongelddiens, ’n bank, of wie ook al die geld geskuif het.',
    'apay.reference': 'Die verwysing waaronder dit gestuur is',
    'apay.referenceHint':
      'Die sender se eie verwysing, sodat die betaling later nagegaan kan word.',
    'apay.payWarn':
      'Dit merk die verdienste as betaal en stuur aan die onderwyser ’n kennisgewing dat die geld gestuur is. Dit kan nie op hierdie bladsy ongedaan gemaak word nie, dus teken dit eers aan nadat die geld weg is.',
    'apay.payConfirm': 'Bevestig dat dit gestuur is: {amount}',
    'apay.what': 'Wat het gebeur?',
    'apay.whatHint': 'Die onderwyser lees dit.',
    'apay.failNote': 'Die verdienste bly verskuldig, en die onderwyser kan weer vra.',
    'apay.failConfirm': 'Teken aan dat die betaling nie deurgegaan het nie',
    'apay.cancelNote':
      'Die onderwyser kry ’n kennisgewing dat die platform die versoek gekanselleer het. Die verdienste bly verskuldig, en die onderwyser kan weer vra.',
    'apay.cancelConfirm': 'Kanselleer dit',
    'apay.psScheduled': 'Wag om gestuur te word',
    'apay.psProcessing': 'Word gestuur',
    'apay.psCompleted': 'Betaal',
    'apay.psFailed': 'Het nie deurgegaan nie',
    'apay.psCancelled': 'Gekanselleer',
    'apay.closedTitle': 'Afgehandel',
    'apay.closedNone': 'Geen versoek is nog afgehandel nie.',
    'apay.sentBy': 'Gestuur deur: {provider}',
    'apay.underReference': 'Gestuur onder die verwysing: {reference}',
    'apay.paidOn': 'Uitbetaal op: {day}',
    'apay.cancelledOn': 'Gekanselleer op: {day}',
    'apay.why': 'Wat finansies geskryf het: {reason}',
    'apay.holdTitle': 'Die terugbetalingshouvas',
    'apay.holdBody':
      'Hoe lank ’n verdienste wag voordat ’n onderwyser mag vra om daarvoor betaal te word. Dit is daar sodat ’n terugbetaling inkom voordat die geld uitgaan: daarsonder kan die platform ’n onderwyser betaal vir ’n verkoop wat dit later moet teruggee.',
    'apay.days': 'Dae',
    'apay.daysHint':
      '’n Heelgetal van {min} tot {max}. Dit geld vir elke verdienste wat nog nie betaal is nie, van die oomblik dat dit gestoor word.',
    'apay.reasonLabel': 'Waarom verander dit?',
    'apay.reasonHint': 'Word in die ouditrekord bewaar.',
    'apay.holdSave': 'Stoor die houvas',
    'apay.nPaid':
      'Aangeteken as betaal. Die verdienstes daarin is as betaal gemerk, en ’n kennisgewing is aan die onderwyser gestuur.',
    'apay.nPaidAmount': 'Bedrag aangeteken: {amount}',
    'apay.nPaidCount': 'Verdienstes daarin: {count}',
    'apay.nFailed':
      'Aangeteken dat die betaling nie deurgegaan het nie. Die verdienste is steeds verskuldig, en ’n kennisgewing wat sê waarom, is aan die onderwyser gestuur.',
    'apay.nCancelled':
      'Gekanselleer. Geen geld het beweeg nie, die verdienste is steeds verskuldig, en ’n kennisgewing is aan die onderwyser gestuur.',
    'apay.nPolicy': 'Gestoor. Dae wat ’n verdienste van nou af wag: {count}',
    'apay.eSignedOut': 'Meld eers weer aan.',
    'apay.eNotStaff':
      'Net finansiële personeel of ’n platformadministrateur kan dit doen. Niks is verander nie.',
    'apay.eProvider':
      'Skryf wie dit gestuur het en die verwysing waaronder dit gestuur is, elk in minstens {min} en hoogstens {max} karakters. Daarsonder kan die betaling nie later nagegaan word nie.',
    'apay.eReason':
      'Skryf wat gebeur het, in minstens {min} en hoogstens {max} karakters. Die onderwyser lees dit.',
    'apay.eDays': 'Die houvas is ’n heelgetal dae, van {min} tot {max}.',
    'apay.eWhy':
      'Skryf waarom die houvas verander, in hoogstens {max} karakters. Dit word in die ouditrekord bewaar.',
    'apay.eGone': 'Daardie versoek bestaan nie meer nie. Laai die bladsy weer.',
    'apay.eNotWaiting':
      'Daardie versoek wag nie meer nie, dus is niks aangeteken nie. Laai die bladsy weer om te sien waar dit staan.',
    'apay.eNothing':
      'Niks is meer op daardie versoek betaalbaar nie, dus is niks aangeteken nie. Kanselleer dit, of teken aan dat die betaling nie deurgegaan het nie, en die onderwyser kan weer vra.',
    'apay.eRefused': 'Dit is nie aangeteken nie. Niks is verander nie.',
    'apay.eUnsure':
      'Niemand kan sê of dit aangeteken is nie. Laai die bladsy weer en kyk wat dit wys voordat jy dit ’n tweede keer doen.',
    'apay.toReport': 'Geldverslag',
    'apay.toRefunds': 'Terugbetalingsversoeke',
  },
  'zh-hans': {
    'apay.eyebrow': '管理',
    'apay.back': '返回管理',
    'apay.title': '教师付款',
    'apay.lede':
      '教师申请支付的款项，以及账簿今天应付给他们的金额。登记一笔付款会把相应收入标记为已支付，并保存汇出时的参考编号。本页面上没有任何操作会汇出款项，也没有接入任何支付服务商。',
    'apay.offLead': '支付功能已关闭，所以没有教师可以申请付款。',
    'apay.offBody': '这个工作台仍然可用。等有了支付服务商、汇款去向和税务处理方式，所有者会开启支付，申请就会出现在这里。',
    'apay.queueUnread': '目前无法读取申请，所以没有列出任何一笔，也无法登记。没有任何更改。请重新加载页面。',
    'apay.waiting': '等待中的申请：{count}',
    'apay.hold': '一笔收入等待的天数：{count}',
    'apay.amountUnread': '一笔无法读取的金额',
    'apay.stOther': '本页面没有对应说法的一种状态',
    'apay.latest': '这里只列出最新的：{count}',
    'apay.working': '处理中…',
    'apay.owedTitle': '今天应付给教师的款项',
    'apay.owedLede': '已经赚得、既未冲回也未支付的金额，以及其中还有多少仍在退款保留期内。申请显示在旁边，因为那是从另一面看到的同一笔钱：提出申请不会改变应付金额。',
    'apay.owedUnread': '目前无法读取应付金额，所以没有显示任何数字。请重新加载页面。',
    'apay.owedNone': '没有应付给任何教师的款项。',
    'apay.owed': '应付：{amount}',
    'apay.owedNow': '已过退款保留期：{amount}',
    'apay.owedHeld': '仍在退款保留期内：{amount}',
    'apay.owedTeachers': '有应付款项的教师人数：{count}',
    'apay.owedAsked': '已申请、尚未汇出：{amount}',
    'apay.owedPaid': '迄今已支付：{amount}',
    'apay.owedReversed': '因退款冲回：{amount}',
    'apay.total': '全部折算后：{amount}',
    'apay.totalAsOf': '所用汇率的记录日期：{day}',
    'apay.totalNone': '没有显示合计。这里有一种货币没有已记录的汇率，撇开它把其余的相加，得到的合计就会漏掉一部分钱。',
    'apay.totalMissing': '没有已记录汇率的货币：{codes}',
    'apay.totalRate': '汇率',
    'apay.waitTitle': '等待中',
    'apay.waitNone': '没有等待中的申请。',
    'apay.noName': '一位没有登记姓名的教师',
    'apay.asked': '申请金额：{amount}',
    'apay.askedOn': '申请日期：{day}',
    'apay.owesToday': '账簿今天应付：{amount}',
    'apay.sendTo': '汇往：{destination}',
    'apay.noDestination': '没有填写汇款去向。',
    'apay.less': '账簿应付的金额少于申请金额：此后有退款或冲回入账。把它登记为已付款时，登记的是今天的数字，而不是申请的数字。',
    'apay.more': '账簿应付的金额多于申请金额：此后又有收入过了退款保留期。把它登记为已付款时，登记的是今天的全部数字。',
    'apay.zero': '这笔申请已经没有可支付的款项，所以不能登记为已付款。请取消它，或登记付款未能完成，教师可以重新申请。',
    'apay.pay': '登记为已付款',
    'apay.fail': '付款未能完成',
    'apay.cancel': '取消申请',
    'apay.who': '由谁汇出',
    'apay.whoHint': '移动支付服务、银行，或任何经手汇款的一方。',
    'apay.reference': '汇出时的参考编号',
    'apay.referenceHint': '汇款方自己的参考编号，以便日后核对这笔付款。',
    'apay.payWarn': '这会把相应收入标记为已支付，并向教师发送款项已汇出的通知。在本页面上无法撤销，所以请在款项汇出之后再登记。',
    'apay.payConfirm': '确认已汇出：{amount}',
    'apay.what': '发生了什么？',
    'apay.whatHint': '教师会读到这段内容。',
    'apay.failNote': '这些收入仍然应付，教师可以重新申请。',
    'apay.failConfirm': '登记付款未能完成',
    'apay.cancelNote': '教师会收到平台已取消该申请的通知。这些收入仍然应付，教师可以重新申请。',
    'apay.cancelConfirm': '取消它',
    'apay.psScheduled': '等待汇出',
    'apay.psProcessing': '正在汇出',
    'apay.psCompleted': '已付款',
    'apay.psFailed': '未能完成',
    'apay.psCancelled': '已取消',
    'apay.closedTitle': '已结束',
    'apay.closedNone': '还没有已结束的申请。',
    'apay.sentBy': '汇款方：{provider}',
    'apay.underReference': '汇出时的参考编号：{reference}',
    'apay.paidOn': '支付日期：{day}',
    'apay.cancelledOn': '取消日期：{day}',
    'apay.why': '财务写下的说明：{reason}',
    'apay.holdTitle': '退款保留期',
    'apay.holdBody': '一笔收入要等待多久，教师才可以申请支付。设置它是为了让退款赶在款项汇出之前入账：没有它，平台可能为一笔之后必须退回的销售向教师付款。',
    'apay.days': '天数',
    'apay.daysHint': '从 {min} 到 {max} 的整数。从保存的那一刻起，它适用于每一笔尚未支付的收入。',
    'apay.reasonLabel': '为什么要更改？',
    'apay.reasonHint': '会保存在审计记录中。',
    'apay.holdSave': '保存保留期',
    'apay.nPaid': '已登记为已付款。其中的收入已标记为已支付，并已向教师发送通知。',
    'apay.nPaidAmount': '登记的金额：{amount}',
    'apay.nPaidCount': '其中的收入笔数：{count}',
    'apay.nFailed': '已登记付款未能完成。这些收入仍然应付，并已向教师发送说明原因的通知。',
    'apay.nCancelled': '已取消。此前没有任何款项变动，这些收入仍然应付，并已向教师发送通知。',
    'apay.nPolicy': '已保存。从现在起一笔收入等待的天数：{count}',
    'apay.eSignedOut': '请先重新登录。',
    'apay.eNotStaff': '只有财务人员或平台管理员可以这样做。没有任何更改。',
    'apay.eProvider': '请写明由谁汇出以及汇出时的参考编号，每项至少 {min} 个字符，最多 {max} 个字符。没有这些，日后就无法核对这笔付款。',
    'apay.eReason': '请写明发生了什么，至少 {min} 个字符，最多 {max} 个字符。教师会读到。',
    'apay.eDays': '保留期是整数天数，从 {min} 到 {max}。',
    'apay.eWhy': '请写明为什么要更改保留期，最多 {max} 个字符。它会保存在审计记录中。',
    'apay.eGone': '那笔申请已不存在。请重新加载页面。',
    'apay.eNotWaiting': '那笔申请已不在等待中，所以没有登记任何内容。请重新加载页面查看它的进展。',
    'apay.eNothing': '那笔申请已经没有可支付的款项，所以没有登记任何内容。请取消它，或登记付款未能完成，教师可以重新申请。',
    'apay.eRefused': '未记录。没有任何更改。',
    'apay.eUnsure': '无法确定这是否已被记录。请重新加载页面并查看页面显示的内容，然后再决定是否重做一次。',
    'apay.toReport': '款项报告',
    'apay.toRefunds': '退款申请',
  },
  'zh-hant': {
    'apay.eyebrow': '管理',
    'apay.back': '返回管理',
    'apay.title': '教師付款',
    'apay.lede':
      '教師申請支付的款項，以及帳簿今天應付給他們的金額。登記一筆付款會把相應收入標記為已支付，並保存匯出時的參考編號。本頁面上沒有任何操作會匯出款項，也沒有接入任何支付服務商。',
    'apay.offLead': '支付功能已關閉，所以沒有教師可以申請付款。',
    'apay.offBody': '這個工作台仍然可用。等有了支付服務商、匯款去向和稅務處理方式，擁有者會開啟支付，申請就會出現在這裡。',
    'apay.queueUnread': '目前無法讀取申請，所以沒有列出任何一筆，也無法登記。沒有任何變更。請重新載入頁面。',
    'apay.waiting': '等待中的申請：{count}',
    'apay.hold': '一筆收入等待的天數：{count}',
    'apay.amountUnread': '一筆無法讀取的金額',
    'apay.stOther': '本頁面沒有對應說法的一種狀態',
    'apay.latest': '這裡只列出最新的：{count}',
    'apay.working': '處理中…',
    'apay.owedTitle': '今天應付給教師的款項',
    'apay.owedLede': '已經賺得、既未沖回也未支付的金額，以及其中還有多少仍在退款保留期內。申請顯示在旁邊，因為那是從另一面看到的同一筆錢：提出申請不會改變應付金額。',
    'apay.owedUnread': '目前無法讀取應付金額，所以沒有顯示任何數字。請重新載入頁面。',
    'apay.owedNone': '沒有應付給任何教師的款項。',
    'apay.owed': '應付：{amount}',
    'apay.owedNow': '已過退款保留期：{amount}',
    'apay.owedHeld': '仍在退款保留期內：{amount}',
    'apay.owedTeachers': '有應付款項的教師人數：{count}',
    'apay.owedAsked': '已申請、尚未匯出：{amount}',
    'apay.owedPaid': '迄今已支付：{amount}',
    'apay.owedReversed': '因退款沖回：{amount}',
    'apay.total': '全部折算後：{amount}',
    'apay.totalAsOf': '所用匯率的記錄日期：{day}',
    'apay.totalNone': '沒有顯示合計。這裡有一種貨幣沒有已記錄的匯率，撇開它把其餘的相加，得到的合計就會漏掉一部分錢。',
    'apay.totalMissing': '沒有已記錄匯率的貨幣：{codes}',
    'apay.totalRate': '匯率',
    'apay.waitTitle': '等待中',
    'apay.waitNone': '沒有等待中的申請。',
    'apay.noName': '一位沒有登記姓名的教師',
    'apay.asked': '申請金額：{amount}',
    'apay.askedOn': '申請日期：{day}',
    'apay.owesToday': '帳簿今天應付：{amount}',
    'apay.sendTo': '匯往：{destination}',
    'apay.noDestination': '沒有填寫匯款去向。',
    'apay.less': '帳簿應付的金額少於申請金額：此後有退款或沖回入帳。把它登記為已付款時，登記的是今天的數字，而不是申請的數字。',
    'apay.more': '帳簿應付的金額多於申請金額：此後又有收入過了退款保留期。把它登記為已付款時，登記的是今天的全部數字。',
    'apay.zero': '這筆申請已經沒有可支付的款項，所以不能登記為已付款。請取消它，或登記付款未能完成，教師可以重新申請。',
    'apay.pay': '登記為已付款',
    'apay.fail': '付款未能完成',
    'apay.cancel': '取消申請',
    'apay.who': '由誰匯出',
    'apay.whoHint': '行動支付服務、銀行，或任何經手匯款的一方。',
    'apay.reference': '匯出時的參考編號',
    'apay.referenceHint': '匯款方自己的參考編號，以便日後核對這筆付款。',
    'apay.payWarn': '這會把相應收入標記為已支付，並向教師發送款項已匯出的通知。在本頁面上無法復原，所以請在款項匯出之後再登記。',
    'apay.payConfirm': '確認已匯出：{amount}',
    'apay.what': '發生了什麼？',
    'apay.whatHint': '教師會讀到這段內容。',
    'apay.failNote': '這些收入仍然應付，教師可以重新申請。',
    'apay.failConfirm': '登記付款未能完成',
    'apay.cancelNote': '教師會收到平台已取消該申請的通知。這些收入仍然應付，教師可以重新申請。',
    'apay.cancelConfirm': '取消它',
    'apay.psScheduled': '等待匯出',
    'apay.psProcessing': '正在匯出',
    'apay.psCompleted': '已付款',
    'apay.psFailed': '未能完成',
    'apay.psCancelled': '已取消',
    'apay.closedTitle': '已結束',
    'apay.closedNone': '還沒有已結束的申請。',
    'apay.sentBy': '匯款方：{provider}',
    'apay.underReference': '匯出時的參考編號：{reference}',
    'apay.paidOn': '支付日期：{day}',
    'apay.cancelledOn': '取消日期：{day}',
    'apay.why': '財務寫下的說明：{reason}',
    'apay.holdTitle': '退款保留期',
    'apay.holdBody': '一筆收入要等待多久，教師才可以申請支付。設定它是為了讓退款趕在款項匯出之前入帳：沒有它，平台可能為一筆之後必須退回的銷售向教師付款。',
    'apay.days': '天數',
    'apay.daysHint': '從 {min} 到 {max} 的整數。從儲存的那一刻起，它適用於每一筆尚未支付的收入。',
    'apay.reasonLabel': '為什麼要變更？',
    'apay.reasonHint': '會保存在稽核紀錄中。',
    'apay.holdSave': '儲存保留期',
    'apay.nPaid': '已登記為已付款。其中的收入已標記為已支付，並已向教師發送通知。',
    'apay.nPaidAmount': '登記的金額：{amount}',
    'apay.nPaidCount': '其中的收入筆數：{count}',
    'apay.nFailed': '已登記付款未能完成。這些收入仍然應付，並已向教師發送說明原因的通知。',
    'apay.nCancelled': '已取消。此前沒有任何款項變動，這些收入仍然應付，並已向教師發送通知。',
    'apay.nPolicy': '已儲存。從現在起一筆收入等待的天數：{count}',
    'apay.eSignedOut': '請先重新登入。',
    'apay.eNotStaff': '只有財務人員或平台管理員可以這樣做。沒有任何變更。',
    'apay.eProvider': '請寫明由誰匯出以及匯出時的參考編號，每項至少 {min} 個字元，最多 {max} 個字元。沒有這些，日後就無法核對這筆付款。',
    'apay.eReason': '請寫明發生了什麼，至少 {min} 個字元，最多 {max} 個字元。教師會讀到。',
    'apay.eDays': '保留期是整數天數，從 {min} 到 {max}。',
    'apay.eWhy': '請寫明為什麼要變更保留期，最多 {max} 個字元。它會保存在稽核紀錄中。',
    'apay.eGone': '那筆申請已不存在。請重新載入頁面。',
    'apay.eNotWaiting': '那筆申請已不在等待中，所以沒有登記任何內容。請重新載入頁面查看它的進展。',
    'apay.eNothing': '那筆申請已經沒有可支付的款項，所以沒有登記任何內容。請取消它，或登記付款未能完成，教師可以重新申請。',
    'apay.eRefused': '未記錄。沒有任何變更。',
    'apay.eUnsure': '無法確定這是否已被記錄。請重新載入頁面並查看頁面顯示的內容，然後再決定是否重做一次。',
    'apay.toReport': '款項報告',
    'apay.toRefunds': '退款申請',
  },
  vi: {
    'apay.eyebrow': 'Quản trị',
    'apay.back': 'Quay lại phần quản trị',
    'apay.title': 'Chi trả cho giáo viên',
    'apay.lede':
      'Những gì giáo viên đã yêu cầu được trả, và số mà sổ cái còn nợ họ hôm nay. Ghi nhận một khoản chi sẽ đánh dấu các khoản thu nhập là đã trả và lưu mã tham chiếu mà khoản đó được gửi đi. Không có gì trên trang này gửi tiền, và chưa có nhà cung cấp thanh toán nào được kết nối.',
    'apay.offLead': 'Việc chi trả đang tắt, nên không giáo viên nào có thể yêu cầu.',
    'apay.offBody':
      'Bàn làm việc này vẫn hoạt động. Khi đã có nhà cung cấp thanh toán, nơi để gửi tiền và cách xử lý thuế, chủ sở hữu sẽ bật việc chi trả và các yêu cầu sẽ đến đây.',
    'apay.queueUnread':
      'Hiện không đọc được các yêu cầu, nên không yêu cầu nào được liệt kê và không thể ghi nhận gì. Không có gì thay đổi. Hãy tải lại trang.',
    'apay.waiting': 'Số yêu cầu đang chờ: {count}',
    'apay.hold': 'Số ngày một khoản thu nhập phải chờ: {count}',
    'apay.amountUnread': 'một số tiền không đọc được',
    'apay.stOther': 'Một trạng thái mà trang này không có từ để gọi',
    'apay.latest': 'Ở đây chỉ liệt kê những mục mới nhất: {count}',
    'apay.working': 'Đang xử lý…',
    'apay.owedTitle': 'Còn nợ giáo viên hôm nay',
    'apay.owedLede':
      'Những gì đã kiếm được mà chưa bị đảo lại cũng chưa được trả, và bao nhiêu trong đó vẫn còn trong khoảng giữ lại để hoàn tiền. Yêu cầu được hiển thị bên cạnh vì đó là cùng một khoản tiền nhìn từ phía bên kia: việc yêu cầu không làm thay đổi số còn nợ.',
    'apay.owedUnread':
      'Hiện không đọc được số còn nợ, nên không có con số nào được hiển thị. Hãy tải lại trang.',
    'apay.owedNone': 'Không còn nợ giáo viên nào khoản gì.',
    'apay.owed': 'Còn nợ: {amount}',
    'apay.owedNow': 'Đã ra khỏi khoảng giữ lại để hoàn tiền: {amount}',
    'apay.owedHeld': 'Vẫn trong khoảng giữ lại để hoàn tiền: {amount}',
    'apay.owedTeachers': 'Số giáo viên còn được nợ: {count}',
    'apay.owedAsked': 'Đã yêu cầu, và chưa gửi: {amount}',
    'apay.owedPaid': 'Đã trả đến nay: {amount}',
    'apay.owedReversed': 'Bị đảo lại do hoàn tiền: {amount}',
    'apay.total': 'Tất cả, sau khi quy đổi: {amount}',
    'apay.totalAsOf': 'Theo tỷ giá được ghi lại vào ngày: {day}',
    'apay.totalNone':
      'Không có tổng nào được hiển thị. Một loại tiền ở đây chưa có tỷ giá được ghi lại, và cộng các loại còn lại mà thiếu nó sẽ thành một tổng bỏ sót tiền.',
    'apay.totalMissing': 'Chưa có tỷ giá được ghi lại cho: {codes}',
    'apay.totalRate': 'Tỷ giá hối đoái',
    'apay.waitTitle': 'Đang chờ',
    'apay.waitNone': 'Không có yêu cầu nào đang chờ.',
    'apay.noName': 'Một giáo viên chưa được ghi tên',
    'apay.asked': 'Số tiền đã yêu cầu: {amount}',
    'apay.askedOn': 'Yêu cầu vào: {day}',
    'apay.owesToday': 'Sổ cái còn nợ hôm nay: {amount}',
    'apay.sendTo': 'Gửi đến: {destination}',
    'apay.noDestination': 'Không có nơi nhận nào được viết.',
    'apay.less':
      'Sổ cái nợ ít hơn số đã yêu cầu: từ đó đến nay đã có một khoản hoàn tiền hoặc một khoản đảo lại. Ghi nhận yêu cầu này là đã trả sẽ ghi con số của hôm nay, không phải con số của yêu cầu.',
    'apay.more':
      'Sổ cái nợ nhiều hơn số đã yêu cầu: từ đó đến nay có thêm các khoản thu nhập ra khỏi khoảng giữ lại để hoàn tiền. Ghi nhận yêu cầu này là đã trả sẽ ghi toàn bộ con số của hôm nay.',
    'apay.zero':
      'Yêu cầu này không còn gì có thể chi trả, nên không thể ghi nhận là đã trả. Hãy huỷ nó, hoặc ghi nhận rằng khoản chi không thành, và giáo viên có thể yêu cầu lại.',
    'apay.pay': 'Ghi nhận là đã trả',
    'apay.fail': 'Khoản chi không thành',
    'apay.cancel': 'Huỷ yêu cầu',
    'apay.who': 'Ai đã gửi',
    'apay.whoHint': 'Một dịch vụ tiền di động, một ngân hàng, hoặc bất cứ bên nào đã chuyển tiền.',
    'apay.reference': 'Mã tham chiếu khi gửi',
    'apay.referenceHint': 'Mã tham chiếu của chính bên gửi, để sau này có thể kiểm tra khoản chi.',
    'apay.payWarn':
      'Việc này đánh dấu các khoản thu nhập là đã trả và gửi cho giáo viên một thông báo rằng tiền đã được gửi. Không thể hoàn tác trên trang này, nên chỉ ghi nhận sau khi tiền đã đi.',
    'apay.payConfirm': 'Xác nhận đã gửi: {amount}',
    'apay.what': 'Chuyện gì đã xảy ra?',
    'apay.whatHint': 'Giáo viên sẽ đọc nội dung này.',
    'apay.failNote': 'Các khoản thu nhập vẫn còn được nợ, và giáo viên có thể yêu cầu lại.',
    'apay.failConfirm': 'Ghi nhận rằng khoản chi không thành',
    'apay.cancelNote':
      'Giáo viên được gửi một thông báo rằng nền tảng đã huỷ yêu cầu. Các khoản thu nhập vẫn còn được nợ, và giáo viên có thể yêu cầu lại.',
    'apay.cancelConfirm': 'Huỷ yêu cầu này',
    'apay.psScheduled': 'Đang chờ được gửi',
    'apay.psProcessing': 'Đang được gửi',
    'apay.psCompleted': 'Đã thanh toán',
    'apay.psFailed': 'Không thành',
    'apay.psCancelled': 'Đã huỷ',
    'apay.closedTitle': 'Đã kết thúc',
    'apay.closedNone': 'Chưa có yêu cầu nào kết thúc.',
    'apay.sentBy': 'Bên gửi: {provider}',
    'apay.underReference': 'Đã gửi với mã tham chiếu: {reference}',
    'apay.paidOn': 'Trả vào: {day}',
    'apay.cancelledOn': 'Huỷ vào: {day}',
    'apay.why': 'Bộ phận tài chính đã viết: {reason}',
    'apay.holdTitle': 'Khoảng giữ lại để hoàn tiền',
    'apay.holdBody':
      'Một khoản thu nhập phải chờ bao lâu trước khi giáo viên có thể yêu cầu được trả. Nó có để một khoản hoàn tiền kịp đến trước khi tiền đi: không có nó, nền tảng có thể trả cho giáo viên một khoản bán hàng mà sau đó phải hoàn lại.',
    'apay.days': 'Số ngày',
    'apay.daysHint':
      'Một số nguyên từ {min} đến {max}. Nó áp dụng cho mọi khoản thu nhập chưa được trả, kể từ lúc được lưu.',
    'apay.reasonLabel': 'Vì sao lại thay đổi?',
    'apay.reasonHint': 'Được lưu trong nhật ký kiểm tra.',
    'apay.holdSave': 'Lưu khoảng giữ lại',
    'apay.nPaid':
      'Đã ghi nhận là đã trả. Các khoản thu nhập trong đó được đánh dấu là đã trả, và một thông báo đã được gửi cho giáo viên.',
    'apay.nPaidAmount': 'Số tiền đã ghi nhận: {amount}',
    'apay.nPaidCount': 'Số khoản thu nhập trong đó: {count}',
    'apay.nFailed':
      'Đã ghi nhận rằng khoản chi không thành. Các khoản thu nhập vẫn còn được nợ, và một thông báo nêu lý do đã được gửi cho giáo viên.',
    'apay.nCancelled':
      'Đã huỷ. Chưa có khoản tiền nào di chuyển, các khoản thu nhập vẫn còn được nợ, và một thông báo đã được gửi cho giáo viên.',
    'apay.nPolicy': 'Đã lưu. Số ngày một khoản thu nhập phải chờ kể từ bây giờ: {count}',
    'apay.eSignedOut': 'Hãy đăng nhập lại trước.',
    'apay.eNotStaff':
      'Chỉ nhân viên tài chính hoặc quản trị viên nền tảng mới làm được việc đó. Không có gì thay đổi.',
    'apay.eProvider':
      'Hãy viết ai đã gửi và mã tham chiếu khi gửi, mỗi mục ít nhất {min} và nhiều nhất {max} ký tự. Thiếu chúng thì sau này không thể kiểm tra khoản chi.',
    'apay.eReason':
      'Hãy viết chuyện gì đã xảy ra, ít nhất {min} và nhiều nhất {max} ký tự. Giáo viên sẽ đọc.',
    'apay.eDays': 'Khoảng giữ lại là một số nguyên ngày, từ {min} đến {max}.',
    'apay.eWhy':
      'Hãy viết vì sao khoảng giữ lại thay đổi, nhiều nhất {max} ký tự. Nội dung này được lưu trong nhật ký kiểm tra.',
    'apay.eGone': 'Yêu cầu đó không còn tồn tại. Hãy tải lại trang.',
    'apay.eNotWaiting':
      'Yêu cầu đó không còn đang chờ, nên không có gì được ghi nhận. Hãy tải lại trang để xem nó đang ở đâu.',
    'apay.eNothing':
      'Yêu cầu đó không còn gì có thể chi trả, nên không có gì được ghi nhận. Hãy huỷ nó, hoặc ghi nhận rằng khoản chi không thành, và giáo viên có thể yêu cầu lại.',
    'apay.eRefused': 'Việc đó chưa được ghi lại. Không có gì bị thay đổi.',
    'apay.eUnsure':
      'Không ai có thể nói việc đó đã được ghi lại hay chưa. Hãy tải lại trang và xem trang hiển thị gì trước khi làm lần thứ hai.',
    'apay.toReport': 'Báo cáo tiền',
    'apay.toRefunds': 'Yêu cầu hoàn tiền',
  },
  th: {
    'apay.eyebrow': 'การดูแลระบบ',
    'apay.back': 'กลับไปที่การดูแลระบบ',
    'apay.title': 'การจ่ายเงินให้ครู',
    'apay.lede':
      'สิ่งที่ครูขอให้จ่าย และยอดที่บัญชีแยกประเภทค้างจ่ายให้ครูในวันนี้ การบันทึกการจ่ายจะทำเครื่องหมายว่ารายได้นั้นจ่ายแล้ว และเก็บเลขอ้างอิงที่ใช้ส่งไว้ ไม่มีสิ่งใดในหน้านี้ส่งเงิน และยังไม่มีผู้ให้บริการชำระเงินเชื่อมต่ออยู่',
    'apay.offLead': 'การจ่ายเงินปิดอยู่ จึงไม่มีครูคนใดขอรับเงินได้',
    'apay.offBody':
      'โต๊ะทำงานนี้ยังใช้งานได้ เมื่อมีผู้ให้บริการชำระเงิน ที่สำหรับส่งเงิน และวิธีจัดการภาษีแล้ว เจ้าของจะเปิดการจ่ายเงิน และคำขอจะเข้ามาที่นี่',
    'apay.queueUnread':
      'ขณะนี้อ่านคำขอไม่ได้ จึงไม่แสดงคำขอใด และบันทึกอะไรไม่ได้ ไม่มีอะไรเปลี่ยนแปลง โปรดโหลดหน้านี้ใหม่',
    'apay.waiting': 'คำขอที่รออยู่: {count}',
    'apay.hold': 'จำนวนวันที่รายได้ต้องรอ: {count}',
    'apay.amountUnread': 'จำนวนเงินที่อ่านไม่ได้',
    'apay.stOther': 'สถานะที่หน้านี้ไม่มีคำเรียก',
    'apay.latest': 'ที่นี่แสดงเฉพาะรายการล่าสุด: {count}',
    'apay.working': 'กำลังดำเนินการ…',
    'apay.owedTitle': 'ยอดค้างจ่ายให้ครูในวันนี้',
    'apay.owedLede':
      'สิ่งที่ได้รับมาแล้วและยังไม่ถูกกลับรายการหรือจ่าย และส่วนที่ยังอยู่ในช่วงพักเงินไว้เผื่อคืนเงิน คำขอแสดงไว้ข้างกันเพราะเป็นเงินก้อนเดียวกันที่มองจากอีกด้าน การขอไม่ได้เปลี่ยนยอดที่ค้างจ่าย',
    'apay.owedUnread': 'ขณะนี้อ่านยอดค้างจ่ายไม่ได้ จึงไม่แสดงตัวเลขใด ๆ โปรดโหลดหน้านี้ใหม่',
    'apay.owedNone': 'ไม่มียอดค้างจ่ายให้ครูคนใด',
    'apay.owed': 'ค้างจ่าย: {amount}',
    'apay.owedNow': 'พ้นช่วงพักเงินไว้เผื่อคืนเงินแล้ว: {amount}',
    'apay.owedHeld': 'ยังอยู่ในช่วงพักเงินไว้เผื่อคืนเงิน: {amount}',
    'apay.owedTeachers': 'จำนวนครูที่มียอดค้างจ่าย: {count}',
    'apay.owedAsked': 'ขอไว้แล้ว และยังไม่ได้ส่ง: {amount}',
    'apay.owedPaid': 'จ่ายไปแล้วจนถึงตอนนี้: {amount}',
    'apay.owedReversed': 'ถูกกลับรายการเพราะการคืนเงิน: {amount}',
    'apay.total': 'ทั้งหมด เมื่อแปลงแล้ว: {amount}',
    'apay.totalAsOf': 'ตามอัตราที่บันทึกไว้เมื่อ: {day}',
    'apay.totalNone':
      'ไม่แสดงยอดรวม สกุลเงินหนึ่งที่นี่ไม่มีอัตราแลกเปลี่ยนที่บันทึกไว้ และการรวมสกุลอื่นโดยไม่มีสกุลนี้จะเป็นยอดรวมที่ตกหล่นเงินไป',
    'apay.totalMissing': 'ไม่มีอัตราที่บันทึกไว้สำหรับ: {codes}',
    'apay.totalRate': 'อัตราแลกเปลี่ยน',
    'apay.waitTitle': 'รออยู่',
    'apay.waitNone': 'ไม่มีคำขอที่รออยู่',
    'apay.noName': 'ครูที่ไม่มีชื่อบันทึกไว้',
    'apay.asked': 'ยอดที่ขอ: {amount}',
    'apay.askedOn': 'ขอเมื่อ: {day}',
    'apay.owesToday': 'ยอดที่บัญชีแยกประเภทค้างจ่ายวันนี้: {amount}',
    'apay.sendTo': 'ส่งไปที่: {destination}',
    'apay.noDestination': 'ไม่ได้เขียนปลายทางไว้',
    'apay.less':
      'บัญชีแยกประเภทค้างจ่ายน้อยกว่าที่ขอ เพราะมีการคืนเงินหรือการกลับรายการเข้ามาหลังจากนั้น การบันทึกคำขอนี้ว่าจ่ายแล้วจะบันทึกตัวเลขของวันนี้ ไม่ใช่ตัวเลขของคำขอ',
    'apay.more':
      'บัญชีแยกประเภทค้างจ่ายมากกว่าที่ขอ เพราะมีรายได้พ้นช่วงพักเงินไว้เผื่อคืนเงินเพิ่มขึ้นหลังจากนั้น การบันทึกคำขอนี้ว่าจ่ายแล้วจะบันทึกตัวเลขทั้งหมดของวันนี้',
    'apay.zero':
      'คำขอนี้ไม่มียอดที่จ่ายได้แล้ว จึงบันทึกว่าจ่ายแล้วไม่ได้ โปรดยกเลิกคำขอ หรือบันทึกว่าการจ่ายไม่สำเร็จ แล้วครูจะขอใหม่ได้',
    'apay.pay': 'บันทึกว่าจ่ายแล้ว',
    'apay.fail': 'การจ่ายไม่สำเร็จ',
    'apay.cancel': 'ยกเลิกคำขอ',
    'apay.who': 'ใครเป็นผู้ส่ง',
    'apay.whoHint': 'บริการโมบายมันนี่ ธนาคาร หรือใครก็ตามที่เป็นผู้โอนเงิน',
    'apay.reference': 'เลขอ้างอิงที่ใช้ส่ง',
    'apay.referenceHint': 'เลขอ้างอิงของผู้ส่งเอง เพื่อให้ตรวจสอบการจ่ายได้ในภายหลัง',
    'apay.payWarn':
      'การทำเช่นนี้จะทำเครื่องหมายว่ารายได้จ่ายแล้ว และส่งการแจ้งเตือนถึงครูว่าเงินถูกส่งแล้ว ยกเลิกการทำนี้ในหน้านี้ไม่ได้ จึงโปรดบันทึกหลังจากเงินออกไปแล้วเท่านั้น',
    'apay.payConfirm': 'ยืนยันว่าส่งแล้ว: {amount}',
    'apay.what': 'เกิดอะไรขึ้น?',
    'apay.whatHint': 'ครูจะอ่านข้อความนี้',
    'apay.failNote': 'รายได้ยังคงค้างจ่าย และครูขอใหม่ได้',
    'apay.failConfirm': 'บันทึกว่าการจ่ายไม่สำเร็จ',
    'apay.cancelNote':
      'ครูจะได้รับการแจ้งเตือนว่าแพลตฟอร์มยกเลิกคำขอแล้ว รายได้ยังคงค้างจ่าย และครูขอใหม่ได้',
    'apay.cancelConfirm': 'ยกเลิกคำขอนี้',
    'apay.psScheduled': 'รอการส่ง',
    'apay.psProcessing': 'กำลังส่ง',
    'apay.psCompleted': 'ชำระแล้ว',
    'apay.psFailed': 'ไม่สำเร็จ',
    'apay.psCancelled': 'ยกเลิกแล้ว',
    'apay.closedTitle': 'สิ้นสุดแล้ว',
    'apay.closedNone': 'ยังไม่มีคำขอใดสิ้นสุด',
    'apay.sentBy': 'ผู้ส่ง: {provider}',
    'apay.underReference': 'ส่งโดยใช้เลขอ้างอิง: {reference}',
    'apay.paidOn': 'จ่ายเมื่อ: {day}',
    'apay.cancelledOn': 'ยกเลิกเมื่อ: {day}',
    'apay.why': 'สิ่งที่ฝ่ายการเงินเขียนไว้: {reason}',
    'apay.holdTitle': 'ช่วงพักเงินไว้เผื่อคืนเงิน',
    'apay.holdBody':
      'รายได้หนึ่งรายการต้องรอนานเท่าใดก่อนที่ครูจะขอรับเงินได้ มีไว้เพื่อให้การคืนเงินเข้ามาก่อนที่เงินจะออกไป หากไม่มี แพลตฟอร์มอาจจ่ายให้ครูสำหรับการขายที่ต้องคืนเงินในภายหลัง',
    'apay.days': 'จำนวนวัน',
    'apay.daysHint':
      'จำนวนเต็มตั้งแต่ {min} ถึง {max} มีผลกับรายได้ทุกรายการที่ยังไม่ได้จ่าย นับจากตอนที่บันทึก',
    'apay.reasonLabel': 'เปลี่ยนเพราะอะไร?',
    'apay.reasonHint': 'เก็บไว้ในบันทึกการตรวจสอบ',
    'apay.holdSave': 'บันทึกช่วงพักเงิน',
    'apay.nPaid':
      'บันทึกว่าจ่ายแล้ว รายได้ในคำขอถูกทำเครื่องหมายว่าจ่ายแล้ว และส่งการแจ้งเตือนถึงครูแล้ว',
    'apay.nPaidAmount': 'ยอดที่บันทึก: {amount}',
    'apay.nPaidCount': 'จำนวนรายได้ในคำขอ: {count}',
    'apay.nFailed':
      'บันทึกแล้วว่าการจ่ายไม่สำเร็จ รายได้ยังคงค้างจ่าย และส่งการแจ้งเตือนที่บอกเหตุผลถึงครูแล้ว',
    'apay.nCancelled':
      'ยกเลิกแล้ว ไม่เคยมีเงินเคลื่อนไหว รายได้ยังคงค้างจ่าย และส่งการแจ้งเตือนถึงครูแล้ว',
    'apay.nPolicy': 'บันทึกแล้ว จำนวนวันที่รายได้ต้องรอนับจากนี้: {count}',
    'apay.eSignedOut': 'โปรดเข้าสู่ระบบอีกครั้งก่อน',
    'apay.eNotStaff':
      'มีเพียงเจ้าหน้าที่ฝ่ายการเงินหรือผู้ดูแลแพลตฟอร์มเท่านั้นที่ทำสิ่งนั้นได้ ไม่มีอะไรเปลี่ยนแปลง',
    'apay.eProvider':
      'โปรดเขียนว่าใครเป็นผู้ส่งและเลขอ้างอิงที่ใช้ส่ง แต่ละอย่างอย่างน้อย {min} และไม่เกิน {max} ตัวอักษร หากไม่มีสองอย่างนี้จะตรวจสอบการจ่ายในภายหลังไม่ได้',
    'apay.eReason':
      'โปรดเขียนว่าเกิดอะไรขึ้น อย่างน้อย {min} และไม่เกิน {max} ตัวอักษร ครูจะอ่านข้อความนี้',
    'apay.eDays': 'ช่วงพักเงินคือจำนวนวันเป็นจำนวนเต็ม ตั้งแต่ {min} ถึง {max}',
    'apay.eWhy':
      'โปรดเขียนว่าช่วงพักเงินเปลี่ยนเพราะอะไร ไม่เกิน {max} ตัวอักษร ข้อความนี้เก็บไว้ในบันทึกการตรวจสอบ',
    'apay.eGone': 'คำขอนั้นไม่มีอยู่แล้ว โปรดโหลดหน้านี้ใหม่',
    'apay.eNotWaiting':
      'คำขอนั้นไม่ได้รออยู่แล้ว จึงไม่มีอะไรถูกบันทึก โปรดโหลดหน้านี้ใหม่เพื่อดูว่าอยู่ที่ขั้นใด',
    'apay.eNothing':
      'คำขอนั้นไม่มียอดที่จ่ายได้แล้ว จึงไม่มีอะไรถูกบันทึก โปรดยกเลิกคำขอ หรือบันทึกว่าการจ่ายไม่สำเร็จ แล้วครูจะขอใหม่ได้',
    'apay.eRefused': 'ไม่ได้บันทึก ไม่มีอะไรถูกเปลี่ยน',
    'apay.eUnsure':
      'ไม่มีใครบอกได้ว่าสิ่งนั้นถูกบันทึกแล้วหรือไม่ โปรดโหลดหน้านี้ใหม่และดูว่าหน้านี้แสดงอะไรก่อนทำเป็นครั้งที่สอง',
    'apay.toReport': 'รายงานเงิน',
    'apay.toRefunds': 'คำขอคืนเงิน',
  },
  fil: {
    'apay.eyebrow': 'Pangangasiwa',
    'apay.back': 'Bumalik sa pangangasiwa',
    'apay.title': 'Mga bayad sa guro',
    'apay.lede':
      'Ang hiniling ng mga guro na ibayad sa kanila, at ang utang sa kanila ng ledger ngayong araw. Ang pagtatala ng payout ay nagmamarka sa mga kita bilang bayad na at nag-iingat ng reference na ginamit sa pagpapadala nito. Walang anuman sa pahinang ito ang nagpapadala ng pera, at walang nakakabit na payment provider.',
    'apay.offLead': 'Nakasara ang mga payout, kaya walang gurong makahihiling nito.',
    'apay.offBody':
      'Gumagana pa rin ang mesang ito. Kapag mayroon nang payment provider, mapagpapadalhan ng pera at pagtrato sa buwis, bubuksan ng may-ari ang mga payout at darating dito ang mga hiling.',
    'apay.queueUnread':
      'Hindi nabasa ngayon ang mga hiling, kaya walang nakalista at walang maitatala. Walang nabago. I-load muli ang pahina.',
    'apay.waiting': 'Mga hiling na naghihintay: {count}',
    'apay.hold': 'Mga araw na naghihintay ang isang kita: {count}',
    'apay.amountUnread': 'isang halagang hindi nabasa',
    'apay.stOther': 'Isang kalagayang walang salita ang pahinang ito',
    'apay.latest': 'Ang mga pinakabago lang ang nakalista rito: {count}',
    'apay.working': 'Ginagawa…',
    'apay.owedTitle': 'Utang sa mga guro ngayong araw',
    'apay.owedLede':
      'Ang kinita na at hindi pa nababawi o nababayaran, at kung gaano karami rito ang nasa loob pa ng pagpigil para sa refund. Ipinapakita ang hiling sa tabi nito dahil iisang pera iyon na tinitingnan mula sa kabilang panig: hindi binabago ng paghiling ang utang.',
    'apay.owedUnread':
      'Hindi nabasa ngayon kung ano ang utang, kaya walang ipinapakitang numero. I-load muli ang pahina.',
    'apay.owedNone': 'Walang utang sa sinumang guro.',
    'apay.owed': 'Utang: {amount}',
    'apay.owedNow': 'Wala na sa pagpigil para sa refund: {amount}',
    'apay.owedHeld': 'Nasa loob pa ng pagpigil para sa refund: {amount}',
    'apay.owedTeachers': 'Mga gurong may sinisingil: {count}',
    'apay.owedAsked': 'Nahiling na, at hindi pa naipapadala: {amount}',
    'apay.owedPaid': 'Nabayaran na sa ngayon: {amount}',
    'apay.owedReversed': 'Binawi dahil sa mga refund: {amount}',
    'apay.total': 'Lahat, matapos palitan: {amount}',
    'apay.totalAsOf': 'Sa mga palitang naitala noong: {day}',
    'apay.totalNone':
      'Walang ipinapakitang kabuuan. May isang pera rito na walang naitalang palitan, at ang pagsasama ng iba nang wala ito ay magiging kabuuang may naiwang pera.',
    'apay.totalMissing': 'Walang naitalang palitan para sa: {codes}',
    'apay.totalRate': 'Mga palitan ng pera',
    'apay.waitTitle': 'Naghihintay',
    'apay.waitNone': 'Walang hiling na naghihintay.',
    'apay.noName': 'Isang gurong walang naitalang pangalan',
    'apay.asked': 'Halagang hiniling: {amount}',
    'apay.askedOn': 'Hiningi noong: {day}',
    'apay.owesToday': 'Utang ng ledger ngayong araw: {amount}',
    'apay.sendTo': 'Ipapadala sa: {destination}',
    'apay.noDestination': 'Walang isinulat na padadalhan.',
    'apay.less':
      'Mas maliit ang utang ng ledger kaysa sa hiniling: may dumating na refund o pagbawi mula noon. Ang pagtatala nito bilang bayad na ay nagtatala ng numero ngayong araw, hindi ng numero ng hiling.',
    'apay.more':
      'Mas malaki ang utang ng ledger kaysa sa hiniling: may dagdag na mga kitang lumabas sa pagpigil para sa refund mula noon. Ang pagtatala nito bilang bayad na ay nagtatala ng buong numero ngayong araw.',
    'apay.zero':
      'Wala nang maibabayad sa hiling na ito, kaya hindi ito maitatala bilang bayad na. Kanselahin ito, o itala na hindi natuloy ang bayad, at makahihiling muli ang guro.',
    'apay.pay': 'Itala bilang bayad na',
    'apay.fail': 'Hindi natuloy ang bayad',
    'apay.cancel': 'Kanselahin ang hiling',
    'apay.who': 'Sino ang nagpadala',
    'apay.whoHint': 'Isang serbisyo ng mobile money, isang bangko, o sinumang naglipat ng pera.',
    'apay.reference': 'Ang reference na ginamit sa pagpapadala',
    'apay.referenceHint':
      'Ang sariling reference ng nagpadala, para masuri ang bayad sa ibang pagkakataon.',
    'apay.payWarn':
      'Minamarkahan nito ang mga kita bilang bayad na at nagpapadala ito sa guro ng abiso na naipadala na ang pera. Hindi ito mababawi sa pahinang ito, kaya itala lamang ito kapag nakaalis na ang pera.',
    'apay.payConfirm': 'Kumpirmahing naipadala na: {amount}',
    'apay.what': 'Ano ang nangyari?',
    'apay.whatHint': 'Binabasa ito ng guro.',
    'apay.failNote': 'Nananatiling utang ang mga kita, at makahihiling muli ang guro.',
    'apay.failConfirm': 'Itala na hindi natuloy ang bayad',
    'apay.cancelNote':
      'Pinadadalhan ang guro ng abiso na kinansela ng plataporma ang hiling. Nananatiling utang ang mga kita, at makahihiling muli ang guro.',
    'apay.cancelConfirm': 'Kanselahin ito',
    'apay.psScheduled': 'Naghihintay na maipadala',
    'apay.psProcessing': 'Ipinapadala',
    'apay.psCompleted': 'Bayad na',
    'apay.psFailed': 'Hindi natuloy',
    'apay.psCancelled': 'Kinansela',
    'apay.closedTitle': 'Tapos na',
    'apay.closedNone': 'Wala pang hiling na natatapos.',
    'apay.sentBy': 'Ipinadala ng: {provider}',
    'apay.underReference': 'Ipinadala sa ilalim ng reference: {reference}',
    'apay.paidOn': 'Binayaran noong: {day}',
    'apay.cancelledOn': 'Kinansela noong: {day}',
    'apay.why': 'Ang isinulat ng finance: {reason}',
    'apay.holdTitle': 'Ang pagpigil para sa refund',
    'apay.holdBody':
      'Kung gaano katagal naghihintay ang isang kita bago makahiling ang guro na mabayaran para rito. Naroon ito para dumating ang refund bago umalis ang pera: kung wala ito, maaaring bayaran ng plataporma ang guro para sa bentang kailangan nitong isauli sa bandang huli.',
    'apay.days': 'Mga araw',
    'apay.daysHint':
      'Isang buong bilang mula {min} hanggang {max}. Sumasaklaw ito sa bawat kitang hindi pa nababayaran, mula sa sandaling mai-save ito.',
    'apay.reasonLabel': 'Bakit ito nagbabago?',
    'apay.reasonHint': 'Iniingatan sa audit record.',
    'apay.holdSave': 'I-save ang pagpigil',
    'apay.nPaid':
      'Naitala bilang bayad na. Minarkahang bayad na ang mga kitang nasa loob nito, at may abisong ipinadala sa guro.',
    'apay.nPaidAmount': 'Halagang naitala: {amount}',
    'apay.nPaidCount': 'Mga kitang nasa loob nito: {count}',
    'apay.nFailed':
      'Naitala na hindi natuloy ang bayad. Utang pa rin ang mga kita, at may abisong ipinadala sa guro na nagsasabi kung bakit.',
    'apay.nCancelled':
      'Nakansela. Walang perang gumalaw, utang pa rin ang mga kita, at may abisong ipinadala sa guro.',
    'apay.nPolicy': 'Na-save. Mga araw na maghihintay ang isang kita mula ngayon: {count}',
    'apay.eSignedOut': 'Mag-sign in muna ulit.',
    'apay.eNotStaff':
      'Mga kawani ng finance o isang tagapangasiwa ng plataporma lamang ang makagagawa niyan. Walang nabago.',
    'apay.eProvider':
      'Isulat kung sino ang nagpadala at ang reference na ginamit sa pagpapadala, bawat isa sa hindi bababa sa {min} at hindi hihigit sa {max} character. Kung wala ang mga ito, hindi masusuri ang bayad sa ibang pagkakataon.',
    'apay.eReason':
      'Isulat kung ano ang nangyari, sa hindi bababa sa {min} at hindi hihigit sa {max} character. Binabasa ito ng guro.',
    'apay.eDays': 'Ang pagpigil ay buong bilang ng mga araw, mula {min} hanggang {max}.',
    'apay.eWhy':
      'Isulat kung bakit nagbabago ang pagpigil, sa hindi hihigit sa {max} character. Iniingatan ito sa audit record.',
    'apay.eGone': 'Wala na ang hiling na iyon. I-load muli ang pahina.',
    'apay.eNotWaiting':
      'Hindi na naghihintay ang hiling na iyon, kaya walang naitala. I-load muli ang pahina para makita kung nasaan na ito.',
    'apay.eNothing':
      'Wala nang maibabayad sa hiling na iyon, kaya walang naitala. Kanselahin ito, o itala na hindi natuloy ang bayad, at makahihiling muli ang guro.',
    'apay.eRefused': 'Hindi iyon naitala. Walang nabago.',
    'apay.eUnsure':
      'Walang makapagsasabi kung naitala iyon. I-load muli ang pahina at tingnan kung ano ang ipinapakita nito bago ito gawin sa ikalawang pagkakataon.',
    'apay.toReport': 'Ulat ng pera',
    'apay.toRefunds': 'Mga hiling na refund',
  },
  uz: {
    'apay.eyebrow': 'Boshqaruv',
    'apay.back': 'Boshqaruvga qaytish',
    'apay.title': 'Oʻqituvchilarga toʻlovlar',
    'apay.lede':
      'Oʻqituvchilar toʻlanishini soʻragan summalar va daftar boʻyicha bugun ularga qarz boʻlgan summa. Toʻlovni qayd etish daromadlarni toʻlangan deb belgilaydi va u yuborilgan maʼlumotnoma raqamini saqlaydi. Bu sahifadagi hech narsa pul yubormaydi va hech qanday toʻlov provayderi ulanmagan.',
    'apay.offLead':
      'Toʻlovlar oʻchirilgan, shuning uchun hech bir oʻqituvchi toʻlov soʻray olmaydi.',
    'apay.offBody':
      'Bu ish stoli baribir ishlaydi. Toʻlov provayderi, pul yuboriladigan joy va soliq tartibi paydo boʻlgach, egasi toʻlovlarni yoqadi va soʻrovlar shu yerga keladi.',
    'apay.queueUnread':
      'Soʻrovlarni hozir oʻqib boʻlmadi, shuning uchun hech biri koʻrsatilmagan va hech narsani qayd etib boʻlmaydi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'apay.waiting': 'Kutayotgan soʻrovlar: {count}',
    'apay.hold': 'Daromad kutadigan kunlar: {count}',
    'apay.amountUnread': 'oʻqib boʻlmagan summa',
    'apay.stOther': 'Bu sahifada soʻzi yoʻq holat',
    'apay.latest': 'Bu yerda faqat eng yangilari koʻrsatilgan: {count}',
    'apay.working': 'Bajarilmoqda…',
    'apay.owedTitle': 'Bugun oʻqituvchilarga qarz',
    'apay.owedLede':
      'Topilgan va na bekor qilingan, na toʻlangan summa hamda uning qanchasi hali pul qaytarish uchun ushlab turilgani. Soʻrov uning yonida koʻrsatiladi, chunki bu boshqa tomondan koʻrilgan oʻsha pulning oʻzi: soʻrash qarz summasini oʻzgartirmaydi.',
    'apay.owedUnread':
      'Qarz summasini hozir oʻqib boʻlmadi, shuning uchun hech qanday raqam koʻrsatilmagan. Sahifani qayta yuklang.',
    'apay.owedNone': 'Hech bir oʻqituvchiga qarz yoʻq.',
    'apay.owed': 'Qarz: {amount}',
    'apay.owedNow': 'Pul qaytarish uchun ushlab turishdan chiqqan: {amount}',
    'apay.owedHeld': 'Hali pul qaytarish uchun ushlab turilmoqda: {amount}',
    'apay.owedTeachers': 'Qarzi bor oʻqituvchilar: {count}',
    'apay.owedAsked': 'Soʻralgan va hali yuborilmagan: {amount}',
    'apay.owedPaid': 'Shu paytgacha toʻlangan: {amount}',
    'apay.owedReversed': 'Pul qaytarish tufayli bekor qilingan: {amount}',
    'apay.total': 'Hammasi, ayirboshlangandan keyin: {amount}',
    'apay.totalAsOf': 'Kurslar qayd etilgan kun: {day}',
    'apay.totalNone':
      'Jami koʻrsatilmagan. Bu yerdagi bir valyutaning qayd etilgan ayirboshlash kursi yoʻq va qolganlarini usiz qoʻshish pulni tashlab ketadigan jami boʻlardi.',
    'apay.totalMissing': 'Kursi qayd etilmagan valyutalar: {codes}',
    'apay.totalRate': 'Valyuta kurslari',
    'apay.waitTitle': 'Kutmoqda',
    'apay.waitNone': 'Kutayotgan soʻrov yoʻq.',
    'apay.noName': 'Ismi qayd etilmagan oʻqituvchi',
    'apay.asked': 'Soʻralgan summa: {amount}',
    'apay.askedOn': 'Soʻralgan kun: {day}',
    'apay.owesToday': 'Daftar boʻyicha bugungi qarz: {amount}',
    'apay.sendTo': 'Yuboriladigan joy: {destination}',
    'apay.noDestination': 'Yuboriladigan joy yozilmagan.',
    'apay.less':
      'Daftar boʻyicha qarz soʻralganidan kam: oʻshandan beri pul qaytarish yoki bekor qilish qayd etilgan. Buni toʻlangan deb qayd etish soʻrovdagi raqamni emas, bugungi raqamni qayd etadi.',
    'apay.more':
      'Daftar boʻyicha qarz soʻralganidan koʻp: oʻshandan beri yana daromadlar pul qaytarish uchun ushlab turishdan chiqqan. Buni toʻlangan deb qayd etish bugungi raqamning hammasini qayd etadi.',
    'apay.zero':
      'Bu soʻrov boʻyicha endi toʻlanadigan hech narsa yoʻq, shuning uchun uni toʻlangan deb qayd etib boʻlmaydi. Uni bekor qiling yoki toʻlov amalga oshmaganini qayd eting, shunda oʻqituvchi qayta soʻrashi mumkin.',
    'apay.pay': 'Toʻlangan deb qayd etish',
    'apay.fail': 'Toʻlov amalga oshmadi',
    'apay.cancel': 'Soʻrovni bekor qiling',
    'apay.who': 'Kim yubordi',
    'apay.whoHint': 'Mobil pul xizmati, bank yoki pulni oʻtkazgan har qanday tomon.',
    'apay.reference': 'U yuborilgan maʼlumotnoma raqami',
    'apay.referenceHint':
      'Yuboruvchining oʻz maʼlumotnoma raqami, toʻlovni keyinroq tekshirish mumkin boʻlishi uchun.',
    'apay.payWarn':
      'Bu daromadlarni toʻlangan deb belgilaydi va oʻqituvchiga pul yuborilgani haqida bildirishnoma yuboradi. Buni bu sahifada ortga qaytarib boʻlmaydi, shuning uchun faqat pul chiqib ketgandan keyin qayd eting.',
    'apay.payConfirm': 'Yuborilganini tasdiqlang: {amount}',
    'apay.what': 'Nima boʻldi?',
    'apay.whatHint': 'Buni oʻqituvchi oʻqiydi.',
    'apay.failNote': 'Daromadlar qarz boʻlib qoladi va oʻqituvchi qayta soʻrashi mumkin.',
    'apay.failConfirm': 'Toʻlov amalga oshmaganini qayd etish',
    'apay.cancelNote':
      'Oʻqituvchiga platforma soʻrovni bekor qilgani haqida bildirishnoma yuboriladi. Daromadlar qarz boʻlib qoladi va oʻqituvchi qayta soʻrashi mumkin.',
    'apay.cancelConfirm': 'Bekor qilish',
    'apay.psScheduled': 'Yuborilishini kutmoqda',
    'apay.psProcessing': 'Yuborilmoqda',
    'apay.psCompleted': 'Toʻlangan',
    'apay.psFailed': 'Amalga oshmadi',
    'apay.psCancelled': 'Bekor qilingan',
    'apay.closedTitle': 'Yakunlanganlar',
    'apay.closedNone': 'Hali hech bir soʻrov yakunlanmagan.',
    'apay.sentBy': 'Yuboruvchi: {provider}',
    'apay.underReference': 'Shu maʼlumotnoma raqami bilan yuborilgan: {reference}',
    'apay.paidOn': 'Toʻlangan kun: {day}',
    'apay.cancelledOn': 'Bekor qilingan kun: {day}',
    'apay.why': 'Moliya boʻlimi yozgani: {reason}',
    'apay.holdTitle': 'Pul qaytarish uchun ushlab turish',
    'apay.holdBody':
      'Oʻqituvchi toʻlov soʻrashidan oldin daromad qancha kutishi. U pul chiqib ketishidan oldin pul qaytarish qayd etilishi uchun bor: usiz platforma oʻqituvchiga keyinroq qaytarishga majbur boʻladigan savdo uchun toʻlashi mumkin.',
    'apay.days': 'Kunlar',
    'apay.daysHint':
      '{min} dan {max} gacha butun son. U saqlangan paytdan boshlab hali toʻlanmagan har bir daromadga tegishli.',
    'apay.reasonLabel': 'Nega oʻzgaryapti?',
    'apay.reasonHint': 'Audit qaydida saqlanadi.',
    'apay.holdSave': 'Ushlab turishni saqlash',
    'apay.nPaid':
      'Toʻlangan deb qayd etildi. Undagi daromadlar toʻlangan deb belgilandi va oʻqituvchiga bildirishnoma yuborildi.',
    'apay.nPaidAmount': 'Qayd etilgan summa: {amount}',
    'apay.nPaidCount': 'Undagi daromadlar: {count}',
    'apay.nFailed':
      'Toʻlov amalga oshmagani qayd etildi. Daromadlar hali ham qarz va oʻqituvchiga sababi aytilgan bildirishnoma yuborildi.',
    'apay.nCancelled':
      'Bekor qilindi. Hech qanday pul harakatlanmagan edi, daromadlar hali ham qarz va oʻqituvchiga bildirishnoma yuborildi.',
    'apay.nPolicy': 'Saqlandi. Bundan buyon daromad kutadigan kunlar: {count}',
    'apay.eSignedOut': 'Avval qayta kiring.',
    'apay.eNotStaff':
      'Buni faqat moliya xodimlari yoki platforma administratori qila oladi. Hech narsa oʻzgarmadi.',
    'apay.eProvider':
      'Kim yuborganini va u yuborilgan maʼlumotnoma raqamini har birini kamida {min} va koʻpi bilan {max} belgida yozing. Ularsiz toʻlovni keyinroq tekshirib boʻlmaydi.',
    'apay.eReason':
      'Nima boʻlganini kamida {min} va koʻpi bilan {max} belgida yozing. Buni oʻqituvchi oʻqiydi.',
    'apay.eDays': 'Ushlab turish kunlarning butun soni, {min} dan {max} gacha.',
    'apay.eWhy':
      'Ushlab turish nega oʻzgarayotganini koʻpi bilan {max} belgida yozing. U audit qaydida saqlanadi.',
    'apay.eGone': 'U soʻrov endi mavjud emas. Sahifani qayta yuklang.',
    'apay.eNotWaiting':
      'U soʻrov endi kutmayapti, shuning uchun hech narsa qayd etilmadi. U qayerda turganini koʻrish uchun sahifani qayta yuklang.',
    'apay.eNothing':
      'U soʻrov boʻyicha endi toʻlanadigan hech narsa yoʻq, shuning uchun hech narsa qayd etilmadi. Uni bekor qiling yoki toʻlov amalga oshmaganini qayd eting, shunda oʻqituvchi qayta soʻrashi mumkin.',
    'apay.eRefused': 'Bu qayd etilmadi. Hech narsa oʻzgarmadi.',
    'apay.eUnsure':
      'Bu qayd etilgan-etilmaganini hech kim ayta olmaydi. Sahifani qayta yuklang va ikkinchi marta qilishdan oldin u nimani koʻrsatayotganiga qarang.',
    'apay.toReport': 'Pul hisoboti',
    'apay.toRefunds': 'Pul qaytarish soʻrovlari',
  },
  kk: {
    'apay.eyebrow': 'Әкімшілік',
    'apay.back': 'Әкімшілікке оралу',
    'apay.title': 'Мұғалімдерге төлемдер',
    'apay.lede':
      'Мұғалімдер төленуін сұраған сомалар және бас кітап бойынша бүгін оларға берешек сома. Төлемді тіркеу табыстарды төленген деп белгілейді және ол жіберілген анықтамалық нөмірді сақтайды. Бұл беттегі ештеңе ақша жібермейді және ешқандай төлем провайдері қосылмаған.',
    'apay.offLead': 'Төлемдер өшірулі, сондықтан ешбір мұғалім төлем сұрай алмайды.',
    'apay.offBody':
      'Бұл жұмыс үстелі бәрібір жұмыс істейді. Төлем провайдері, ақша жіберілетін орын және салық тәртібі пайда болғанда иесі төлемдерді қосады және сұраулар осында келеді.',
    'apay.queueUnread':
      'Сұрауларды қазір оқу мүмкін болмады, сондықтан ешқайсысы көрсетілмеген және ештеңе тіркеу мүмкін емес. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'apay.waiting': 'Күтіп тұрған сұраулар: {count}',
    'apay.hold': 'Табыс күтетін күндер: {count}',
    'apay.amountUnread': 'оқылмаған сома',
    'apay.stOther': 'Бұл бетте сөзі жоқ күй',
    'apay.latest': 'Мұнда тек ең жаңалары көрсетілген: {count}',
    'apay.working': 'Орындалып жатыр…',
    'apay.owedTitle': 'Бүгін мұғалімдерге берешек',
    'apay.owedLede':
      'Табылған және кері қайтарылмаған да, төленбеген де сома және оның қаншасы әлі ақша қайтаруға арналған ұстап тұруда екені. Сұрау оның жанында көрсетіледі, өйткені бұл басқа жағынан көрінген сол ақшаның өзі: сұрау берешекті өзгертпейді.',
    'apay.owedUnread':
      'Берешек соманы қазір оқу мүмкін болмады, сондықтан ешқандай сан көрсетілмеген. Бетті қайта жүктеңіз.',
    'apay.owedNone': 'Ешбір мұғалімге берешек жоқ.',
    'apay.owed': 'Берешек: {amount}',
    'apay.owedNow': 'Ақша қайтаруға арналған ұстап тұрудан шыққан: {amount}',
    'apay.owedHeld': 'Әлі ақша қайтаруға арналған ұстап тұруда: {amount}',
    'apay.owedTeachers': 'Берешегі бар мұғалімдер: {count}',
    'apay.owedAsked': 'Сұралған және әлі жіберілмеген: {amount}',
    'apay.owedPaid': 'Осы уақытқа дейін төленген: {amount}',
    'apay.owedReversed': 'Ақша қайтару салдарынан кері қайтарылған: {amount}',
    'apay.total': 'Барлығы, айырбасталғаннан кейін: {amount}',
    'apay.totalAsOf': 'Бағамдар жазылған күн: {day}',
    'apay.totalNone':
      'Жиынтық көрсетілмеген. Мұндағы бір валютаның жазылған айырбас бағамы жоқ, ал қалғандарын онсыз қосу ақшаны тастап кететін жиынтық болар еді.',
    'apay.totalMissing': 'Бағамы жазылмаған валюталар: {codes}',
    'apay.totalRate': 'Валюта бағамдары',
    'apay.waitTitle': 'Күтуде',
    'apay.waitNone': 'Күтіп тұрған сұрау жоқ.',
    'apay.noName': 'Аты жазылмаған мұғалім',
    'apay.asked': 'Сұралған сома: {amount}',
    'apay.askedOn': 'Сұралған күн: {day}',
    'apay.owesToday': 'Бас кітап бойынша бүгінгі берешек: {amount}',
    'apay.sendTo': 'Жіберілетін орын: {destination}',
    'apay.noDestination': 'Жіберілетін орын жазылмаған.',
    'apay.less':
      'Бас кітап бойынша берешек сұралғаннан аз: содан бері ақша қайтару немесе кері қайтару тіркелген. Мұны төленген деп тіркеу сұраудағы санды емес, бүгінгі санды тіркейді.',
    'apay.more':
      'Бас кітап бойынша берешек сұралғаннан көп: содан бері тағы табыстар ақша қайтаруға арналған ұстап тұрудан шыққан. Мұны төленген деп тіркеу бүгінгі санның бәрін тіркейді.',
    'apay.zero':
      'Бұл сұрау бойынша енді төленетін ештеңе жоқ, сондықтан оны төленген деп тіркеу мүмкін емес. Одан бас тартыңыз немесе төлем орындалмағанын тіркеңіз, сонда мұғалім қайта сұрай алады.',
    'apay.pay': 'Төленген деп тіркеу',
    'apay.fail': 'Төлем орындалмады',
    'apay.cancel': 'Сұраудан бас тартыңыз',
    'apay.who': 'Кім жіберді',
    'apay.whoHint': 'Мобильді ақша қызметі, банк немесе ақшаны аударған кез келген тарап.',
    'apay.reference': 'Ол жіберілген анықтамалық нөмір',
    'apay.referenceHint': 'Жіберушінің өз анықтамалық нөмірі, төлемді кейін тексеруге болатындай.',
    'apay.payWarn':
      'Бұл табыстарды төленген деп белгілейді және мұғалімге ақша жіберілгені туралы хабарлама жібереді. Мұны бұл бетте кері қайтару мүмкін емес, сондықтан тек ақша шығып кеткеннен кейін тіркеңіз.',
    'apay.payConfirm': 'Жіберілгенін растаңыз: {amount}',
    'apay.what': 'Не болды?',
    'apay.whatHint': 'Мұны мұғалім оқиды.',
    'apay.failNote': 'Табыстар берешек болып қалады және мұғалім қайта сұрай алады.',
    'apay.failConfirm': 'Төлем орындалмағанын тіркеу',
    'apay.cancelNote':
      'Мұғалімге платформа сұраудан бас тартқаны туралы хабарлама жіберіледі. Табыстар берешек болып қалады және мұғалім қайта сұрай алады.',
    'apay.cancelConfirm': 'Бас тарту',
    'apay.psScheduled': 'Жіберілуін күтуде',
    'apay.psProcessing': 'Жіберілуде',
    'apay.psCompleted': 'Төленген',
    'apay.psFailed': 'Орындалмады',
    'apay.psCancelled': 'Күші жойылған',
    'apay.closedTitle': 'Аяқталғандар',
    'apay.closedNone': 'Әзірге ешбір сұрау аяқталған жоқ.',
    'apay.sentBy': 'Жіберуші: {provider}',
    'apay.underReference': 'Осы анықтамалық нөмірмен жіберілген: {reference}',
    'apay.paidOn': 'Төленген күн: {day}',
    'apay.cancelledOn': 'Күші жойылған күн: {day}',
    'apay.why': 'Қаржы бөлімінің жазғаны: {reason}',
    'apay.holdTitle': 'Ақша қайтаруға арналған ұстап тұру',
    'apay.holdBody':
      'Мұғалім төлем сұрай алғанға дейін табыс қанша күтетіні. Ол ақша шығып кетпей тұрып ақша қайтару тіркелуі үшін бар: онсыз платформа мұғалімге кейін қайтаруға мәжбүр болатын сатылым үшін төлеуі мүмкін.',
    'apay.days': 'Күндер',
    'apay.daysHint':
      '{min} мен {max} аралығындағы бүтін сан. Ол сақталған сәттен бастап әлі төленбеген әр табысқа қолданылады.',
    'apay.reasonLabel': 'Неге өзгеріп жатыр?',
    'apay.reasonHint': 'Аудит журналында сақталады.',
    'apay.holdSave': 'Ұстап тұруды сақтау',
    'apay.nPaid':
      'Төленген деп тіркелді. Ішіндегі табыстар төленген деп белгіленді және мұғалімге хабарлама жіберілді.',
    'apay.nPaidAmount': 'Тіркелген сома: {amount}',
    'apay.nPaidCount': 'Ішіндегі табыстар: {count}',
    'apay.nFailed':
      'Төлем орындалмағаны тіркелді. Табыстар әлі де берешек және мұғалімге себебі айтылған хабарлама жіберілді.',
    'apay.nCancelled':
      'Күші жойылды. Ешқандай ақша қозғалмаған еді, табыстар әлі де берешек және мұғалімге хабарлама жіберілді.',
    'apay.nPolicy': 'Сақталды. Бұдан былай табыс күтетін күндер: {count}',
    'apay.eSignedOut': 'Алдымен қайта кіріңіз.',
    'apay.eNotStaff':
      'Мұны тек қаржы қызметкерлері немесе платформа әкімшісі жасай алады. Ештеңе өзгерген жоқ.',
    'apay.eProvider':
      'Кім жібергенін және ол жіберілген анықтамалық нөмірді әрқайсысын кемінде {min} және ең көбі {max} таңбамен жазыңыз. Оларсыз төлемді кейін тексеру мүмкін емес.',
    'apay.eReason':
      'Не болғанын кемінде {min} және ең көбі {max} таңбамен жазыңыз. Мұны мұғалім оқиды.',
    'apay.eDays': 'Ұстап тұру — күндердің бүтін саны, {min} мен {max} аралығында.',
    'apay.eWhy':
      'Ұстап тұру неге өзгеріп жатқанын ең көбі {max} таңбамен жазыңыз. Ол аудит журналында сақталады.',
    'apay.eGone': 'Ол сұрау енді жоқ. Бетті қайта жүктеңіз.',
    'apay.eNotWaiting':
      'Ол сұрау енді күтіп тұрған жоқ, сондықтан ештеңе тіркелген жоқ. Оның қай жерде тұрғанын көру үшін бетті қайта жүктеңіз.',
    'apay.eNothing':
      'Ол сұрау бойынша енді төленетін ештеңе жоқ, сондықтан ештеңе тіркелген жоқ. Одан бас тартыңыз немесе төлем орындалмағанын тіркеңіз, сонда мұғалім қайта сұрай алады.',
    'apay.eRefused': 'Бұл жазылмады. Ештеңе өзгерген жоқ.',
    'apay.eUnsure':
      'Мұның жазылған-жазылмағанын ешкім айта алмайды. Бетті қайта жүктеп, екінші рет жасамас бұрын оның не көрсетіп тұрғанын қараңыз.',
    'apay.toReport': 'Ақша есебі',
    'apay.toRefunds': 'Ақшаны қайтару сұраулары',
  },
  az: {
    'apay.eyebrow': 'İdarəetmə',
    'apay.back': 'İdarəetməyə qayıt',
    'apay.title': 'Müəllimlərə ödənişlər',
    'apay.lede':
      'Müəllimlərin ödənilməsini istədiyi məbləğlər və dəftərə görə bu gün onlara borc olan məbləğ. Ödənişi qeydə almaq qazancları ödənilmiş kimi işarələyir və onun göndərildiyi istinad nömrəsini saxlayır. Bu səhifədə heç nə pul göndərmir və heç bir ödəniş provayderi qoşulmayıb.',
    'apay.offLead': 'Ödənişlər bağlıdır, ona görə heç bir müəllim ödəniş istəyə bilmir.',
    'apay.offBody':
      'Bu iş masası yenə də işləyir. Ödəniş provayderi, pulun göndəriləcəyi yer və vergi qaydası olanda sahib ödənişləri açacaq və sorğular buraya gələcək.',
    'apay.queueUnread':
      'Sorğuları hazırda oxumaq mümkün olmadı, ona görə heç biri göstərilmir və heç nəyi qeydə almaq olmur. Heç nə dəyişməyib. Səhifəni yenidən yükləyin.',
    'apay.waiting': 'Gözləyən sorğular: {count}',
    'apay.hold': 'Qazancın gözlədiyi günlər: {count}',
    'apay.amountUnread': 'oxuna bilməyən məbləğ',
    'apay.stOther': 'Bu səhifənin sözü olmayan vəziyyət',
    'apay.latest': 'Burada yalnız ən yeniləri göstərilir: {count}',
    'apay.working': 'İcra olunur…',
    'apay.owedTitle': 'Bu gün müəllimlərə borc',
    'apay.owedLede':
      'Qazanılmış və nə geri çevrilmiş, nə də ödənilmiş məbləğ, həmçinin onun nə qədərinin hələ geri qaytarma üçün saxlamada olduğu. Sorğu onun yanında göstərilir, çünki bu, o biri tərəfdən görünən eyni puldur: istəmək borc olan məbləği dəyişmir.',
    'apay.owedUnread':
      'Borc olan məbləği hazırda oxumaq mümkün olmadı, ona görə heç bir rəqəm göstərilmir. Səhifəni yenidən yükləyin.',
    'apay.owedNone': 'Heç bir müəllimə borc yoxdur.',
    'apay.owed': 'Borc: {amount}',
    'apay.owedNow': 'Geri qaytarma üçün saxlamadan çıxıb: {amount}',
    'apay.owedHeld': 'Hələ geri qaytarma üçün saxlamadadır: {amount}',
    'apay.owedTeachers': 'Borc olunan müəllimlər: {count}',
    'apay.owedAsked': 'İstənilib və hələ göndərilməyib: {amount}',
    'apay.owedPaid': 'İndiyədək ödənilib: {amount}',
    'apay.owedReversed': 'Geri qaytarmalarla geri çevrilib: {amount}',
    'apay.total': 'Hamısı, çevrildikdən sonra: {amount}',
    'apay.totalAsOf': 'Məzənnələrin qeydə alındığı gün: {day}',
    'apay.totalNone':
      'Cəm göstərilmir. Buradakı bir valyutanın qeydə alınmış məzənnəsi yoxdur və qalanlarını onsuz toplamaq pulu kənarda qoyan cəm olardı.',
    'apay.totalMissing': 'Məzənnəsi qeydə alınmayan valyutalar: {codes}',
    'apay.totalRate': 'Valyuta məzənnələri',
    'apay.waitTitle': 'Gözləyir',
    'apay.waitNone': 'Gözləyən sorğu yoxdur.',
    'apay.noName': 'Adı qeydə alınmamış müəllim',
    'apay.asked': 'İstənilən məbləğ: {amount}',
    'apay.askedOn': 'İstənildiyi gün: {day}',
    'apay.owesToday': 'Dəftərə görə bu günkü borc: {amount}',
    'apay.sendTo': 'Göndəriləcəyi yer: {destination}',
    'apay.noDestination': 'Göndəriləcəyi yer yazılmayıb.',
    'apay.less':
      'Dəftərə görə borc istəniləndən azdır: o vaxtdan bəri geri qaytarma və ya geri çevirmə qeydə alınıb. Bunu ödənilmiş kimi qeydə almaq sorğunun rəqəmini yox, bu günün rəqəmini qeydə alır.',
    'apay.more':
      'Dəftərə görə borc istəniləndən çoxdur: o vaxtdan bəri daha çox qazanc geri qaytarma üçün saxlamadan çıxıb. Bunu ödənilmiş kimi qeydə almaq bu günün rəqəminin hamısını qeydə alır.',
    'apay.zero':
      'Bu sorğu üzrə artıq ödənilə biləcək heç nə yoxdur, ona görə onu ödənilmiş kimi qeydə almaq olmur. Onu ləğv edin və ya ödənişin baş tutmadığını qeydə alın, onda müəllim yenidən istəyə bilər.',
    'apay.pay': 'Ödənilmiş kimi qeydə al',
    'apay.fail': 'Ödəniş baş tutmadı',
    'apay.cancel': 'Sorğunu ləğv edin',
    'apay.who': 'Kim göndərib',
    'apay.whoHint': 'Mobil pul xidməti, bank və ya pulu köçürən hər hansı tərəf.',
    'apay.reference': 'Göndərildiyi istinad nömrəsi',
    'apay.referenceHint':
      'Göndərənin öz istinad nömrəsi, ödənişi sonradan yoxlamaq mümkün olsun deyə.',
    'apay.payWarn':
      'Bu, qazancları ödənilmiş kimi işarələyir və müəllimə pulun göndərildiyi barədə bildiriş göndərir. Bunu bu səhifədə geri qaytarmaq olmur, ona görə yalnız pul çıxandan sonra qeydə alın.',
    'apay.payConfirm': 'Göndərildiyini təsdiqləyin: {amount}',
    'apay.what': 'Nə baş verdi?',
    'apay.whatHint': 'Bunu müəllim oxuyur.',
    'apay.failNote': 'Qazanclar borc olaraq qalır və müəllim yenidən istəyə bilər.',
    'apay.failConfirm': 'Ödənişin baş tutmadığını qeydə al',
    'apay.cancelNote':
      'Müəllimə platformanın sorğunu ləğv etdiyi barədə bildiriş göndərilir. Qazanclar borc olaraq qalır və müəllim yenidən istəyə bilər.',
    'apay.cancelConfirm': 'Ləğv et',
    'apay.psScheduled': 'Göndərilməyi gözləyir',
    'apay.psProcessing': 'Göndərilir',
    'apay.psCompleted': 'Ödənilib',
    'apay.psFailed': 'Baş tutmadı',
    'apay.psCancelled': 'Ləğv edilib',
    'apay.closedTitle': 'Bitmiş sorğular',
    'apay.closedNone': 'Hələ heç bir sorğu bitməyib.',
    'apay.sentBy': 'Göndərən: {provider}',
    'apay.underReference': 'Bu istinad nömrəsi ilə göndərilib: {reference}',
    'apay.paidOn': 'Ödənildiyi gün: {day}',
    'apay.cancelledOn': 'Ləğv edildiyi gün: {day}',
    'apay.why': 'Maliyyə şöbəsinin yazdığı: {reason}',
    'apay.holdTitle': 'Geri qaytarma üçün saxlama',
    'apay.holdBody':
      'Müəllim ödəniş istəyə bilməzdən əvvəl qazancın nə qədər gözlədiyi. O, pul çıxmazdan əvvəl geri qaytarma qeydə alınsın deyə var: onsuz platforma müəllimə sonradan geri verməli olacağı satış üçün ödəyə bilər.',
    'apay.days': 'Günlər',
    'apay.daysHint':
      '{min} ilə {max} arasında tam ədəd. Saxlanıldığı andan etibarən hələ ödənilməmiş hər qazanca aiddir.',
    'apay.reasonLabel': 'Niyə dəyişir?',
    'apay.reasonHint': 'Audit jurnalında saxlanılır.',
    'apay.holdSave': 'Saxlamanı yadda saxla',
    'apay.nPaid':
      'Ödənilmiş kimi qeydə alındı. İçindəki qazanclar ödənilmiş kimi işarələndi və müəllimə bildiriş göndərildi.',
    'apay.nPaidAmount': 'Qeydə alınan məbləğ: {amount}',
    'apay.nPaidCount': 'İçindəki qazanclar: {count}',
    'apay.nFailed':
      'Ödənişin baş tutmadığı qeydə alındı. Qazanclar hələ də borcdur və müəllimə səbəbi deyən bildiriş göndərildi.',
    'apay.nCancelled':
      'Ləğv edildi. Heç bir pul hərəkət etməmişdi, qazanclar hələ də borcdur və müəllimə bildiriş göndərildi.',
    'apay.nPolicy': 'Yadda saxlanıldı. Bundan sonra qazancın gözlədiyi günlər: {count}',
    'apay.eSignedOut': 'Əvvəlcə yenidən daxil olun.',
    'apay.eNotStaff':
      'Bunu yalnız maliyyə əməkdaşları və ya platforma administratoru edə bilər. Heç nə dəyişməyib.',
    'apay.eProvider':
      'Kimin göndərdiyini və göndərildiyi istinad nömrəsini hər birini ən azı {min}, ən çoxu {max} simvolla yazın. Onlarsız ödənişi sonradan yoxlamaq olmur.',
    'apay.eReason':
      'Nə baş verdiyini ən azı {min}, ən çoxu {max} simvolla yazın. Bunu müəllim oxuyur.',
    'apay.eDays': 'Saxlama günlərin tam sayıdır, {min} ilə {max} arasında.',
    'apay.eWhy':
      'Saxlamanın niyə dəyişdiyini ən çoxu {max} simvolla yazın. O, audit jurnalında saxlanılır.',
    'apay.eGone': 'Həmin sorğu artıq yoxdur. Səhifəni yenidən yükləyin.',
    'apay.eNotWaiting':
      'Həmin sorğu artıq gözləmir, ona görə heç nə qeydə alınmadı. Harada dayandığını görmək üçün səhifəni yenidən yükləyin.',
    'apay.eNothing':
      'Həmin sorğu üzrə artıq ödənilə biləcək heç nə yoxdur, ona görə heç nə qeydə alınmadı. Onu ləğv edin və ya ödənişin baş tutmadığını qeydə alın, onda müəllim yenidən istəyə bilər.',
    'apay.eRefused': 'Bu qeydə alınmadı. Heç nə dəyişmədi.',
    'apay.eUnsure':
      'Bunun qeydə alınıb-alınmadığını heç kim deyə bilməz. Səhifəni yenidən yükləyin və ikinci dəfə etməzdən əvvəl onun nə göstərdiyinə baxın.',
    'apay.toReport': 'Pul hesabatı',
    'apay.toRefunds': 'Pulun qaytarılması sorğuları',
  },
  tg: {
    'apay.eyebrow': 'Маъмурият',
    'apay.back': 'Бозгашт ба маъмурият',
    'apay.title': 'Пардохтҳо ба муаллимон',
    'apay.lede':
      'Он чи муаллимон пардохташро хостаанд ва он чи дафтар имрӯз ба онҳо қарздор аст. Сабт кардани пардохт даромадҳоро пардохтшуда қайд мекунад ва рақами истинодеро, ки бо он фиристода шуд, нигоҳ медорад. Ҳеҷ чиз дар ин саҳифа пул намефиристад ва ягон таъминкунандаи пардохт пайваст нест.',
    'apay.offLead': 'Пардохтҳо хомӯшанд, бинобар ин ягон муаллим пардохт хоста наметавонад.',
    'apay.offBody':
      'Ин мизи корӣ ба ҳар ҳол кор мекунад. Вақте ки таъминкунандаи пардохт, ҷойи фиристодани пул ва тартиби андоз пайдо мешаванд, соҳиб пардохтҳоро фаъол мекунад ва дархостҳо ба ин ҷо мерасанд.',
    'apay.queueUnread':
      'Дархостҳо ҳоло хонда нашуданд, бинобар ин ягонтои онҳо нишон дода намешавад ва ҳеҷ чизро сабт кардан мумкин нест. Ҳеҷ чиз тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'apay.waiting': 'Дархостҳои интизор: {count}',
    'apay.hold': 'Рӯзҳое, ки даромад интизор мешавад: {count}',
    'apay.amountUnread': 'маблағе, ки хонда нашуд',
    'apay.stOther': 'Ҳолате, ки ин саҳифа барояш калима надорад',
    'apay.latest': 'Дар ин ҷо танҳо навтаринҳо номбар шудаанд: {count}',
    'apay.working': 'Кор карда истодааст…',
    'apay.owedTitle': 'Қарз ба муаллимон дар имрӯз',
    'apay.owedLede':
      'Он чи ба даст омадааст ва на бекор шудааст, на пардохт, ва чӣ қадари он ҳанӯз дар нигоҳдорӣ барои баргардонидани маблағ аст. Дархост дар паҳлуи он нишон дода мешавад, зеро ин ҳамон пул аст, ки аз тарафи дигар дида мешавад: хостан он чиро, ки қарз аст, тағйир намедиҳад.',
    'apay.owedUnread':
      'Он чи қарз аст, ҳоло хонда нашуд, бинобар ин ягон рақам нишон дода намешавад. Саҳифаро аз нав бор кунед.',
    'apay.owedNone': 'Ба ягон муаллим қарз нест.',
    'apay.owed': 'Қарз: {amount}',
    'apay.owedNow': 'Аз нигоҳдорӣ барои баргардонидани маблағ баромадааст: {amount}',
    'apay.owedHeld': 'Ҳанӯз дар нигоҳдорӣ барои баргардонидани маблағ: {amount}',
    'apay.owedTeachers': 'Муаллимоне, ки ба онҳо қарз ҳаст: {count}',
    'apay.owedAsked': 'Талаб шудааст ва ҳанӯз фиристода нашудааст: {amount}',
    'apay.owedPaid': 'То ҳол пардохт шудааст: {amount}',
    'apay.owedReversed': 'Бо баргардонидани маблағ бекор шудааст: {amount}',
    'apay.total': 'Ҳамааш, пас аз табдил: {amount}',
    'apay.totalAsOf': 'Бо қурбҳое, ки дар ин рӯз сабт шудаанд: {day}',
    'apay.totalNone':
      'Ҷамъ нишон дода намешавад. Як асъор дар ин ҷо қурби сабтшуда надорад ва ҷамъ кардани дигарон бе он ҷамъе мебуд, ки пулро берун мегузорад.',
    'apay.totalMissing': 'Қурб сабт нашудааст барои: {codes}',
    'apay.totalRate': 'Қурбҳои асъор',
    'apay.waitTitle': 'Интизор',
    'apay.waitNone': 'Ягон дархост интизор нест.',
    'apay.noName': 'Муаллиме, ки номаш сабт нашудааст',
    'apay.asked': 'Маблағи талабшуда: {amount}',
    'apay.askedOn': 'Рӯзи талаб: {day}',
    'apay.owesToday': 'Дафтар имрӯз қарздор аст: {amount}',
    'apay.sendTo': 'Ба ин ҷо фиристода мешавад: {destination}',
    'apay.noDestination': 'Ҷойи фиристодан навишта нашудааст.',
    'apay.less':
      'Дафтар камтар аз он чи талаб шудааст қарздор аст: аз он вақт баргардонидани маблағ ё бекоркунӣ сабт шудааст. Сабт кардани ин ҳамчун пардохтшуда рақами имрӯзро сабт мекунад, на рақами дархостро.',
    'apay.more':
      'Дафтар бештар аз он чи талаб шудааст қарздор аст: аз он вақт даромадҳои дигар аз нигоҳдорӣ барои баргардонидани маблағ баромадаанд. Сабт кардани ин ҳамчун пардохтшуда тамоми рақами имрӯзро сабт мекунад.',
    'apay.zero':
      'Аз рӯи ин дархост дигар чизе барои пардохт нест, бинобар ин онро ҳамчун пардохтшуда сабт кардан мумкин нест. Онро бекор кунед ё сабт кунед, ки пардохт иҷро нашуд, ва муаллим метавонад аз нав талаб кунад.',
    'apay.pay': 'Ҳамчун пардохтшуда сабт кунед',
    'apay.fail': 'Пардохт иҷро нашуд',
    'apay.cancel': 'Дархостро бекор кунед',
    'apay.who': 'Кӣ фиристод',
    'apay.whoHint': 'Хизматрасонии пули мобилӣ, бонк ё ҳар касе, ки пулро интиқол дод.',
    'apay.reference': 'Рақами истиноде, ки бо он фиристода шуд',
    'apay.referenceHint':
      'Рақами истиноди худи фиристанда, то пардохтро баъдтар тафтиш кардан мумкин бошад.',
    'apay.payWarn':
      'Ин даромадҳоро пардохтшуда қайд мекунад ва ба муаллим огоҳинома мефиристад, ки пул фиристода шуд. Инро дар ин саҳифа баргардондан мумкин нест, бинобар ин танҳо пас аз рафтани пул сабт кунед.',
    'apay.payConfirm': 'Тасдиқ кунед, ки фиристода шуд: {amount}',
    'apay.what': 'Чӣ шуд?',
    'apay.whatHint': 'Инро муаллим мехонад.',
    'apay.failNote': 'Даромадҳо қарз мемонанд ва муаллим метавонад аз нав талаб кунад.',
    'apay.failConfirm': 'Сабт кунед, ки пардохт иҷро нашуд',
    'apay.cancelNote':
      'Ба муаллим огоҳинома фиристода мешавад, ки платформа дархостро бекор кард. Даромадҳо қарз мемонанд ва муаллим метавонад аз нав талаб кунад.',
    'apay.cancelConfirm': 'Бекор кунед',
    'apay.psScheduled': 'Дар интизори фиристодан',
    'apay.psProcessing': 'Фиристода мешавад',
    'apay.psCompleted': 'Пардохт шудааст',
    'apay.psFailed': 'Иҷро нашуд',
    'apay.psCancelled': 'Бекор шудааст',
    'apay.closedTitle': 'Анҷомёфта',
    'apay.closedNone': 'Ҳанӯз ягон дархост анҷом наёфтааст.',
    'apay.sentBy': 'Фиристанда: {provider}',
    'apay.underReference': 'Бо ин рақами истинод фиристода шуд: {reference}',
    'apay.paidOn': 'Рӯзи пардохт: {day}',
    'apay.cancelledOn': 'Рӯзи бекоркунӣ: {day}',
    'apay.why': 'Он чи шуъбаи молия навишт: {reason}',
    'apay.holdTitle': 'Нигоҳдорӣ барои баргардонидани маблағ',
    'apay.holdBody':
      'Даромад чӣ қадар интизор мешавад, то муаллим пардохти онро хоста тавонад. Он барои он аст, ки баргардонидани маблағ пеш аз рафтани пул сабт шавад: бе он платформа метавонад ба муаллим барои фурӯше пардохт кунад, ки баъдтар маҷбур аст онро баргардонад.',
    'apay.days': 'Рӯзҳо',
    'apay.daysHint':
      'Адади бутун аз {min} то {max}. Аз лаҳзаи нигоҳ доштан ба ҳар даромаде, ки ҳанӯз пардохт нашудааст, дахл дорад.',
    'apay.reasonLabel': 'Чаро тағйир меёбад?',
    'apay.reasonHint': 'Дар сабти аудит нигоҳ дошта мешавад.',
    'apay.holdSave': 'Нигоҳдориро захира кунед',
    'apay.nPaid':
      'Ҳамчун пардохтшуда сабт шуд. Даромадҳои дохили он пардохтшуда қайд шуданд ва ба муаллим огоҳинома фиристода шуд.',
    'apay.nPaidAmount': 'Маблағи сабтшуда: {amount}',
    'apay.nPaidCount': 'Даромадҳои дохили он: {count}',
    'apay.nFailed':
      'Сабт шуд, ки пардохт иҷро нашуд. Даромадҳо ҳанӯз ҳам қарз мебошанд ва ба муаллим огоҳиномае фиристода шуд, ки сабабро мегӯяд.',
    'apay.nCancelled':
      'Бекор шуд. Ягон пул ҳаракат накарда буд, даромадҳо ҳанӯз ҳам қарз мебошанд ва ба муаллим огоҳинома фиристода шуд.',
    'apay.nPolicy': 'Захира шуд. Аз ҳоло рӯзҳое, ки даромад интизор мешавад: {count}',
    'apay.eSignedOut': 'Аввал аз нав ворид шавед.',
    'apay.eNotStaff':
      'Инро танҳо кормандони молия ё маъмури платформа карда метавонанд. Ҳеҷ чиз тағйир наёфт.',
    'apay.eProvider':
      'Нависед, ки кӣ фиристод ва бо кадом рақами истинод, ҳар якеро бо камаш {min} ва на зиёда аз {max} аломат. Бе онҳо пардохтро баъдтар тафтиш кардан мумкин нест.',
    'apay.eReason':
      'Нависед, ки чӣ шуд, бо камаш {min} ва на зиёда аз {max} аломат. Инро муаллим мехонад.',
    'apay.eDays': 'Нигоҳдорӣ адади бутуни рӯзҳост, аз {min} то {max}.',
    'apay.eWhy':
      'Нависед, ки чаро нигоҳдорӣ тағйир меёбад, бо на зиёда аз {max} аломат. Он дар сабти аудит нигоҳ дошта мешавад.',
    'apay.eGone': 'Он дархост дигар вуҷуд надорад. Саҳифаро аз нав бор кунед.',
    'apay.eNotWaiting':
      'Он дархост дигар интизор нест, бинобар ин ҳеҷ чиз сабт нашуд. Саҳифаро аз нав бор кунед, то бинед, ки он дар куҷост.',
    'apay.eNothing':
      'Аз рӯи он дархост дигар чизе барои пардохт нест, бинобар ин ҳеҷ чиз сабт нашуд. Онро бекор кунед ё сабт кунед, ки пардохт иҷро нашуд, ва муаллим метавонад аз нав талаб кунад.',
    'apay.eRefused': 'Ин сабт нашуд. Чизе тағйир наёфт.',
    'apay.eUnsure':
      'Ҳеҷ кас гуфта наметавонад, ки ин сабт шуд ё не. Саҳифаро аз нав бор кунед ва пеш аз бори дуюм иҷро кардан бинед, ки он чӣ нишон медиҳад.',
    'apay.toReport': 'Ҳисоботи пул',
    'apay.toRefunds': 'Дархостҳои баргардонидани маблағ',
  },
  ky: {
    'apay.eyebrow': 'Башкаруу',
    'apay.back': 'Башкарууга кайтуу',
    'apay.title': 'Мугалимдерге төлөмдөр',
    'apay.lede':
      'Мугалимдер төлөнүшүн сураган суммалар жана эсеп китеби боюнча бүгүн аларга карыз болгон сумма. Төлөмдү каттоо кирешелерди төлөнгөн деп белгилейт жана ал жөнөтүлгөн шилтеме номерин сактайт. Бул барактагы эч нерсе акча жөнөтпөйт жана эч кандай төлөм провайдери туташкан эмес.',
    'apay.offLead': 'Төлөмдөр өчүрүлгөн, ошондуктан эч бир мугалим төлөм сурай албайт.',
    'apay.offBody':
      'Бул иш үстөлү баары бир иштейт. Төлөм провайдери, акча жөнөтүлө турган жер жана салык тартиби пайда болгондо ээси төлөмдөрдү күйгүзөт жана сурамдар ушул жерге келет.',
    'apay.queueUnread':
      'Сурамдарды азыр окуу мүмкүн болгон жок, ошондуктан эч бири көрсөтүлгөн жок жана эч нерсени каттоого болбойт. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'apay.waiting': 'Күтүп турган сурамдар: {count}',
    'apay.hold': 'Киреше күткөн күндөр: {count}',
    'apay.amountUnread': 'окулбай калган сумма',
    'apay.stOther': 'Бул баракта сөзү жок абал',
    'apay.latest': 'Бул жерде эң жаңылары гана көрсөтүлгөн: {count}',
    'apay.working': 'Иштеп жатат…',
    'apay.owedTitle': 'Бүгүн мугалимдерге карыз',
    'apay.owedLede':
      'Табылган жана артка кайтарылбаган да, төлөнбөгөн да сумма жана анын канчасы дагы эле акча кайтаруу үчүн кармап турууда экени. Сурам анын жанында көрсөтүлөт, анткени бул башка тараптан көрүнгөн ошол эле акча: суроо карызды өзгөртпөйт.',
    'apay.owedUnread':
      'Карыз сумманы азыр окуу мүмкүн болгон жок, ошондуктан эч кандай сан көрсөтүлгөн жок. Баракты кайра жүктөңүз.',
    'apay.owedNone': 'Эч бир мугалимге карыз жок.',
    'apay.owed': 'Карыз: {amount}',
    'apay.owedNow': 'Акча кайтаруу үчүн кармап туруудан чыккан: {amount}',
    'apay.owedHeld': 'Дагы эле акча кайтаруу үчүн кармап турууда: {amount}',
    'apay.owedTeachers': 'Карызы бар мугалимдер: {count}',
    'apay.owedAsked': 'Суралган жана азырынча жөнөтүлө элек: {amount}',
    'apay.owedPaid': 'Ушул убакка чейин төлөнгөн: {amount}',
    'apay.owedReversed': 'Акча кайтаруудан улам артка кайтарылган: {amount}',
    'apay.total': 'Баары, которулгандан кийин: {amount}',
    'apay.totalAsOf': 'Курстар жазылган күн: {day}',
    'apay.totalNone':
      'Жыйынтык көрсөтүлгөн жок. Бул жердеги бир валютанын жазылган алмашуу курсу жок, ал эми калгандарын ансыз кошуу акчаны калтырып кеткен жыйынтык болмок.',
    'apay.totalMissing': 'Курсу жазылбаган валюталар: {codes}',
    'apay.totalRate': 'Валюта курстары',
    'apay.waitTitle': 'Күтүүдө',
    'apay.waitNone': 'Күтүп турган сурам жок.',
    'apay.noName': 'Аты жазылбаган мугалим',
    'apay.asked': 'Суралган сумма: {amount}',
    'apay.askedOn': 'Суралган күн: {day}',
    'apay.owesToday': 'Эсеп китеби боюнча бүгүнкү карыз: {amount}',
    'apay.sendTo': 'Жөнөтүлө турган жер: {destination}',
    'apay.noDestination': 'Жөнөтүлө турган жер жазылган эмес.',
    'apay.less':
      'Эсеп китеби боюнча карыз суралгандан аз: ошондон бери акча кайтаруу же артка кайтаруу катталган. Муну төлөнгөн деп каттоо сурамдагы санды эмес, бүгүнкү санды каттайт.',
    'apay.more':
      'Эсеп китеби боюнча карыз суралгандан көп: ошондон бери дагы кирешелер акча кайтаруу үчүн кармап туруудан чыккан. Муну төлөнгөн деп каттоо бүгүнкү сандын баарын каттайт.',
    'apay.zero':
      'Бул сурам боюнча эми төлөнө турган эч нерсе жок, ошондуктан аны төлөнгөн деп каттоого болбойт. Аны жокко чыгарыңыз же төлөм ишке ашпаганын каттаңыз, ошондо мугалим кайра сурай алат.',
    'apay.pay': 'Төлөнгөн деп каттоо',
    'apay.fail': 'Төлөм ишке ашкан жок',
    'apay.cancel': 'Сурамды жокко чыгарыңыз',
    'apay.who': 'Ким жөнөттү',
    'apay.whoHint': 'Мобилдик акча кызматы, банк же акчаны которгон ким болбосун.',
    'apay.reference': 'Ал жөнөтүлгөн шилтеме номери',
    'apay.referenceHint':
      'Жөнөтүүчүнүн өз шилтеме номери, төлөмдү кийин текшерүүгө мүмкүн болушу үчүн.',
    'apay.payWarn':
      'Бул кирешелерди төлөнгөн деп белгилейт жана мугалимге акча жөнөтүлгөнү тууралуу билдирүү жөнөтөт. Муну бул баракта артка кайтарууга болбойт, ошондуктан акча чыгып кеткенден кийин гана каттаңыз.',
    'apay.payConfirm': 'Жөнөтүлгөнүн ырастаңыз: {amount}',
    'apay.what': 'Эмне болду?',
    'apay.whatHint': 'Муну мугалим окуйт.',
    'apay.failNote': 'Кирешелер карыз бойдон калат жана мугалим кайра сурай алат.',
    'apay.failConfirm': 'Төлөм ишке ашпаганын каттоо',
    'apay.cancelNote':
      'Мугалимге платформа сурамды жокко чыгарганы тууралуу билдирүү жөнөтүлөт. Кирешелер карыз бойдон калат жана мугалим кайра сурай алат.',
    'apay.cancelConfirm': 'Жокко чыгаруу',
    'apay.psScheduled': 'Жөнөтүлүшүн күтүп турат',
    'apay.psProcessing': 'Жөнөтүлүүдө',
    'apay.psCompleted': 'Төлөнгөн',
    'apay.psFailed': 'Ишке ашкан жок',
    'apay.psCancelled': 'Жокко чыгарылган',
    'apay.closedTitle': 'Аяктагандар',
    'apay.closedNone': 'Азырынча эч бир сурам аяктаган жок.',
    'apay.sentBy': 'Жөнөтүүчү: {provider}',
    'apay.underReference': 'Ушул шилтеме номери менен жөнөтүлгөн: {reference}',
    'apay.paidOn': 'Төлөнгөн күн: {day}',
    'apay.cancelledOn': 'Жокко чыгарылган күн: {day}',
    'apay.why': 'Каржы бөлүмү жазганы: {reason}',
    'apay.holdTitle': 'Акча кайтаруу үчүн кармап туруу',
    'apay.holdBody':
      'Мугалим төлөм сурай алганга чейин киреше канча күтөрү. Ал акча чыгып кете электе акча кайтаруу катталышы үчүн бар: ансыз платформа мугалимге кийин кайтарууга аргасыз боло турган сатуу үчүн төлөп коюшу мүмкүн.',
    'apay.days': 'Күндөр',
    'apay.daysHint':
      '{min} менен {max} аралыгындагы бүтүн сан. Ал сакталган учурдан тартып азырынча төлөнө элек ар бир кирешеге колдонулат.',
    'apay.reasonLabel': 'Эмне үчүн өзгөрүп жатат?',
    'apay.reasonHint': 'Аудит журналында сакталат.',
    'apay.holdSave': 'Кармап турууну сактоо',
    'apay.nPaid':
      'Төлөнгөн деп катталды. Ичиндеги кирешелер төлөнгөн деп белгиленди жана мугалимге билдирүү жөнөтүлдү.',
    'apay.nPaidAmount': 'Катталган сумма: {amount}',
    'apay.nPaidCount': 'Ичиндеги кирешелер: {count}',
    'apay.nFailed':
      'Төлөм ишке ашпаганы катталды. Кирешелер дагы эле карыз жана мугалимге себеби айтылган билдирүү жөнөтүлдү.',
    'apay.nCancelled':
      'Жокко чыгарылды. Эч кандай акча которулган эмес болчу, кирешелер дагы эле карыз жана мугалимге билдирүү жөнөтүлдү.',
    'apay.nPolicy': 'Сакталды. Мындан ары киреше күткөн күндөр: {count}',
    'apay.eSignedOut': 'Адегенде кайра кириңиз.',
    'apay.eNotStaff':
      'Муну каржы кызматкерлери же платформанын администратору гана жасай алат. Эч нерсе өзгөргөн жок.',
    'apay.eProvider':
      'Ким жөнөткөнүн жана ал жөнөтүлгөн шилтеме номерин ар бирин кеминде {min} жана эң көп {max} белги менен жазыңыз. Аларсыз төлөмдү кийин текшерүүгө болбойт.',
    'apay.eReason':
      'Эмне болгонун кеминде {min} жана эң көп {max} белги менен жазыңыз. Муну мугалим окуйт.',
    'apay.eDays': 'Кармап туруу — күндөрдүн бүтүн саны, {min} менен {max} аралыгында.',
    'apay.eWhy':
      'Кармап туруу эмне үчүн өзгөрүп жатканын эң көп {max} белги менен жазыңыз. Ал аудит журналында сакталат.',
    'apay.eGone': 'Ал сурам эми жок. Баракты кайра жүктөңүз.',
    'apay.eNotWaiting':
      'Ал сурам эми күтүп турган жок, ошондуктан эч нерсе катталган жок. Анын кайсы жерде турганын көрүү үчүн баракты кайра жүктөңүз.',
    'apay.eNothing':
      'Ал сурам боюнча эми төлөнө турган эч нерсе жок, ошондуктан эч нерсе катталган жок. Аны жокко чыгарыңыз же төлөм ишке ашпаганын каттаңыз, ошондо мугалим кайра сурай алат.',
    'apay.eRefused': 'Бул жазылган жок. Эч нерсе өзгөргөн жок.',
    'apay.eUnsure':
      'Мунун жазылганын же жазылбаганын эч ким айта албайт. Баракты кайра жүктөп, экинчи жолу жасаардан мурда анын эмнени көрсөтүп турганын караңыз.',
    'apay.toReport': 'Акча боюнча отчёт',
    'apay.toRefunds': 'Акчаны кайтаруу сурамдары',
  },
  tk: {
    'apay.eyebrow': 'Dolandyryş',
    'apay.back': 'Dolandyryşa dolanmak',
    'apay.title': 'Mugallymlara tölegler',
    'apay.lede':
      'Mugallymlaryň tölenmegini soran mukdarlary we hasap kitaby boýunça şu gün olara bergi bolan mukdar. Tölegi hasaba almak girdejileri tölenen diýip belleýär we onuň iberilen salgylanma belgisini saklaýar. Bu sahypadaky hiç zat pul ibermeýär we hiç hili töleg üpjün ediji birikdirilmedik.',
    'apay.offLead': 'Tölegler öçürilen, şonuň üçin hiç bir mugallym töleg sorap bilmeýär.',
    'apay.offBody':
      'Bu iş stoly şonda-da işleýär. Töleg üpjün ediji, puluň iberiljek ýeri we salgyt tertibi bolanda eýesi tölegleri açar we haýyşlar şu ýere geler.',
    'apay.queueUnread':
      'Haýyşlary häzir okap bolmady, şonuň üçin hiç biri görkezilmeýär we hiç zady hasaba alyp bolmaýar. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'apay.waiting': 'Garaşýan haýyşlar: {count}',
    'apay.hold': 'Girdejiniň garaşýan günleri: {count}',
    'apay.amountUnread': 'okap bolmadyk mukdar',
    'apay.stOther': 'Bu sahypanyň sözi ýok ýagdaý',
    'apay.latest': 'Bu ýerde diňe iň täzeleri görkezilýär: {count}',
    'apay.working': 'Işlenýär…',
    'apay.owedTitle': 'Şu gün mugallymlara bergi',
    'apay.owedLede':
      'Gazanylan we ne yzyna öwrülen, ne-de tölenen mukdar hem-de onuň näçesiniň henizem pul gaýtarylmak üçin saklawdadygy. Haýyş onuň ýanynda görkezilýär, sebäbi bu beýleki tarapdan görünýän şol bir puldyr: soramak bergini üýtgetmeýär.',
    'apay.owedUnread':
      'Bergi bolan mukdary häzir okap bolmady, şonuň üçin hiç hili san görkezilmeýär. Sahypany täzeden ýükläň.',
    'apay.owedNone': 'Hiç bir mugallyma bergi ýok.',
    'apay.owed': 'Bergi: {amount}',
    'apay.owedNow': 'Pul gaýtarylmak üçin saklawdan çykan: {amount}',
    'apay.owedHeld': 'Entek pul gaýtarylmak üçin saklawda: {amount}',
    'apay.owedTeachers': 'Bergisi bar mugallymlar: {count}',
    'apay.owedAsked': 'Soralan we entek iberilmedik: {amount}',
    'apay.owedPaid': 'Şu wagta çenli tölenen: {amount}',
    'apay.owedReversed': 'Pul gaýtarmalar sebäpli yzyna öwrülen: {amount}',
    'apay.total': 'Hemmesi, öwrülenden soň: {amount}',
    'apay.totalAsOf': 'Kurslaryň ýazylan güni: {day}',
    'apay.totalNone':
      'Jemi görkezilmeýär. Bu ýerdäki bir walýutanyň ýazylan alyş-çalyş kursy ýok we galanlaryny onsuz goşmak puly daşda goýýan jem bolardy.',
    'apay.totalMissing': 'Kursy ýazylmadyk walýutalar: {codes}',
    'apay.totalRate': 'Walýuta kurslary',
    'apay.waitTitle': 'Garaşýar',
    'apay.waitNone': 'Garaşýan haýyş ýok.',
    'apay.noName': 'Ady ýazylmadyk mugallym',
    'apay.asked': 'Soralan mukdar: {amount}',
    'apay.askedOn': 'Soralan güni: {day}',
    'apay.owesToday': 'Hasap kitaby boýunça şu günki bergi: {amount}',
    'apay.sendTo': 'Iberiljek ýeri: {destination}',
    'apay.noDestination': 'Iberiljek ýeri ýazylmandyr.',
    'apay.less':
      'Hasap kitaby boýunça bergi soralandan az: şondan bäri pul gaýtarma ýa-da yzyna öwürme hasaba alnypdyr. Muny tölenen diýip hasaba almak haýyşyň sanyny däl-de, şu günki sany hasaba alýar.',
    'apay.more':
      'Hasap kitaby boýunça bergi soralandan köp: şondan bäri ýene girdejiler pul gaýtarylmak üçin saklawdan çykypdyr. Muny tölenen diýip hasaba almak şu günki sanyň hemmesini hasaba alýar.',
    'apay.zero':
      'Bu haýyş boýunça indi tölenip biljek zat ýok, şonuň üçin ony tölenen diýip hasaba alyp bolmaýar. Ony ýatyryň ýa-da tölegiň amala aşmandygyny hasaba alyň, şonda mugallym täzeden sorap biler.',
    'apay.pay': 'Tölenen diýip hasaba almak',
    'apay.fail': 'Töleg amala aşmady',
    'apay.cancel': 'Haýyşy ýatyryň',
    'apay.who': 'Kim iberdi',
    'apay.whoHint': 'Mobil pul hyzmaty, bank ýa-da puly geçiren islendik tarap.',
    'apay.reference': 'Onuň iberilen salgylanma belgisi',
    'apay.referenceHint': 'Iberijiniň öz salgylanma belgisi, tölegi soň barlap bolar ýaly.',
    'apay.payWarn':
      'Bu girdejileri tölenen diýip belleýär we mugallyma puluň iberilendigi barada bildiriş iberýär. Muny bu sahypada yzyna gaýtaryp bolmaýar, şonuň üçin diňe pul çykandan soň hasaba alyň.',
    'apay.payConfirm': 'Iberilendigini tassyklaň: {amount}',
    'apay.what': 'Näme boldy?',
    'apay.whatHint': 'Muny mugallym okaýar.',
    'apay.failNote': 'Girdejiler bergi bolup galýar we mugallym täzeden sorap biler.',
    'apay.failConfirm': 'Tölegiň amala aşmandygyny hasaba almak',
    'apay.cancelNote':
      'Mugallyma platformanyň haýyşy ýatyrandygy barada bildiriş iberilýär. Girdejiler bergi bolup galýar we mugallym täzeden sorap biler.',
    'apay.cancelConfirm': 'Ýatyrmak',
    'apay.psScheduled': 'Iberilmegine garaşýar',
    'apay.psProcessing': 'Iberilýär',
    'apay.psCompleted': 'Tölenen',
    'apay.psFailed': 'Amala aşmady',
    'apay.psCancelled': 'Ýatyrylan',
    'apay.closedTitle': 'Tamamlananlar',
    'apay.closedNone': 'Entek hiç bir haýyş tamamlanmady.',
    'apay.sentBy': 'Iberiji: {provider}',
    'apay.underReference': 'Şu salgylanma belgisi bilen iberildi: {reference}',
    'apay.paidOn': 'Tölenen güni: {day}',
    'apay.cancelledOn': 'Ýatyrylan güni: {day}',
    'apay.why': 'Maliýe bölüminiň ýazany: {reason}',
    'apay.holdTitle': 'Pul gaýtarylmak üçin saklaw',
    'apay.holdBody':
      'Mugallym töleg sorap bilmezden öň girdejiniň näçe garaşýandygy. Ol pul çykmazdan öň pul gaýtarma hasaba alynsyn diýip bar: onsuz platforma mugallyma soň yzyna bermäge mejbur boljak satuwy üçin töläp biler.',
    'apay.days': 'Günler',
    'apay.daysHint':
      '{min} bilen {max} aralygyndaky bitin san. Ol saklanan pursadyndan başlap entek tölenmedik her girdejä degişlidir.',
    'apay.reasonLabel': 'Näme üçin üýtgeýär?',
    'apay.reasonHint': 'Audit ýazgysynda saklanýar.',
    'apay.holdSave': 'Saklawy ýatda saklamak',
    'apay.nPaid':
      'Tölenen diýip hasaba alyndy. Içindäki girdejiler tölenen diýip bellendi we mugallyma bildiriş iberildi.',
    'apay.nPaidAmount': 'Hasaba alnan mukdar: {amount}',
    'apay.nPaidCount': 'Içindäki girdejiler: {count}',
    'apay.nFailed':
      'Tölegiň amala aşmandygy hasaba alyndy. Girdejiler henizem bergi we mugallyma sebäbini aýdýan bildiriş iberildi.',
    'apay.nCancelled':
      'Ýatyryldy. Hiç hili pul hereket etmändi, girdejiler henizem bergi we mugallyma bildiriş iberildi.',
    'apay.nPolicy': 'Ýatda saklandy. Mundan beýläk girdejiniň garaşýan günleri: {count}',
    'apay.eSignedOut': 'Ilki täzeden giriň.',
    'apay.eNotStaff':
      'Muny diňe maliýe işgärleri ýa-da platformanyň administratory edip biler. Hiç zat üýtgemedi.',
    'apay.eProvider':
      'Kimiň iberendigini we onuň iberilen salgylanma belgisini her birini azyndan {min} we iň köp {max} nyşan bilen ýazyň. Olarsyz tölegi soň barlap bolmaýar.',
    'apay.eReason':
      'Näme bolandygyny azyndan {min} we iň köp {max} nyşan bilen ýazyň. Muny mugallym okaýar.',
    'apay.eDays': 'Saklaw günleriň bitin sanydyr, {min} bilen {max} aralygynda.',
    'apay.eWhy':
      'Saklawyň näme üçin üýtgeýändigini iň köp {max} nyşan bilen ýazyň. Ol audit ýazgysynda saklanýar.',
    'apay.eGone': 'Şol haýyş indi ýok. Sahypany täzeden ýükläň.',
    'apay.eNotWaiting':
      'Şol haýyş indi garaşmaýar, şonuň üçin hiç zat hasaba alynmady. Onuň nirede durandygyny görmek üçin sahypany täzeden ýükläň.',
    'apay.eNothing':
      'Şol haýyş boýunça indi tölenip biljek zat ýok, şonuň üçin hiç zat hasaba alynmady. Ony ýatyryň ýa-da tölegiň amala aşmandygyny hasaba alyň, şonda mugallym täzeden sorap biler.',
    'apay.eRefused': 'Bu ýazylmady. Hiç zat üýtgemedi.',
    'apay.eUnsure':
      'Munuň ýazylandygyny ýa-da ýazylmandygyny hiç kim aýdyp bilmez. Sahypany täzeden ýükläň we ikinji gezek etmezden öň onuň näme görkezýändigine serediň.',
    'apay.toReport': 'Pul hasabaty',
    'apay.toRefunds': 'Puluň gaýtarylmagy üçin haýyşlar',
  },
  ta: {
    'apay.eyebrow': 'நிர்வாகம்',
    'apay.back': 'நிர்வாகத்துக்குத் திரும்புக',
    'apay.title': 'ஆசிரியர்களுக்குப் பணம் வழங்கல்',
    'apay.lede':
      'ஆசிரியர்கள் செலுத்தக் கேட்டவை, மற்றும் பேரேட்டின்படி இன்று அவர்களுக்குச் செலுத்த வேண்டிய தொகை. பணம் வழங்கலைப் பதிவு செய்வது வருவாய்களைச் செலுத்தப்பட்டவை எனக் குறிக்கிறது, அது அனுப்பப்பட்ட குறிப்பு எண்ணையும் வைத்திருக்கிறது. இந்தப் பக்கத்தில் எதுவும் பணம் அனுப்புவதில்லை, எந்தக் கட்டண சேவை வழங்குநரும் இணைக்கப்படவில்லை.',
    'apay.offLead': 'பணம் வழங்கல் நிறுத்தப்பட்டுள்ளது, எனவே எந்த ஆசிரியரும் அதைக் கேட்க முடியாது.',
    'apay.offBody':
      'இந்தப் பணிமேசை இருந்தும் செயல்படுகிறது. கட்டண சேவை வழங்குநர், பணம் அனுப்ப வேண்டிய இடம், வரி நடைமுறை ஆகியவை அமைந்ததும் உரிமையாளர் பணம் வழங்கலை இயக்குவார், கோரிக்கைகள் இங்கே வரும்.',
    'apay.queueUnread':
      'கோரிக்கைகளை இப்போது படிக்க முடியவில்லை, எனவே எதுவும் பட்டியலிடப்படவில்லை, எதையும் பதிவு செய்ய முடியாது. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'apay.waiting': 'காத்திருக்கும் கோரிக்கைகள்: {count}',
    'apay.hold': 'ஒரு வருவாய் காத்திருக்கும் நாட்கள்: {count}',
    'apay.amountUnread': 'படிக்க முடியாத ஒரு தொகை',
    'apay.stOther': 'இந்தப் பக்கத்திடம் சொல் இல்லாத ஒரு நிலை',
    'apay.latest': 'இங்கே மிகச் சமீபத்தியவை மட்டுமே பட்டியலிடப்பட்டுள்ளன: {count}',
    'apay.working': 'செயல்படுகிறது…',
    'apay.owedTitle': 'இன்று ஆசிரியர்களுக்குச் செலுத்த வேண்டியது',
    'apay.owedLede':
      'ஈட்டப்பட்டு, திருப்பப்படாமலும் செலுத்தப்படாமலும் இருப்பது, அதில் எவ்வளவு இன்னும் பணத்திருப்புக்கான நிறுத்திவைப்பில் உள்ளது என்பதும். கோரிக்கை அதன் அருகில் காட்டப்படுகிறது, ஏனெனில் அது மறுபக்கத்திலிருந்து பார்க்கப்படும் அதே பணம்: கேட்பது செலுத்த வேண்டிய தொகையை மாற்றாது.',
    'apay.owedUnread':
      'செலுத்த வேண்டிய தொகையை இப்போது படிக்க முடியவில்லை, எனவே எந்த எண்ணும் காட்டப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'apay.owedNone': 'எந்த ஆசிரியருக்கும் செலுத்த வேண்டியது எதுவும் இல்லை.',
    'apay.owed': 'செலுத்த வேண்டியது: {amount}',
    'apay.owedNow': 'பணத்திருப்புக்கான நிறுத்திவைப்பிலிருந்து வெளிவந்தது: {amount}',
    'apay.owedHeld': 'இன்னும் பணத்திருப்புக்கான நிறுத்திவைப்பில் உள்ளது: {amount}',
    'apay.owedTeachers': 'தொகை சேர வேண்டிய ஆசிரியர்கள்: {count}',
    'apay.owedAsked': 'கேட்கப்பட்டு, இன்னும் அனுப்பப்படாதது: {amount}',
    'apay.owedPaid': 'இதுவரை செலுத்தப்பட்டது: {amount}',
    'apay.owedReversed': 'பணத்திருப்புகளால் திருப்பப்பட்டது: {amount}',
    'apay.total': 'அனைத்தும், மாற்றிய பின்: {amount}',
    'apay.totalAsOf': 'விகிதங்கள் பதிவான நாள்: {day}',
    'apay.totalNone':
      'மொத்தம் காட்டப்படவில்லை. இங்குள்ள ஒரு நாணயத்துக்குப் பதிவான மாற்று விகிதம் இல்லை; அது இல்லாமல் மற்றவற்றைக் கூட்டினால் பணத்தை விட்டுவிடும் மொத்தமாக இருக்கும்.',
    'apay.totalMissing': 'விகிதம் பதிவாகாத நாணயங்கள்: {codes}',
    'apay.totalRate': 'நாணய மாற்று விகிதங்கள்',
    'apay.waitTitle': 'காத்திருப்பவை',
    'apay.waitNone': 'எந்தக் கோரிக்கையும் காத்திருக்கவில்லை.',
    'apay.noName': 'பெயர் பதிவாகாத ஓர் ஆசிரியர்',
    'apay.asked': 'கேட்கப்பட்ட தொகை: {amount}',
    'apay.askedOn': 'கேட்கப்பட்ட நாள்: {day}',
    'apay.owesToday': 'பேரேட்டின்படி இன்று செலுத்த வேண்டியது: {amount}',
    'apay.sendTo': 'அனுப்ப வேண்டிய இடம்: {destination}',
    'apay.noDestination': 'அனுப்ப வேண்டிய இடம் எதுவும் எழுதப்படவில்லை.',
    'apay.less':
      'பேரேட்டின்படி செலுத்த வேண்டியது கேட்கப்பட்டதைவிடக் குறைவு: அதன் பிறகு ஒரு பணத்திருப்பு அல்லது திருப்பம் பதிவாகியுள்ளது. இதைச் செலுத்தப்பட்டது எனப் பதிவு செய்வது கோரிக்கையின் எண்ணை அல்ல, இன்றைய எண்ணைப் பதிவு செய்கிறது.',
    'apay.more':
      'பேரேட்டின்படி செலுத்த வேண்டியது கேட்கப்பட்டதைவிட அதிகம்: அதன் பிறகு மேலும் வருவாய்கள் பணத்திருப்புக்கான நிறுத்திவைப்பிலிருந்து வெளிவந்துள்ளன. இதைச் செலுத்தப்பட்டது எனப் பதிவு செய்வது இன்றைய எண் முழுவதையும் பதிவு செய்கிறது.',
    'apay.zero':
      'இந்தக் கோரிக்கையில் செலுத்தக்கூடியது இனி எதுவும் இல்லை, எனவே இதைச் செலுத்தப்பட்டது எனப் பதிவு செய்ய முடியாது. இதை ரத்து செய்யுங்கள், அல்லது பணம் வழங்கல் நிறைவேறவில்லை எனப் பதிவு செய்யுங்கள்; ஆசிரியர் மீண்டும் கேட்கலாம்.',
    'apay.pay': 'செலுத்தப்பட்டது எனப் பதிவு செய்க',
    'apay.fail': 'பணம் வழங்கல் நிறைவேறவில்லை',
    'apay.cancel': 'கோரிக்கையை ரத்து செய்யுங்கள்',
    'apay.who': 'யார் அனுப்பினார்',
    'apay.whoHint': 'ஒரு மொபைல் பணச் சேவை, ஒரு வங்கி, அல்லது பணத்தை நகர்த்திய எவரும்.',
    'apay.reference': 'அது அனுப்பப்பட்ட குறிப்பு எண்',
    'apay.referenceHint':
      'அனுப்பியவரின் சொந்தக் குறிப்பு எண், பணம் வழங்கலைப் பின்னர் சரிபார்க்க முடியும் வகையில்.',
    'apay.payWarn':
      'இது வருவாய்களைச் செலுத்தப்பட்டவை எனக் குறிக்கிறது, பணம் அனுப்பப்பட்டது என்ற அறிவிப்பை ஆசிரியருக்கு அனுப்புகிறது. இதை இந்தப் பக்கத்தில் திரும்பப்பெற முடியாது, எனவே பணம் வெளியேறிய பிறகே பதிவு செய்யுங்கள்.',
    'apay.payConfirm': 'அனுப்பப்பட்டது என உறுதிப்படுத்துக: {amount}',
    'apay.what': 'என்ன நடந்தது?',
    'apay.whatHint': 'இதை ஆசிரியர் படிக்கிறார்.',
    'apay.failNote': 'வருவாய்கள் செலுத்த வேண்டியவையாகவே இருக்கும், ஆசிரியர் மீண்டும் கேட்கலாம்.',
    'apay.failConfirm': 'பணம் வழங்கல் நிறைவேறவில்லை எனப் பதிவு செய்க',
    'apay.cancelNote':
      'தளம் கோரிக்கையை ரத்து செய்தது என்ற அறிவிப்பு ஆசிரியருக்கு அனுப்பப்படுகிறது. வருவாய்கள் செலுத்த வேண்டியவையாகவே இருக்கும், ஆசிரியர் மீண்டும் கேட்கலாம்.',
    'apay.cancelConfirm': 'ரத்து செய்க',
    'apay.psScheduled': 'அனுப்பப்படக் காத்திருக்கிறது',
    'apay.psProcessing': 'அனுப்பப்படுகிறது',
    'apay.psCompleted': 'செலுத்தப்பட்டது',
    'apay.psFailed': 'நிறைவேறவில்லை',
    'apay.psCancelled': 'ரத்து செய்யப்பட்டது',
    'apay.closedTitle': 'முடிந்தவை',
    'apay.closedNone': 'இன்னும் எந்தக் கோரிக்கையும் முடியவில்லை.',
    'apay.sentBy': 'அனுப்பியவர்: {provider}',
    'apay.underReference': 'இந்தக் குறிப்பு எண்ணின் கீழ் அனுப்பப்பட்டது: {reference}',
    'apay.paidOn': 'செலுத்தப்பட்ட நாள்: {day}',
    'apay.cancelledOn': 'ரத்து செய்யப்பட்ட நாள்: {day}',
    'apay.why': 'நிதிப் பிரிவு எழுதியது: {reason}',
    'apay.holdTitle': 'பணத்திருப்புக்கான நிறுத்திவைப்பு',
    'apay.holdBody':
      'ஆசிரியர் பணம் செலுத்தக் கேட்கும் முன் ஒரு வருவாய் எவ்வளவு காலம் காத்திருக்கிறது என்பது. பணம் வெளியேறும் முன் பணத்திருப்பு பதிவாக வேண்டும் என்பதற்காக இது உள்ளது: இது இல்லாவிட்டால், பின்னர் திருப்பித் தர வேண்டிய விற்பனைக்காகத் தளம் ஆசிரியருக்குச் செலுத்திவிடலாம்.',
    'apay.days': 'நாட்கள்',
    'apay.daysHint':
      '{min} முதல் {max} வரையிலான முழு எண். சேமிக்கப்பட்ட தருணத்திலிருந்து, இன்னும் செலுத்தப்படாத ஒவ்வொரு வருவாய்க்கும் இது பொருந்தும்.',
    'apay.reasonLabel': 'இது ஏன் மாறுகிறது?',
    'apay.reasonHint': 'தணிக்கைப் பதிவில் வைக்கப்படுகிறது.',
    'apay.holdSave': 'நிறுத்திவைப்பைச் சேமிக்க',
    'apay.nPaid':
      'செலுத்தப்பட்டது எனப் பதிவானது. இதிலுள்ள வருவாய்கள் செலுத்தப்பட்டவை எனக் குறிக்கப்பட்டன, ஆசிரியருக்கு ஓர் அறிவிப்பு அனுப்பப்பட்டது.',
    'apay.nPaidAmount': 'பதிவான தொகை: {amount}',
    'apay.nPaidCount': 'இதிலுள்ள வருவாய்கள்: {count}',
    'apay.nFailed':
      'பணம் வழங்கல் நிறைவேறவில்லை எனப் பதிவானது. வருவாய்கள் இன்னும் செலுத்த வேண்டியவை, காரணத்தைச் சொல்லும் அறிவிப்பு ஆசிரியருக்கு அனுப்பப்பட்டது.',
    'apay.nCancelled':
      'ரத்து செய்யப்பட்டது. எந்தப் பணமும் நகர்ந்திருக்கவில்லை, வருவாய்கள் இன்னும் செலுத்த வேண்டியவை, ஆசிரியருக்கு ஓர் அறிவிப்பு அனுப்பப்பட்டது.',
    'apay.nPolicy': 'சேமிக்கப்பட்டது. இனிமேல் ஒரு வருவாய் காத்திருக்கும் நாட்கள்: {count}',
    'apay.eSignedOut': 'முதலில் மீண்டும் உள்நுழையுங்கள்.',
    'apay.eNotStaff':
      'நிதிப் பணியாளர்கள் அல்லது தளத்தின் நிர்வாகி மட்டுமே அதைச் செய்ய முடியும். எதுவும் மாற்றப்படவில்லை.',
    'apay.eProvider':
      'யார் அனுப்பினார் என்பதையும் அது அனுப்பப்பட்ட குறிப்பு எண்ணையும், ஒவ்வொன்றையும் குறைந்தது {min}, அதிகபட்சம் {max} எழுத்துகளில் எழுதுங்கள். அவை இல்லாமல் பணம் வழங்கலைப் பின்னர் சரிபார்க்க முடியாது.',
    'apay.eReason':
      'என்ன நடந்தது என்பதைக் குறைந்தது {min}, அதிகபட்சம் {max} எழுத்துகளில் எழுதுங்கள். இதை ஆசிரியர் படிக்கிறார்.',
    'apay.eDays': 'நிறுத்திவைப்பு என்பது நாட்களின் முழு எண், {min} முதல் {max} வரை.',
    'apay.eWhy':
      'நிறுத்திவைப்பு ஏன் மாறுகிறது என்பதை அதிகபட்சம் {max} எழுத்துகளில் எழுதுங்கள். அது தணிக்கைப் பதிவில் வைக்கப்படுகிறது.',
    'apay.eGone': 'அந்தக் கோரிக்கை இப்போது இல்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'apay.eNotWaiting':
      'அந்தக் கோரிக்கை இனி காத்திருக்கவில்லை, எனவே எதுவும் பதிவாகவில்லை. அது எங்கே நிற்கிறது என்று பார்க்க பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'apay.eNothing':
      'அந்தக் கோரிக்கையில் செலுத்தக்கூடியது இனி எதுவும் இல்லை, எனவே எதுவும் பதிவாகவில்லை. அதை ரத்து செய்யுங்கள், அல்லது பணம் வழங்கல் நிறைவேறவில்லை எனப் பதிவு செய்யுங்கள்; ஆசிரியர் மீண்டும் கேட்கலாம்.',
    'apay.eRefused': 'அது பதிவாகவில்லை. எதுவும் மாற்றப்படவில்லை.',
    'apay.eUnsure':
      'அது பதிவானதா என்று யாராலும் சொல்ல முடியாது. பக்கத்தை மீண்டும் ஏற்றி, இரண்டாவது முறை செய்யும் முன் அது என்ன காட்டுகிறது என்று பாருங்கள்.',
    'apay.toReport': 'பண அறிக்கை',
    'apay.toRefunds': 'பணத்திருப்புக் கோரிக்கைகள்',
  },
  ne: {
    'apay.eyebrow': 'प्रशासन',
    'apay.back': 'प्रशासनमा फर्कनुहोस्',
    'apay.title': 'शिक्षकहरूलाई भुक्तानी',
    'apay.lede':
      'शिक्षकहरूले भुक्तानी माग्नुभएको रकम, र खाताबहीअनुसार आज उहाँहरूलाई तिर्न बाँकी रकम। भुक्तानी दर्ता गर्दा आम्दानी भुक्तानी भएको भनी चिह्न लाग्छ र त्यो पठाइएको सन्दर्भ नम्बर राखिन्छ। यस पृष्ठको कुनै पनि कुराले पैसा पठाउँदैन, र कुनै भुक्तानी प्रदायक जोडिएको छैन।',
    'apay.offLead': 'भुक्तानी बन्द छ, त्यसैले कुनै शिक्षकले माग्न सक्नुहुन्न।',
    'apay.offBody':
      'यो डेस्कले तैपनि काम गर्छ। भुक्तानी प्रदायक, पैसा पठाउने ठाउँ र करको व्यवस्था भएपछि मालिकले भुक्तानी खोल्नुहुन्छ र अनुरोध यहाँ आइपुग्छन्।',
    'apay.queueUnread':
      'अनुरोधहरू अहिले पढ्न सकिएन, त्यसैले कुनै पनि देखाइएको छैन र केही पनि दर्ता गर्न सकिँदैन। केही पनि परिवर्तन भएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'apay.waiting': 'पर्खिरहेका अनुरोध: {count}',
    'apay.hold': 'आम्दानीले पर्खने दिन: {count}',
    'apay.amountUnread': 'पढ्न नसकिएको रकम',
    'apay.stOther': 'यो पृष्ठसँग शब्द नभएको अवस्था',
    'apay.latest': 'यहाँ सबैभन्दा नयाँ मात्र सूचीमा छन्: {count}',
    'apay.working': 'काम भइरहेको छ…',
    'apay.owedTitle': 'आज शिक्षकहरूलाई तिर्न बाँकी',
    'apay.owedLede':
      'कमाइएको र न उल्ट्याइएको न भुक्तानी गरिएको रकम, र त्यसमध्ये कति अझै रकम फिर्ताका लागि रोक्काभित्र छ। अनुरोध त्यसको छेउमा देखाइन्छ किनभने त्यो अर्को पट्टिबाट हेरिएको उही पैसा हो: माग्दा तिर्न बाँकी रकम बदलिँदैन।',
    'apay.owedUnread':
      'तिर्न बाँकी रकम अहिले पढ्न सकिएन, त्यसैले कुनै अङ्क देखाइएको छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'apay.owedNone': 'कुनै पनि शिक्षकलाई केही तिर्न बाँकी छैन।',
    'apay.owed': 'तिर्न बाँकी: {amount}',
    'apay.owedNow': 'रकम फिर्ताका लागि रोक्काबाट बाहिर: {amount}',
    'apay.owedHeld': 'अझै रकम फिर्ताका लागि रोक्काभित्र: {amount}',
    'apay.owedTeachers': 'तिर्न बाँकी भएका शिक्षक: {count}',
    'apay.owedAsked': 'मागिएको, र अझै नपठाइएको: {amount}',
    'apay.owedPaid': 'अहिलेसम्म भुक्तानी भएको: {amount}',
    'apay.owedReversed': 'रकम फिर्ताले उल्ट्याइएको: {amount}',
    'apay.total': 'सबै, रूपान्तरणपछि: {amount}',
    'apay.totalAsOf': 'दरहरू अभिलेख भएको दिन: {day}',
    'apay.totalNone':
      'कुनै जम्मा देखाइएको छैन। यहाँको एउटा मुद्राको अभिलेख गरिएको विनिमय दर छैन, र त्यसबिना अरू जोड्दा पैसा छुटाउने जम्मा हुने थियो।',
    'apay.totalMissing': 'दर अभिलेख नभएका मुद्रा: {codes}',
    'apay.totalRate': 'विनिमय दरहरू',
    'apay.waitTitle': 'पर्खिरहेका',
    'apay.waitNone': 'कुनै अनुरोध पर्खिरहेको छैन।',
    'apay.noName': 'नाम अभिलेख नभएका एक शिक्षक',
    'apay.asked': 'मागिएको रकम: {amount}',
    'apay.askedOn': 'मागिएको दिन: {day}',
    'apay.owesToday': 'खाताबहीअनुसार आज तिर्न बाँकी: {amount}',
    'apay.sendTo': 'पठाइने ठाउँ: {destination}',
    'apay.noDestination': 'पठाउने ठाउँ लेखिएको छैन।',
    'apay.less':
      'खाताबहीअनुसार तिर्न बाँकी रकम मागिएकोभन्दा कम छ: त्यसयता रकम फिर्ता वा उल्ट्याइ दर्ता भएको छ। यसलाई भुक्तानी भएको भनी दर्ता गर्दा अनुरोधको होइन, आजको अङ्क दर्ता हुन्छ।',
    'apay.more':
      'खाताबहीअनुसार तिर्न बाँकी रकम मागिएकोभन्दा बढी छ: त्यसयता थप आम्दानी रकम फिर्ताका लागि रोक्काबाट बाहिर आएका छन्। यसलाई भुक्तानी भएको भनी दर्ता गर्दा आजको पूरै अङ्क दर्ता हुन्छ।',
    'apay.zero':
      'यस अनुरोधमा अब भुक्तानी गर्न मिल्ने केही छैन, त्यसैले यसलाई भुक्तानी भएको भनी दर्ता गर्न सकिँदैन। यसलाई रद्द गर्नुहोस्, वा भुक्तानी सम्पन्न भएन भनी दर्ता गर्नुहोस्, अनि शिक्षकले फेरि माग्न सक्नुहुन्छ।',
    'apay.pay': 'भुक्तानी भएको भनी दर्ता गर्नुहोस्',
    'apay.fail': 'भुक्तानी सम्पन्न भएन',
    'apay.cancel': 'अनुरोध रद्द गर्नुहोस्',
    'apay.who': 'कसले पठायो',
    'apay.whoHint': 'मोबाइल मनी सेवा, बैंक, वा पैसा सार्ने जोसुकै।',
    'apay.reference': 'त्यो पठाइएको सन्दर्भ नम्बर',
    'apay.referenceHint': 'पठाउनेको आफ्नै सन्दर्भ नम्बर, ताकि भुक्तानी पछि जाँच्न सकियोस्।',
    'apay.payWarn':
      'यसले आम्दानी भुक्तानी भएको भनी चिह्न लगाउँछ र पैसा पठाइयो भन्ने सूचना शिक्षकलाई पठाउँछ। यो यस पृष्ठमा फिर्ता गर्न सकिँदैन, त्यसैले पैसा गइसकेपछि मात्र दर्ता गर्नुहोस्।',
    'apay.payConfirm': 'पठाइएको पुष्टि गर्नुहोस्: {amount}',
    'apay.what': 'के भयो?',
    'apay.whatHint': 'यो शिक्षकले पढ्नुहुन्छ।',
    'apay.failNote': 'आम्दानी तिर्न बाँकी नै रहन्छ, र शिक्षकले फेरि माग्न सक्नुहुन्छ।',
    'apay.failConfirm': 'भुक्तानी सम्पन्न भएन भनी दर्ता गर्नुहोस्',
    'apay.cancelNote':
      'प्लेटफर्मले अनुरोध रद्द गर्‍यो भन्ने सूचना शिक्षकलाई पठाइन्छ। आम्दानी तिर्न बाँकी नै रहन्छ, र शिक्षकले फेरि माग्न सक्नुहुन्छ।',
    'apay.cancelConfirm': 'रद्द गर्नुहोस्',
    'apay.psScheduled': 'पठाइन पर्खिरहेको',
    'apay.psProcessing': 'पठाइँदै छ',
    'apay.psCompleted': 'भुक्तानी भएको',
    'apay.psFailed': 'सम्पन्न भएन',
    'apay.psCancelled': 'रद्द',
    'apay.closedTitle': 'सकिएका',
    'apay.closedNone': 'अझै कुनै अनुरोध सकिएको छैन।',
    'apay.sentBy': 'पठाउने: {provider}',
    'apay.underReference': 'यो सन्दर्भ नम्बरमा पठाइएको: {reference}',
    'apay.paidOn': 'भुक्तानी भएको दिन: {day}',
    'apay.cancelledOn': 'रद्द गरिएको दिन: {day}',
    'apay.why': 'वित्त शाखाले लेखेको: {reason}',
    'apay.holdTitle': 'रकम फिर्ताका लागि रोक्का',
    'apay.holdBody':
      'शिक्षकले भुक्तानी माग्न पाउनुअघि आम्दानीले कति पर्खन्छ। पैसा जानुअघि रकम फिर्ता दर्ता होस् भनेर यो राखिएको हो: यो नभए प्लेटफर्मले पछि फिर्ता दिनुपर्ने बिक्रीका लागि शिक्षकलाई भुक्तानी गर्न सक्छ।',
    'apay.days': 'दिन',
    'apay.daysHint':
      '{min} देखि {max} सम्मको पूर्ण सङ्ख्या। सुरक्षित गरिएको क्षणदेखि यो अझै भुक्तानी नभएको हरेक आम्दानीमा लागू हुन्छ।',
    'apay.reasonLabel': 'यो किन बदलिँदै छ?',
    'apay.reasonHint': 'अडिट अभिलेखमा राखिन्छ।',
    'apay.holdSave': 'रोक्का सुरक्षित गर्नुहोस्',
    'apay.nPaid':
      'भुक्तानी भएको भनी दर्ता भयो। यसभित्रका आम्दानी भुक्तानी भएको भनी चिह्न लगाइयो, र शिक्षकलाई सूचना पठाइयो।',
    'apay.nPaidAmount': 'दर्ता भएको रकम: {amount}',
    'apay.nPaidCount': 'यसभित्रका आम्दानी: {count}',
    'apay.nFailed':
      'भुक्तानी सम्पन्न भएन भनी दर्ता भयो। आम्दानी अझै तिर्न बाँकी छ, र कारण बताउने सूचना शिक्षकलाई पठाइयो।',
    'apay.nCancelled':
      'रद्द गरियो। कुनै पैसा सरेको थिएन, आम्दानी अझै तिर्न बाँकी छ, र शिक्षकलाई सूचना पठाइयो।',
    'apay.nPolicy': 'सुरक्षित भयो। अबदेखि आम्दानीले पर्खने दिन: {count}',
    'apay.eSignedOut': 'पहिले फेरि साइन इन गर्नुहोस्।',
    'apay.eNotStaff':
      'यो वित्त कर्मचारी वा प्लेटफर्मका प्रशासकले मात्र गर्न सक्नुहुन्छ। केही पनि परिवर्तन भएन।',
    'apay.eProvider':
      'कसले पठायो र त्यो पठाइएको सन्दर्भ नम्बर लेख्नुहोस्, हरेक कम्तीमा {min} र बढीमा {max} अक्षरमा। ती नभई भुक्तानी पछि जाँच्न सकिँदैन।',
    'apay.eReason':
      'के भयो लेख्नुहोस्, कम्तीमा {min} र बढीमा {max} अक्षरमा। यो शिक्षकले पढ्नुहुन्छ।',
    'apay.eDays': 'रोक्का दिनको पूर्ण सङ्ख्या हो, {min} देखि {max} सम्म।',
    'apay.eWhy': 'रोक्का किन बदलिँदै छ लेख्नुहोस्, बढीमा {max} अक्षरमा। यो अडिट अभिलेखमा राखिन्छ।',
    'apay.eGone': 'त्यो अनुरोध अब छैन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'apay.eNotWaiting':
      'त्यो अनुरोध अब पर्खिरहेको छैन, त्यसैले केही पनि दर्ता भएन। त्यो कहाँ पुगेको छ हेर्न पृष्ठ फेरि लोड गर्नुहोस्।',
    'apay.eNothing':
      'त्यो अनुरोधमा अब भुक्तानी गर्न मिल्ने केही छैन, त्यसैले केही पनि दर्ता भएन। यसलाई रद्द गर्नुहोस्, वा भुक्तानी सम्पन्न भएन भनी दर्ता गर्नुहोस्, अनि शिक्षकले फेरि माग्न सक्नुहुन्छ।',
    'apay.eRefused': 'त्यो अभिलेख भएन। केही फेरिएन।',
    'apay.eUnsure':
      'त्यो अभिलेख भयो कि भएन कसैले भन्न सक्दैन। पृष्ठ फेरि लोड गर्नुहोस् र दोस्रो पटक गर्नुअघि त्यसले के देखाउँछ हेर्नुहोस्।',
    'apay.toReport': 'पैसाको प्रतिवेदन',
    'apay.toRefunds': 'रकम फिर्ताका अनुरोधहरू',
  },
};
