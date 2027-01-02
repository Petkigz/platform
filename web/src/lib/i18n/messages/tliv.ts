import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * A teacher's live classes for one course (`/teach/[courseId]/live`):
 * scheduling a room in a named zone, checking how many separate people a
 * cancellation will notify, and attaching or withdrawing the teacher's own
 * recording.
 *
 * The 54 sentences are written in the 27 languages used on the teacher's
 * other course pages. They were written by the people who built the site and
 * have not been reviewed by speakers. In particular, a sentence about a room
 * opening, the audience of a cancellation, or a recording link can change
 * what a teacher expects to happen; the database remains the authority.
 *
 * The recording address is never selected for this page. A teacher sees only
 * whether a class has one; the redirect route hands the address to a person
 * only when the database says they may watch. The page never records learners.
 * The cancellation's database message is not sent to the browser: the server
 * maps its named outcomes to these sentences instead.
 *
 * What already has a name is asked for where it already lives: the course
 * author's buttons and common refusals (`tcrs.`), the dated-class form and
 * its cancel button (`tcls.`), the live-class heading and roster (`live.`),
 * the action button (`action.`), and generic statuses already translated in
 * `notify.`, `family.` and `downloads.`. A correction to one of those is made
 * once, rather than copied here. A hold on any of those borrowed parts would
 * also leave its words in English on this page.
 *
 * The reader's language is chosen from the cookie or `Accept-Language` and
 * this part's actual translations. The wrapper names the language the page is
 * written in; the date, time, and numbers remain formatted for the reader.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/tliv.txt`.
 */
export const TLIV: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'tliv.lede':
      'جدولة حصة مباشرة للمتعلمين المسجلين في هذه الدورة. يجب إعداد مستضيف للغرفة قبل أن يتمكن المتعلمون من الدخول. لا يُسجَّل المتعلمون أبدًا. بعد الحصة، يمكنك إضافة تسجيل لك.',
    'tliv.unread':
      'تعذّرت قراءة الحصص المباشرة لهذه الدورة الآن. لم يتغير شيء. حمّل الصفحة مجددًا.',
    'tliv.recordingsUnread':
      'تعذّرت قراءة قائمة التسجيل الآن. أُخفيت إجراءات التسجيل. حمّل الصفحة للتحقق.',
    'tliv.settingsUnread':
      'تعذّر التحقق من إعداد الغرفة الآن. ما زال من الممكن جدولة حصة؛ قد لا يستطيع المتعلمون الدخول حتى يُتحقق من الإعدادات.',
    'tliv.setupNote': 'لا يستطيع المتعلمون الدخول حتى تُشغَّل الحصص المباشرة ويُعدّ مستضيف للغرفة.',
    'tliv.scheduleTitle': 'جدولة حصة مباشرة',
    'tliv.fDate': 'التاريخ',
    'tliv.fTime': 'يبدأ في',
    'tliv.fLength': 'المدة بالدقائق',
    'tliv.fZone': 'المنطقة الزمنية للوقت أعلاه',
    'tliv.fDescription': 'ما موضوع الحصة؟ اختياري؛ يستطيع المتعلمون قراءته.',
    'tliv.clock':
      'أدخل التاريخ والوقت بحسب ساعة هذه المنطقة. لا يمكن جدولة وقت يُحذف أو يتكرر عند تغيير التوقيت الصيفي.',
    'tliv.roomNote':
      'تفتح الغرفة قبل البدء بـ15 دقيقة وتغلق بعد النهاية بـ30 دقيقة. لا يدخلها إلا من يحق لهم استخدام الدورة. لا يُسجَّل المتعلمون أبدًا.',
    'tliv.scheduleButton': 'جدول هذه الحصة',
    'tliv.scheduling': 'جارٍ الجدولة…',
    'tliv.nScheduled': 'جُدولت الحصة.',
    'tliv.zoneUnread':
      'تعذّر قراءة المنطقة الزمنية المحفوظة أو لم تُعرف. عُبئت UTC؛ تحقق منها قبل الجدولة.',
    'tliv.noneUpcoming': 'لا توجد حصص قادمة.',
    'tliv.statusScheduled': 'مجدولة',
    'tliv.statusLive': 'جارية الآن',
    'tliv.statusEnded': 'انتهت هذه الحصة',
    'tliv.statusCancelled': 'حصة ملغاة',
    'tliv.cancelWarn':
      'لا يمكن التراجع عن الإلغاء. تحقق أولًا من عدد الأشخاص الذين ستصلهم الرسالة، ثم اكتب السبب الذي سيقرؤه المتعلمون.',
    'tliv.audienceLoading': 'جارٍ التحقق ممن سيُبلَّغ…',
    'tliv.audienceUnread':
      'تعذّر قراءة عدد من سيُبلَّغون. لم يتغير شيء. أغلق النموذج وحاول لاحقًا.',
    'tliv.audienceStats':
      'المتعلمون المسجلون: {learners}. عدد الأشخاص المختلفين الذين ستصلهم الرسالة: {people}.',
    'tliv.audienceLimit':
      'حد الرسائل هو {cap} شخصًا. ستُرسل الرسالة إلى {willTell} من أصل {people}؛ ولن تُرسل إلى الباقين.',
    'tliv.cancelReason': 'لماذا أُلغيت الحصة؟ سيرى هذا السبب من كانوا يتوقعونها.',
    'tliv.cancelling': 'جارٍ الإلغاء…',
    'tliv.cannotCancel': 'انتهت هذه الحصة أو أُلغيت بالفعل، لذا لا يمكن إلغاؤها الآن.',
    'tliv.cancelReceipt': 'الرسائل المرسلة: {notified}؛ الأشخاص المتوقعون: {people}.',
    'tliv.cancelLimit': 'تم بلوغ حد الرسائل {cap} شخصًا. لن تصل الرسائل إلى من زادوا على الحد.',
    'tliv.addRecording': 'أضف تسجيلًا',
    'tliv.replaceRecording': 'استبدل التسجيل',
    'tliv.removeRecording': 'أزل التسجيل',
    'tliv.recordingWhere': 'عنوان التسجيل',
    'tliv.recordingHelp':
      'استخدم عنوانًا يبدأ بـ{scheme}. تتحكم المنصة فيمن يتلقى هذا الرابط، لكن موقع التسجيل قد يسمح لأي شخص يملك نسخة من العنوان بمشاهدته.',
    'tliv.recordingAnnounce':
      'أبلغ الصف بأن التسجيل جاهز. تُرسل هذه الرسالة مرة واحدة كحد أقصى لكل حصة.',
    'tliv.attachRecording': 'أرفق هذا التسجيل',
    'tliv.removeWarning':
      'إزالة الرابط توقف المشاهدة عبر صفحة الحصة. تبقى الحصة، ويُحفظ سجل يثبت وجود تسجيل.',
    'tliv.removeReason': 'لماذا يُزال هذا التسجيل؟ يبقى السبب في سجل الحصة.',
    'tliv.removeIt': 'أزل التسجيل',
    'tliv.recordingRemoved': 'أُزيل التسجيل. تبقى الحصة وسجل وجود التسجيل.',
    'tliv.recordingAttached': 'أُرفق التسجيل.',
    'tliv.recordingReplaced': 'استُبدل التسجيل.',
    'tliv.recordingQuiet':
      'لم تُرسل رسالة. يستطيع الأشخاص المخولون في الدورة العثور على التسجيل في صفحة الحصة.',
    'tliv.eClock': 'أدخل تاريخًا ووقتًا صحيحين في المنطقة الزمنية المختارة.',
    'tliv.eLength': 'اختر مدة من دقيقة إلى {max} دقيقة.',
    'tliv.eZone': 'لم نتعرف إلى هذه المنطقة الزمنية. تحقق من كتابتها أو أدخل اسم منطقة أخرى.',
    'tliv.eReason': 'اكتب سببًا يتراوح بين {min} و{max} حرفًا.',
    'tliv.eCancelled': 'لا يمكن إرفاق تسجيل بحصة ملغاة.',
    'tliv.eNotFinished': 'لا يمكن إرفاق تسجيل إلا بعد انتهاء الحصة.',
    'tliv.eUrl': 'أدخل عنوانًا يبدأ بـ{scheme} ولا يزيد طوله على {max} حرفًا.',
    'tliv.eNoRecording': 'لا يوجد تسجيل على هذه الحصة لإزالته.',
  },
  ur: {
    'tliv.lede':
      'اس کورس میں داخل سیکھنے والوں کے لیے براہِ راست کلاس مقرر کریں۔ سیکھنے والوں کے داخل ہونے سے پہلے کمرے کا میزبان ترتیب دینا ضروری ہے۔ سیکھنے والوں کو کبھی ریکارڈ نہیں کیا جاتا۔ کلاس کے بعد آپ اپنی ریکارڈنگ شامل کر سکتے ہیں۔',
    'tliv.unread':
      'اس کورس کی براہِ راست کلاسیں ابھی پڑھی نہیں جا سکیں۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tliv.recordingsUnread':
      'ریکارڈنگ والی کلاسوں کی فہرست ابھی پڑھی نہیں جا سکی۔ ریکارڈنگ کے کام چھپا دیے گئے ہیں۔ جانچنے کے لیے صفحہ دوبارہ لوڈ کریں۔',
    'tliv.settingsUnread':
      'کمرے کی ترتیب ابھی جانچی نہیں جا سکی۔ کلاس مقرر کرنا اب بھی ممکن ہے؛ ترتیبات جانچنے تک شاید سیکھنے والے اندر نہ جا سکیں۔',
    'tliv.setupNote':
      'سیکھنے والے تب تک اندر نہیں جا سکتے جب تک براہِ راست کلاسیں آن نہ ہوں اور کمرے کا میزبان ترتیب نہ دیا جائے۔',
    'tliv.scheduleTitle': 'براہِ راست کلاس مقرر کریں',
    'tliv.fDate': 'تاریخ',
    'tliv.fTime': 'شروع ہونے کا وقت',
    'tliv.fLength': 'مدت، منٹ میں',
    'tliv.fZone': 'اوپر کے وقت کا ٹائم زون',
    'tliv.fDescription': 'کلاس میں کیا پڑھایا جائے گا؟ اختیاری؛ سیکھنے والے اسے پڑھ سکتے ہیں۔',
    'tliv.clock':
      'تاریخ اور وقت اسی ٹائم زون کی گھڑی کے مطابق لکھیں۔ گرمیوں کے وقت کی تبدیلی پر جو وقت آگے نکل جائے یا دہرایا جائے، وہ مقرر نہیں کیا جا سکتا۔',
    'tliv.roomNote':
      'کمرہ شروع ہونے سے 15 منٹ پہلے کھلتا اور اختتام کے 30 منٹ بعد بند ہوتا ہے۔ صرف کورس کے مجاز لوگ اندر جا سکتے ہیں۔ سیکھنے والوں کو کبھی ریکارڈ نہیں کیا جاتا۔',
    'tliv.scheduleButton': 'اس کلاس کو مقرر کریں',
    'tliv.scheduling': 'مقرر کیا جا رہا ہے…',
    'tliv.nScheduled': 'کلاس مقرر ہو گئی ہے۔',
    'tliv.zoneUnread':
      'آپ کا محفوظ کیا ہوا ٹائم زون پڑھا نہیں جا سکا یا پہچانا نہیں گیا۔ UTC بھرا گیا ہے؛ مقرر کرنے سے پہلے اسے دیکھ لیں۔',
    'tliv.noneUpcoming': 'ابھی کوئی آنے والی کلاس نہیں۔',
    'tliv.statusScheduled': 'مقرر ہے',
    'tliv.statusLive': 'ابھی جاری ہے',
    'tliv.statusEnded': 'یہ کلاس ختم ہو گئی ہے',
    'tliv.statusCancelled': 'منسوخ شدہ کلاس',
    'tliv.cancelWarn':
      'منسوخی واپس نہیں ہو سکتی۔ پہلے دیکھیں کہ کتنے لوگوں کو پیغام ملے گا، پھر وہ وجہ لکھیں جو سیکھنے والے پڑھیں گے۔',
    'tliv.audienceLoading': 'یہ جانچا جا رہا ہے کہ کس کو بتایا جائے گا…',
    'tliv.audienceUnread':
      'یہ نہیں پڑھا جا سکا کہ کس کو بتایا جائے گا۔ کچھ نہیں بدلا۔ یہ فارم بند کریں اور بعد میں دوبارہ کوشش کریں۔',
    'tliv.audienceStats': 'داخل سیکھنے والے: {learners}۔ پیغام پانے والے الگ الگ لوگ: {people}۔',
    'tliv.audienceLimit':
      'پیغام کی حد {cap} لوگ ہیں۔ {people} میں سے {willTell} کو پیغام ملے گا؛ باقیوں کو نہیں ملے گا۔',
    'tliv.cancelReason':
      'کلاس کیوں منسوخ کی جا رہی ہے؟ جو لوگ اس کی توقع کر رہے تھے وہ یہ پڑھیں گے۔',
    'tliv.cancelling': 'منسوخ کیا جا رہا ہے…',
    'tliv.cannotCancel':
      'یہ کلاس ختم ہو چکی ہے یا پہلے ہی منسوخ ہے، اس لیے اب منسوخ نہیں کی جا سکتی۔',
    'tliv.cancelReceipt': 'بھیجے گئے پیغامات: {notified}؛ متوقع لوگ: {people}۔',
    'tliv.cancelLimit':
      '{cap} لوگوں کی پیغام حد پوری ہو گئی۔ حد سے زیادہ لوگوں کو پیغام نہیں بھیجا گیا۔',
    'tliv.addRecording': 'ریکارڈنگ شامل کریں',
    'tliv.replaceRecording': 'ریکارڈنگ بدلیں',
    'tliv.removeRecording': 'ریکارڈنگ ہٹائیں',
    'tliv.recordingWhere': 'ریکارڈنگ کا پتہ',
    'tliv.recordingHelp':
      'ایسا {scheme} پتہ استعمال کریں۔ پلیٹ فارم طے کرتا ہے کہ یہ ربط کس کو ملے، لیکن ریکارڈنگ کی ویب سائٹ نقل شدہ پتے والے ہر شخص کو اسے دیکھنے دے سکتی ہے۔',
    'tliv.recordingAnnounce':
      'کلاس کو بتائیں کہ ریکارڈنگ تیار ہے۔ یہ اطلاع ہر کلاس کے لیے زیادہ سے زیادہ ایک بار بھیجی جاتی ہے۔',
    'tliv.attachRecording': 'یہ ریکارڈنگ منسلک کریں',
    'tliv.removeWarning':
      'ربط ہٹانے سے کلاس کے صفحے کے ذریعے اسے دیکھنا بند ہو جاتا ہے۔ کلاس باقی رہتی ہے اور ریکارڈ رہتا ہے کہ ریکارڈنگ موجود تھی۔',
    'tliv.removeReason': 'یہ ریکارڈنگ کیوں ہٹائی جا رہی ہے؟ وجہ کلاس کے ریکارڈ میں رہے گی۔',
    'tliv.removeIt': 'ریکارڈنگ ہٹائیں',
    'tliv.recordingRemoved': 'ریکارڈنگ ہٹا دی گئی۔ کلاس اور اس کا ریکارڈ باقی ہیں۔',
    'tliv.recordingAttached': 'ریکارڈنگ منسلک ہو گئی۔',
    'tliv.recordingReplaced': 'ریکارڈنگ بدل دی گئی۔',
    'tliv.recordingQuiet':
      'کوئی پیغام نہیں بھیجا گیا۔ کورس کے مجاز لوگ کلاس کے صفحے پر ریکارڈنگ تلاش کر سکتے ہیں۔',
    'tliv.eClock': 'منتخب ٹائم زون میں درست تاریخ اور وقت لکھیں۔',
    'tliv.eLength': 'ایک سے {max} منٹ تک کی مدت چنیں۔',
    'tliv.eZone': 'یہ ٹائم زون پہچانا نہیں گیا۔ ہجے دیکھیں یا کسی دوسرے زون کا نام لکھیں۔',
    'tliv.eReason': '{min} سے {max} حروف کے درمیان وجہ لکھیں۔',
    'tliv.eCancelled': 'منسوخ شدہ کلاس کے ساتھ ریکارڈنگ منسلک نہیں ہو سکتی۔',
    'tliv.eNotFinished': 'ریکارڈنگ صرف کلاس ختم ہونے کے بعد منسلک ہو سکتی ہے۔',
    'tliv.eUrl': 'ایسا پتہ لکھیں جو {scheme} سے شروع ہو اور {max} حروف سے لمبا نہ ہو۔',
    'tliv.eNoRecording': 'اس کلاس پر ہٹانے کے لیے کوئی ریکارڈنگ نہیں ہے۔',
  },
  fa: {
    'tliv.lede':
      'برای یادگیرندگان ثبت‌نام‌شده در این دوره یک کلاس زنده زمان‌بندی کنید. پیش از ورود یادگیرندگان، میزبان اتاق باید تنظیم شود. یادگیرندگان هرگز ضبط نمی‌شوند. پس از کلاس می‌توانید ضبطی از خودتان اضافه کنید.',
    'tliv.unread':
      'کلاس‌های زندهٔ این دوره اکنون خوانده نشدند. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tliv.recordingsUnread':
      'فهرست کلاس‌هایی که ضبط دارند اکنون خوانده نشد. کارهای مربوط به ضبط پنهان شدند. برای بررسی صفحه را دوباره بار کنید.',
    'tliv.settingsUnread':
      'تنظیم اتاق اکنون بررسی نشد. هنوز می‌توان کلاس را زمان‌بندی کرد؛ تا بررسی تنظیمات شاید یادگیرندگان نتوانند وارد شوند.',
    'tliv.setupNote':
      'یادگیرندگان تا روشن‌شدن کلاس‌های زنده و تنظیم‌شدن میزبان اتاق نمی‌توانند وارد شوند.',
    'tliv.scheduleTitle': 'زمان‌بندی کلاس زنده',
    'tliv.fDate': 'تاریخ',
    'tliv.fTime': 'زمان شروع',
    'tliv.fLength': 'مدت، به دقیقه',
    'tliv.fZone': 'منطقهٔ زمانیِ زمان بالا',
    'tliv.fDescription':
      'قرار است چه چیزی آموزش داده شود؟ اختیاری است؛ یادگیرندگان می‌توانند آن را بخوانند.',
    'tliv.clock':
      'تاریخ و زمان را همان‌طور بنویسید که ساعت این منطقه نشان می‌دهد. زمانی که در تغییر ساعت تابستانی حذف یا تکرار می‌شود زمان‌بندی نمی‌شود.',
    'tliv.roomNote':
      'اتاق ۱۵ دقیقه پیش از آغاز باز و ۳۰ دقیقه پس از پایان بسته می‌شود. فقط افراد مجاز به دوره می‌توانند وارد شوند. یادگیرندگان هرگز ضبط نمی‌شوند.',
    'tliv.scheduleButton': 'این کلاس را زمان‌بندی کن',
    'tliv.scheduling': 'در حال زمان‌بندی…',
    'tliv.nScheduled': 'کلاس زمان‌بندی شد.',
    'tliv.zoneUnread':
      'منطقهٔ زمانی ذخیره‌شده خوانده نشد یا شناخته نشد. UTC پر شده است؛ پیش از زمان‌بندی آن را بررسی کنید.',
    'tliv.noneUpcoming': 'کلاس آینده‌ای نیست.',
    'tliv.statusScheduled': 'زمان‌بندی‌شده',
    'tliv.statusLive': 'اکنون در حال برگزاری',
    'tliv.statusEnded': 'این کلاس پایان یافته است',
    'tliv.statusCancelled': 'کلاس لغوشده',
    'tliv.cancelWarn':
      'لغوکردن برگشت‌پذیر نیست. اول ببینید چند نفر پیام می‌گیرند، سپس دلیلی بنویسید که یادگیرندگان می‌خوانند.',
    'tliv.audienceLoading': 'در حال بررسی اینکه به چه کسانی گفته می‌شود…',
    'tliv.audienceUnread':
      'مشخص نشد به چه کسانی گفته می‌شود. چیزی تغییر نکرد. فرم را ببندید و بعداً دوباره امتحان کنید.',
    'tliv.audienceStats':
      'یادگیرندگان ثبت‌نام‌شده: {learners}. شمار افراد جداگانه‌ای که پیام می‌گیرند: {people}.',
    'tliv.audienceLimit':
      'حد پیام {cap} نفر است. از {people} نفر به {willTell} نفر پیام می‌رسد؛ به بقیه نمی‌رسد.',
    'tliv.cancelReason': 'چرا کلاس لغو می‌شود؟ کسانی که منتظر آن بودند این را می‌خوانند.',
    'tliv.cancelling': 'در حال لغو…',
    'tliv.cannotCancel':
      'این کلاس تمام شده یا پیش‌تر لغو شده است، پس اکنون نمی‌توان آن را لغو کرد.',
    'tliv.cancelReceipt': 'پیام‌های فرستاده‌شده: {notified}؛ افراد مورد انتظار: {people}.',
    'tliv.cancelLimit': 'حد {cap} نفری پیام پر شد. به افراد بیش از حد پیام نرسید.',
    'tliv.addRecording': 'افزودن ضبط',
    'tliv.replaceRecording': 'جایگزین‌کردن ضبط',
    'tliv.removeRecording': 'برداشتن ضبط',
    'tliv.recordingWhere': 'نشانی ضبط',
    'tliv.recordingHelp':
      'از نشانی {scheme} استفاده کنید. سکو تعیین می‌کند این پیوند به چه کسانی برسد، اما میزبان ضبط ممکن است به هرکس که نشانی را کپی کرده اجازهٔ تماشا بدهد.',
    'tliv.recordingAnnounce':
      'به کلاس بگویید ضبط آمادهٔ تماشا است. این آگهی برای هر کلاس حداکثر یک بار فرستاده می‌شود.',
    'tliv.attachRecording': 'این ضبط را پیوند بده',
    'tliv.removeWarning':
      'برداشتن پیوند تماشا از صفحهٔ کلاس را متوقف می‌کند. خود کلاس می‌ماند و سابقهٔ وجود ضبط نگه داشته می‌شود.',
    'tliv.removeReason': 'چرا این ضبط برداشته می‌شود؟ دلیل در سابقهٔ کلاس می‌ماند.',
    'tliv.removeIt': 'ضبط را بردار',
    'tliv.recordingRemoved': 'ضبط برداشته شد. کلاس و سابقهٔ آن می‌مانند.',
    'tliv.recordingAttached': 'ضبط پیوند داده شد.',
    'tliv.recordingReplaced': 'ضبط جایگزین شد.',
    'tliv.recordingQuiet':
      'پیامی فرستاده نشد. افراد مجاز به دوره می‌توانند ضبط را در صفحهٔ کلاس پیدا کنند.',
    'tliv.eClock': 'در منطقهٔ زمانی انتخاب‌شده تاریخ و زمان معتبری بنویسید.',
    'tliv.eLength': 'مدتی از یک تا {max} دقیقه انتخاب کنید.',
    'tliv.eZone': 'این منطقهٔ زمانی شناخته نشد. املایش را بررسی کنید یا نام منطقهٔ دیگری بنویسید.',
    'tliv.eReason': 'دلیلی بین {min} و {max} نویسه بنویسید.',
    'tliv.eCancelled': 'به کلاس لغوشده نمی‌توان ضبط پیوند داد.',
    'tliv.eNotFinished': 'ضبط را فقط پس از پایان کلاس می‌توان پیوند داد.',
    'tliv.eUrl': 'نشانی‌ای بنویسید که با {scheme} آغاز شود و بیشتر از {max} نویسه نباشد.',
    'tliv.eNoRecording': 'ضبطی در آن کلاس نیست که برداشته شود.',
  },
  'fa-af': {
    'tliv.lede':
      'برای شاگردان ثبت‌نام‌شدهٔ این کورس یک صنف زنده تنظیم کنید. پیش از داخل‌شدن شاگردان، میزبان اتاق باید تنظیم شود. شاگردان هیچ‌گاه ثبت نمی‌شوند. پس از صنف می‌توانید ثبتِ خودتان را اضافه کنید.',
    'tliv.unread':
      'صنف‌های زندهٔ این کورس حالا خوانده نشدند. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tliv.recordingsUnread':
      'فهرست صنف‌هایی که ثبت دارند حالا خوانده نشد. کارهای ثبت پنهان شد. برای بررسی صفحه را دوباره باز کنید.',
    'tliv.settingsUnread':
      'ترتیب اتاق حالا بررسی نشد. هنوز می‌توان صنف را تنظیم کرد؛ تا بررسی تنظیمات شاید شاگردان داخل شده نتوانند.',
    'tliv.setupNote':
      'شاگردان تا روشن‌شدن صنف‌های زنده و تنظیم‌شدن میزبان اتاق داخل شده نمی‌توانند.',
    'tliv.scheduleTitle': 'تنظیم صنف زنده',
    'tliv.fDate': 'تاریخ',
    'tliv.fTime': 'وقت شروع',
    'tliv.fLength': 'مدت، به دقیقه',
    'tliv.fZone': 'منطقهٔ زمانی برای وقت بالا',
    'tliv.fDescription':
      'در صنف چه چیزی تدریس می‌شود؟ اختیاری است؛ شاگردان می‌توانند آن را بخوانند.',
    'tliv.clock':
      'تاریخ و وقت را به ساعت همین منطقه بنویسید. وقتی که در تغییر ساعت تابستانی حذف یا تکرار شود، تنظیم شده نمی‌تواند.',
    'tliv.roomNote':
      'اتاق ۱۵ دقیقه پیش از شروع باز و ۳۰ دقیقه پس از ختم بسته می‌شود. تنها کسانی که به کورس حق دسترسی دارند داخل شده می‌توانند. شاگردان هیچ‌گاه ثبت نمی‌شوند.',
    'tliv.scheduleButton': 'این صنف را تنظیم کن',
    'tliv.scheduling': 'در حال تنظیم…',
    'tliv.nScheduled': 'صنف تنظیم شد.',
    'tliv.zoneUnread':
      'منطقهٔ زمانی ذخیره‌شده خوانده نشد یا شناخته نشد. UTC پر شده است؛ پیش از تنظیم آن را بررسی کنید.',
    'tliv.noneUpcoming': 'صنف آینده‌ای نیست.',
    'tliv.statusScheduled': 'تنظیم‌شده',
    'tliv.statusLive': 'حالا جریان دارد',
    'tliv.statusEnded': 'این صنف ختم شده است',
    'tliv.statusCancelled': 'صنف لغوشده',
    'tliv.cancelWarn':
      'لغوکردن برگشت‌پذیر نیست. اول ببینید چند نفر پیام می‌گیرند، بعد دلیلی بنویسید که شاگردان می‌خوانند.',
    'tliv.audienceLoading': 'در حال بررسی اینکه به کی‌ها گفته می‌شود…',
    'tliv.audienceUnread':
      'معلوم نشد به کی‌ها گفته می‌شود. چیزی تغییر نکرد. فورم را ببندید و بعداً دوباره کوشش کنید.',
    'tliv.audienceStats':
      'شاگردان ثبت‌نام‌شده: {learners}. شمار افراد جداگانه‌ای که پیام می‌گیرند: {people}.',
    'tliv.audienceLimit':
      'حد پیام {cap} نفر است. از {people} نفر به {willTell} نفر پیام می‌رسد؛ به باقی‌ها نمی‌رسد.',
    'tliv.cancelReason': 'چرا صنف لغو می‌شود؟ کسانی که منتظر آن بودند این را می‌خوانند.',
    'tliv.cancelling': 'در حال لغو…',
    'tliv.cannotCancel': 'این صنف ختم شده یا پیش از این لغو شده است، پس حالا لغو شده نمی‌تواند.',
    'tliv.cancelReceipt': 'پیام‌های فرستاده‌شده: {notified}؛ افراد مورد انتظار: {people}.',
    'tliv.cancelLimit': 'حد پیام {cap} نفری پُر شد. به افراد بیش از حد پیام فرستاده نشد.',
    'tliv.addRecording': 'افزودن ثبت',
    'tliv.replaceRecording': 'تعویض ثبت',
    'tliv.removeRecording': 'برداشتن ثبت',
    'tliv.recordingWhere': 'نشانی ثبت',
    'tliv.recordingHelp':
      'از نشانی {scheme} استفاده کنید. سکو تعیین می‌کند این پیوند به کی‌ها برسد، ولی میزبان ثبت ممکن است به هر کسی که نشانی را کاپی کرده اجازهٔ دیدن بدهد.',
    'tliv.recordingAnnounce':
      'به صنف بگویید ثبت آماده است. این خبر برای هر صنف حداکثر یک بار فرستاده می‌شود.',
    'tliv.attachRecording': 'این ثبت را پیوند کن',
    'tliv.removeWarning':
      'برداشتن پیوند، دیدن از صفحهٔ صنف را متوقف می‌کند. خود صنف باقی می‌ماند و سابقهٔ موجودبودن ثبت نگه داشته می‌شود.',
    'tliv.removeReason': 'چرا این ثبت برداشته می‌شود؟ دلیل در سابقهٔ صنف می‌ماند.',
    'tliv.removeIt': 'ثبت را بردار',
    'tliv.recordingRemoved': 'ثبت برداشته شد. صنف و سابقه‌اش باقی می‌مانند.',
    'tliv.recordingAttached': 'ثبت پیوند شد.',
    'tliv.recordingReplaced': 'ثبت تعویض شد.',
    'tliv.recordingQuiet':
      'هیچ پیامی فرستاده نشد. کسانی که به کورس دسترسی دارند می‌توانند ثبت را در صفحهٔ صنف پیدا کنند.',
    'tliv.eClock': 'در منطقهٔ زمانی انتخاب‌شده تاریخ و وقت درست بنویسید.',
    'tliv.eLength': 'مدتی از یک تا {max} دقیقه انتخاب کنید.',
    'tliv.eZone': 'این منطقهٔ زمانی شناخته نشد. املایش را بررسی کنید یا نام منطقهٔ دیگری بنویسید.',
    'tliv.eReason': 'دلیلی بین {min} و {max} نویسه بنویسید.',
    'tliv.eCancelled': 'به صنف لغوشده ثبت پیوند شده نمی‌تواند.',
    'tliv.eNotFinished': 'ثبت را تنها پس از ختم صنف می‌توان پیوند کرد.',
    'tliv.eUrl': 'نشانی‌ای بنویسید که با {scheme} شروع شود و از {max} نویسه بیشتر نباشد.',
    'tliv.eNoRecording': 'در آن صنف ثبتی برای برداشتن نیست.',
  },
  tr: {
    'tliv.lede':
      'Bu kursa kayıtlı öğrenciler için canlı bir ders planlayın. Öğrenciler girebilmeden önce oda sunucusu ayarlanmış olmalıdır. Öğrenciler hiçbir zaman kaydedilmez. Dersten sonra kendinizin kaydını ekleyebilirsiniz.',
    'tliv.unread':
      'Bu kursun canlı dersleri şu anda okunamadı. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tliv.recordingsUnread':
      'Hangi derslerde kayıt olduğu şu anda okunamadı. Kayıt işlemleri gizlendi. Kontrol etmek için sayfayı yeniden yükleyin.',
    'tliv.settingsUnread':
      'Oda ayarları şu anda kontrol edilemedi. Ders planlamak hâlâ mümkün; ayarlar kontrol edilene kadar öğrenciler giremeyebilir.',
    'tliv.setupNote':
      'Canlı dersler açılana ve bir oda sunucusu ayarlanana kadar öğrenciler giremez.',
    'tliv.scheduleTitle': 'Canlı ders planla',
    'tliv.fDate': 'Tarih',
    'tliv.fTime': 'Başlangıç saati',
    'tliv.fLength': 'Uzunluk, dakika',
    'tliv.fZone': 'Yukarıdaki saat için saat dilimi',
    'tliv.fDescription': 'Derste neler işlenecek? İsteğe bağlıdır; öğrenciler okuyabilir.',
    'tliv.clock':
      'Tarih ve saati bu saat diliminin gösterdiği şekilde girin. Yaz saati değişirken atlanan veya tekrarlanan bir saat planlanamaz.',
    'tliv.roomNote':
      'Oda başlangıçtan 15 dakika önce açılır ve bitişten 30 dakika sonra kapanır. Yalnızca kursa erişim hakkı olanlar girebilir. Öğrenciler asla kaydedilmez.',
    'tliv.scheduleButton': 'Bu dersi planla',
    'tliv.scheduling': 'Planlanıyor…',
    'tliv.nScheduled': 'Ders planlandı.',
    'tliv.zoneUnread':
      'Kaydedilmiş saat diliminiz okunamadı veya tanınmadı. UTC dolduruldu; planlamadan önce kontrol edin.',
    'tliv.noneUpcoming': 'Yaklaşan ders yok.',
    'tliv.statusScheduled': 'Planlandı',
    'tliv.statusLive': 'Şu anda sürüyor',
    'tliv.statusEnded': 'Bu ders sona erdi',
    'tliv.statusCancelled': 'İptal edilen ders',
    'tliv.cancelWarn':
      'İptal geri alınamaz. Önce kaç kişiye mesaj gönderileceğini kontrol edin, ardından öğrencilerin okuyacağı nedeni yazın.',
    'tliv.audienceLoading': 'Kime haber verileceği kontrol ediliyor…',
    'tliv.audienceUnread':
      'Kime haber verileceği okunamadı. Hiçbir şey değişmedi. Formu kapatıp daha sonra yeniden deneyin.',
    'tliv.audienceStats':
      'Kayıtlı öğrenciler: {learners}. Mesaj alacak ayrı kişi sayısı: {people}.',
    'tliv.audienceLimit':
      'Mesaj sınırı {cap} kişidir. {people} kişiden {willTell} kişiye mesaj gönderilecek; geri kalanlara gönderilmeyecek.',
    'tliv.cancelReason': 'Ders neden iptal ediliyor? Dersi bekleyen kişiler bu nedeni görecek.',
    'tliv.cancelling': 'İptal ediliyor…',
    'tliv.cannotCancel': 'Bu ders sona erdi ya da zaten iptal edildi; artık iptal edilemez.',
    'tliv.cancelReceipt': 'Gönderilen mesajlar: {notified}; beklenen kişiler: {people}.',
    'tliv.cancelLimit':
      '{cap} kişilik mesaj sınırına ulaşıldı. Sınırın üzerindekilere mesaj gönderilmedi.',
    'tliv.addRecording': 'Kayıt ekle',
    'tliv.replaceRecording': 'Kaydı değiştir',
    'tliv.removeRecording': 'Kaydı kaldır',
    'tliv.recordingWhere': 'Kayıt adresi',
    'tliv.recordingHelp':
      '{scheme} ile başlayan bir adres kullanın. Bu bağlantıyı kimin alacağını platform belirler, ancak kayıt hizmeti kopyalanmış adrese sahip herkese izleme izni verebilir.',
    'tliv.recordingAnnounce':
      'Kaydın hazır olduğunu sınıfa bildirin. Bu bildirim sınıf başına en fazla bir kez gönderilir.',
    'tliv.attachRecording': 'Bu kaydı ekle',
    'tliv.removeWarning':
      'Bağlantıyı kaldırmak, sınıf sayfasından izlemeyi durdurur. Sınıf kalır ve kayıt bulunduğuna ilişkin kayıt saklanır.',
    'tliv.removeReason': 'Bu kayıt neden kaldırılıyor? Gerekçe sınıf kaydında kalır.',
    'tliv.removeIt': 'Kaydı kaldır',
    'tliv.recordingRemoved': 'Kayıt kaldırıldı. Sınıf ve kaydın var olduğuna ilişkin kayıt kaldı.',
    'tliv.recordingAttached': 'Kayıt eklendi.',
    'tliv.recordingReplaced': 'Kayıt değiştirildi.',
    'tliv.recordingQuiet':
      'Kimseye mesaj gönderilmedi. Kursa erişimi olanlar kaydı sınıf sayfasında bulabilir.',
    'tliv.eClock': 'Seçilen saat diliminde geçerli bir tarih ve saat girin.',
    'tliv.eLength': 'Bir ile {max} dakika arasında bir ders süresi seçin.',
    'tliv.eZone':
      'Bu saat dilimi tanınmıyor. Yazımını kontrol edin veya başka bir bölge adı girin.',
    'tliv.eReason': '{min} ile {max} karakter arasında bir gerekçe yazın.',
    'tliv.eCancelled': 'İptal edilmiş bir derse kayıt eklenemez.',
    'tliv.eNotFinished': 'Kayıt ancak ders bittikten sonra eklenebilir.',
    'tliv.eUrl': '{scheme} ile başlayan ve {max} karakterden uzun olmayan bir adres girin.',
    'tliv.eNoRecording': 'Bu derste kaldırılacak bir kayıt yok.',
  },
  id: {
    'tliv.lede':
      'Jadwalkan kelas langsung untuk peserta didik yang terdaftar di kursus ini. Tuan rumah ruang harus disiapkan sebelum peserta didik dapat masuk. Peserta didik tidak pernah direkam. Setelah kelas, Anda dapat menambahkan rekaman diri Anda.',
    'tliv.unread':
      'Kelas langsung kursus ini belum dapat dibaca sekarang. Tidak ada yang berubah. Muat ulang halaman.',
    'tliv.recordingsUnread':
      'Daftar kelas yang memiliki rekaman belum dapat dibaca sekarang. Tindakan rekaman disembunyikan. Muat ulang halaman untuk memeriksa.',
    'tliv.settingsUnread':
      'Pengaturan ruang belum dapat diperiksa sekarang. Penjadwalan tetap tersedia; peserta didik mungkin belum dapat masuk sampai pengaturan diperiksa.',
    'tliv.setupNote':
      'Peserta didik belum dapat masuk sampai kelas langsung diaktifkan dan tuan rumah ruang disiapkan.',
    'tliv.scheduleTitle': 'Jadwalkan kelas langsung',
    'tliv.fDate': 'Tanggal',
    'tliv.fTime': 'Mulai pukul',
    'tliv.fLength': 'Durasi, menit',
    'tliv.fZone': 'Zona waktu untuk waktu di atas',
    'tliv.fDescription': 'Apa yang akan dibahas? Opsional; peserta didik dapat membacanya.',
    'tliv.clock':
      'Masukkan tanggal dan waktu sesuai jam zona ini. Waktu yang hilang atau berulang saat perubahan waktu musim panas tidak dapat dijadwalkan.',
    'tliv.roomNote':
      'Ruang dibuka 15 menit sebelum mulai dan ditutup 30 menit setelah selesai. Hanya orang yang berhak atas kursus ini yang dapat masuk. Peserta didik tidak pernah direkam.',
    'tliv.scheduleButton': 'Jadwalkan kelas ini',
    'tliv.scheduling': 'Menjadwalkan…',
    'tliv.nScheduled': 'Kelas telah dijadwalkan.',
    'tliv.zoneUnread':
      'Zona waktu tersimpan Anda tidak dapat dibaca atau dikenali. UTC diisikan; periksa sebelum menjadwalkan.',
    'tliv.noneUpcoming': 'Belum ada kelas mendatang.',
    'tliv.statusScheduled': 'Terjadwal',
    'tliv.statusLive': 'Sedang berlangsung',
    'tliv.statusEnded': 'Kelas ini sudah berakhir',
    'tliv.statusCancelled': 'Kelas dibatalkan',
    'tliv.cancelWarn':
      'Pembatalan tidak dapat dibatalkan. Periksa dahulu berapa orang yang akan menerima pesan, lalu tulis alasan yang akan dibaca peserta didik.',
    'tliv.audienceLoading': 'Memeriksa siapa yang akan diberi tahu…',
    'tliv.audienceUnread':
      'Jumlah orang yang akan diberi tahu tidak dapat dibaca. Tidak ada yang berubah. Tutup formulir ini dan coba lagi nanti.',
    'tliv.audienceStats':
      'Peserta didik terdaftar: {learners}. Jumlah orang berbeda yang akan menerima pesan: {people}.',
    'tliv.audienceLimit':
      'Batas pesan adalah {cap} orang. {willTell} dari {people} orang akan menerima pesan; sisanya tidak.',
    'tliv.cancelReason':
      'Mengapa kelas dibatalkan? Orang yang menantikannya akan melihat alasan ini.',
    'tliv.cancelling': 'Membatalkan…',
    'tliv.cannotCancel':
      'Kelas ini sudah berakhir atau telah dibatalkan, jadi tidak dapat dibatalkan sekarang.',
    'tliv.cancelReceipt': 'Pesan terkirim: {notified}; orang yang diperkirakan: {people}.',
    'tliv.cancelLimit':
      'Batas pesan {cap} orang tercapai. Orang di atas batas tidak menerima pesan.',
    'tliv.addRecording': 'Tambah rekaman',
    'tliv.replaceRecording': 'Ganti rekaman',
    'tliv.removeRecording': 'Hapus rekaman',
    'tliv.recordingWhere': 'Alamat rekaman',
    'tliv.recordingHelp':
      'Gunakan alamat yang dimulai dengan {scheme}. Platform mengatur siapa yang menerima tautan ini, tetapi penyedia rekaman mungkin mengizinkan siapa pun yang menyalin alamat untuk menontonnya.',
    'tliv.recordingAnnounce':
      'Beri tahu kelas bahwa rekaman sudah siap. Pemberitahuan ini dikirim paling banyak sekali per kelas.',
    'tliv.attachRecording': 'Pasang rekaman ini',
    'tliv.removeWarning':
      'Menghapus tautan akan menghentikan penayangan melalui halaman kelas. Kelas tetap ada, dan catatan bahwa rekaman pernah ada disimpan.',
    'tliv.removeReason': 'Mengapa rekaman ini dihapus? Alasannya tetap ada di catatan kelas.',
    'tliv.removeIt': 'Hapus rekaman',
    'tliv.recordingRemoved': 'Rekaman dihapus. Kelas dan catatan keberadaannya tetap ada.',
    'tliv.recordingAttached': 'Rekaman ditambahkan.',
    'tliv.recordingReplaced': 'Rekaman diganti.',
    'tliv.recordingQuiet':
      'Tidak ada pesan yang dikirim. Orang yang berhak mengakses kursus dapat menemukan rekaman di halaman kelas.',
    'tliv.eClock': 'Masukkan tanggal dan waktu yang benar di zona waktu yang dipilih.',
    'tliv.eLength': 'Pilih durasi dari satu sampai {max} menit.',
    'tliv.eZone': 'Zona waktu itu tidak dikenali. Periksa ejaannya atau masukkan nama zona lain.',
    'tliv.eReason': 'Tulis alasan sepanjang {min} sampai {max} karakter.',
    'tliv.eCancelled': 'Rekaman tidak dapat dipasang pada kelas yang dibatalkan.',
    'tliv.eNotFinished': 'Rekaman hanya dapat dipasang setelah kelas berakhir.',
    'tliv.eUrl':
      'Masukkan alamat yang dimulai dengan {scheme} dan panjangnya tidak lebih dari {max} karakter.',
    'tliv.eNoRecording': 'Tidak ada rekaman pada kelas itu untuk dihapus.',
  },
  ms: {
    'tliv.lede':
      'Jadualkan kelas langsung untuk pelajar yang mendaftar dalam kursus ini. Hos bilik mesti disediakan sebelum pelajar boleh masuk. Pelajar tidak pernah dirakam. Selepas kelas, anda boleh menambah rakaman diri anda.',
    'tliv.unread':
      'Kelas langsung kursus ini tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Muatkan semula halaman.',
    'tliv.recordingsUnread':
      'Senarai kelas yang mempunyai rakaman tidak dapat dibaca sekarang. Tindakan rakaman disembunyikan. Muatkan semula halaman untuk menyemak.',
    'tliv.settingsUnread':
      'Persediaan bilik tidak dapat disemak sekarang. Kelas masih boleh dijadualkan; pelajar mungkin tidak dapat masuk sehingga tetapan disemak.',
    'tliv.setupNote':
      'Pelajar tidak dapat masuk sehingga kelas langsung dihidupkan dan hos bilik disediakan.',
    'tliv.scheduleTitle': 'Jadualkan kelas langsung',
    'tliv.fDate': 'Tarikh',
    'tliv.fTime': 'Mula pada',
    'tliv.fLength': 'Tempoh, dalam minit',
    'tliv.fZone': 'Zon waktu bagi masa di atas',
    'tliv.fDescription': 'Apakah yang akan dipelajari? Pilihan; pelajar boleh membacanya.',
    'tliv.clock':
      'Masukkan tarikh dan masa seperti yang ditunjukkan oleh jam zon ini. Masa yang dilangkau atau berulang apabila waktu musim panas berubah tidak boleh dijadualkan.',
    'tliv.roomNote':
      'Bilik dibuka 15 minit sebelum bermula dan ditutup 30 minit selepas tamat. Hanya orang yang berhak menggunakan kursus ini boleh masuk. Pelajar tidak pernah dirakam.',
    'tliv.scheduleButton': 'Jadualkan kelas ini',
    'tliv.scheduling': 'Sedang menjadualkan…',
    'tliv.nScheduled': 'Kelas telah dijadualkan.',
    'tliv.zoneUnread':
      'Zon waktu tersimpan anda tidak dapat dibaca atau dikenali. UTC telah diisi; semak sebelum menjadualkan.',
    'tliv.noneUpcoming': 'Tiada kelas akan datang.',
    'tliv.statusScheduled': 'Dijadualkan',
    'tliv.statusLive': 'Sedang berlangsung',
    'tliv.statusEnded': 'Kelas ini telah tamat',
    'tliv.statusCancelled': 'Kelas dibatalkan',
    'tliv.cancelWarn':
      'Pembatalan tidak boleh diundur. Semak dahulu berapa orang akan menerima mesej, kemudian tulis sebab yang akan dibaca oleh pelajar.',
    'tliv.audienceLoading': 'Sedang menyemak siapa yang akan diberitahu…',
    'tliv.audienceUnread':
      'Bilangan orang yang akan diberitahu tidak dapat dibaca. Tiada apa-apa yang berubah. Tutup borang ini dan cuba lagi kemudian.',
    'tliv.audienceStats':
      'Pelajar berdaftar: {learners}. Bilangan orang berbeza yang akan menerima mesej: {people}.',
    'tliv.audienceLimit':
      'Had mesej ialah {cap} orang. {willTell} daripada {people} orang akan menerima mesej; selebihnya tidak.',
    'tliv.cancelReason':
      'Mengapa kelas ini dibatalkan? Orang yang menantikannya akan melihat sebab ini.',
    'tliv.cancelling': 'Sedang membatalkan…',
    'tliv.cannotCancel':
      'Kelas ini telah tamat atau sudah dibatalkan, jadi tidak boleh dibatalkan sekarang.',
    'tliv.cancelReceipt': 'Mesej dihantar: {notified}; orang yang dijangka: {people}.',
    'tliv.cancelLimit':
      'Had mesej {cap} orang telah dicapai. Orang yang melebihi had tidak menerima mesej.',
    'tliv.addRecording': 'Tambah rakaman',
    'tliv.replaceRecording': 'Gantikan rakaman',
    'tliv.removeRecording': 'Alih keluar rakaman',
    'tliv.recordingWhere': 'Alamat rakaman',
    'tliv.recordingHelp':
      'Gunakan alamat yang bermula dengan {scheme}. Platform mengawal siapa yang menerima pautan ini, tetapi hos rakaman mungkin membenarkan sesiapa yang menyalin alamat menontonnya.',
    'tliv.recordingAnnounce':
      'Beritahu kelas bahawa rakaman sudah sedia. Pemberitahuan ini dihantar paling banyak sekali bagi setiap kelas.',
    'tliv.attachRecording': 'Lampirkan rakaman ini',
    'tliv.removeWarning':
      'Membuang pautan menghentikan tontonan melalui halaman kelas. Kelas kekal, dan rekod bahawa rakaman pernah wujud disimpan.',
    'tliv.removeReason': 'Mengapa rakaman ini dialih keluar? Sebabnya kekal dalam rekod kelas.',
    'tliv.removeIt': 'Alih keluar rakaman',
    'tliv.recordingRemoved': 'Rakaman dialih keluar. Kelas dan rekod kewujudannya kekal.',
    'tliv.recordingAttached': 'Rakaman dilampirkan.',
    'tliv.recordingReplaced': 'Rakaman digantikan.',
    'tliv.recordingQuiet':
      'Tiada mesej dihantar. Orang yang berhak menggunakan kursus boleh mencari rakaman pada halaman kelas.',
    'tliv.eClock': 'Masukkan tarikh dan masa yang sah dalam zon waktu yang dipilih.',
    'tliv.eLength': 'Pilih tempoh dari satu hingga {max} minit.',
    'tliv.eZone': 'Zon waktu itu tidak dikenali. Semak ejaannya atau masukkan nama zon lain.',
    'tliv.eReason': 'Berikan sebab antara {min} hingga {max} aksara.',
    'tliv.eCancelled': 'Rakaman tidak boleh dilampirkan pada kelas yang dibatalkan.',
    'tliv.eNotFinished': 'Rakaman hanya boleh dilampirkan selepas kelas tamat.',
    'tliv.eUrl': 'Masukkan alamat yang bermula dengan {scheme} dan tidak melebihi {max} aksara.',
    'tliv.eNoRecording': 'Tiada rakaman pada kelas itu untuk dialih keluar.',
  },
  bn: {
    'tliv.lede':
      'এই কোর্সে ভর্তি শিক্ষার্থীদের জন্য একটি সরাসরি ক্লাস নির্ধারণ করুন। শিক্ষার্থীরা ঢোকার আগে কক্ষের হোস্ট সেট করতে হবে। শিক্ষার্থীদের কখনো রেকর্ড করা হয় না। ক্লাসের পরে নিজের একটি রেকর্ডিং যোগ করতে পারেন।',
    'tliv.unread':
      'এই কোর্সের সরাসরি ক্লাসগুলো এখন পড়া যায়নি। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tliv.recordingsUnread':
      'কোন ক্লাসে রেকর্ডিং আছে তার তালিকা এখন পড়া যায়নি। রেকর্ডিংয়ের কাজগুলো লুকানো হয়েছে। যাচাই করতে পাতাটি আবার লোড করুন।',
    'tliv.settingsUnread':
      'কক্ষের সেটআপ এখন যাচাই করা যায়নি। ক্লাস নির্ধারণ করা যাবে; সেটিংস যাচাই না হওয়া পর্যন্ত শিক্ষার্থীরা ঢুকতে নাও পারে।',
    'tliv.setupNote':
      'সরাসরি ক্লাস চালু এবং কক্ষের হোস্ট সেট না হওয়া পর্যন্ত শিক্ষার্থীরা ঢুকতে পারবে না।',
    'tliv.scheduleTitle': 'সরাসরি ক্লাস নির্ধারণ করুন',
    'tliv.fDate': 'তারিখ',
    'tliv.fTime': 'শুরু হবে',
    'tliv.fLength': 'সময়কাল, মিনিটে',
    'tliv.fZone': 'উপরের সময়ের সময় অঞ্চল',
    'tliv.fDescription': 'ক্লাসে কী পড়ানো হবে? ঐচ্ছিক; শিক্ষার্থীরা এটি পড়তে পারবে।',
    'tliv.clock':
      'এই সময় অঞ্চলের ঘড়িতে যেমন দেখা যায়, তারিখ ও সময় তেমন লিখুন। দিবালোক-সাশ্রয়ী সময় বদলালে যে সময় বাদ পড়ে বা পুনরাবৃত্ত হয়, তা নির্ধারণ করা যাবে না।',
    'tliv.roomNote':
      'শুরু হওয়ার ১৫ মিনিট আগে কক্ষ খোলে এবং শেষ হওয়ার ৩০ মিনিট পরে বন্ধ হয়। শুধু কোর্স ব্যবহারের অধিকার আছে এমন ব্যক্তিরা ঢুকতে পারে। শিক্ষার্থীদের কখনো রেকর্ড করা হয় না।',
    'tliv.scheduleButton': 'এই ক্লাস নির্ধারণ করুন',
    'tliv.scheduling': 'নির্ধারণ করা হচ্ছে…',
    'tliv.nScheduled': 'ক্লাসটি নির্ধারিত হয়েছে।',
    'tliv.zoneUnread':
      'আপনার সংরক্ষিত সময় অঞ্চল পড়া যায়নি বা চেনা যায়নি। UTC পূরণ করা হয়েছে; নির্ধারণের আগে দেখে নিন।',
    'tliv.noneUpcoming': 'এখনও কোনো আসন্ন ক্লাস নেই।',
    'tliv.statusScheduled': 'নির্ধারিত',
    'tliv.statusLive': 'এখন চলছে',
    'tliv.statusEnded': 'এই ক্লাস শেষ হয়েছে',
    'tliv.statusCancelled': 'বাতিল করা ক্লাস',
    'tliv.cancelWarn':
      'বাতিল করার সিদ্ধান্ত ফিরিয়ে নেওয়া যায় না। আগে দেখুন কতজন বার্তা পাবেন, তারপর শিক্ষার্থীরা যে কারণ পড়বে তা লিখুন।',
    'tliv.audienceLoading': 'কাকে জানানো হবে তা যাচাই করা হচ্ছে…',
    'tliv.audienceUnread':
      'কাকে জানানো হবে তা পড়া যায়নি। কিছুই বদলায়নি। ফর্মটি বন্ধ করে পরে আবার চেষ্টা করুন।',
    'tliv.audienceStats':
      'ভর্তি শিক্ষার্থী: {learners}। আলাদা কতজন ব্যক্তি বার্তা পাবেন: {people}।',
    'tliv.audienceLimit':
      'বার্তার সীমা {cap} জন। {people} জনের মধ্যে {willTell} জন বার্তা পাবেন; বাকিরা পাবেন না।',
    'tliv.cancelReason': 'ক্লাসটি কেন বাতিল হচ্ছে? যারা এটি আশা করছিলেন তারা এই কারণ দেখবেন।',
    'tliv.cancelling': 'বাতিল করা হচ্ছে…',
    'tliv.cannotCancel': 'ক্লাসটি শেষ হয়েছে বা আগেই বাতিল হয়েছে, তাই এখন বাতিল করা যাবে না।',
    'tliv.cancelReceipt': 'পাঠানো বার্তা: {notified}; প্রত্যাশিত ব্যক্তি: {people}।',
    'tliv.cancelLimit':
      '{cap} জনের বার্তার সীমা পূর্ণ হয়েছে। সীমার বাইরের ব্যক্তিদের বার্তা পাঠানো হয়নি।',
    'tliv.addRecording': 'রেকর্ডিং যোগ করুন',
    'tliv.replaceRecording': 'রেকর্ডিং বদলান',
    'tliv.removeRecording': 'রেকর্ডিং সরান',
    'tliv.recordingWhere': 'রেকর্ডিংয়ের ঠিকানা',
    'tliv.recordingHelp':
      '{scheme} দিয়ে শুরু হওয়া ঠিকানা ব্যবহার করুন। এই লিংক কে পাবেন তা প্ল্যাটফর্ম ঠিক করে, কিন্তু রেকর্ডিং হোস্ট কপি করা ঠিকানা আছে এমন যে কাউকে দেখতে দিতে পারে।',
    'tliv.recordingAnnounce':
      'রেকর্ডিং প্রস্তুত হলে ক্লাসকে জানান। প্রতি ক্লাসে এই বিজ্ঞপ্তি সর্বোচ্চ একবার পাঠানো হয়।',
    'tliv.attachRecording': 'এই রেকর্ডিং যুক্ত করুন',
    'tliv.removeWarning':
      'লিংক সরালে ক্লাসের পাতা দিয়ে দেখা বন্ধ হবে। ক্লাস থাকবে, আর রেকর্ডিং ছিল—এই নথিও রাখা হবে।',
    'tliv.removeReason': 'রেকর্ডিংটি কেন সরানো হচ্ছে? কারণটি ক্লাসের নথিতে থাকবে।',
    'tliv.removeIt': 'রেকর্ডিং সরান',
    'tliv.recordingRemoved': 'রেকর্ডিং সরানো হয়েছে। ক্লাস ও রেকর্ডিং থাকার নথি থাকবে।',
    'tliv.recordingAttached': 'রেকর্ডিং যুক্ত হয়েছে।',
    'tliv.recordingReplaced': 'রেকর্ডিং বদলানো হয়েছে।',
    'tliv.recordingQuiet':
      'কোনো বার্তা পাঠানো হয়নি। কোর্স ব্যবহারের অধিকার আছে এমন ব্যক্তিরা ক্লাসের পাতায় রেকর্ডিং খুঁজে পাবেন।',
    'tliv.eClock': 'নির্বাচিত সময় অঞ্চলে সঠিক তারিখ ও সময় লিখুন।',
    'tliv.eLength': 'এক থেকে {max} মিনিটের মধ্যে ক্লাসের সময় বাছুন।',
    'tliv.eZone': 'সময় অঞ্চলটি চেনা যায়নি। বানান যাচাই করুন বা অন্য অঞ্চলের নাম লিখুন।',
    'tliv.eReason': '{min} থেকে {max} অক্ষরের মধ্যে কারণ লিখুন।',
    'tliv.eCancelled': 'বাতিল ক্লাসে রেকর্ডিং যুক্ত করা যাবে না।',
    'tliv.eNotFinished': 'ক্লাস শেষ হওয়ার পরেই রেকর্ডিং যুক্ত করা যাবে।',
    'tliv.eUrl': '{scheme} দিয়ে শুরু এবং {max} অক্ষরের বেশি নয় এমন ঠিকানা লিখুন।',
    'tliv.eNoRecording': 'এই ক্লাসে সরানোর মতো কোনো রেকর্ডিং নেই।',
  },
  hi: {
    'tliv.lede':
      'इस कोर्स में नामांकित शिक्षार्थियों के लिए एक लाइव कक्षा तय करें। शिक्षार्थियों के प्रवेश से पहले कमरे का होस्ट सेट होना चाहिए। शिक्षार्थियों को कभी रिकॉर्ड नहीं किया जाता। कक्षा के बाद आप अपनी रिकॉर्डिंग जोड़ सकते हैं।',
    'tliv.unread':
      'इस कोर्स की लाइव कक्षाएँ अभी पढ़ी नहीं जा सकीं। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tliv.recordingsUnread':
      'किन कक्षाओं में रिकॉर्डिंग है, यह सूची अभी पढ़ी नहीं जा सकी। रिकॉर्डिंग के काम छिपा दिए गए हैं। जाँचने के लिए पृष्ठ फिर से लोड करें।',
    'tliv.settingsUnread':
      'कमरे की व्यवस्था अभी जाँची नहीं जा सकी। कक्षा तय करना अभी संभव है; सेटिंग जाँचे जाने तक शिक्षार्थी प्रवेश न कर पाएँ।',
    'tliv.setupNote':
      'लाइव कक्षाएँ चालू होने और कमरे का होस्ट सेट होने तक शिक्षार्थी प्रवेश नहीं कर सकते।',
    'tliv.scheduleTitle': 'लाइव कक्षा तय करें',
    'tliv.fDate': 'तारीख',
    'tliv.fTime': 'शुरू होने का समय',
    'tliv.fLength': 'अवधि, मिनट में',
    'tliv.fZone': 'ऊपर दिए समय का समय क्षेत्र',
    'tliv.fDescription': 'कक्षा में क्या पढ़ाया जाएगा? वैकल्पिक; शिक्षार्थी इसे पढ़ सकते हैं।',
    'tliv.clock':
      'तारीख और समय इस समय क्षेत्र की घड़ी के अनुसार लिखें। गर्मियों का समय बदलने पर छूटने या दोहराए जाने वाला समय तय नहीं किया जा सकता।',
    'tliv.roomNote':
      'कमरा शुरू होने से 15 मिनट पहले खुलता और समाप्ति के 30 मिनट बाद बंद होता है। केवल कोर्स का उपयोग करने का अधिकार रखने वाले लोग प्रवेश कर सकते हैं। शिक्षार्थियों को कभी रिकॉर्ड नहीं किया जाता।',
    'tliv.scheduleButton': 'इस कक्षा को तय करें',
    'tliv.scheduling': 'तय किया जा रहा है…',
    'tliv.nScheduled': 'कक्षा तय हो गई है।',
    'tliv.zoneUnread':
      'आपका सहेजा हुआ समय क्षेत्र पढ़ा नहीं जा सका या पहचाना नहीं गया। UTC भरा गया है; तय करने से पहले जाँच लें।',
    'tliv.noneUpcoming': 'अभी कोई आने वाली कक्षा नहीं है।',
    'tliv.statusScheduled': 'तय है',
    'tliv.statusLive': 'अभी चल रही है',
    'tliv.statusEnded': 'यह कक्षा समाप्त हो गई है',
    'tliv.statusCancelled': 'रद्द की गई कक्षा',
    'tliv.cancelWarn':
      'रद्द करने का निर्णय वापस नहीं लिया जा सकता। पहले देखें कि कितने लोगों को संदेश जाएगा, फिर वह कारण लिखें जिसे शिक्षार्थी पढ़ेंगे।',
    'tliv.audienceLoading': 'किसे बताया जाएगा, यह जाँचा जा रहा है…',
    'tliv.audienceUnread':
      'किसे बताया जाएगा, यह पढ़ा नहीं जा सका। कुछ नहीं बदला। फ़ॉर्म बंद करें और बाद में फिर कोशिश करें।',
    'tliv.audienceStats':
      'नामांकित शिक्षार्थी: {learners}। संदेश पाने वाले अलग-अलग लोगों की संख्या: {people}।',
    'tliv.audienceLimit':
      'संदेश की सीमा {cap} लोग है। {people} में से {willTell} लोगों को संदेश जाएगा; बाकी को नहीं।',
    'tliv.cancelReason':
      'कक्षा क्यों रद्द की जा रही है? जो लोग इसकी प्रतीक्षा कर रहे थे वे यह कारण देखेंगे।',
    'tliv.cancelling': 'रद्द किया जा रहा है…',
    'tliv.cannotCancel':
      'यह कक्षा समाप्त हो गई है या पहले ही रद्द की जा चुकी है, इसलिए अब इसे रद्द नहीं किया जा सकता।',
    'tliv.cancelReceipt': 'भेजे गए संदेश: {notified}; अपेक्षित लोग: {people}।',
    'tliv.cancelLimit':
      '{cap} लोगों की संदेश सीमा पूरी हो गई। सीमा से अधिक लोगों को संदेश नहीं भेजा गया।',
    'tliv.addRecording': 'रिकॉर्डिंग जोड़ें',
    'tliv.replaceRecording': 'रिकॉर्डिंग बदलें',
    'tliv.removeRecording': 'रिकॉर्डिंग हटाएँ',
    'tliv.recordingWhere': 'रिकॉर्डिंग का पता',
    'tliv.recordingHelp':
      '{scheme} से शुरू होने वाला पता इस्तेमाल करें। यह लिंक किसे मिलेगा, यह मंच तय करता है; लेकिन रिकॉर्डिंग होस्ट कॉपी किए गए पते वाले किसी भी व्यक्ति को देखने दे सकता है।',
    'tliv.recordingAnnounce':
      'कक्षा को बताएँ कि रिकॉर्डिंग तैयार है। यह सूचना हर कक्षा के लिए अधिकतम एक बार भेजी जाती है।',
    'tliv.attachRecording': 'यह रिकॉर्डिंग जोड़ें',
    'tliv.removeWarning':
      'लिंक हटाने से कक्षा के पृष्ठ के ज़रिए देखना बंद हो जाएगा। कक्षा रहेगी और रिकॉर्डिंग होने का अभिलेख रखा जाएगा।',
    'tliv.removeReason': 'यह रिकॉर्डिंग क्यों हटाई जा रही है? कारण कक्षा के अभिलेख में रहेगा।',
    'tliv.removeIt': 'रिकॉर्डिंग हटाएँ',
    'tliv.recordingRemoved': 'रिकॉर्डिंग हटा दी गई। कक्षा और उसके होने का अभिलेख रहेगा।',
    'tliv.recordingAttached': 'रिकॉर्डिंग जोड़ दी गई।',
    'tliv.recordingReplaced': 'रिकॉर्डिंग बदल दी गई।',
    'tliv.recordingQuiet':
      'कोई संदेश नहीं भेजा गया। कोर्स का उपयोग करने का अधिकार रखने वाले लोग कक्षा के पृष्ठ पर रिकॉर्डिंग पा सकते हैं।',
    'tliv.eClock': 'चुने हुए समय क्षेत्र में सही तारीख और समय लिखें।',
    'tliv.eLength': 'एक से {max} मिनट तक की अवधि चुनें।',
    'tliv.eZone':
      'यह समय क्षेत्र पहचाना नहीं गया। वर्तनी जाँचें या किसी दूसरे क्षेत्र का नाम लिखें।',
    'tliv.eReason': '{min} से {max} अक्षरों के बीच कारण लिखें।',
    'tliv.eCancelled': 'रद्द की गई कक्षा में रिकॉर्डिंग नहीं जोड़ी जा सकती।',
    'tliv.eNotFinished': 'कक्षा समाप्त होने के बाद ही रिकॉर्डिंग जोड़ी जा सकती है।',
    'tliv.eUrl': 'ऐसा पता लिखें जो {scheme} से शुरू हो और {max} अक्षरों से अधिक लंबा न हो।',
    'tliv.eNoRecording': 'इस कक्षा में हटाने के लिए कोई रिकॉर्डिंग नहीं है।',
  },
  fr: {
    'tliv.lede':
      'Planifiez un cours en direct pour les apprenants inscrits à ce cours. Un hôte de salle doit être configuré avant qu’ils puissent entrer. Les apprenants ne sont jamais enregistrés. Après le cours, vous pouvez ajouter un enregistrement de vous-même.',
    'tliv.unread':
      'Les cours en direct de ce cours n’ont pas pu être lus pour le moment. Rien n’a changé. Rechargez la page.',
    'tliv.recordingsUnread':
      'La liste des cours qui ont un enregistrement n’a pas pu être lue. Les actions d’enregistrement sont masquées. Rechargez la page pour vérifier.',
    'tliv.settingsUnread':
      'La configuration de la salle n’a pas pu être vérifiée. Le cours peut toujours être planifié ; les apprenants ne pourront peut-être pas entrer tant que les réglages ne sont pas vérifiés.',
    'tliv.setupNote':
      'Les apprenants ne peuvent pas entrer tant que les cours en direct ne sont pas activés et qu’un hôte de salle n’est pas configuré.',
    'tliv.scheduleTitle': 'Planifier un cours en direct',
    'tliv.fDate': 'Date du cours',
    'tliv.fTime': 'Commence à',
    'tliv.fLength': 'Durée, en minutes',
    'tliv.fZone': 'Fuseau horaire de l’heure ci-dessus',
    'tliv.fDescription': 'Que va-t-on étudier ? Facultatif ; les apprenants peuvent le lire.',
    'tliv.clock':
      'Saisissez la date et l’heure telles qu’elles s’affichent dans ce fuseau. Une heure supprimée ou répétée lors du changement d’heure saisonnière ne peut pas être planifiée.',
    'tliv.roomNote':
      'La salle ouvre 15 minutes avant le début et ferme 30 minutes après la fin. Seules les personnes autorisées à suivre le cours peuvent entrer. Les apprenants ne sont jamais enregistrés.',
    'tliv.scheduleButton': 'Planifier ce cours',
    'tliv.scheduling': 'Planification…',
    'tliv.nScheduled': 'Le cours est planifié.',
    'tliv.zoneUnread':
      'Votre fuseau horaire enregistré n’a pas pu être lu ou reconnu. UTC a été rempli ; vérifiez-le avant de planifier.',
    'tliv.noneUpcoming': 'Aucun cours à venir.',
    'tliv.statusScheduled': 'Planifié',
    'tliv.statusLive': 'En cours maintenant',
    'tliv.statusEnded': 'Ce cours est terminé',
    'tliv.statusCancelled': 'Cours annulé',
    'tliv.cancelWarn':
      'L’annulation est irréversible. Vérifiez d’abord combien de personnes recevront un message, puis indiquez le motif que les apprenants liront.',
    'tliv.audienceLoading': 'Vérification des personnes à prévenir…',
    'tliv.audienceUnread':
      'Le nombre de personnes à prévenir n’a pas pu être lu. Rien n’a changé. Fermez ce formulaire et réessayez plus tard.',
    'tliv.audienceStats':
      'Apprenants inscrits : {learners}. Personnes distinctes qui recevront un message : {people}.',
    'tliv.audienceLimit':
      'La limite est de {cap} personnes. {willTell} personnes sur {people} recevront un message ; les autres n’en recevront pas.',
    'tliv.cancelReason':
      'Pourquoi le cours est-il annulé ? Les personnes qui l’attendaient verront ce motif.',
    'tliv.cancelling': 'Annulation…',
    'tliv.cannotCancel': 'Ce cours est terminé ou déjà annulé et ne peut donc plus être annulé.',
    'tliv.cancelReceipt': 'Messages envoyés : {notified} ; personnes attendues : {people}.',
    'tliv.cancelLimit':
      'La limite de {cap} personnes a été atteinte. Les personnes au-delà de cette limite n’ont pas reçu de message.',
    'tliv.addRecording': 'Ajouter un enregistrement',
    'tliv.replaceRecording': 'Remplacer l’enregistrement',
    'tliv.removeRecording': 'Supprimer l’enregistrement',
    'tliv.recordingWhere': 'Adresse de l’enregistrement',
    'tliv.recordingHelp':
      'Utilisez une adresse commençant par {scheme}. La plateforme contrôle qui reçoit ce lien, mais l’hébergeur de l’enregistrement peut autoriser toute personne ayant copié l’adresse à le regarder.',
    'tliv.recordingAnnounce':
      'Prévenez le cours lorsque l’enregistrement est prêt. Cette notification est envoyée au plus une fois par cours.',
    'tliv.attachRecording': 'Joindre cet enregistrement',
    'tliv.removeWarning':
      'Supprimer le lien empêche de regarder l’enregistrement depuis la page du cours. Le cours reste et la trace de l’existence d’un enregistrement est conservée.',
    'tliv.removeReason':
      'Pourquoi cet enregistrement est-il supprimé ? Le motif reste dans le dossier du cours.',
    'tliv.removeIt': 'Supprimer l’enregistrement',
    'tliv.recordingRemoved':
      'Enregistrement supprimé. Le cours et la trace de son existence sont conservés.',
    'tliv.recordingAttached': 'Enregistrement ajouté.',
    'tliv.recordingReplaced': 'Enregistrement remplacé.',
    'tliv.recordingQuiet':
      'Aucun message n’a été envoyé. Les personnes autorisées à suivre le cours peuvent trouver l’enregistrement sur sa page.',
    'tliv.eClock': 'Saisissez une date et une heure valides dans le fuseau choisi.',
    'tliv.eLength': 'Choisissez une durée de une à {max} minutes.',
    'tliv.eZone':
      'Ce fuseau horaire n’est pas reconnu. Vérifiez son orthographe ou saisissez un autre nom de fuseau.',
    'tliv.eReason': 'Indiquez un motif de {min} à {max} caractères.',
    'tliv.eCancelled': 'Un enregistrement ne peut pas être ajouté à un cours annulé.',
    'tliv.eNotFinished': 'Un enregistrement ne peut être ajouté qu’après la fin du cours.',
    'tliv.eUrl':
      'Saisissez une adresse commençant par {scheme} et ne dépassant pas {max} caractères.',
    'tliv.eNoRecording': 'Il n’y a aucun enregistrement à supprimer pour ce cours.',
  },
  es: {
    'tliv.lede':
      'Programa una clase en directo para quienes están inscritos en este curso. Debe configurarse una persona anfitriona de la sala antes de que puedan entrar. Nunca se graba a los estudiantes. Después de la clase, puedes añadir una grabación tuya.',
    'tliv.unread':
      'No se pudieron leer las clases en directo de este curso. No se cambió nada. Vuelve a cargar la página.',
    'tliv.recordingsUnread':
      'No se pudo leer la lista de las clases que tienen una grabación. Se ocultaron las acciones de grabación. Vuelve a cargar la página para comprobarlo.',
    'tliv.settingsUnread':
      'No se pudo comprobar la configuración de la sala. Aún puedes programar una clase; quizá el alumnado no pueda entrar hasta que se revisen los ajustes.',
    'tliv.setupNote':
      'El alumnado no puede entrar hasta que se activen las clases en directo y se configure una persona anfitriona para la sala.',
    'tliv.scheduleTitle': 'Programar una clase en directo',
    'tliv.fDate': 'Fecha',
    'tliv.fTime': 'Empieza a las',
    'tliv.fLength': 'Duración, en minutos',
    'tliv.fZone': 'Zona horaria de la hora indicada',
    'tliv.fDescription': '¿Qué se estudiará? Es opcional; el alumnado puede leerlo.',
    'tliv.clock':
      'Escribe la fecha y la hora tal como aparecen en el reloj de esta zona. No se puede programar una hora que desaparece o se repite al cambiar el horario estacional.',
    'tliv.roomNote':
      'La sala abre 15 minutos antes del inicio y cierra 30 minutos después del final. Solo pueden entrar quienes tengan acceso al curso. Nunca se graba al alumnado.',
    'tliv.scheduleButton': 'Programar esta clase',
    'tliv.scheduling': 'Programando…',
    'tliv.nScheduled': 'La clase está programada.',
    'tliv.zoneUnread':
      'No se pudo leer o reconocer la zona horaria guardada. Se rellenó UTC; compruébala antes de programar.',
    'tliv.noneUpcoming': 'No hay clases próximas.',
    'tliv.statusScheduled': 'Programada',
    'tliv.statusLive': 'En curso ahora',
    'tliv.statusEnded': 'Esta clase ha terminado',
    'tliv.statusCancelled': 'Clase cancelada',
    'tliv.cancelWarn':
      'La cancelación no se puede deshacer. Comprueba primero a cuántas personas se enviará un mensaje y luego escribe el motivo que leerá el alumnado.',
    'tliv.audienceLoading': 'Comprobando a quién se avisará…',
    'tliv.audienceUnread':
      'No se pudo leer a quién se avisará. No se cambió nada. Cierra este formulario e inténtalo más tarde.',
    'tliv.audienceStats':
      'Estudiantes inscritos: {learners}. Personas distintas que recibirán un mensaje: {people}.',
    'tliv.audienceLimit':
      'El límite es de {cap} personas. Se avisará a {willTell} de {people}; al resto no se le enviará un mensaje.',
    'tliv.cancelReason': '¿Por qué se cancela la clase? Quienes la esperaban verán este motivo.',
    'tliv.cancelling': 'Cancelando…',
    'tliv.cannotCancel': 'Esta clase ya terminó o se canceló, así que no se puede cancelar ahora.',
    'tliv.cancelReceipt': 'Mensajes enviados: {notified}; personas previstas: {people}.',
    'tliv.cancelLimit':
      'Se alcanzó el límite de {cap} personas. No se avisó a las personas que superaban el límite.',
    'tliv.addRecording': 'Añadir una grabación',
    'tliv.replaceRecording': 'Cambiar la grabación',
    'tliv.removeRecording': 'Quitar la grabación',
    'tliv.recordingWhere': 'Dirección de la grabación',
    'tliv.recordingHelp':
      'Usa una dirección que empiece por {scheme}. La plataforma controla quién recibe este enlace, pero el servicio de grabación podría permitir que lo vea cualquiera que haya copiado la dirección.',
    'tliv.recordingAnnounce':
      'Avisa a la clase cuando la grabación esté lista. Este aviso se envía como máximo una vez por clase.',
    'tliv.attachRecording': 'Adjuntar esta grabación',
    'tliv.removeWarning':
      'Al quitar el enlace, se deja de ver la grabación desde la página de la clase. La clase permanece y se conserva el registro de que hubo una grabación.',
    'tliv.removeReason':
      '¿Por qué se quita esta grabación? El motivo queda en el registro de la clase.',
    'tliv.removeIt': 'Quitar la grabación',
    'tliv.recordingRemoved':
      'Se quitó la grabación. La clase y el registro de su existencia permanecen.',
    'tliv.recordingAttached': 'Grabación adjuntada.',
    'tliv.recordingReplaced': 'Grabación reemplazada.',
    'tliv.recordingQuiet':
      'No se envió ningún mensaje. Quienes tienen acceso al curso pueden encontrar la grabación en la página de la clase.',
    'tliv.eClock': 'Escribe una fecha y una hora válidas en la zona horaria elegida.',
    'tliv.eLength': 'Elige una duración de uno a {max} minutos.',
    'tliv.eZone': 'No se reconoce esa zona horaria. Revisa cómo se escribe o introduce otra.',
    'tliv.eReason': 'Escribe un motivo de entre {min} y {max} caracteres.',
    'tliv.eCancelled': 'No se puede adjuntar una grabación a una clase cancelada.',
    'tliv.eNotFinished': 'Solo se puede adjuntar una grabación cuando la clase haya terminado.',
    'tliv.eUrl': 'Escribe una dirección que empiece por {scheme} y no supere {max} caracteres.',
    'tliv.eNoRecording': 'No hay ninguna grabación que quitar de esa clase.',
  },
  pt: {
    'tliv.lede':
      'Agende uma aula ao vivo para os alunos inscritos neste curso. É preciso configurar um anfitrião da sala antes que os alunos possam entrar. Os alunos nunca são gravados. Depois da aula, você pode adicionar uma gravação sua.',
    'tliv.unread':
      'Não foi possível ler as aulas ao vivo deste curso agora. Nada mudou. Recarregue a página.',
    'tliv.recordingsUnread':
      'Não foi possível ler a lista das aulas que têm gravação. As ações de gravação foram ocultadas. Recarregue a página para verificar.',
    'tliv.settingsUnread':
      'Não foi possível verificar a configuração da sala. Ainda é possível agendar uma aula; talvez os alunos não consigam entrar até que as configurações sejam verificadas.',
    'tliv.setupNote':
      'Os alunos não podem entrar até que as aulas ao vivo sejam ativadas e um anfitrião da sala seja configurado.',
    'tliv.scheduleTitle': 'Agendar uma aula ao vivo',
    'tliv.fDate': 'Data',
    'tliv.fTime': 'Começa às',
    'tliv.fLength': 'Duração, em minutos',
    'tliv.fZone': 'Fuso horário do horário acima',
    'tliv.fDescription': 'O que será estudado? Opcional; os alunos podem ler.',
    'tliv.clock':
      'Insira a data e a hora conforme aparecem no relógio deste fuso. Não é possível agendar uma hora que desaparece ou se repete na mudança do horário de verão.',
    'tliv.roomNote':
      'A sala abre 15 minutos antes do início e fecha 30 minutos depois do fim. Só pode entrar quem tem direito ao curso. Os alunos nunca são gravados.',
    'tliv.scheduleButton': 'Agendar esta aula',
    'tliv.scheduling': 'Agendando…',
    'tliv.nScheduled': 'A aula foi agendada.',
    'tliv.zoneUnread':
      'Não foi possível ler ou reconhecer o fuso horário salvo. UTC foi preenchido; confira antes de agendar.',
    'tliv.noneUpcoming': 'Não há aulas próximas.',
    'tliv.statusScheduled': 'Agendada',
    'tliv.statusLive': 'Em andamento agora',
    'tliv.statusEnded': 'Esta aula terminou',
    'tliv.statusCancelled': 'Aula cancelada',
    'tliv.cancelWarn':
      'O cancelamento não pode ser desfeito. Primeiro confira quantas pessoas receberão uma mensagem e depois escreva o motivo que os alunos vão ler.',
    'tliv.audienceLoading': 'Verificando quem será avisado…',
    'tliv.audienceUnread':
      'Não foi possível ler quem será avisado. Nada mudou. Feche este formulário e tente novamente mais tarde.',
    'tliv.audienceStats':
      'Alunos inscritos: {learners}. Pessoas distintas que receberão uma mensagem: {people}.',
    'tliv.audienceLimit':
      'O limite é de {cap} pessoas. {willTell} de {people} pessoas receberão uma mensagem; as demais não.',
    'tliv.cancelReason': 'Por que a aula está sendo cancelada? Quem a esperava verá esse motivo.',
    'tliv.cancelling': 'Cancelando…',
    'tliv.cannotCancel':
      'Esta aula terminou ou já foi cancelada, então não pode ser cancelada agora.',
    'tliv.cancelReceipt': 'Mensagens enviadas: {notified}; pessoas esperadas: {people}.',
    'tliv.cancelLimit':
      'O limite de {cap} pessoas foi atingido. As pessoas além do limite não receberam mensagem.',
    'tliv.addRecording': 'Adicionar gravação',
    'tliv.replaceRecording': 'Substituir gravação',
    'tliv.removeRecording': 'Remover gravação',
    'tliv.recordingWhere': 'Endereço da gravação',
    'tliv.recordingHelp':
      'Use um endereço que comece com {scheme}. A plataforma controla quem recebe este link, mas o serviço de gravação pode permitir que qualquer pessoa com uma cópia do endereço assista.',
    'tliv.recordingAnnounce':
      'Avise a turma quando a gravação estiver pronta. Este aviso é enviado no máximo uma vez por aula.',
    'tliv.attachRecording': 'Anexar esta gravação',
    'tliv.removeWarning':
      'Remover o link impede que a gravação seja vista pela página da aula. A aula continua, e o registro de que houve uma gravação é mantido.',
    'tliv.removeReason':
      'Por que esta gravação está sendo removida? O motivo permanece no registro da aula.',
    'tliv.removeIt': 'Remover a gravação',
    'tliv.recordingRemoved': 'Gravação removida. A aula e o registro de sua existência permanecem.',
    'tliv.recordingAttached': 'Gravação anexada.',
    'tliv.recordingReplaced': 'Gravação substituída.',
    'tliv.recordingQuiet':
      'Nenhuma mensagem foi enviada. Quem tem acesso ao curso pode encontrar a gravação na página da aula.',
    'tliv.eClock': 'Insira uma data e hora válidas no fuso horário escolhido.',
    'tliv.eLength': 'Escolha uma duração de um a {max} minutos.',
    'tliv.eZone':
      'Esse fuso horário não é reconhecido. Confira a grafia ou informe outro nome de região.',
    'tliv.eReason': 'Escreva um motivo entre {min} e {max} caracteres.',
    'tliv.eCancelled': 'Não é possível anexar uma gravação a uma aula cancelada.',
    'tliv.eNotFinished': 'A gravação só pode ser anexada depois que a aula terminar.',
    'tliv.eUrl': 'Insira um endereço que comece com {scheme} e tenha no máximo {max} caracteres.',
    'tliv.eNoRecording': 'Não há gravação nessa aula para remover.',
  },
  sw: {
    'tliv.lede':
      'Panga darasa la moja kwa moja kwa wanafunzi waliojiandikisha katika kozi hii. Mwenyeji wa chumba lazima awekwe kabla wanafunzi hawajaingia. Wanafunzi hawarekodiwi kamwe. Baada ya darasa, unaweza kuongeza rekodi yako mwenyewe.',
    'tliv.unread':
      'Darasa za moja kwa moja za kozi hii hazikuweza kusomwa sasa. Hakuna kilichobadilika. Pakia ukurasa tena.',
    'tliv.recordingsUnread':
      'Orodha ya madarasa yenye rekodi haikuweza kusomwa sasa. Vitendo vya rekodi vimefichwa. Pakia ukurasa tena ili uhakikishe.',
    'tliv.settingsUnread':
      'Mipangilio ya chumba haikuweza kukaguliwa sasa. Bado unaweza kupanga darasa; huenda wanafunzi wasiingie hadi mipangilio ikaguliwe.',
    'tliv.setupNote':
      'Wanafunzi hawawezi kuingia hadi madarasa ya moja kwa moja yawashwe na mwenyeji wa chumba awekwe.',
    'tliv.scheduleTitle': 'Panga darasa la moja kwa moja',
    'tliv.fDate': 'Tarehe',
    'tliv.fTime': 'Linaanza saa',
    'tliv.fLength': 'Muda, kwa dakika',
    'tliv.fZone': 'Saa za eneo la muda ulio juu',
    'tliv.fDescription': 'Mtasoma nini? Si lazima; wanafunzi wanaweza kusoma maelezo haya.',
    'tliv.clock':
      'Ingiza tarehe na saa kama zinavyoonekana kwenye saa ya eneo hili. Saa inayorukwa au kurudiwa wakati wa mabadiliko ya majira haiwezi kupangwa.',
    'tliv.roomNote':
      'Chumba hufunguliwa dakika 15 kabla ya kuanza na hufungwa dakika 30 baada ya mwisho. Ni watu wenye ruhusa ya kozi pekee wanaoweza kuingia. Wanafunzi hawarekodiwi kamwe.',
    'tliv.scheduleButton': 'Panga darasa hili',
    'tliv.scheduling': 'Inapangwa…',
    'tliv.nScheduled': 'Darasa limepangwa.',
    'tliv.zoneUnread':
      'Saa ya eneo uliyohifadhi haikuweza kusomwa au kutambuliwa. UTC imejazwa; ikague kabla ya kupanga.',
    'tliv.noneUpcoming': 'Hakuna madarasa yajayo.',
    'tliv.statusScheduled': 'Limepangwa',
    'tliv.statusLive': 'Linaendelea sasa',
    'tliv.statusEnded': 'Darasa hili limeisha',
    'tliv.statusCancelled': 'Darasa lililofutwa',
    'tliv.cancelWarn':
      'Kufuta hakuwezi kutenduliwa. Kwanza angalia watu wangapi watapokea ujumbe, kisha andika sababu ambayo wanafunzi watasoma.',
    'tliv.audienceLoading': 'Inakagua nani atajulishwa…',
    'tliv.audienceUnread':
      'Haikuweza kusomwa nani atajulishwa. Hakuna kilichobadilika. Funga fomu hii na ujaribu tena baadaye.',
    'tliv.audienceStats':
      'Wanafunzi waliojiandikisha: {learners}. Idadi ya watu tofauti watakaopokea ujumbe: {people}.',
    'tliv.audienceLimit':
      'Kikomo cha ujumbe ni watu {cap}. Watu {willTell} kati ya {people} watapata ujumbe; wengine hawatapokea.',
    'tliv.cancelReason':
      'Kwa nini darasa linafutwa? Watu waliokuwa wakilitarajia wataona sababu hii.',
    'tliv.cancelling': 'Inafuta…',
    'tliv.cannotCancel':
      'Darasa hili limeisha au tayari limefutwa, kwa hiyo haliwezi kufutwa sasa.',
    'tliv.cancelReceipt': 'Ujumbe uliotumwa: {notified}; watu waliotarajiwa: {people}.',
    'tliv.cancelLimit':
      'Kikomo cha watu {cap} kimefikiwa. Watu waliozidi kikomo hawakutumiwa ujumbe.',
    'tliv.addRecording': 'Ongeza rekodi',
    'tliv.replaceRecording': 'Badilisha rekodi',
    'tliv.removeRecording': 'Ondoa rekodi',
    'tliv.recordingWhere': 'Anwani ya rekodi',
    'tliv.recordingHelp':
      'Tumia anwani inayoanza na {scheme}. Jukwaa hudhibiti nani anayepokea kiungo hiki, lakini huduma ya rekodi inaweza kumruhusu mtu yeyote aliyenakili anwani kuitazama.',
    'tliv.recordingAnnounce':
      'Ijulishe darasa rekodi ikiwa tayari. Taarifa hii hutumwa mara moja tu kwa kila darasa.',
    'tliv.attachRecording': 'Ambatisha rekodi hii',
    'tliv.removeWarning':
      'Kuondoa kiungo kunazuia kutazama kupitia ukurasa wa darasa. Darasa hubaki, na kumbukumbu ya kwamba rekodi ilikuwepo huhifadhiwa.',
    'tliv.removeReason':
      'Kwa nini rekodi hii inaondolewa? Sababu itabaki katika kumbukumbu ya darasa.',
    'tliv.removeIt': 'Ondoa rekodi',
    'tliv.recordingRemoved': 'Rekodi imeondolewa. Darasa na kumbukumbu ya kuwepo kwake vimebaki.',
    'tliv.recordingAttached': 'Rekodi imeambatishwa.',
    'tliv.recordingReplaced': 'Rekodi imebadilishwa.',
    'tliv.recordingQuiet':
      'Hakuna ujumbe uliotumwa. Watu wenye ruhusa ya kutumia kozi wanaweza kupata rekodi kwenye ukurasa wa darasa.',
    'tliv.eClock': 'Ingiza tarehe na saa sahihi katika saa za eneo lililochaguliwa.',
    'tliv.eLength': 'Chagua muda wa dakika moja hadi {max}.',
    'tliv.eZone': 'Saa za eneo hilo hazitambuliki. Kagua tahajia au ingiza jina la eneo lingine.',
    'tliv.eReason': 'Andika sababu yenye herufi {min} hadi {max}.',
    'tliv.eCancelled': 'Rekodi haiwezi kuambatishwa kwenye darasa lililofutwa.',
    'tliv.eNotFinished': 'Rekodi inaweza kuambatishwa baada ya darasa kuisha tu.',
    'tliv.eUrl': 'Ingiza anwani inayoanza na {scheme} na isiyozidi herufi {max}.',
    'tliv.eNoRecording': 'Hakuna rekodi ya kuondoa kwenye darasa hili.',
  },
  af: {
    'tliv.lede':
      'Beplan ’n regstreekse klas vir leerders wat vir hierdie kursus ingeskryf is. ’n Kamerheer moet opgestel wees voordat leerders kan inkom. Leerders word nooit opgeneem nie. Ná die klas kan jy ’n opname van jouself byvoeg.',
    'tliv.unread':
      'Die regstreekse klasse vir hierdie kursus kon nie nou gelees word nie. Niks het verander nie. Laai die bladsy weer.',
    'tliv.recordingsUnread':
      'Die lys van klasse met ’n opname kon nie nou gelees word nie. Opname-aksies is versteek. Laai die bladsy weer om te kontroleer.',
    'tliv.settingsUnread':
      'Die kameropstelling kon nie nou nagegaan word nie. Jy kan steeds ’n klas beplan; leerders kan dalk nie inkom voordat die instellings nagegaan is nie.',
    'tliv.setupNote':
      'Leerders kan nie inkom voordat regstreekse klasse aangeskakel en ’n kamerheer opgestel is nie.',
    'tliv.scheduleTitle': 'Beplan ’n regstreekse klas',
    'tliv.fDate': 'Datum',
    'tliv.fTime': 'Begin om',
    'tliv.fLength': 'Duur, in minute',
    'tliv.fZone': 'Tydsone vir die tyd hier bo',
    'tliv.fDescription': 'Wat sal behandel word? Opsioneel; leerders kan dit lees.',
    'tliv.clock':
      'Voer die datum en tyd in soos dit op hierdie tydsone se horlosie verskyn. ’n Tyd wat met die seisoenale klokverandering oorgeslaan of herhaal word, kan nie beplan word nie.',
    'tliv.roomNote':
      'Die kamer maak 15 minute voor die begin oop en sluit 30 minute ná die einde. Net mense wat toegang tot die kursus het, kan inkom. Leerders word nooit opgeneem nie.',
    'tliv.scheduleButton': 'Beplan hierdie klas',
    'tliv.scheduling': 'Beplan tans…',
    'tliv.nScheduled': 'Die klas is beplan.',
    'tliv.zoneUnread':
      'Jou gestoorde tydsone kon nie gelees of herken word nie. UTC is ingevul; kontroleer dit voordat jy beplan.',
    'tliv.noneUpcoming': 'Geen komende klasse nie.',
    'tliv.statusScheduled': 'Beplan',
    'tliv.statusLive': 'Nou aan die gang',
    'tliv.statusEnded': 'Hierdie klas is klaar',
    'tliv.statusCancelled': 'Gekanselleerde klas',
    'tliv.cancelWarn':
      'Kansellasie kan nie ongedaan gemaak word nie. Kyk eers hoeveel mense ’n boodskap sal ontvang en skryf dan die rede wat leerders sal lees.',
    'tliv.audienceLoading': 'Kontroleer wie ingelig sal word…',
    'tliv.audienceUnread':
      'Dit kon nie gelees word wie ingelig sal word nie. Niks het verander nie. Maak hierdie vorm toe en probeer later weer.',
    'tliv.audienceStats':
      'Ingeskrewe leerders: {learners}. Afsonderlike mense wat ’n boodskap ontvang: {people}.',
    'tliv.audienceLimit':
      'Die boodskaplimiet is {cap} mense. {willTell} van {people} mense sal ’n boodskap kry; die res nie.',
    'tliv.cancelReason':
      'Waarom word die klas gekanselleer? Mense wat dit verwag het, sal hierdie rede sien.',
    'tliv.cancelling': 'Kanselleer tans…',
    'tliv.cannotCancel':
      'Hierdie klas is klaar of reeds gekanselleer en kan dus nie nou gekanselleer word nie.',
    'tliv.cancelReceipt': 'Boodskappe gestuur: {notified}; mense wat dit verwag het: {people}.',
    'tliv.cancelLimit':
      'Die limiet van {cap} mense is bereik. Mense bo die limiet het nie ’n boodskap ontvang nie.',
    'tliv.addRecording': 'Voeg ’n opname by',
    'tliv.replaceRecording': 'Vervang die opname',
    'tliv.removeRecording': 'Verwyder die opname',
    'tliv.recordingWhere': 'Opnameadres',
    'tliv.recordingHelp':
      'Gebruik ’n adres wat met {scheme} begin. Die platform beheer wie hierdie skakel ontvang, maar die opnamegasheer kan enigiemand met ’n gekopieerde adres toelaat om daarna te kyk.',
    'tliv.recordingAnnounce':
      'Laat die klas weet wanneer die opname gereed is. Hierdie kennisgewing word hoogstens een keer per klas gestuur.',
    'tliv.attachRecording': 'Heg hierdie opname aan',
    'tliv.removeWarning':
      'As die skakel verwyder word, kan mense nie meer deur die klasblad daarna kyk nie. Die klas bly bestaan en die rekord dat ’n opname bestaan het, word behou.',
    'tliv.removeReason': 'Waarom word hierdie opname verwyder? Die rede bly by die klasrekord.',
    'tliv.removeIt': 'Verwyder die opname',
    'tliv.recordingRemoved': 'Opname verwyder. Die klas en die rekord dat dit bestaan het, bly.',
    'tliv.recordingAttached': 'Opname aangeheg.',
    'tliv.recordingReplaced': 'Opname vervang.',
    'tliv.recordingQuiet':
      'Geen boodskap is gestuur nie. Mense met toegang tot die kursus kan die opname op die klasblad vind.',
    'tliv.eClock': 'Voer ’n geldige datum en tyd in die gekose tydsone in.',
    'tliv.eLength': 'Kies ’n klasduur van een tot {max} minute.',
    'tliv.eZone':
      'Hierdie tydsone word nie herken nie. Kontroleer die spelling of voer ’n ander sone se naam in.',
    'tliv.eReason': 'Gee ’n rede van {min} tot {max} karakters.',
    'tliv.eCancelled': '’n Opname kan nie aan ’n gekanselleerde klas geheg word nie.',
    'tliv.eNotFinished': '’n Opname kan eers geheg word nadat die klas geëindig het.',
    'tliv.eUrl': 'Voer ’n adres in wat met {scheme} begin en hoogstens {max} karakters lank is.',
    'tliv.eNoRecording': 'Daar is geen opname op hierdie klas om te verwyder nie.',
  },
  'zh-hans': {
    'tliv.lede': '为本课程已报名的学习者安排一堂直播课。学习者进入前必须先配置房间主持人。学习者绝不会被录制。课后，你可以添加自己的录制内容。',
    'tliv.unread': '暂时无法读取本课程的直播课。没有任何更改。请重新加载页面。',
    'tliv.recordingsUnread': '无法读取哪些课程已有录制。录制操作已隐藏。请重新加载页面检查。',
    'tliv.settingsUnread': '暂时无法检查房间设置。仍可安排课程；设置检查前，学习者可能无法进入。',
    'tliv.setupNote': '启用直播课并配置房间主持人之前，学习者无法进入。',
    'tliv.scheduleTitle': '安排直播课',
    'tliv.fDate': '日期',
    'tliv.fTime': '开始时间',
    'tliv.fLength': '时长，分钟',
    'tliv.fZone': '上述时间所在的时区',
    'tliv.fDescription': '这堂课将学习什么？可选；学习者可以阅读。',
    'tliv.clock': '请按此时区时钟显示的日期和时间填写。夏令时变化时跳过或重复的时间无法安排。',
    'tliv.roomNote': '房间在开始前15分钟开放，在结束后30分钟关闭。只有有权使用本课程的人可以进入。学习者绝不会被录制。',
    'tliv.scheduleButton': '安排这堂课',
    'tliv.scheduling': '正在安排…',
    'tliv.nScheduled': '课程已安排。',
    'tliv.zoneUnread': '无法读取或识别已保存的时区。已填入UTC；安排前请检查。',
    'tliv.noneUpcoming': '没有即将开始的课程。',
    'tliv.statusScheduled': '已安排',
    'tliv.statusLive': '正在进行',
    'tliv.statusEnded': '这堂课已结束',
    'tliv.statusCancelled': '已取消的课程',
    'tliv.cancelWarn': '取消无法撤回。请先查看会有多少人收到消息，再写下学习者会看到的原因。',
    'tliv.audienceLoading': '正在检查会通知哪些人…',
    'tliv.audienceUnread': '无法读取会通知哪些人。没有任何更改。请关闭表单，稍后再试。',
    'tliv.audienceStats': '已报名的学习者：{learners}。会收到消息的不同人员数：{people}。',
    'tliv.audienceLimit': '消息上限为{cap}人。{people}人中有{willTell}人会收到消息，其余人不会收到。',
    'tliv.cancelReason': '为什么要取消这堂课？原本期待上课的人会看到这个原因。',
    'tliv.cancelling': '正在取消…',
    'tliv.cannotCancel': '这堂课已结束或已经取消，现在无法再次取消。',
    'tliv.cancelReceipt': '已发送消息：{notified}；原本期待上课的人数：{people}。',
    'tliv.cancelLimit': '已达到{cap}人的消息上限。超过上限的人不会收到消息。',
    'tliv.addRecording': '添加录制',
    'tliv.replaceRecording': '替换录制',
    'tliv.removeRecording': '移除录制',
    'tliv.recordingWhere': '录制地址',
    'tliv.recordingHelp': '请使用以{scheme}开头的地址。平台会控制谁收到此链接，但录制服务可能允许任何复制了地址的人观看。',
    'tliv.recordingAnnounce': '录制准备好后通知班级。每堂课最多发送一次此通知。',
    'tliv.attachRecording': '附加此录制',
    'tliv.removeWarning': '移除此链接后，无法再通过课程页面观看。课程仍会保留，录制曾经存在的记录也会保留。',
    'tliv.removeReason': '为什么要移除这段录制？原因会保留在课程记录中。',
    'tliv.removeIt': '移除录制',
    'tliv.recordingRemoved': '录制已移除。课程和录制曾经存在的记录仍会保留。',
    'tliv.recordingAttached': '录制已附加。',
    'tliv.recordingReplaced': '录制已替换。',
    'tliv.recordingQuiet': '没有发送消息。有权使用本课程的人可以在课程页面找到录制。',
    'tliv.eClock': '请在所选时区输入有效的日期和时间。',
    'tliv.eLength': '选择一到{max}分钟的课程时长。',
    'tliv.eZone': '无法识别此时区。请检查拼写或输入其他时区名称。',
    'tliv.eReason': '请输入{min}到{max}个字符的原因。',
    'tliv.eCancelled': '已取消的课程不能附加录制。',
    'tliv.eNotFinished': '课程结束后才能附加录制。',
    'tliv.eUrl': '请输入以{scheme}开头且不超过{max}个字符的地址。',
    'tliv.eNoRecording': '这堂课没有可移除的录制。',
  },
  'zh-hant': {
    'tliv.lede': '為本課程已報名的學習者安排一堂直播課。學習者進入前必須先設定房間主持人。學習者絕不會被錄製。課後，你可以新增自己的錄製內容。',
    'tliv.unread': '暫時無法讀取本課程的直播課。沒有任何變更。請重新載入頁面。',
    'tliv.recordingsUnread': '無法讀取哪些課程已有錄製。錄製操作已隱藏。請重新載入頁面檢查。',
    'tliv.settingsUnread': '暫時無法檢查房間設定。仍可安排課程；設定檢查前，學習者可能無法進入。',
    'tliv.setupNote': '啟用直播課並設定房間主持人之前，學習者無法進入。',
    'tliv.scheduleTitle': '安排直播課',
    'tliv.fDate': '日期',
    'tliv.fTime': '開始時間',
    'tliv.fLength': '時長，分鐘',
    'tliv.fZone': '上述時間所在的時區',
    'tliv.fDescription': '這堂課會學什麼？選填；學習者可以閱讀。',
    'tliv.clock': '請依照此時區時鐘顯示的日期和時間填寫。夏令時間變更時跳過或重複的時間無法安排。',
    'tliv.roomNote': '房間在開始前15分鐘開放，在結束後30分鐘關閉。只有有權使用本課程的人可以進入。學習者絕不會被錄製。',
    'tliv.scheduleButton': '安排這堂課',
    'tliv.scheduling': '正在安排…',
    'tliv.nScheduled': '課程已安排。',
    'tliv.zoneUnread': '無法讀取或辨識已儲存的時區。已填入UTC；安排前請檢查。',
    'tliv.noneUpcoming': '沒有即將開始的課程。',
    'tliv.statusScheduled': '已安排',
    'tliv.statusLive': '正在進行',
    'tliv.statusEnded': '這堂課已結束',
    'tliv.statusCancelled': '已取消的課程',
    'tliv.cancelWarn': '取消無法撤回。請先查看會有多少人收到訊息，再寫下學習者會看到的原因。',
    'tliv.audienceLoading': '正在檢查會通知哪些人…',
    'tliv.audienceUnread': '無法讀取會通知哪些人。沒有任何變更。請關閉表單，稍後再試。',
    'tliv.audienceStats': '已報名的學習者：{learners}。會收到訊息的不同人數：{people}。',
    'tliv.audienceLimit': '訊息上限為{cap}人。{people}人中有{willTell}人會收到訊息，其餘的人不會收到。',
    'tliv.cancelReason': '為什麼要取消這堂課？原本期待上課的人會看到這個原因。',
    'tliv.cancelling': '正在取消…',
    'tliv.cannotCancel': '這堂課已結束或已經取消，現在無法再次取消。',
    'tliv.cancelReceipt': '已傳送訊息：{notified}；原本期待上課的人數：{people}。',
    'tliv.cancelLimit': '已達到{cap}人的訊息上限。超過上限的人不會收到訊息。',
    'tliv.addRecording': '新增錄製',
    'tliv.replaceRecording': '替換錄製',
    'tliv.removeRecording': '移除錄製',
    'tliv.recordingWhere': '錄製地址',
    'tliv.recordingHelp': '請使用以{scheme}開頭的地址。平台會控制誰收到此連結，但錄製服務可能允許任何複製地址的人觀看。',
    'tliv.recordingAnnounce': '錄製準備好後通知班級。每堂課最多傳送一次此通知。',
    'tliv.attachRecording': '附加此錄製',
    'tliv.removeWarning': '移除此連結後，無法再透過課程頁面觀看。課程仍會保留，錄製曾經存在的紀錄也會保留。',
    'tliv.removeReason': '為什麼要移除這段錄製？原因會保留在課程紀錄中。',
    'tliv.removeIt': '移除錄製',
    'tliv.recordingRemoved': '錄製已移除。課程和錄製曾經存在的紀錄仍會保留。',
    'tliv.recordingAttached': '錄製已附加。',
    'tliv.recordingReplaced': '錄製已替換。',
    'tliv.recordingQuiet': '沒有傳送訊息。有權使用本課程的人可以在課程頁面找到錄製。',
    'tliv.eClock': '請在所選時區輸入有效的日期和時間。',
    'tliv.eLength': '選擇一到{max}分鐘的課程時長。',
    'tliv.eZone': '無法辨識此時區。請檢查拼寫或輸入其他時區名稱。',
    'tliv.eReason': '請輸入{min}到{max}個字元的原因。',
    'tliv.eCancelled': '已取消的課程不能附加錄製。',
    'tliv.eNotFinished': '課程結束後才能附加錄製。',
    'tliv.eUrl': '請輸入以{scheme}開頭且不超過{max}個字元的地址。',
    'tliv.eNoRecording': '這堂課沒有可移除的錄製。',
  },
  vi: {
    'tliv.lede':
      'Lên lịch một buổi học trực tiếp cho học viên đã đăng ký khóa học này. Phải thiết lập người chủ trì phòng trước khi học viên có thể vào. Học viên không bao giờ bị ghi hình. Sau buổi học, bạn có thể thêm bản ghi của chính mình.',
    'tliv.unread':
      'Hiện không thể đọc các buổi học trực tiếp của khóa học này. Không có gì thay đổi. Tải lại trang.',
    'tliv.recordingsUnread':
      'Hiện không thể đọc danh sách buổi học có bản ghi. Các thao tác bản ghi đã bị ẩn. Tải lại trang để kiểm tra.',
    'tliv.settingsUnread':
      'Hiện không thể kiểm tra thiết lập phòng. Bạn vẫn có thể lên lịch; học viên có thể chưa vào được cho đến khi kiểm tra xong các cài đặt.',
    'tliv.setupNote':
      'Học viên chưa thể vào cho đến khi bật lớp trực tiếp và thiết lập người chủ trì phòng.',
    'tliv.scheduleTitle': 'Lên lịch buổi học trực tiếp',
    'tliv.fDate': 'Ngày',
    'tliv.fTime': 'Bắt đầu lúc',
    'tliv.fLength': 'Thời lượng, tính bằng phút',
    'tliv.fZone': 'Múi giờ của thời điểm ở trên',
    'tliv.fDescription': 'Buổi học sẽ có nội dung gì? Không bắt buộc; học viên có thể đọc.',
    'tliv.clock':
      'Nhập ngày giờ theo đồng hồ của múi giờ này. Không thể lên lịch vào giờ bị bỏ qua hoặc lặp lại khi đổi giờ mùa hè.',
    'tliv.roomNote':
      'Phòng mở trước giờ bắt đầu 15 phút và đóng sau khi kết thúc 30 phút. Chỉ người có quyền truy cập khóa học mới được vào. Học viên không bao giờ bị ghi hình.',
    'tliv.scheduleButton': 'Lên lịch buổi học này',
    'tliv.scheduling': 'Đang lên lịch…',
    'tliv.nScheduled': 'Buổi học đã được lên lịch.',
    'tliv.zoneUnread':
      'Không thể đọc hoặc nhận biết múi giờ đã lưu. Đã điền UTC; hãy kiểm tra trước khi lên lịch.',
    'tliv.noneUpcoming': 'Chưa có buổi học sắp tới.',
    'tliv.statusScheduled': 'Đã lên lịch',
    'tliv.statusLive': 'Đang diễn ra',
    'tliv.statusEnded': 'Buổi học này đã kết thúc',
    'tliv.statusCancelled': 'Buổi học đã hủy',
    'tliv.cancelWarn':
      'Không thể hoàn tác việc hủy. Trước tiên hãy xem có bao nhiêu người sẽ nhận tin nhắn, rồi nhập lý do học viên sẽ đọc.',
    'tliv.audienceLoading': 'Đang kiểm tra sẽ báo cho những ai…',
    'tliv.audienceUnread':
      'Không thể đọc danh sách người sẽ được báo. Không có gì thay đổi. Đóng biểu mẫu và thử lại sau.',
    'tliv.audienceStats':
      'Học viên đã đăng ký: {learners}. Số người riêng biệt sẽ nhận tin nhắn: {people}.',
    'tliv.audienceLimit':
      'Giới hạn tin nhắn là {cap} người. {willTell} trong số {people} người sẽ nhận tin; những người còn lại sẽ không nhận.',
    'tliv.cancelReason': 'Vì sao buổi học bị hủy? Những người đang mong chờ sẽ thấy lý do này.',
    'tliv.cancelling': 'Đang hủy…',
    'tliv.cannotCancel': 'Buổi học này đã kết thúc hoặc đã bị hủy, nên hiện không thể hủy nữa.',
    'tliv.cancelReceipt': 'Tin nhắn đã gửi: {notified}; số người dự kiến: {people}.',
    'tliv.cancelLimit':
      'Đã đạt giới hạn {cap} người. Những người vượt quá giới hạn không được nhắn tin.',
    'tliv.addRecording': 'Thêm bản ghi',
    'tliv.replaceRecording': 'Thay bản ghi',
    'tliv.removeRecording': 'Gỡ bản ghi',
    'tliv.recordingWhere': 'Địa chỉ bản ghi',
    'tliv.recordingHelp':
      'Dùng địa chỉ bắt đầu bằng {scheme}. Nền tảng kiểm soát ai nhận liên kết này, nhưng dịch vụ lưu bản ghi có thể cho phép bất kỳ ai sao chép địa chỉ xem nội dung.',
    'tliv.recordingAnnounce':
      'Báo cho lớp biết khi bản ghi đã sẵn sàng. Thông báo này được gửi tối đa một lần cho mỗi buổi học.',
    'tliv.attachRecording': 'Đính kèm bản ghi này',
    'tliv.removeWarning':
      'Gỡ liên kết sẽ ngừng xem qua trang lớp học. Buổi học vẫn còn và hồ sơ cho biết từng có bản ghi vẫn được giữ.',
    'tliv.removeReason': 'Vì sao gỡ bản ghi này? Lý do vẫn nằm trong hồ sơ buổi học.',
    'tliv.removeIt': 'Gỡ bản ghi',
    'tliv.recordingRemoved': 'Đã gỡ bản ghi. Buổi học và hồ sơ về việc từng có bản ghi vẫn còn.',
    'tliv.recordingAttached': 'Đã đính kèm bản ghi.',
    'tliv.recordingReplaced': 'Đã thay bản ghi.',
    'tliv.recordingQuiet':
      'Không gửi tin nhắn nào. Người có quyền truy cập khóa học có thể tìm bản ghi trên trang lớp học.',
    'tliv.eClock': 'Nhập ngày giờ hợp lệ trong múi giờ đã chọn.',
    'tliv.eLength': 'Chọn thời lượng từ một đến {max} phút.',
    'tliv.eZone':
      'Không nhận biết được múi giờ này. Hãy kiểm tra cách viết hoặc nhập tên múi giờ khác.',
    'tliv.eReason': 'Nhập lý do dài từ {min} đến {max} ký tự.',
    'tliv.eCancelled': 'Không thể đính kèm bản ghi vào buổi học đã hủy.',
    'tliv.eNotFinished': 'Chỉ có thể đính kèm bản ghi sau khi buổi học kết thúc.',
    'tliv.eUrl': 'Nhập địa chỉ bắt đầu bằng {scheme} và không dài quá {max} ký tự.',
    'tliv.eNoRecording': 'Không có bản ghi nào trong buổi học đó để gỡ.',
  },
  th: {
    'tliv.lede':
      'ตั้งเวลาชั้นเรียนสดสำหรับผู้เรียนที่ลงทะเบียนในหลักสูตรนี้ ต้องตั้งค่าโฮสต์ห้องก่อนผู้เรียนจึงจะเข้าได้ ผู้เรียนจะไม่ถูกบันทึกภาพหรือเสียง หลังชั้นเรียน คุณเพิ่มบันทึกของตนเองได้',
    'tliv.unread':
      'ตอนนี้อ่านชั้นเรียนสดของหลักสูตรนี้ไม่ได้ ไม่มีอะไรเปลี่ยนแปลง โหลดหน้าอีกครั้ง',
    'tliv.recordingsUnread':
      'ตอนนี้อ่านรายการชั้นเรียนที่มีบันทึกไม่ได้ ซ่อนการจัดการบันทึกแล้ว โหลดหน้าอีกครั้งเพื่อตรวจสอบ',
    'tliv.settingsUnread':
      'ตอนนี้ตรวจสอบการตั้งค่าห้องไม่ได้ ยังตั้งเวลาชั้นเรียนได้ ผู้เรียนอาจเข้าไม่ได้จนกว่าจะตรวจสอบการตั้งค่า',
    'tliv.setupNote': 'ผู้เรียนเข้าไม่ได้จนกว่าจะเปิดชั้นเรียนสดและตั้งค่าโฮสต์ห้อง',
    'tliv.scheduleTitle': 'ตั้งเวลาชั้นเรียนสด',
    'tliv.fDate': 'วันที่',
    'tliv.fTime': 'เริ่มเวลา',
    'tliv.fLength': 'ระยะเวลาเป็นนาที',
    'tliv.fZone': 'เขตเวลาของเวลาข้างต้น',
    'tliv.fDescription': 'จะเรียนเรื่องอะไร ไม่บังคับ ผู้เรียนอ่านได้',
    'tliv.clock':
      'กรอกวันที่และเวลาตามนาฬิกาของเขตเวลานี้ เวลาที่หายไปหรือเกิดซ้ำเมื่อเปลี่ยนเวลาออมแสงจะตั้งเวลาไม่ได้',
    'tliv.roomNote':
      'ห้องเปิดก่อนเริ่ม 15 นาทีและปิดหลังจบ 30 นาที เฉพาะผู้ที่มีสิทธิ์ใช้หลักสูตรนี้เท่านั้นที่เข้าได้ ผู้เรียนจะไม่ถูกบันทึกภาพหรือเสียง',
    'tliv.scheduleButton': 'ตั้งเวลาชั้นเรียนนี้',
    'tliv.scheduling': 'กำลังตั้งเวลา…',
    'tliv.nScheduled': 'ตั้งเวลาชั้นเรียนแล้ว',
    'tliv.zoneUnread':
      'อ่านหรือรู้จักเขตเวลาที่บันทึกไว้ไม่ได้ กรอก UTC ให้แล้ว โปรดตรวจสอบก่อนตั้งเวลา',
    'tliv.noneUpcoming': 'ไม่มีชั้นเรียนที่กำลังจะมาถึง',
    'tliv.statusScheduled': 'ตั้งเวลาแล้ว',
    'tliv.statusLive': 'กำลังดำเนินอยู่',
    'tliv.statusEnded': 'ชั้นเรียนนี้จบแล้ว',
    'tliv.statusCancelled': 'ชั้นเรียนที่ยกเลิก',
    'tliv.cancelWarn':
      'ยกเลิกแล้วกลับคืนไม่ได้ โปรดตรวจก่อนว่าจะส่งข้อความถึงกี่คน แล้วเขียนเหตุผลที่ผู้เรียนจะได้อ่าน',
    'tliv.audienceLoading': 'กำลังตรวจสอบว่าจะบอกใครบ้าง…',
    'tliv.audienceUnread':
      'อ่านไม่ได้ว่าจะบอกใครบ้าง ไม่มีอะไรเปลี่ยนแปลง ปิดแบบฟอร์มแล้วลองอีกครั้งภายหลัง',
    'tliv.audienceStats':
      'ผู้เรียนที่ลงทะเบียน: {learners} จำนวนคนที่ไม่ซ้ำกันซึ่งจะได้รับข้อความ: {people}',
    'tliv.audienceLimit':
      'จำกัดข้อความไว้ {cap} คน จะส่งข้อความถึง {willTell} จาก {people} คน ส่วนที่เหลือจะไม่ได้รับข้อความ',
    'tliv.cancelReason': 'ทำไมจึงยกเลิกชั้นเรียน ผู้ที่ตั้งตารอจะเห็นเหตุผลนี้',
    'tliv.cancelling': 'กำลังยกเลิก…',
    'tliv.cannotCancel': 'ชั้นเรียนนี้จบแล้วหรือถูกยกเลิกไปแล้ว จึงยกเลิกอีกไม่ได้',
    'tliv.cancelReceipt': 'ส่งข้อความแล้ว {notified} ราย คนที่คาดไว้ {people} ราย',
    'tliv.cancelLimit': 'ถึงขีดจำกัดข้อความ {cap} คนแล้ว ผู้ที่เกินขีดจำกัดจะไม่ได้รับข้อความ',
    'tliv.addRecording': 'เพิ่มบันทึก',
    'tliv.replaceRecording': 'แทนที่บันทึก',
    'tliv.removeRecording': 'นำบันทึกออก',
    'tliv.recordingWhere': 'ที่อยู่บันทึก',
    'tliv.recordingHelp':
      'ใช้ที่อยู่ที่ขึ้นต้นด้วย {scheme} แพลตฟอร์มควบคุมว่าใครจะได้รับลิงก์นี้ แต่ผู้ให้บริการบันทึกอาจอนุญาตให้ทุกคนที่คัดลอกที่อยู่ดูได้',
    'tliv.recordingAnnounce':
      'แจ้งชั้นเรียนเมื่อบันทึกพร้อมแล้ว การแจ้งนี้ส่งได้ไม่เกินหนึ่งครั้งต่อชั้นเรียน',
    'tliv.attachRecording': 'แนบบันทึกนี้',
    'tliv.removeWarning':
      'เมื่อนำลิงก์ออก ผู้เรียนจะดูผ่านหน้าชั้นเรียนไม่ได้ ชั้นเรียนยังคงอยู่และเก็บประวัติว่ามีบันทึกไว้',
    'tliv.removeReason': 'ทำไมนำบันทึกนี้ออก เหตุผลจะอยู่ในประวัติของชั้นเรียน',
    'tliv.removeIt': 'นำบันทึกออก',
    'tliv.recordingRemoved': 'นำบันทึกออกแล้ว ชั้นเรียนและประวัติว่ามีบันทึกยังคงอยู่',
    'tliv.recordingAttached': 'แนบบันทึกแล้ว',
    'tliv.recordingReplaced': 'แทนที่บันทึกแล้ว',
    'tliv.recordingQuiet':
      'ไม่ได้ส่งข้อความ ผู้ที่มีสิทธิ์ใช้หลักสูตรค้นหาบันทึกได้ที่หน้าชั้นเรียน',
    'tliv.eClock': 'กรอกวันที่และเวลาให้ถูกต้องในเขตเวลาที่เลือก',
    'tliv.eLength': 'เลือกระยะเวลาตั้งแต่หนึ่งถึง {max} นาที',
    'tliv.eZone': 'ไม่รู้จักเขตเวลานี้ ตรวจการสะกดหรือกรอกชื่อเขตเวลาอื่น',
    'tliv.eReason': 'เขียนเหตุผลยาว {min} ถึง {max} ตัวอักษร',
    'tliv.eCancelled': 'แนบบันทึกกับชั้นเรียนที่ยกเลิกแล้วไม่ได้',
    'tliv.eNotFinished': 'แนบบันทึกได้หลังชั้นเรียนจบเท่านั้น',
    'tliv.eUrl': 'กรอกที่อยู่ที่ขึ้นต้นด้วย {scheme} และยาวไม่เกิน {max} ตัวอักษร',
    'tliv.eNoRecording': 'ไม่มีบันทึกในชั้นเรียนนั้นให้นำออก',
  },
  fil: {
    'tliv.lede':
      'Mag-iskedyul ng live na klase para sa mga mag-aaral na naka-enrol sa kursong ito. Kailangang i-set up ang host ng silid bago makapasok ang mga mag-aaral. Hindi kailanman nire-record ang mga mag-aaral. Pagkatapos ng klase, maaari kang magdagdag ng sarili mong recording.',
    'tliv.unread':
      'Hindi mabasa ngayon ang mga live na klase ng kursong ito. Walang nabago. I-load muli ang pahina.',
    'tliv.recordingsUnread':
      'Hindi mabasa ngayon ang listahan ng mga klaseng may recording. Nakatago ang mga pagkilos sa recording. I-load muli ang pahina para tingnan.',
    'tliv.settingsUnread':
      'Hindi masuri ngayon ang setup ng silid. Maaari pa ring mag-iskedyul; maaaring hindi makapasok ang mga mag-aaral hangga\'t hindi nasusuri ang mga setting.',
    'tliv.setupNote':
      'Hindi makakapasok ang mga mag-aaral hangga\'t hindi naka-on ang live na klase at naka-set up ang host ng silid.',
    'tliv.scheduleTitle': 'Mag-iskedyul ng live na klase',
    'tliv.fDate': 'Petsa',
    'tliv.fTime': 'Magsisimula ng',
    'tliv.fLength': 'Tagal, sa minuto',
    'tliv.fZone': 'Time zone para sa oras sa itaas',
    'tliv.fDescription': 'Ano ang tatalakayin? Opsyonal; mababasa ito ng mga mag-aaral.',
    'tliv.clock':
      'Ilagay ang petsa at oras ayon sa orasan ng time zone na ito. Hindi maiiskedyul ang oras na nilaktawan o inulit sa pagbabago ng daylight saving.',
    'tliv.roomNote':
      'Bubukas ang silid 15 minuto bago magsimula at magsasara 30 minuto pagkatapos ng pagtatapos. Makakapasok lamang ang mga may karapatan sa kurso. Hindi kailanman nire-record ang mga mag-aaral.',
    'tliv.scheduleButton': 'I-iskedyul ang klaseng ito',
    'tliv.scheduling': 'Iniiskedyul…',
    'tliv.nScheduled': 'Naka-iskedyul na ang klase.',
    'tliv.zoneUnread':
      'Hindi mabasa o makilala ang naka-save mong time zone. Nilagyan ng UTC; tingnan ito bago mag-iskedyul.',
    'tliv.noneUpcoming': 'Wala pang paparating na klase.',
    'tliv.statusScheduled': 'Naka-iskedyul',
    'tliv.statusLive': 'Kasalukuyang nagpapatuloy',
    'tliv.statusEnded': 'Tapos na ang klaseng ito',
    'tliv.statusCancelled': 'Kinanselang klase',
    'tliv.cancelWarn':
      'Hindi na maibabalik ang pagkansela. Tingnan muna kung ilang tao ang makakatanggap ng mensahe, saka isulat ang dahilang mababasa ng mga mag-aaral.',
    'tliv.audienceLoading': 'Sinusuri kung sino ang sasabihan…',
    'tliv.audienceUnread':
      'Hindi mabasa kung sino ang sasabihan. Walang nabago. Isara ang form at subukan ulit mamaya.',
    'tliv.audienceStats':
      'Mga naka-enrol na mag-aaral: {learners}. Bilang ng magkakaibang taong makakatanggap ng mensahe: {people}.',
    'tliv.audienceLimit':
      'Ang limitasyon sa mensahe ay {cap} tao. {willTell} sa {people} tao ang makakatanggap; hindi makakatanggap ang iba.',
    'tliv.cancelReason':
      'Bakit kinakansela ang klase? Makikita ng mga taong umaasa rito ang dahilang ito.',
    'tliv.cancelling': 'Kinakansela…',
    'tliv.cannotCancel':
      'Tapos na o nakansela na ang klaseng ito kaya hindi na ito makakansela ngayon.',
    'tliv.cancelReceipt': 'Mga mensaheng naipadala: {notified}; mga taong inaasahan: {people}.',
    'tliv.cancelLimit':
      'Naabot na ang limitasyon na {cap} tao. Hindi nasabihan ang mga taong lampas sa limitasyon.',
    'tliv.addRecording': 'Magdagdag ng recording',
    'tliv.replaceRecording': 'Palitan ang recording',
    'tliv.removeRecording': 'Alisin ang recording',
    'tliv.recordingWhere': 'Address ng recording',
    'tliv.recordingHelp':
      'Gumamit ng address na nagsisimula sa {scheme}. Kinokontrol ng platform kung sino ang makakatanggap ng link na ito, pero maaaring payagan ng host ng recording na panoorin ito ng sinumang may kopya ng address.',
    'tliv.recordingAnnounce':
      'Sabihan ang klase kapag handa na ang recording. Isang beses lang maaaring ipadala ang paalalang ito sa bawat klase.',
    'tliv.attachRecording': 'Ilakip ang recording na ito',
    'tliv.removeWarning':
      'Kapag inalis ang link, hindi na mapapanood sa pahina ng klase. Mananatili ang klase at ang tala na nagkaroon ito ng recording.',
    'tliv.removeReason':
      'Bakit inaalis ang recording na ito? Mananatili ang dahilan sa tala ng klase.',
    'tliv.removeIt': 'Alisin ang recording',
    'tliv.recordingRemoved':
      'Inalis na ang recording. Mananatili ang klase at ang tala ng pagkakaroon nito.',
    'tliv.recordingAttached': 'Nailakip na ang recording.',
    'tliv.recordingReplaced': 'Napaltan na ang recording.',
    'tliv.recordingQuiet':
      'Walang ipinadalang mensahe. Mahahanap ng mga may access sa kurso ang recording sa pahina ng klase.',
    'tliv.eClock': 'Maglagay ng wastong petsa at oras sa piniling time zone.',
    'tliv.eLength': 'Pumili ng tagal mula isa hanggang {max} minuto.',
    'tliv.eZone':
      'Hindi kinikilala ang time zone na iyon. Suriin ang baybay o maglagay ng ibang pangalan ng zone.',
    'tliv.eReason': 'Magbigay ng dahilang may {min} hanggang {max} na character.',
    'tliv.eCancelled': 'Hindi maaaring maglakip ng recording sa kinanselang klase.',
    'tliv.eNotFinished': 'Maaari lamang maglakip ng recording pagkatapos ng klase.',
    'tliv.eUrl':
      'Maglagay ng address na nagsisimula sa {scheme} at hindi lalampas sa {max} character.',
    'tliv.eNoRecording': 'Walang recording sa klaseng iyon na aalisin.',
  },
  uz: {
    'tliv.lede':
      'Bu kursga yozilgan oʻquvchilar uchun jonli darsni rejalashtiring. Oʻquvchilar kira olishidan oldin xona mezboni sozlangan boʻlishi kerak. Oʻquvchilar hech qachon yozib olinmaydi. Darsdan soʻng oʻzingizning yozuvingizni qoʻshishingiz mumkin.',
    'tliv.unread':
      'Bu kursning jonli darslarini hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tliv.recordingsUnread':
      'Qaysi darslarda yozuv borligi haqidagi roʻyxat hozir oʻqilmadi. Yozuv amallari yashirildi. Tekshirish uchun sahifani qayta yuklang.',
    'tliv.settingsUnread':
      'Xona sozlamalarini hozir tekshirib boʻlmadi. Darsni rejalashtirish mumkin; sozlamalar tekshirilmaguncha oʻquvchilar kira olmasligi mumkin.',
    'tliv.setupNote':
      'Jonli darslar yoqilmaguncha va xona mezboni sozlanmaguncha oʻquvchilar kira olmaydi.',
    'tliv.scheduleTitle': 'Jonli darsni rejalashtirish',
    'tliv.fDate': 'Sana',
    'tliv.fTime': 'Boshlanish vaqti',
    'tliv.fLength': 'Davomiyligi, daqiqada',
    'tliv.fZone': 'Yuqoridagi vaqtning vaqt mintaqasi',
    'tliv.fDescription': 'Darsda nima oʻrganiladi? Ixtiyoriy; oʻquvchilar oʻqishi mumkin.',
    'tliv.clock':
      'Sana va vaqtni shu vaqt mintaqasi soatida qanday koʻrinsa, shunday kiriting. Yozgi vaqt oʻzgarganda oʻtkazib yuboriladigan yoki takrorlanadigan vaqtni rejalashtirib boʻlmaydi.',
    'tliv.roomNote':
      'Xona boshlanishidan 15 daqiqa oldin ochiladi va tugashidan 30 daqiqa keyin yopiladi. Faqat kursdan foydalanish huquqi bor odamlar kira oladi. Oʻquvchilar hech qachon yozib olinmaydi.',
    'tliv.scheduleButton': 'Bu darsni rejalashtirish',
    'tliv.scheduling': 'Rejalashtirilmoqda…',
    'tliv.nScheduled': 'Dars rejalashtirildi.',
    'tliv.zoneUnread':
      'Saqlangan vaqt mintaqangiz oʻqilmadi yoki tanilmadi. UTC toʻldirildi; rejalashtirishdan oldin tekshiring.',
    'tliv.noneUpcoming': 'Hozircha yaqinlashayotgan darslar yoʻq.',
    'tliv.statusScheduled': 'Rejalashtirilgan',
    'tliv.statusLive': 'Hozir davom etmoqda',
    'tliv.statusEnded': 'Bu dars tugadi',
    'tliv.statusCancelled': 'Bekor qilingan dars',
    'tliv.cancelWarn':
      'Bekor qilishni qaytarib boʻlmaydi. Avval necha kishiga xabar borishini tekshiring, keyin oʻquvchilar oʻqiydigan sababni yozing.',
    'tliv.audienceLoading': 'Kimlarga xabar berilishi tekshirilmoqda…',
    'tliv.audienceUnread':
      'Kimlarga xabar berilishini oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Shaklni yoping va keyinroq yana urinib koʻring.',
    'tliv.audienceStats':
      'Roʻyxatdan oʻtgan oʻquvchilar: {learners}. Xabar oladigan alohida odamlar soni: {people}.',
    'tliv.audienceLimit':
      'Xabar chegarasi {cap} kishi. {people} kishidan {willTell} kishiga xabar boradi; qolganlarga bormaydi.',
    'tliv.cancelReason': 'Dars nima uchun bekor qilinmoqda? Uni kutgan odamlar bu sababni koʻradi.',
    'tliv.cancelling': 'Bekor qilinmoqda…',
    'tliv.cannotCancel':
      'Bu dars tugagan yoki allaqachon bekor qilingan, shuning uchun endi bekor qilib boʻlmaydi.',
    'tliv.cancelReceipt': 'Yuborilgan xabarlar: {notified}; kutilgan odamlar: {people}.',
    'tliv.cancelLimit':
      '{cap} kishilik xabar chegarasiga yetildi. Chegaradan ortiq odamlarga xabar yuborilmadi.',
    'tliv.addRecording': 'Yozuv qoʻshish',
    'tliv.replaceRecording': 'Yozuvni almashtirish',
    'tliv.removeRecording': 'Yozuvni olib tashlash',
    'tliv.recordingWhere': 'Yozuv manzili',
    'tliv.recordingHelp':
      '{scheme} bilan boshlanadigan manzildan foydalaning. Bu havolani kim olishini platforma nazorat qiladi, ammo yozuv xizmati manzilni nusxalagan har kimga koʻrishga ruxsat berishi mumkin.',
    'tliv.recordingAnnounce':
      'Yozuv tayyor boʻlganda sinfga xabar bering. Bu bildirishnoma har bir dars uchun koʻpi bilan bir marta yuboriladi.',
    'tliv.attachRecording': 'Bu yozuvni biriktirish',
    'tliv.removeWarning':
      'Havolani olib tashlash dars sahifasi orqali koʻrishni toʻxtatadi. Dars qoladi va yozuv boʻlgani haqidagi qayd saqlanadi.',
    'tliv.removeReason': 'Bu yozuv nima uchun olib tashlanmoqda? Sabab dars qaydida qoladi.',
    'tliv.removeIt': 'Yozuvni olib tashlash',
    'tliv.recordingRemoved': 'Yozuv olib tashlandi. Dars va uning qaydi qoladi.',
    'tliv.recordingAttached': 'Yozuv biriktirildi.',
    'tliv.recordingReplaced': 'Yozuv almashtirildi.',
    'tliv.recordingQuiet':
      'Xabar yuborilmadi. Kursdan foydalanish huquqi bor odamlar yozuvni dars sahifasidan topishi mumkin.',
    'tliv.eClock': 'Tanlangan vaqt mintaqasida toʻgʻri sana va vaqt kiriting.',
    'tliv.eLength': 'Bir daqiqadan {max} daqiqagacha davomiylikni tanlang.',
    'tliv.eZone':
      'Bu vaqt mintaqasi tanilmadi. Yozilishini tekshiring yoki boshqa mintaqa nomini kiriting.',
    'tliv.eReason': '{min} dan {max} tagacha belgidan iborat sabab yozing.',
    'tliv.eCancelled': 'Bekor qilingan darsga yozuv biriktirib boʻlmaydi.',
    'tliv.eNotFinished': 'Yozuvni faqat dars tugagandan keyin biriktirish mumkin.',
    'tliv.eUrl': '{scheme} bilan boshlanadigan va {max} belgidan oshmaydigan manzil kiriting.',
    'tliv.eNoRecording': 'Bu darsda olib tashlash uchun yozuv yoʻq.',
  },
  kk: {
    'tliv.lede':
      'Осы курсқа тіркелген оқушыларға тікелей сабақ жоспарлаңыз. Оқушылар кіре алуы үшін бөлме жүргізушісі алдын ала бапталуы керек. Оқушылар ешқашан жазылмайды. Сабақтан кейін өзіңіздің жазбаңызды қоса аласыз.',
    'tliv.unread':
      'Бұл курстың тікелей сабақтарын қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tliv.recordingsUnread':
      'Қай сабақтарда жазба бар екені қазір оқылмады. Жазба әрекеттері жасырылды. Тексеру үшін бетті қайта жүктеңіз.',
    'tliv.settingsUnread':
      'Бөлме баптауларын қазір тексеру мүмкін болмады. Сабақты жоспарлауға болады; баптаулар тексерілгенше оқушылар кіре алмауы мүмкін.',
    'tliv.setupNote':
      'Тікелей сабақтар қосылып, бөлме жүргізушісі бапталмайынша оқушылар кіре алмайды.',
    'tliv.scheduleTitle': 'Тікелей сабақты жоспарлау',
    'tliv.fDate': 'Күні',
    'tliv.fTime': 'Басталу уақыты',
    'tliv.fLength': 'Ұзақтығы, минутпен',
    'tliv.fZone': 'Жоғарыдағы уақыттың уақыт белдеуі',
    'tliv.fDescription': 'Сабақта не оқытылады? Міндетті емес; оқушылар оқи алады.',
    'tliv.clock':
      'Күн мен уақытты осы уақыт белдеуінің сағаты көрсеткендей енгізіңіз. Жазғы уақыт өзгергенде өткізіліп кететін немесе қайталанатын уақытты жоспарлау мүмкін емес.',
    'tliv.roomNote':
      'Бөлме басталудан 15 минут бұрын ашылып, аяқталғаннан 30 минут кейін жабылады. Тек курсқа кіруге құқығы бар адамдар кіре алады. Оқушылар ешқашан жазылмайды.',
    'tliv.scheduleButton': 'Осы сабақты жоспарлау',
    'tliv.scheduling': 'Жоспарлануда…',
    'tliv.nScheduled': 'Сабақ жоспарланды.',
    'tliv.zoneUnread':
      'Сақталған уақыт белдеуі оқылмады немесе танылмады. UTC толтырылды; жоспарламас бұрын тексеріңіз.',
    'tliv.noneUpcoming': 'Әзірге алдағы сабақтар жоқ.',
    'tliv.statusScheduled': 'Жоспарланған',
    'tliv.statusLive': 'Қазір өтіп жатыр',
    'tliv.statusEnded': 'Бұл сабақ аяқталды',
    'tliv.statusCancelled': 'Бас тартылған сабақ',
    'tliv.cancelWarn':
      'Бас тартуды қайтару мүмкін емес. Алдымен қанша адамға хабарлама жіберілетінін тексеріп, оқушылар оқитын себепті жазыңыз.',
    'tliv.audienceLoading': 'Кімге хабарланатыны тексерілуде…',
    'tliv.audienceUnread':
      'Кімге хабарланатынын оқу мүмкін болмады. Ештеңе өзгерген жоқ. Пішінді жауып, кейінірек қайталап көріңіз.',
    'tliv.audienceStats':
      'Тіркелген оқушылар: {learners}. Хабарлама алатын бөлек адамдар саны: {people}.',
    'tliv.audienceLimit':
      'Хабарлама шегі — {cap} адам. {people} адамның {willTell} адамы хабарлама алады; қалғандары алмайды.',
    'tliv.cancelReason': 'Сабақ неге тоқтатылып жатыр? Оны күткен адамдар осы себепті көреді.',
    'tliv.cancelling': 'Бас тартылуда…',
    'tliv.cannotCancel':
      'Бұл сабақ аяқталған немесе әлдеқашан тоқтатылған, сондықтан оны енді тоқтату мүмкін емес.',
    'tliv.cancelReceipt': 'Жіберілген хабарламалар: {notified}; күтілген адамдар: {people}.',
    'tliv.cancelLimit':
      '{cap} адамдық хабарлама шегіне жетті. Шектен асқан адамдарға хабарлама жіберілмеді.',
    'tliv.addRecording': 'Жазба қосу',
    'tliv.replaceRecording': 'Жазбаны ауыстыру',
    'tliv.removeRecording': 'Жазбаны алып тастау',
    'tliv.recordingWhere': 'Жазба мекенжайы',
    'tliv.recordingHelp':
      '{scheme} таңбасынан басталатын мекенжайды пайдаланыңыз. Бұл сілтемені кім алатынын платформа басқарады, бірақ жазба қызметі мекенжайды көшірген кез келген адамға көруге рұқсат етуі мүмкін.',
    'tliv.recordingAnnounce':
      'Жазба дайын болғанда сыныпқа хабарлаңыз. Бұл хабарландыру әр сабаққа ең көбі бір рет жіберіледі.',
    'tliv.attachRecording': 'Осы жазбаны тіркеу',
    'tliv.removeWarning':
      'Сілтемені алып тастау сабақ бетінен көруді тоқтатады. Сабақ қалады және жазбаның болғаны туралы жазба сақталады.',
    'tliv.removeReason': 'Бұл жазба неге алынып тасталады? Себебі сабақ жазбасында сақталады.',
    'tliv.removeIt': 'Жазбаны алып тастау',
    'tliv.recordingRemoved': 'Жазба алынды. Сабақ пен оның болғаны туралы жазба қалады.',
    'tliv.recordingAttached': 'Жазба тіркелді.',
    'tliv.recordingReplaced': 'Жазба ауыстырылды.',
    'tliv.recordingQuiet':
      'Хабарлама жіберілмеді. Курсты пайдалануға құқығы бар адамдар жазбаны сабақ бетінен таба алады.',
    'tliv.eClock': 'Таңдалған уақыт белдеуінде дұрыс күн мен уақытты енгізіңіз.',
    'tliv.eLength': 'Бірден {max} минутқа дейінгі ұзақтықты таңдаңыз.',
    'tliv.eZone':
      'Бұл уақыт белдеуі танылмады. Жазылуын тексеріңіз немесе басқа белдеу атауын енгізіңіз.',
    'tliv.eReason': '{min} пен {max} таңбаның арасындағы себепті жазыңыз.',
    'tliv.eCancelled': 'Бас тартылған сабаққа жазба тіркеуге болмайды.',
    'tliv.eNotFinished': 'Жазбаны сабақ аяқталғаннан кейін ғана тіркеуге болады.',
    'tliv.eUrl': '{scheme} таңбасынан басталатын және {max} таңбадан аспайтын мекенжай енгізіңіз.',
    'tliv.eNoRecording': 'Бұл сабақта алып тастайтын жазба жоқ.',
  },
  az: {
    'tliv.lede':
      'Bu kursa yazılmış şagirdlər üçün canlı dərs planlaşdırın. Şagirdlər daxil olmamışdan əvvəl otaq aparıcısı qurulmalıdır. Şagirdlər heç vaxt qeydə alınmır. Dərsdən sonra öz yazınızı əlavə edə bilərsiniz.',
    'tliv.unread':
      'Bu kursun canlı dərslərini indi oxumaq mümkün olmadı. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tliv.recordingsUnread':
      'Hansı dərslərdə yazı olduğu siyahısı indi oxunmadı. Yazı əməliyyatları gizlədildi. Yoxlamaq üçün səhifəni yenidən yükləyin.',
    'tliv.settingsUnread':
      'Otaq quraşdırması indi yoxlanıla bilmədi. Dərsi planlaşdırmaq hələ mümkündür; parametrlər yoxlanana qədər şagirdlər daxil ola bilməyə bilər.',
    'tliv.setupNote':
      'Canlı dərslər aktiv edilməyənə və otaq aparıcısı qurulmayana qədər şagirdlər daxil ola bilməz.',
    'tliv.scheduleTitle': 'Canlı dərs planlaşdırın',
    'tliv.fDate': 'Tarix',
    'tliv.fTime': 'Başlama vaxtı',
    'tliv.fLength': 'Müddət, dəqiqə ilə',
    'tliv.fZone': 'Yuxarıdakı vaxtın saat qurşağı',
    'tliv.fDescription': 'Dərsdə nə öyrəniləcək? İstəyə bağlıdır; şagirdlər oxuya bilər.',
    'tliv.clock':
      'Tarix və vaxtı bu saat qurşağının saatında göründüyü kimi daxil edin. Yay vaxtı dəyişərkən atlanan və ya təkrarlanan vaxt planlaşdırıla bilməz.',
    'tliv.roomNote':
      'Otaq başlamazdan 15 dəqiqə əvvəl açılır və bitəndən 30 dəqiqə sonra bağlanır. Yalnız kursa giriş hüququ olanlar daxil ola bilər. Şagirdlər heç vaxt qeydə alınmır.',
    'tliv.scheduleButton': 'Bu dərsi planlaşdırın',
    'tliv.scheduling': 'Planlaşdırılır…',
    'tliv.nScheduled': 'Dərs planlaşdırıldı.',
    'tliv.zoneUnread':
      'Saxlanmış saat qurşağınız oxunmadı və ya tanınmadı. UTC dolduruldu; planlaşdırmazdan əvvəl yoxlayın.',
    'tliv.noneUpcoming': 'Qarşıdan gələn dərs yoxdur.',
    'tliv.statusScheduled': 'Planlaşdırılıb',
    'tliv.statusLive': 'Hazırda davam edir',
    'tliv.statusEnded': 'Bu dərs başa çatıb',
    'tliv.statusCancelled': 'Ləğv edilmiş dərs',
    'tliv.cancelWarn':
      'Ləğvi geri qaytarmaq mümkün deyil. Əvvəlcə neçə nəfərə mesaj gedəcəyini yoxlayın, sonra şagirdlərin oxuyacağı səbəbi yazın.',
    'tliv.audienceLoading': 'Kimə xəbər veriləcəyi yoxlanılır…',
    'tliv.audienceUnread':
      'Kimə xəbər veriləcəyi oxunmadı. Heç nə dəyişmədi. Formanı bağlayıb sonra yenidən yoxlayın.',
    'tliv.audienceStats':
      'Yazılmış şagirdlər: {learners}. Mesaj alacaq ayrı-ayrı şəxslərin sayı: {people}.',
    'tliv.audienceLimit':
      'Mesaj həddi {cap} nəfərdir. {people} nəfərdən {willTell} nəfərə mesaj göndəriləcək; qalanlara göndərilməyəcək.',
    'tliv.cancelReason': 'Dərs niyə ləğv edilir? Onu gözləyənlər bu səbəbi görəcək.',
    'tliv.cancelling': 'Ləğv edilir…',
    'tliv.cannotCancel': 'Bu dərs bitib və ya artıq ləğv edilib, ona görə indi ləğv edilə bilməz.',
    'tliv.cancelReceipt': 'Göndərilən mesajlar: {notified}; gözlənilən şəxslər: {people}.',
    'tliv.cancelLimit': '{cap} nəfərlik mesaj həddinə çatılıb. Həddi aşanlara mesaj göndərilməyib.',
    'tliv.addRecording': 'Yazı əlavə edin',
    'tliv.replaceRecording': 'Yazını dəyişdirin',
    'tliv.removeRecording': 'Yazını silin',
    'tliv.recordingWhere': 'Yazı ünvanı',
    'tliv.recordingHelp':
      '{scheme} ilə başlayan ünvan istifadə edin. Bu keçidi kimin alacağına platforma nəzarət edir, amma yazı xidməti ünvanı köçürən hər kəsə baxmağa icazə verə bilər.',
    'tliv.recordingAnnounce':
      'Yazı hazır olanda sinfə xəbər verin. Bu bildiriş hər dərs üçün ən çox bir dəfə göndərilir.',
    'tliv.attachRecording': 'Bu yazını əlavə edin',
    'tliv.removeWarning':
      'Keçidin silinməsi dərs səhifəsindən baxmağı dayandırır. Dərs qalır və yazının mövcud olması barədə qeyd saxlanılır.',
    'tliv.removeReason': 'Bu yazı niyə silinir? Səbəb dərs qeydində qalır.',
    'tliv.removeIt': 'Yazını silin',
    'tliv.recordingRemoved': 'Yazı silindi. Dərs və onun mövcudluğu barədə qeyd qalır.',
    'tliv.recordingAttached': 'Yazı əlavə edildi.',
    'tliv.recordingReplaced': 'Yazı dəyişdirildi.',
    'tliv.recordingQuiet':
      'Heç bir mesaj göndərilmədi. Kursdan istifadə hüququ olanlar yazını dərs səhifəsində tapa bilər.',
    'tliv.eClock': 'Seçilmiş saat qurşağında düzgün tarix və vaxt daxil edin.',
    'tliv.eLength': 'Bir dəqiqədən {max} dəqiqəyədək müddət seçin.',
    'tliv.eZone': 'Bu saat qurşağı tanınmır. Yazılışını yoxlayın və ya başqa zona adı daxil edin.',
    'tliv.eReason': '{min} ilə {max} simvol arasında səbəb yazın.',
    'tliv.eCancelled': 'Ləğv edilmiş dərsə yazı əlavə etmək olmaz.',
    'tliv.eNotFinished': 'Yazı yalnız dərs bitdikdən sonra əlavə edilə bilər.',
    'tliv.eUrl': '{scheme} ilə başlayan və {max} simvoldan uzun olmayan ünvan daxil edin.',
    'tliv.eNoRecording': 'Bu dərsdə silmək üçün yazı yoxdur.',
  },
  tg: {
    'tliv.lede':
      'Барои донишомӯзони дар ин курс сабтиномшуда дарси мустақимро ба нақша гиред. Пеш аз даромадани донишомӯзон мизбони ҳуҷра бояд танзим шавад. Донишомӯзон ҳеҷ гоҳ сабт карда намешаванд. Пас аз дарс метавонед сабти худро илова кунед.',
    'tliv.unread':
      'Дарсҳои мустақими ин курс ҳоло хонда нашуданд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tliv.recordingsUnread':
      'Рӯйхати дарсҳое, ки сабт доранд, ҳоло хонда нашуд. Амалҳои сабт пинҳон шуданд. Барои санҷиш саҳифаро аз нав бор кунед.',
    'tliv.settingsUnread':
      'Танзимоти ҳуҷра ҳоло санҷида нашуд. Ҳанӯз дарсро ба нақша гирифтан мумкин аст; то санҷидани танзимот донишомӯзон шояд даромада натавонанд.',
    'tliv.setupNote':
      'Донишомӯзон то фаъол кардани дарсҳои мустақим ва танзим шудани мизбони ҳуҷра даромада наметавонанд.',
    'tliv.scheduleTitle': 'Дарси мустақимро ба нақша гиред',
    'tliv.fDate': 'Сана',
    'tliv.fTime': 'Вақти оғоз',
    'tliv.fLength': 'Давомнокӣ, бо дақиқа',
    'tliv.fZone': 'Минтақаи вақти соати боло',
    'tliv.fDescription':
      'Дарс дар бораи чӣ мешавад? Ихтиёрӣ аст; донишомӯзон онро хонда метавонанд.',
    'tliv.clock':
      'Сана ва вақтро тавре ворид кунед, ки соати ин минтақа нишон медиҳад. Вақте ки дар тағйири вақти тобистона гузаронда ё такрор мешавад, онро ба нақша гирифтан мумкин нест.',
    'tliv.roomNote':
      'Ҳуҷра 15 дақиқа пеш аз оғоз кушода ва 30 дақиқа пас аз анҷом баста мешавад. Танҳо шахсони дорои ҳаққи истифодаи курс даромада метавонанд. Донишомӯзон ҳеҷ гоҳ сабт карда намешаванд.',
    'tliv.scheduleButton': 'Ин дарсро ба нақша гиред',
    'tliv.scheduling': 'Ба нақша гирифта мешавад…',
    'tliv.nScheduled': 'Дарс ба нақша гирифта шуд.',
    'tliv.zoneUnread':
      'Минтақаи вақти захирашуда хонда ё шинохта нашуд. UTC пур карда шуд; пеш аз ба нақша гирифтан онро санҷед.',
    'tliv.noneUpcoming': 'Дарси наздик нест.',
    'tliv.statusScheduled': 'Ба нақша гирифта шудааст',
    'tliv.statusLive': 'Ҳоло идома дорад',
    'tliv.statusEnded': 'Ин дарс анҷом ёфт',
    'tliv.statusCancelled': 'Дарси бекоршуда',
    'tliv.cancelWarn':
      'Бекоркунӣ баргардонда намешавад. Аввал санҷед, ки ба чанд нафар паём мерасад, сипас сабаберо нависед, ки донишомӯзон мехонанд.',
    'tliv.audienceLoading': 'Санҷида мешавад, ки ба кӣ хабар дода мешавад…',
    'tliv.audienceUnread':
      'Хонда нашуд, ки ба кӣ хабар дода мешавад. Чизе тағйир наёфт. Ин шаклро пӯшед ва дертар дубора кӯшиш кунед.',
    'tliv.audienceStats':
      'Донишомӯзони сабтиномшуда: {learners}. Шумораи одамони алоҳидае, ки паём мегиранд: {people}.',
    'tliv.audienceLimit':
      'Ҳадди паём {cap} нафар аст. Аз {people} нафар ба {willTell} нафар паём мерасад; ба боқимонда намерасад.',
    'tliv.cancelReason':
      'Чаро дарс бекор мешавад? Онҳое, ки интизори он буданд, ин сабабро мебинанд.',
    'tliv.cancelling': 'Бекор мешавад…',
    'tliv.cannotCancel':
      'Ин дарс анҷом ёфтааст ё аллакай бекор шудааст, бинобар ин ҳоло онро бекор кардан мумкин нест.',
    'tliv.cancelReceipt': 'Паёмҳои фиристодашуда: {notified}; одамони интизор: {people}.',
    'tliv.cancelLimit':
      'Ҳадди {cap}-нафарии паём иҷро шуд. Ба одамони аз ҳад зиёд паём фиристода нашуд.',
    'tliv.addRecording': 'Илова кардани сабт',
    'tliv.replaceRecording': 'Иваз кардани сабт',
    'tliv.removeRecording': 'Гирифтани сабт',
    'tliv.recordingWhere': 'Суроғаи сабт',
    'tliv.recordingHelp':
      'Суроғаеро истифода баред, ки бо {scheme} оғоз мешавад. Платформа назорат мекунад, ки ин пайванд ба кӣ мерасад, аммо мизбони сабт метавонад ба ҳар касе, ки суроғаро нусха кардааст, иҷозати тамошо диҳад.',
    'tliv.recordingAnnounce':
      'Вақте сабт омода шуд, ба гурӯҳ хабар диҳед. Ин огоҳӣ барои ҳар дарс бештар аз як бор фиристода намешавад.',
    'tliv.attachRecording': 'Ин сабтро зам кунед',
    'tliv.removeWarning':
      'Гирифтани пайванд тамошоро аз саҳифаи дарс бозмедорад. Дарс мемонад ва сабти мавҷудияти сабт нигоҳ дошта мешавад.',
    'tliv.removeReason': 'Чаро ин сабт гирифта мешавад? Сабаб дар қайди дарс мемонад.',
    'tliv.removeIt': 'Сабтро гиред',
    'tliv.recordingRemoved': 'Сабт гирифта шуд. Дарс ва қайди мавҷудияти он мемонанд.',
    'tliv.recordingAttached': 'Сабт зам карда шуд.',
    'tliv.recordingReplaced': 'Сабт иваз карда шуд.',
    'tliv.recordingQuiet':
      'Паём фиристода нашуд. Одамони дорои ҳаққи истифодаи курс сабтро дар саҳифаи дарс меёбанд.',
    'tliv.eClock': 'Дар минтақаи вақти интихобшуда сана ва вақти дурустро ворид кунед.',
    'tliv.eLength': 'Давомнокии аз як то {max} дақиқаро интихоб кунед.',
    'tliv.eZone':
      'Ин минтақаи вақт шинохта нашуд. Имлоро санҷед ё номи минтақаи дигарро ворид кунед.',
    'tliv.eReason': 'Сабаби аз {min} то {max} аломатро нависед.',
    'tliv.eCancelled': 'Ба дарси бекоршуда сабт зам кардан мумкин нест.',
    'tliv.eNotFinished': 'Сабтро танҳо пас аз анҷоми дарс зам кардан мумкин аст.',
    'tliv.eUrl': 'Суроғаеро ворид кунед, ки бо {scheme} оғоз шуда, аз {max} аломат зиёд набошад.',
    'tliv.eNoRecording': 'Дар ин дарс сабте барои гирифтан нест.',
  },
  ky: {
    'tliv.lede':
      'Бул курска катталган окуучулар үчүн түз сабакты пландаңыз. Окуучулар кире электе бөлмөнүн ээси жөндөлүшү керек. Окуучулар эч качан жазылбайт. Сабактан кийин өзүңүздүн жазууңузду кошо аласыз.',
    'tliv.unread':
      'Бул курстун түз сабактарын азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tliv.recordingsUnread':
      'Жазуусу бар сабактардын тизмеси азыр окулган жок. Жазууга байланыштуу аракеттер жашырылды. Текшерүү үчүн баракты кайра жүктөңүз.',
    'tliv.settingsUnread':
      'Бөлмөнүн жөндөөлөрүн азыр текшерүү мүмкүн болгон жок. Сабакты пландаса болот; жөндөөлөр текшерилгенче окуучулар кире албай калышы мүмкүн.',
    'tliv.setupNote': 'Түз сабактар күйгүзүлүп, бөлмөнүн ээси жөндөлмөйүнчө окуучулар кире албайт.',
    'tliv.scheduleTitle': 'Түз сабакты пландаңыз',
    'tliv.fDate': 'Күнү',
    'tliv.fTime': 'Башталуу убактысы',
    'tliv.fLength': 'Узактыгы, мүнөт менен',
    'tliv.fZone': 'Жогорудагы убакыттын убакыт алкагы',
    'tliv.fDescription': 'Сабакта эмне өтүлөт? Милдеттүү эмес; окуучулар окуй алышат.',
    'tliv.clock':
      'Күн менен убакытты ушул убакыт алкагынын сааты көрсөткөндөй киргизиңиз. Жайкы убакыт өзгөргөндө өткөрүлүп кеткен же кайталанган убакытты пландаштырууга болбойт.',
    'tliv.roomNote':
      'Бөлмө башталышка 15 мүнөт калганда ачылып, аяктагандан 30 мүнөт кийин жабылат. Курска кирүүгө укугу бар адамдар гана кире алат. Окуучулар эч качан жазылбайт.',
    'tliv.scheduleButton': 'Бул сабакты пландаңыз',
    'tliv.scheduling': 'Пландаштырылууда…',
    'tliv.nScheduled': 'Сабак пландаштырылды.',
    'tliv.zoneUnread':
      'Сакталган убакыт алкагы окулган жок же таанылган жок. UTC толтурулду; пландаардан мурун текшериңиз.',
    'tliv.noneUpcoming': 'Азырынча алдыдагы сабактар жок.',
    'tliv.statusScheduled': 'Пландалды',
    'tliv.statusLive': 'Азыр жүрүп жатат',
    'tliv.statusEnded': 'Бул сабак аяктады',
    'tliv.statusCancelled': 'Жокко чыгарылган сабак',
    'tliv.cancelWarn':
      'Жокко чыгарууну кайтарууга болбойт. Алгач канча адамга билдирүү барарын текшерип, анан окуучулар окуй турган себепти жазыңыз.',
    'tliv.audienceLoading': 'Кимге билдирүү жөнөтүлөрү текшерилүүдө…',
    'tliv.audienceUnread':
      'Кимге билдирүү жөнөтүлөрүн окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Форманы жаап, кийин кайра аракет кылыңыз.',
    'tliv.audienceStats':
      'Катталган окуучулар: {learners}. Билдирүү ала турган өзүнчө адамдардын саны: {people}.',
    'tliv.audienceLimit':
      'Билдирүү чеги {cap} адам. {people} адамдын {willTell} адамы билдирүү алат; калгандары албайт.',
    'tliv.cancelReason': 'Сабак эмне үчүн жокко чыгарылууда? Аны күткөн адамдар бул себепти көрөт.',
    'tliv.cancelling': 'Жокко чыгарылууда…',
    'tliv.cannotCancel':
      'Бул сабак аяктаган же мурда эле жокко чыгарылган, ошондуктан азыр жокко чыгарууга болбойт.',
    'tliv.cancelReceipt': 'Жөнөтүлгөн билдирүүлөр: {notified}; күтүлгөн адамдар: {people}.',
    'tliv.cancelLimit':
      '{cap} адамдык билдирүү чегине жетти. Чектен ашкан адамдарга билдирүү жөнөтүлгөн жок.',
    'tliv.addRecording': 'Жазуу кошуу',
    'tliv.replaceRecording': 'Жазууну алмаштыруу',
    'tliv.removeRecording': 'Жазууну алып салуу',
    'tliv.recordingWhere': 'Жазуунун дареги',
    'tliv.recordingHelp':
      '{scheme} менен башталган даректи колдонуңуз. Бул шилтемени ким аларын платформа көзөмөлдөйт, бирок жазуу кызматы көчүрүлгөн дареги бар ар кимге көрүүгө уруксат бериши мүмкүн.',
    'tliv.recordingAnnounce':
      'Жазуу даяр болгондо класска кабарлаңыз. Бул билдирүү ар бир сабакка эң көп бир жолу жөнөтүлөт.',
    'tliv.attachRecording': 'Бул жазууну тиркөө',
    'tliv.removeWarning':
      'Шилтемени алып салуу сабак барагы аркылуу көрүүнү токтотот. Сабак калат жана жазуу болгондугу тууралуу белги сакталат.',
    'tliv.removeReason': 'Бул жазуу эмне үчүн алынууда? Себеби сабактын жазмасында калат.',
    'tliv.removeIt': 'Жазууну алып салуу',
    'tliv.recordingRemoved': 'Жазуу алынды. Сабак жана анын болгондугу тууралуу белги калды.',
    'tliv.recordingAttached': 'Жазуу тиркелди.',
    'tliv.recordingReplaced': 'Жазуу алмаштырылды.',
    'tliv.recordingQuiet':
      'Билдирүү жөнөтүлгөн жок. Курска кирүүгө укугу бар адамдар жазууну сабак барагынан таба алат.',
    'tliv.eClock': 'Тандалган убакыт алкагында туура күн менен убакытты киргизиңиз.',
    'tliv.eLength': 'Бирден {max} мүнөткө чейинки узактыкты тандаңыз.',
    'tliv.eZone':
      'Бул убакыт алкагы таанылган жок. Жазылышын текшериңиз же башка алкактын атын киргизиңиз.',
    'tliv.eReason': '{min} менен {max} тамганын арасындагы себепти жазыңыз.',
    'tliv.eCancelled': 'Жокко чыгарылган сабакка жазуу тиркөөгө болбойт.',
    'tliv.eNotFinished': 'Жазууну сабак аяктагандан кийин гана тиркөөгө болот.',
    'tliv.eUrl': '{scheme} менен башталган жана {max} тамгадан ашпаган даректи киргизиңиз.',
    'tliv.eNoRecording': 'Бул сабакта алып салчу жазуу жок.',
  },
  tk: {
    'tliv.lede':
      'Bu kursa ýazylan okuwçylar üçin göni sapagy meýilleşdiriň. Okuwçylar girmezden öň otagyň eýesi sazlanmalydyr. Okuwçylar hiç haçan ýazga alynmaýar. Sapakdan soň öz ýazgyňyzy goşup bilersiňiz.',
    'tliv.unread':
      'Bu kursuň göni sapaklaryny häzir okap bolmady. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tliv.recordingsUnread':
      'Ýazgysy bolan sapaklaryň sanawy häzir okalmady. Ýazgy hereketleri gizlendi. Barlaşdyrmak üçin sahypany täzeden ýükläň.',
    'tliv.settingsUnread':
      'Otag sazlamalary häzir barlanyp bilinmedi. Sapagy meýilleşdirmek bolýar; sazlamalar barlanýança okuwçylar girip bilmezligi mümkin.',
    'tliv.setupNote': 'Göni sapaklar açylýança we otag eýesi sazlanýança okuwçylar girip bilmeýär.',
    'tliv.scheduleTitle': 'Göni sapagy meýilleşdiriň',
    'tliv.fDate': 'Sene',
    'tliv.fTime': 'Başlaýan wagty',
    'tliv.fLength': 'Dowamlylygy, minutda',
    'tliv.fZone': 'Ýokardaky wagtyň wagt zolagy',
    'tliv.fDescription': 'Sapakda näme öwrediler? Hökmany däl; okuwçylar okap biler.',
    'tliv.clock':
      'Senäni we wagty şu wagt zolagynyň sagadynda nähili görünýän bolsa, şonuň ýaly giriziň. Tomus wagty üýtgände taşlanan ýa-da gaýtalanan wagty meýilleşdirip bolmaýar.',
    'tliv.roomNote':
      'Otag başlanmazdan 15 minut öň açylýar we tamamlanandan 30 minut soň ýapylýar. Diňe kursa girmäge hukugy bolanlar girip bilýär. Okuwçylar hiç haçan ýazga alynmaýar.',
    'tliv.scheduleButton': 'Bu sapagy meýilleşdiriň',
    'tliv.scheduling': 'Meýilleşdirilýär…',
    'tliv.nScheduled': 'Sapak meýilleşdirildi.',
    'tliv.zoneUnread':
      'Ýatda saklanan wagt zolagyňyz okalmady ýa-da tanalmady. UTC dolduryldy; meýilleşdirmezden öň barlaň.',
    'tliv.noneUpcoming': 'Ýakyn wagtda sapak ýok.',
    'tliv.statusScheduled': 'Meýilleşdirilen',
    'tliv.statusLive': 'Häzir dowam edýär',
    'tliv.statusEnded': 'Bu sapak tamamlandy',
    'tliv.statusCancelled': 'Ýatyrylan sapak',
    'tliv.cancelWarn':
      'Ýatyrmagy yzyna alyp bolmaýar. Ilki näçe adama habar iberiljekdigini barlaň, soň okuwçylaryň okajak sebäbini ýazyň.',
    'tliv.audienceLoading': 'Kime habar beriljekdigi barlanýar…',
    'tliv.audienceUnread':
      'Kime habar beriljekdigi okalmady. Hiç zat üýtgemedi. Formany ýapyň we soňrak gaýtadan synanyşyň.',
    'tliv.audienceStats':
      'Ýazylan okuwçylar: {learners}. Habar aljak aýratyn adamlaryň sany: {people}.',
    'tliv.audienceLimit':
      'Habar çägi {cap} adam. {people} adamdan {willTell} adama habar iberiler; galanlara iberilmez.',
    'tliv.cancelReason': 'Sapak näme üçin ýatyrylýar? Oňa garaşan adamlar bu sebäbi görer.',
    'tliv.cancelling': 'Ýatyrylýar…',
    'tliv.cannotCancel':
      'Bu sapak tamamlandy ýa-da eýýäm ýatyryldy, şonuň üçin indi ýatyryp bolmaýar.',
    'tliv.cancelReceipt': 'Iberilen habarlar: {notified}; garaşylan adamlar: {people}.',
    'tliv.cancelLimit': '{cap} adamlyk habar çägine ýetildi. Çäkden geçenlere habar iberilmedi.',
    'tliv.addRecording': 'Ýazgy goş',
    'tliv.replaceRecording': 'Ýazgyny çalyş',
    'tliv.removeRecording': 'Ýazgyny aýyr',
    'tliv.recordingWhere': 'Ýazgynyň salgysy',
    'tliv.recordingHelp':
      '{scheme} bilen başlanýan salgyny ulanyň. Bu baglanyşygy kimiň aljakdygyny platforma dolandyrýar, emma ýazgy hyzmaty salgyny göçüren islendik adama görmäge rugsat berip biler.',
    'tliv.recordingAnnounce':
      'Ýazgy taýýar bolanda synpa habar beriň. Bu bildiriş her sapak üçin iň köp bir gezek iberilýär.',
    'tliv.attachRecording': 'Bu ýazgyny goş',
    'tliv.removeWarning':
      'Baglanyşygy aýyrmak sapak sahypasyndan görmegi bes etdirýär. Sapak galýar we ýazgynyň bolandygy baradaky ýazgy saklanýar.',
    'tliv.removeReason': 'Bu ýazgy näme üçin aýrylýar? Sebäp sapagyň ýazgysynda galýar.',
    'tliv.removeIt': 'Ýazgyny aýyr',
    'tliv.recordingRemoved': 'Ýazgy aýryldy. Sapak we onuň bolandygy baradaky ýazgy galdy.',
    'tliv.recordingAttached': 'Ýazgy goşuldy.',
    'tliv.recordingReplaced': 'Ýazgy çalşyldy.',
    'tliv.recordingQuiet':
      'Habar iberilmedi. Kursa girmäge hukugy bolan adamlar ýazgyny sapak sahypasynda tapyp biler.',
    'tliv.eClock': 'Saýlanan wagt zolagynda dogry senäni we wagty giriziň.',
    'tliv.eLength': 'Birden {max} minuta çenli dowamlylygy saýlaň.',
    'tliv.eZone': 'Bu wagt zolagy tanalmaýar. Ýazylyşyny barlaň ýa-da başga zolagyň adyny giriziň.',
    'tliv.eReason': '{min} bilen {max} nyşanyň arasynda sebäp ýazyň.',
    'tliv.eCancelled': 'Ýatyrylan sapaga ýazgy goşup bolmaýar.',
    'tliv.eNotFinished': 'Ýazgy diňe sapak tamamlanandan soň goşulyp bilner.',
    'tliv.eUrl': '{scheme} bilen başlanýan we {max} nyşandan uzyn bolmadyk salgy giriziň.',
    'tliv.eNoRecording': 'Bu sapakda aýyrmaga ýazgy ýok.',
  },
  ta: {
    'tliv.lede':
      'இந்தப் பாடநெறியில் பதிவு செய்த கற்பவர்களுக்கு நேரலை வகுப்பைத் திட்டமிடுங்கள். கற்பவர்கள் உள்ளே செல்லும் முன் அறை நடத்துநரை அமைக்க வேண்டும். கற்பவர்கள் ஒருபோதும் பதிவு செய்யப்படுவதில்லை. வகுப்புக்குப் பிறகு உங்களுடைய பதிவைச் சேர்க்கலாம்.',
    'tliv.unread':
      'இந்தப் பாடநெறியின் நேரலை வகுப்புகளை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tliv.recordingsUnread':
      'பதிவு உள்ள வகுப்புகளின் பட்டியலை இப்போது படிக்க முடியவில்லை. பதிவு செயல்கள் மறைக்கப்பட்டுள்ளன. சரிபார்க்கப் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tliv.settingsUnread':
      'அறை அமைப்பை இப்போது சரிபார்க்க முடியவில்லை. வகுப்பைத் திட்டமிடலாம்; அமைப்புகளைச் சரிபார்க்கும் வரை கற்பவர்கள் உள்ளே செல்ல முடியாமல் இருக்கலாம்.',
    'tliv.setupNote':
      'நேரலை வகுப்புகள் இயக்கப்பட்டு அறை நடத்துநர் அமைக்கப்படும் வரை கற்பவர்கள் உள்ளே செல்ல முடியாது.',
    'tliv.scheduleTitle': 'நேரலை வகுப்பைத் திட்டமிடுங்கள்',
    'tliv.fDate': 'தேதி',
    'tliv.fTime': 'தொடங்கும் நேரம்',
    'tliv.fLength': 'நீளம், நிமிடங்களில்',
    'tliv.fZone': 'மேலே உள்ள நேரத்திற்கான நேர மண்டலம்',
    'tliv.fDescription':
      'வகுப்பில் என்ன கற்பிக்கப்படும்? விருப்பமானது; கற்பவர்கள் இதைப் படிக்கலாம்.',
    'tliv.clock':
      'இந்த நேர மண்டலத்தின் கடிகாரத்தில் தெரியும் தேதியையும் நேரத்தையும் உள்ளிடுங்கள். பகலொளி சேமிப்பு நேரம் மாறும்போது தவிர்க்கப்படும் அல்லது மீண்டும் வரும் நேரத்தைத் திட்டமிட முடியாது.',
    'tliv.roomNote':
      'தொடங்குவதற்கு 15 நிமிடங்களுக்கு முன் அறை திறக்கும்; முடிந்த 30 நிமிடங்களுக்குப் பிறகு மூடப்படும். பாடநெறியைப் பயன்படுத்த உரிமையுள்ளவர்கள் மட்டுமே உள்ளே செல்லலாம். கற்பவர்கள் ஒருபோதும் பதிவு செய்யப்படுவதில்லை.',
    'tliv.scheduleButton': 'இந்த வகுப்பைத் திட்டமிடு',
    'tliv.scheduling': 'திட்டமிடப்படுகிறது…',
    'tliv.nScheduled': 'வகுப்பு திட்டமிடப்பட்டது.',
    'tliv.zoneUnread':
      'சேமித்த நேர மண்டலத்தைப் படிக்கவோ அடையாளம் காணவோ முடியவில்லை. UTC நிரப்பப்பட்டது; திட்டமிடும் முன் சரிபார்க்கவும்.',
    'tliv.noneUpcoming': 'வரவிருக்கும் வகுப்புகள் இல்லை.',
    'tliv.statusScheduled': 'திட்டமிடப்பட்டது',
    'tliv.statusLive': 'இப்போது நடைபெறுகிறது',
    'tliv.statusEnded': 'இந்த வகுப்பு முடிந்தது',
    'tliv.statusCancelled': 'ரத்து செய்யப்பட்ட வகுப்பு',
    'tliv.cancelWarn':
      'ரத்துசெய்ததை மாற்ற முடியாது. முதலில் எத்தனை பேருக்கு செய்தி அனுப்பப்படும் என்பதைச் சரிபார்த்து, கற்பவர்கள் படிக்கும் காரணத்தை எழுதுங்கள்.',
    'tliv.audienceLoading': 'யாருக்குச் சொல்லப்படும் என்று சரிபார்க்கப்படுகிறது…',
    'tliv.audienceUnread':
      'யாருக்குச் சொல்லப்படும் என்பதைப் படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. படிவத்தை மூடி பின்னர் மீண்டும் முயலுங்கள்.',
    'tliv.audienceStats':
      'பதிவு செய்த கற்பவர்கள்: {learners}. செய்தி பெறும் தனித்தனி நபர்கள்: {people}.',
    'tliv.audienceLimit':
      'செய்தி வரம்பு {cap} பேர். {people} பேரில் {willTell} பேருக்கு செய்தி அனுப்பப்படும்; மற்றவர்களுக்கு அனுப்பப்படாது.',
    'tliv.cancelReason':
      'வகுப்பு ஏன் ரத்து செய்யப்படுகிறது? இதை எதிர்பார்த்தவர்கள் இந்தக் காரணத்தைப் பார்ப்பார்கள்.',
    'tliv.cancelling': 'ரத்து செய்யப்படுகிறது…',
    'tliv.cannotCancel':
      'இந்த வகுப்பு முடிந்துவிட்டது அல்லது ஏற்கெனவே ரத்து செய்யப்பட்டது; இப்போது இதை ரத்து செய்ய முடியாது.',
    'tliv.cancelReceipt': 'அனுப்பிய செய்திகள்: {notified}; எதிர்பார்க்கப்பட்டவர்கள்: {people}.',
    'tliv.cancelLimit':
      '{cap} பேர் செய்தி வரம்பு எட்டப்பட்டது. வரம்பை மீறியவர்களுக்கு செய்தி அனுப்பப்படவில்லை.',
    'tliv.addRecording': 'பதிவைச் சேர்',
    'tliv.replaceRecording': 'பதிவை மாற்று',
    'tliv.removeRecording': 'பதிவை அகற்று',
    'tliv.recordingWhere': 'பதிவு முகவரி',
    'tliv.recordingHelp':
      '{scheme} என்று தொடங்கும் முகவரியைப் பயன்படுத்துங்கள். இந்த இணைப்பை யார் பெறுவார்கள் என்பதைத் தளம் கட்டுப்படுத்தும்; ஆனால் பதிவு வழங்குநர் முகவரியை நகலெடுத்த எவரையும் பார்க்க அனுமதிக்கலாம்.',
    'tliv.recordingAnnounce':
      'பதிவு தயாரானதும் வகுப்புக்குத் தெரிவிக்கவும். இந்த அறிவிப்பு ஒவ்வொரு வகுப்புக்கும் அதிகபட்சம் ஒருமுறை அனுப்பப்படும்.',
    'tliv.attachRecording': 'இந்தப் பதிவை இணை',
    'tliv.removeWarning':
      'இணைப்பை அகற்றினால் வகுப்புப் பக்கத்தின் வழியாகப் பார்க்க முடியாது. வகுப்பு இருக்கும்; பதிவு இருந்ததற்கான பதிவும் காக்கப்படும்.',
    'tliv.removeReason': 'இந்தப் பதிவு ஏன் அகற்றப்படுகிறது? காரணம் வகுப்புப் பதிவில் இருக்கும்.',
    'tliv.removeIt': 'பதிவை அகற்று',
    'tliv.recordingRemoved':
      'பதிவு அகற்றப்பட்டது. வகுப்பும் பதிவு இருந்ததற்கான குறிப்பும் இருக்கும்.',
    'tliv.recordingAttached': 'பதிவு இணைக்கப்பட்டது.',
    'tliv.recordingReplaced': 'பதிவு மாற்றப்பட்டது.',
    'tliv.recordingQuiet':
      'செய்தி எதுவும் அனுப்பப்படவில்லை. பாடநெறியைப் பயன்படுத்த உரிமையுள்ளவர்கள் வகுப்புப் பக்கத்தில் பதிவைக் காணலாம்.',
    'tliv.eClock': 'தேர்ந்தெடுத்த நேர மண்டலத்தில் சரியான தேதியையும் நேரத்தையும் உள்ளிடுங்கள்.',
    'tliv.eLength': 'ஒன்று முதல் {max} நிமிடங்கள் வரையிலான நீளத்தைத் தேர்ந்தெடுங்கள்.',
    'tliv.eZone':
      'இந்த நேர மண்டலத்தை அடையாளம் காண முடியவில்லை. எழுத்துப்பிழையைச் சரிபார்க்கவும் அல்லது வேறு மண்டலப் பெயரை உள்ளிடவும்.',
    'tliv.eReason': '{min} முதல் {max} எழுத்துகளுக்குள் காரணம் எழுதுங்கள்.',
    'tliv.eCancelled': 'ரத்து செய்யப்பட்ட வகுப்பில் பதிவை இணைக்க முடியாது.',
    'tliv.eNotFinished': 'வகுப்பு முடிந்த பிறகே பதிவை இணைக்கலாம்.',
    'tliv.eUrl': '{scheme} என்று தொடங்கி {max} எழுத்துகளுக்கு மிகாமல் உள்ள முகவரியை உள்ளிடுங்கள்.',
    'tliv.eNoRecording': 'இந்த வகுப்பில் அகற்றுவதற்குப் பதிவு இல்லை.',
  },
  ne: {
    'tliv.lede':
      'यो पाठ्यक्रममा भर्ना भएका सिक्नेहरूका लागि प्रत्यक्ष कक्षा तय गर्नुहोस्। सिक्नेहरू भित्र पस्नुअघि कोठाको सञ्चालक मिलाइएको हुनुपर्छ। सिक्नेहरूलाई कहिल्यै रेकर्ड गरिँदैन। कक्षापछि तपाईं आफ्नै रेकर्डिङ थप्न सक्नुहुन्छ।',
    'tliv.unread':
      'यो पाठ्यक्रमका प्रत्यक्ष कक्षाहरू अहिले पढ्न सकिएन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tliv.recordingsUnread':
      'रेकर्डिङ भएका कक्षाहरूको सूची अहिले पढ्न सकिएन। रेकर्डिङका काम लुकाइएका छन्। जाँच्न पृष्ठ फेरि लोड गर्नुहोस्।',
    'tliv.settingsUnread':
      'कोठाको सेटअप अहिले जाँच्न सकिएन। कक्षा तय गर्न अझै सकिन्छ; सेटिङ जाँचिएसम्म सिक्नेहरू भित्र पस्न नसक्न सक्छन्।',
    'tliv.setupNote':
      'प्रत्यक्ष कक्षा चालु गरेर कोठाको सञ्चालक नमिलाएसम्म सिक्नेहरू भित्र पस्न सक्दैनन्।',
    'tliv.scheduleTitle': 'प्रत्यक्ष कक्षा तय गर्नुहोस्',
    'tliv.fDate': 'मिति',
    'tliv.fTime': 'सुरु हुने समय',
    'tliv.fLength': 'अवधि, मिनेटमा',
    'tliv.fZone': 'माथिको समयको समय क्षेत्र',
    'tliv.fDescription': 'कक्षामा के पढाइनेछ? वैकल्पिक; सिक्नेहरूले पढ्न सक्छन्।',
    'tliv.clock':
      'यो समय क्षेत्रको घडीमा देखिएअनुसार मिति र समय लेख्नुहोस्। गर्मीयामको समय फेरिँदा छुट्ने वा दोहोरिने समय तय गर्न सकिँदैन।',
    'tliv.roomNote':
      'कोठा सुरु हुनुभन्दा १५ मिनेटअघि खुल्छ र सकिएको ३० मिनेटपछि बन्द हुन्छ। पाठ्यक्रम चलाउने अधिकार भएका मानिस मात्र भित्र पस्न सक्छन्। सिक्नेहरूलाई कहिल्यै रेकर्ड गरिँदैन।',
    'tliv.scheduleButton': 'यो कक्षा तय गर्नुहोस्',
    'tliv.scheduling': 'तय गरिँदै छ…',
    'tliv.nScheduled': 'कक्षा तय भयो।',
    'tliv.zoneUnread':
      'तपाईंले सुरक्षित गरेको समय क्षेत्र पढ्न वा चिन्न सकिएन। UTC भरिएको छ; तय गर्नुअघि जाँच गर्नुहोस्।',
    'tliv.noneUpcoming': 'आउँदै गरेका कक्षा छैनन्।',
    'tliv.statusScheduled': 'तय गरिएको',
    'tliv.statusLive': 'अहिले चलिरहेको',
    'tliv.statusEnded': 'यो कक्षा सकियो',
    'tliv.statusCancelled': 'रद्द गरिएको कक्षा',
    'tliv.cancelWarn':
      'रद्द गरेपछि फेरि सच्याउन सकिँदैन। पहिले कति जनालाई सन्देश जानेछ जाँच्नुहोस्, त्यसपछि सिक्नेहरूले पढ्ने कारण लेख्नुहोस्।',
    'tliv.audienceLoading': 'कसलाई खबर गरिनेछ जाँचिँदै छ…',
    'tliv.audienceUnread':
      'कसलाई खबर गरिनेछ भन्ने पढ्न सकिएन। केही फेरिएन। यो फाराम बन्द गरेर पछि फेरि प्रयास गर्नुहोस्।',
    'tliv.audienceStats':
      'भर्ना भएका सिक्नेहरू: {learners}। सन्देश पाउने फरक मानिसको सङ्ख्या: {people}।',
    'tliv.audienceLimit':
      'सन्देशको सीमा {cap} जना हो। {people} मध्ये {willTell} जनालाई सन्देश जानेछ; बाँकीलाई जानेछैन।',
    'tliv.cancelReason': 'कक्षा किन रद्द हुँदैछ? यसको प्रतीक्षा गरिरहेकाहरूले यो कारण देख्नेछन्।',
    'tliv.cancelling': 'रद्द गरिँदै छ…',
    'tliv.cannotCancel':
      'यो कक्षा सकिएको वा पहिल्यै रद्द गरिएको छ, त्यसैले अहिले रद्द गर्न सकिँदैन।',
    'tliv.cancelReceipt': 'पठाइएका सन्देश: {notified}; अपेक्षित मानिस: {people}।',
    'tliv.cancelLimit': '{cap} जनाको सन्देश सीमा पुगेको छ। सीमाभन्दा बढी मानिसलाई सन्देश पठाइएन।',
    'tliv.addRecording': 'रेकर्डिङ थप्नुहोस्',
    'tliv.replaceRecording': 'रेकर्डिङ बदल्नुहोस्',
    'tliv.removeRecording': 'रेकर्डिङ हटाउनुहोस्',
    'tliv.recordingWhere': 'रेकर्डिङको ठेगाना',
    'tliv.recordingHelp':
      '{scheme} बाट सुरु हुने ठेगाना प्रयोग गर्नुहोस्। यो लिङ्क कसले पाउँछ भन्ने मञ्चले नियन्त्रण गर्छ, तर रेकर्डिङ सेवा ठेगाना प्रतिलिपि गर्ने जोसुकैलाई हेर्न दिन सक्छ।',
    'tliv.recordingAnnounce':
      'रेकर्डिङ तयार हुँदा कक्षालाई खबर गर्नुहोस्। यो सूचना प्रत्येक कक्षाका लागि बढीमा एकपटक पठाइन्छ।',
    'tliv.attachRecording': 'यो रेकर्डिङ जोड्नुहोस्',
    'tliv.removeWarning':
      'लिङ्क हटाउँदा कक्षा-पृष्ठबाट हेर्न रोकिन्छ। कक्षा रहन्छ र रेकर्डिङ भएको थियो भन्ने अभिलेख पनि राखिन्छ।',
    'tliv.removeReason': 'यो रेकर्डिङ किन हटाइँदैछ? कारण कक्षाको अभिलेखमा रहन्छ।',
    'tliv.removeIt': 'रेकर्डिङ हटाउनुहोस्',
    'tliv.recordingRemoved': 'रेकर्डिङ हटाइयो। कक्षा र रेकर्डिङ भएको अभिलेख रहन्छ।',
    'tliv.recordingAttached': 'रेकर्डिङ जोडियो।',
    'tliv.recordingReplaced': 'रेकर्डिङ फेरियो।',
    'tliv.recordingQuiet':
      'कुनै सन्देश पठाइएन। पाठ्यक्रम प्रयोग गर्ने अधिकार भएका मानिसले कक्षा-पृष्ठमा रेकर्डिङ पाउन सक्छन्।',
    'tliv.eClock': 'छानिएको समय क्षेत्रमा सही मिति र समय लेख्नुहोस्।',
    'tliv.eLength': 'एकदेखि {max} मिनेटसम्मको अवधि छान्नुहोस्।',
    'tliv.eZone': 'यो समय क्षेत्र चिनिएन। हिज्जे जाँच्नुहोस् वा अर्को क्षेत्रको नाम लेख्नुहोस्।',
    'tliv.eReason': '{min} देखि {max} अक्षरको कारण लेख्नुहोस्।',
    'tliv.eCancelled': 'रद्द गरिएको कक्षामा रेकर्डिङ जोड्न सकिँदैन।',
    'tliv.eNotFinished': 'कक्षा सकिएपछि मात्र रेकर्डिङ जोड्न सकिन्छ।',
    'tliv.eUrl': '{scheme} बाट सुरु हुने र {max} अक्षरभन्दा लामो नहुने ठेगाना लेख्नुहोस्।',
    'tliv.eNoRecording': 'त्यो कक्षामा हटाउनका लागि रेकर्डिङ छैन।',
  },
};
