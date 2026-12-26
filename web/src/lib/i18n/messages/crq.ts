import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * The staff queue of learner reviews, `/admin/course-reviews`: what the queue
 * is and is not, what publishing and withdrawing do, how many wait, the
 * facts beside each review, the field for a reason and the two decisions,
 * what came of a decision, and a sentence for each way one is refused.
 *
 * Written on 2026-11-29, in the same twenty-seven languages as the other
 * staff pages (`staff.`, `console.`, `pcon.`, `rreg.`). **Written by the
 * people who built the site and read by no speaker.** Several of these
 * sentences say what a member of staff can rely on: that a rating with no
 * words is not here, that publishing counts a rating and withdrawing takes
 * it out of the count, that the learner is shown the reason, that a review
 * the learner changed after the page was loaded is not published, and that
 * nothing here approves a course. A wrong one misdescribes a rule. Nothing
 * here enforces one: the database and the route decide, whatever the
 * sentence says.
 *
 * Every count is a name, a colon and `{count}`, so that no language needs a
 * plural form. `{count}` and `{max}` arrive in the reader's digits and
 * `{date}` as the reader's calendar writes a moment, with its zone; `{name}`
 * and `{title}` are what somebody typed. `{flag}` is the name of a switch,
 * which stays in Latin letters.
 *
 * A learner's "review", a "rating" and "withdrawn" are said as the course
 * page says them to the learner (`cparts.rev…`), since the two pages
 * describe one thing from its two sides. "Scholarly review", "staff", "the
 * switch" and "load the page again" are said as `rreg.` and `switch.` say
 * them. French puts a no-break space before `:` and `;`. Uzbek writes oʻ
 * and gʻ with U+02BB. Thai has no full stops. Dari is the Persian with the
 * words the older parts use in Afghanistan.
 *
 * Three sentences are copies, letter for letter, of what older parts say in
 * every one of the languages: the eyebrow, "A learner" and "Working…". Two
 * more are copies wherever the older sentence still agrees with the word
 * for a review: "Waiting to be read" in all of them, and "Sent" in all but
 * French, Hindi and Swahili, where the older one agreed with an
 * application. They are copied rather than borrowed so that this part is
 * whole on its own.
 *
 * Not here: what a learner wrote, a learner's name, a course's title and
 * the reason a member of staff types are somebody's own words, in whatever
 * language they were typed. Nothing the database says in its own words is
 * here either: a refusal reaches the reader as one of the `crq.e…`
 * sentences or not at all.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/crq.txt`.
 */
export const CRQ: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'crq.eyebrow': 'الإدارة',
    'crq.title': 'تقييمات المتعلّمين بانتظار القراءة',
    'crq.lede':
      'ما كتبه المتعلّمون المسجَّلون عن دورة، محجوزًا إلى أن يقرأه أحد أفراد الطاقم. التقييم بالنجوم بلا كلام لا يُحجز وليس هنا. هذا رأي المتعلّمين في الدورة، وليس مراجعة علمية.',
    'crq.rule':
      'التقييم الذي ينتظر هنا تقييمه بالنجوم محتسب بالفعل؛ الكلمات وحدها تنتظر. التقييم الذي تنشره يظهر في صفحة الدورة ويُحتسب تقييمه بالنجوم. والتقييم الذي تسحبه لا يظهر ولا يُحتسب، ويُعرض سببك على المتعلّم. لا أحد يستطيع تغيير ما كتبه المتعلّم.',
    'crq.flagOff':
      'المفتاح {flag} مطفأ، فلا أحد يستطيع كتابة تقييم جديد. ما ينتظر هنا ما زال يمكن البتّ فيه.',
    'crq.unread': 'تعذّرت قراءة التقييمات الآن. لم يتغيّر شيء. حاول مرة أخرى بعد قليل.',
    'crq.none': 'لا شيء بانتظار القراءة.',
    'crq.waiting': 'بانتظار القراءة: {count}',
    'crq.order': 'الأقدم أولًا.',
    'crq.more':
      'ما ينتظر أكثر مما تعرضه هذه الصفحة. المعروض هنا، وهو الأقدم: {count}. أعد تحميل الصفحة لترى الباقي بعد البتّ في هذه.',
    'crq.stars': 'النجوم، من {max}: {count}',
    'crq.course': 'الدورة: {title}',
    'crq.noCourse': 'تعذّرت قراءة الدورة',
    'crq.by': 'كتبه: {name}',
    'crq.anon': 'متعلّم',
    'crq.when': 'تاريخ الإرسال: {date}',
    'crq.words': 'ما كتبه المتعلّم',
    'crq.reasonLabel': 'السبب (لازم للسحب؛ ويقرؤه المتعلّم)',
    'crq.reasonHint': 'مثلًا: يذكر متعلّمًا آخر بالاسم، أو يروّج لخدمة أخرى',
    'crq.publish': 'نشر',
    'crq.withdraw': 'سحب',
    'crq.working': 'جارٍ العمل…',
    'crq.published': 'نُشر. هو الآن في صفحة الدورة وتقييمه بالنجوم محسوب.',
    'crq.withdrawn': 'سُحب. لا يظهر ولا يُحتسب، ويستطيع المتعلّم قراءة السبب.',
    'crq.foot': 'تقييم المتعلّم لا يقرّر أبدًا هل تُنشر دورة، ولا شيء في هذه الصفحة يعتمد دورة.',
    'crq.footLink': 'المراجعات العلمية',
    'crq.eSignedOut': 'سجّل الدخول من جديد، ثم اتخذ القرار.',
    'crq.eNotYours': 'الطاقم وحده يقرّر ما يُنشر هنا. لم يتغيّر شيء.',
    'crq.eReason': 'اكتب السبب أولًا. لا يُسحب تقييم بلا سبب.',
    'crq.eLong': 'هذا السبب طويل جدًا. أقصى عدد من الأحرف: {max}',
    'crq.eGone': 'هذا التقييم لم يعد موجودًا. ربما حذفه المتعلّم. لم يتغيّر شيء.',
    'crq.eDecided': 'شخص آخر بتّ في هذا التقييم من قبل. لم يتغيّر شيء. أعد تحميل الصفحة.',
    'crq.eEdited':
      'غيّر المتعلّم هذا التقييم بعد تحميل هذه الصفحة. لم يُنشر شيء ولم يُسحب شيء. أعد تحميل الصفحة واقرأ ما فيه الآن.',
    'crq.eRefused': 'لم يُسجَّل. أعد تحميل الصفحة لترى ما ينتظر.',
    'crq.eUnsure':
      'لا أحد يستطيع أن يقول هل سُجّل ذلك. أعد تحميل الصفحة وانظر قبل أن تقرّر من جديد.',
  },
  ur: {
    'crq.eyebrow': 'انتظامیہ',
    'crq.title': 'سیکھنے والوں کی آرا جو پڑھے جانے کی منتظر ہیں',
    'crq.lede':
      'جو کچھ کورس میں داخل سیکھنے والوں نے کسی کورس کے بارے میں لکھا، اور جو عملے کے کسی فرد کے پڑھنے تک روکا گیا ہے۔ بغیر الفاظ کی ریٹنگ روکی نہیں جاتی اور یہاں نہیں ہے۔ یہ کورس کے بارے میں سیکھنے والوں کی رائے ہے، علمی جائزہ نہیں۔',
    'crq.rule':
      'جو رائے یہاں منتظر ہے اس کی ریٹنگ پہلے ہی شمار ہو چکی ہے؛ صرف اس کے الفاظ انتظار کر رہے ہیں۔ جو رائے آپ شائع کرتے ہیں وہ کورس کے صفحے پر دکھائی جاتی ہے اور اس کی ریٹنگ شمار ہوتی ہے۔ جو رائے آپ واپس لیتے ہیں وہ نہ دکھائی جاتی ہے نہ شمار ہوتی ہے، اور سیکھنے والے کو آپ کی وجہ دکھائی جاتی ہے۔ سیکھنے والے کا لکھا کوئی نہیں بدل سکتا۔',
    'crq.flagOff':
      'سوئچ {flag} بند ہے، اس لیے کوئی نئی رائے نہیں لکھ سکتا۔ جو پہلے سے منتظر ہے اس کا فیصلہ اب بھی کیا جا سکتا ہے۔',
    'crq.unread': 'آرا ابھی پڑھی نہیں جا سکیں۔ کچھ نہیں بدلا۔ تھوڑی دیر میں دوبارہ کوشش کریں۔',
    'crq.none': 'پڑھے جانے کا منتظر کچھ نہیں۔',
    'crq.waiting': 'پڑھے جانے کے منتظر: {count}',
    'crq.order': 'سب سے پرانی پہلے ہے۔',
    'crq.more':
      'اس صفحے پر جتنی دکھائی گئی ہیں ان سے زیادہ منتظر ہیں۔ یہاں دکھائی گئی، سب سے پرانی: {count}۔ ان کا فیصلہ ہو جانے پر باقی کے لیے صفحہ دوبارہ کھولیں۔',
    'crq.stars': 'ستارے، {max} میں سے: {count}',
    'crq.course': 'کورس: {title}',
    'crq.noCourse': 'کورس پڑھا نہیں جا سکا',
    'crq.by': 'لکھنے والا: {name}',
    'crq.anon': 'ایک سیکھنے والا',
    'crq.when': 'بھیجی گئی: {date}',
    'crq.words': 'جو سیکھنے والے نے لکھا',
    'crq.reasonLabel': 'وجہ (واپس لینے کے لیے لازمی؛ سیکھنے والا اسے پڑھتا ہے)',
    'crq.reasonHint':
      'مثلاً: اس میں کسی اور سیکھنے والے کا نام ہے، یا یہ کسی اور سروس کا اشتہار ہے',
    'crq.publish': 'شائع کریں',
    'crq.withdraw': 'واپس لیں',
    'crq.working': 'کام جاری ہے…',
    'crq.published': 'شائع ہو گئی۔ یہ کورس کے صفحے پر ہے اور اس کی ریٹنگ شمار ہو رہی ہے۔',
    'crq.withdrawn':
      'واپس لے لی گئی۔ یہ نہ دکھائی جاتی ہے نہ شمار ہوتی ہے، اور سیکھنے والا وجہ پڑھ سکتا ہے۔',
    'crq.foot':
      'سیکھنے والے کی رائے کبھی یہ طے نہیں کرتی کہ کورس شائع ہو گا یا نہیں، اور اس صفحے پر کچھ بھی کسی کورس کو منظور نہیں کرتا۔',
    'crq.footLink': 'علمی جائزے',
    'crq.eSignedOut': 'دوبارہ سائن ان کریں، پھر فیصلہ کریں۔',
    'crq.eNotYours': 'یہاں کیا شائع ہو، اس کا فیصلہ صرف عملہ کرتا ہے۔ کچھ نہیں بدلا۔',
    'crq.eReason': 'پہلے وجہ لکھیں۔ وجہ کے بغیر کوئی رائے واپس نہیں لی جاتی۔',
    'crq.eLong': 'یہ وجہ بہت طویل ہے۔ زیادہ سے زیادہ حروف: {max}',
    'crq.eGone': 'یہ رائے اب موجود نہیں۔ ہو سکتا ہے سیکھنے والے نے اسے ہٹا دیا ہو۔ کچھ نہیں بدلا۔',
    'crq.eDecided':
      'کوئی اور اس رائے کا فیصلہ پہلے ہی کر چکا ہے۔ کچھ نہیں بدلا۔ صفحہ دوبارہ کھولیں۔',
    'crq.eEdited':
      'سیکھنے والے نے یہ صفحہ کھلنے کے بعد اس رائے کو بدل دیا۔ نہ کچھ شائع ہوا نہ واپس لیا گیا۔ صفحہ دوبارہ کھولیں اور پڑھیں کہ اب اس میں کیا لکھا ہے۔',
    'crq.eRefused': 'یہ درج نہیں ہوا۔ صفحہ دوبارہ کھولیں اور دیکھیں کہ کیا منتظر ہے۔',
    'crq.eUnsure':
      'کوئی نہیں بتا سکتا کہ یہ درج ہوا یا نہیں۔ صفحہ دوبارہ کھولیں اور دوبارہ فیصلہ کرنے سے پہلے دیکھ لیں۔',
  },
  fa: {
    'crq.eyebrow': 'مدیریت',
    'crq.title': 'نظرهای یادگیرندگان در انتظار خوانده شدن',
    'crq.lede':
      'آنچه یادگیرندگانِ ثبت‌نام‌شده دربارهٔ یک دوره نوشته‌اند و تا وقتی یکی از کارکنان آن را نخوانده نگه داشته شده است. امتیازِ بدون نوشته نگه داشته نمی‌شود و اینجا نیست. این نظر یادگیرندگان دربارهٔ دوره است، نه بازبینی علمی.',
    'crq.rule':
      'امتیاز نظری که اینجا در انتظار است از همین حالا شمرده می‌شود؛ فقط نوشته‌اش منتظر می‌ماند. نظری که منتشر می‌کنید در صفحهٔ دوره نمایش داده می‌شود و امتیازش شمرده می‌شود. نظری که برمی‌دارید نه نمایش داده می‌شود و نه شمرده می‌شود، و دلیل شما به یادگیرنده نشان داده می‌شود. هیچ‌کس نمی‌تواند نوشتهٔ یادگیرنده را تغییر دهد.',
    'crq.flagOff':
      'کلید {flag} خاموش است، پس کسی نمی‌تواند نظر تازه‌ای بنویسد. دربارهٔ آنچه از پیش در انتظار است هنوز می‌توان تصمیم گرفت.',
    'crq.unread': 'نظرها اکنون خوانده نشد. چیزی تغییر نکرد. کمی بعد دوباره تلاش کنید.',
    'crq.none': 'چیزی در انتظار خوانده شدن نیست.',
    'crq.waiting': 'در انتظار خوانده شدن: {count}',
    'crq.order': 'قدیمی‌ترین اول است.',
    'crq.more':
      'بیش از آنچه این صفحه نشان می‌دهد در انتظار است. نشان‌داده‌شده در اینجا، قدیمی‌ترین‌ها: {count}. پس از تصمیم دربارهٔ این‌ها، برای بقیه صفحه را دوباره بار کنید.',
    'crq.stars': 'ستاره‌ها، از {max}: {count}',
    'crq.course': 'دوره: {title}',
    'crq.noCourse': 'دوره خوانده نشد',
    'crq.by': 'نویسنده: {name}',
    'crq.anon': 'یک یادگیرنده',
    'crq.when': 'تاریخ ارسال: {date}',
    'crq.words': 'آنچه یادگیرنده نوشته است',
    'crq.reasonLabel': 'دلیل (برای برداشتن لازم است؛ یادگیرنده آن را می‌خواند)',
    'crq.reasonHint': 'برای نمونه: از یادگیرندهٔ دیگری نام می‌برد، یا خدمت دیگری را تبلیغ می‌کند',
    'crq.publish': 'انتشار',
    'crq.withdraw': 'برداشتن',
    'crq.working': 'در حال انجام…',
    'crq.published': 'منتشر شد. در صفحهٔ دوره است و امتیازش شمرده می‌شود.',
    'crq.withdrawn':
      'برداشته شد. نه نمایش داده می‌شود و نه شمرده می‌شود، و یادگیرنده می‌تواند دلیل را بخواند.',
    'crq.foot':
      'نظر یادگیرنده هرگز تعیین نمی‌کند که دوره‌ای منتشر شود یا نه، و هیچ چیز در این صفحه دوره‌ای را تأیید نمی‌کند.',
    'crq.footLink': 'بازبینی‌های علمی',
    'crq.eSignedOut': 'دوباره وارد شوید، سپس تصمیم بگیرید.',
    'crq.eNotYours': 'فقط کارکنان تصمیم می‌گیرند که اینجا چه چیزی منتشر شود. چیزی تغییر نکرد.',
    'crq.eReason': 'نخست دلیل را بنویسید. هیچ نظری بدون دلیل برداشته نمی‌شود.',
    'crq.eLong': 'این دلیل بیش از حد طولانی است. بیشترین تعداد نویسه: {max}',
    'crq.eGone': 'این نظر دیگر وجود ندارد. شاید یادگیرنده آن را حذف کرده باشد. چیزی تغییر نکرد.',
    'crq.eDecided':
      'کس دیگری پیش‌تر دربارهٔ این نظر تصمیم گرفته است. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'crq.eEdited':
      'یادگیرنده پس از بار شدن این صفحه این نظر را تغییر داد. چیزی منتشر یا برداشته نشد. صفحه را دوباره بار کنید و بخوانید اکنون چه نوشته است.',
    'crq.eRefused': 'ثبت نشد. صفحه را دوباره بار کنید تا ببینید چه چیزی در انتظار است.',
    'crq.eUnsure':
      'هیچ‌کس نمی‌تواند بگوید ثبت شد یا نه. صفحه را دوباره بار کنید و پیش از تصمیم دوباره نگاه کنید.',
  },
  'fa-af': {
    'crq.eyebrow': 'اداره',
    'crq.title': 'نظرهای شاگردان در انتظار خوانده شدن',
    'crq.lede':
      'آنچه شاگردانِ شامل کورس دربارهٔ یک کورس نوشته‌اند و تا وقتی یکی از کارمندان آن را نخوانده نگه داشته شده است. نمرهٔ بدون نوشته نگه داشته نمی‌شود و اینجا نیست. این نظر شاگردان دربارهٔ کورس است، نه بازنگری علمی.',
    'crq.rule':
      'نمرهٔ نظری که اینجا در انتظار است از همین حالا شمرده می‌شود؛ فقط نوشته‌اش منتظر می‌ماند. نظری که نشر می‌کنید در صفحهٔ کورس نمایش داده می‌شود و نمره‌اش شمرده می‌شود. نظری که برمی‌دارید نه نمایش داده می‌شود و نه شمرده می‌شود، و دلیل شما به شاگرد نشان داده می‌شود. هیچ‌کس نمی‌تواند نوشتهٔ شاگرد را تغییر دهد.',
    'crq.flagOff':
      'کلید {flag} خاموش است، پس کسی نمی‌تواند نظر تازه‌ای بنویسد. دربارهٔ آنچه از پیش در انتظار است هنوز می‌توان تصمیم گرفت.',
    'crq.unread': 'نظرها فعلاً خوانده نشد. چیزی تغییر نکرد. کمی بعد دوباره کوشش کنید.',
    'crq.none': 'چیزی در انتظار خوانده شدن نیست.',
    'crq.waiting': 'در انتظار خوانده شدن: {count}',
    'crq.order': 'کهنه‌ترین اول است.',
    'crq.more':
      'بیشتر از آنچه این صفحه نشان می‌دهد در انتظار است. نشان‌داده‌شده در اینجا، کهنه‌ترین‌ها: {count}. پس از تصمیم دربارهٔ این‌ها، برای باقی صفحه را دوباره باز کنید.',
    'crq.stars': 'ستاره‌ها، از {max}: {count}',
    'crq.course': 'کورس: {title}',
    'crq.noCourse': 'کورس خوانده نشد',
    'crq.by': 'نویسنده: {name}',
    'crq.anon': 'یک شاگرد',
    'crq.when': 'تاریخ فرستادن: {date}',
    'crq.words': 'آنچه شاگرد نوشته است',
    'crq.reasonLabel': 'دلیل (برای برداشتن لازم است؛ شاگرد آن را می‌خواند)',
    'crq.reasonHint': 'مثلاً: از شاگرد دیگری نام می‌برد، یا خدمت دیگری را تبلیغ می‌کند',
    'crq.publish': 'نشر',
    'crq.withdraw': 'برداشتن',
    'crq.working': 'در حال اجرا…',
    'crq.published': 'نشر شد. در صفحهٔ کورس است و نمره‌اش شمرده می‌شود.',
    'crq.withdrawn':
      'برداشته شد. نه نمایش داده می‌شود و نه شمرده می‌شود، و شاگرد می‌تواند دلیل را بخواند.',
    'crq.foot':
      'نظر شاگرد هرگز تعیین نمی‌کند که کورسی نشر شود یا نه، و هیچ چیز در این صفحه کورسی را تأیید نمی‌کند.',
    'crq.footLink': 'بازنگری‌های علمی',
    'crq.eSignedOut': 'دوباره داخل شوید، سپس تصمیم بگیرید.',
    'crq.eNotYours': 'تنها کارمندان تصمیم می‌گیرند که اینجا چه چیزی نشر شود. چیزی تغییر نکرد.',
    'crq.eReason': 'اول دلیل را بنویسید. هیچ نظری بدون دلیل برداشته نمی‌شود.',
    'crq.eLong': 'این دلیل بسیار دراز است. بیشترین شمار حروف: {max}',
    'crq.eGone': 'این نظر دیگر وجود ندارد. شاید شاگرد آن را حذف کرده باشد. چیزی تغییر نکرد.',
    'crq.eDecided':
      'کس دیگری پیش‌تر دربارهٔ این نظر تصمیم گرفته است. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'crq.eEdited':
      'شاگرد پس از باز شدن این صفحه این نظر را تغییر داد. چیزی نشر یا برداشته نشد. صفحه را دوباره باز کنید و بخوانید فعلاً چه نوشته است.',
    'crq.eRefused': 'ثبت نشد. صفحه را دوباره باز کنید تا ببینید چه چیزی در انتظار است.',
    'crq.eUnsure':
      'هیچ‌کس گفته نمی‌تواند که ثبت شد یا نه. صفحه را دوباره باز کنید و پیش از تصمیم دوباره نگاه کنید.',
  },
  tr: {
    'crq.eyebrow': 'Yönetim',
    'crq.title': 'Okunmayı bekleyen öğrenci değerlendirmeleri',
    'crq.lede':
      'Kursa kayıtlı öğrencilerin bir kurs hakkında yazdıkları; bir görevli okuyana kadar bekletilir. Yazısız bir puan bekletilmez ve burada değildir. Bu, öğrencilerin kurs hakkındaki görüşüdür; ilmî bir inceleme değildir.',
    'crq.rule':
      'Burada bekleyen bir değerlendirmenin puanı zaten sayılır; yalnızca yazısı bekler. Yayımladığınız değerlendirme kurs sayfasında gösterilir ve puanı sayılır. Geri çektiğiniz değerlendirme gösterilmez ve sayılmaz; gerekçeniz öğrenciye gösterilir. Öğrencinin yazdığını kimse değiştiremez.',
    'crq.flagOff':
      '{flag} anahtarı kapalı, bu yüzden kimse yeni değerlendirme yazamaz. Zaten bekleyenler hakkında yine de karar verilebilir.',
    'crq.unread':
      'Değerlendirmeler şu anda okunamadı. Hiçbir şey değişmedi. Biraz sonra yeniden deneyin.',
    'crq.none': 'Okunmayı bekleyen bir şey yok.',
    'crq.waiting': 'Okunmayı bekleyen: {count}',
    'crq.order': 'En eskisi en başta.',
    'crq.more':
      'Bu sayfanın gösterdiğinden fazlası bekliyor. Burada gösterilen, en eskiler: {count}. Bunlar karara bağlanınca geri kalanı için sayfayı yeniden yükleyin.',
    'crq.stars': 'Yıldız, {max} üzerinden: {count}',
    'crq.course': 'Kurs: {title}',
    'crq.noCourse': 'Kurs okunamadı',
    'crq.by': 'Yazan: {name}',
    'crq.anon': 'Bir öğrenci',
    'crq.when': 'Gönderilme: {date}',
    'crq.words': 'Öğrencinin yazdığı',
    'crq.reasonLabel': 'Gerekçe (geri çekmek için gerekli; öğrenci bunu okur)',
    'crq.reasonHint':
      'Örneğin: başka bir öğrencinin adını veriyor ya da başka bir hizmetin reklamını yapıyor',
    'crq.publish': 'Yayımla',
    'crq.withdraw': 'Geri çek',
    'crq.working': 'Çalışıyor…',
    'crq.published': 'Yayımlandı. Kurs sayfasında ve puanı sayılıyor.',
    'crq.withdrawn': 'Geri çekildi. Gösterilmiyor ve sayılmıyor; öğrenci gerekçeyi okuyabilir.',
    'crq.foot':
      'Bir öğrencinin değerlendirmesi bir kursun yayımlanıp yayımlanmayacağını asla belirlemez ve bu sayfadaki hiçbir şey bir kursu onaylamaz.',
    'crq.footLink': 'İlmî incelemeler',
    'crq.eSignedOut': 'Yeniden oturum açın, sonra karar verin.',
    'crq.eNotYours':
      'Burada neyin yayımlanacağına yalnızca görevliler karar verir. Hiçbir şey değişmedi.',
    'crq.eReason': 'Önce gerekçeyi yazın. Gerekçesiz hiçbir değerlendirme geri çekilmez.',
    'crq.eLong': 'Bu gerekçe çok uzun. İzin verilen en fazla karakter: {max}',
    'crq.eGone': 'Bu değerlendirme artık yok. Öğrenci kaldırmış olabilir. Hiçbir şey değişmedi.',
    'crq.eDecided':
      'Bu değerlendirme hakkında başka biri zaten karar verdi. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'crq.eEdited':
      'Öğrenci, bu sayfa yüklendikten sonra bu değerlendirmeyi değiştirdi. Hiçbir şey yayımlanmadı ya da geri çekilmedi. Sayfayı yeniden yükleyin ve şimdi ne yazdığını okuyun.',
    'crq.eRefused': 'Kaydedilmedi. Neyin beklediğini görmek için sayfayı yeniden yükleyin.',
    'crq.eUnsure':
      'Bunun kaydedilip kaydedilmediğini kimse söyleyemez. Sayfayı yeniden yükleyin ve yeniden karar vermeden önce bakın.',
  },
  id: {
    'crq.eyebrow': 'Administrasi',
    'crq.title': 'Ulasan peserta didik yang menunggu dibaca',
    'crq.lede':
      'Apa yang ditulis peserta didik terdaftar tentang sebuah kursus, ditahan sampai seorang staf membacanya. Penilaian tanpa tulisan tidak ditahan dan tidak ada di sini. Ini pendapat peserta didik tentang kursus, bukan tinjauan keilmuan.',
    'crq.rule':
      'Penilaian dari ulasan yang menunggu di sini sudah dihitung; hanya tulisannya yang menunggu. Ulasan yang Anda terbitkan ditampilkan di halaman kursus dan penilaiannya dihitung. Ulasan yang Anda tarik tidak ditampilkan dan tidak dihitung, dan alasan Anda diperlihatkan kepada peserta didik. Tidak seorang pun dapat mengubah tulisan peserta didik.',
    'crq.flagOff':
      'Sakelar {flag} mati, jadi tidak ada yang dapat menulis ulasan baru. Yang sudah menunggu masih dapat diputuskan.',
    'crq.unread':
      'Ulasan tidak dapat dibaca saat ini. Tidak ada yang berubah. Coba lagi sebentar lagi.',
    'crq.none': 'Tidak ada yang menunggu dibaca.',
    'crq.waiting': 'Menunggu dibaca: {count}',
    'crq.order': 'Yang paling lama ada di urutan pertama.',
    'crq.more':
      'Yang menunggu lebih banyak daripada yang ditampilkan halaman ini. Ditampilkan di sini, yang paling lama: {count}. Muat ulang halaman untuk sisanya setelah semua ini diputuskan.',
    'crq.stars': 'Bintang, dari {max}: {count}',
    'crq.course': 'Kursus: {title}',
    'crq.noCourse': 'Kursus tidak dapat dibaca',
    'crq.by': 'Ditulis oleh: {name}',
    'crq.anon': 'Seorang peserta didik',
    'crq.when': 'Dikirim: {date}',
    'crq.words': 'Yang ditulis peserta didik',
    'crq.reasonLabel': 'Alasan (wajib untuk menarik; peserta didik membacanya)',
    'crq.reasonHint': 'Misalnya: menyebut nama peserta didik lain, atau mengiklankan layanan lain',
    'crq.publish': 'Terbitkan',
    'crq.withdraw': 'Tarik',
    'crq.working': 'Sedang diproses…',
    'crq.published': 'Diterbitkan. Ulasan ada di halaman kursus dan penilaiannya dihitung.',
    'crq.withdrawn':
      'Ditarik. Ulasan tidak ditampilkan dan tidak dihitung, dan peserta didik dapat membaca alasannya.',
    'crq.foot':
      'Ulasan peserta didik tidak pernah menentukan apakah sebuah kursus diterbitkan, dan tidak ada apa pun di halaman ini yang menyetujui sebuah kursus.',
    'crq.footLink': 'Tinjauan keilmuan',
    'crq.eSignedOut': 'Masuk lagi, lalu putuskan.',
    'crq.eNotYours':
      'Hanya staf yang memutuskan apa yang diterbitkan di sini. Tidak ada yang berubah.',
    'crq.eReason': 'Tulis alasannya terlebih dahulu. Ulasan tidak ditarik tanpa alasan.',
    'crq.eLong': 'Alasan itu terlalu panjang. Jumlah karakter paling banyak: {max}',
    'crq.eGone':
      'Ulasan itu sudah tidak ada. Mungkin peserta didik menghapusnya. Tidak ada yang berubah.',
    'crq.eDecided':
      'Orang lain sudah memutuskan ulasan ini. Tidak ada yang berubah. Muat ulang halaman.',
    'crq.eEdited':
      'Peserta didik mengubah ulasan ini setelah halaman ini dimuat. Tidak ada yang diterbitkan atau ditarik. Muat ulang halaman dan baca isinya sekarang.',
    'crq.eRefused': 'Tidak dicatat. Muat ulang halaman untuk melihat apa yang menunggu.',
    'crq.eUnsure':
      'Tidak ada yang dapat memastikan apakah itu tercatat. Muat ulang halaman dan lihat dahulu sebelum memutuskannya lagi.',
  },
  ms: {
    'crq.eyebrow': 'Pentadbiran',
    'crq.title': 'Ulasan pelajar yang menunggu untuk dibaca',
    'crq.lede':
      'Apa yang ditulis oleh pelajar berdaftar tentang sesuatu kursus, ditahan sehingga seorang kakitangan membacanya. Penilaian tanpa tulisan tidak ditahan dan tiada di sini. Ini pendapat pelajar tentang kursus, bukan semakan ilmiah.',
    'crq.rule':
      'Penilaian bagi ulasan yang menunggu di sini sudah dikira; hanya tulisannya yang menunggu. Ulasan yang anda terbitkan dipaparkan di halaman kursus dan penilaiannya dikira. Ulasan yang anda tarik balik tidak dipaparkan dan tidak dikira, dan sebab anda ditunjukkan kepada pelajar. Tiada sesiapa boleh mengubah tulisan pelajar.',
    'crq.flagOff':
      'Suis {flag} dimatikan, jadi tiada sesiapa boleh menulis ulasan baharu. Yang sudah menunggu masih boleh diputuskan.',
    'crq.unread':
      'Ulasan tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Cuba lagi sebentar lagi.',
    'crq.none': 'Tiada apa-apa yang menunggu untuk dibaca.',
    'crq.waiting': 'Menunggu untuk dibaca: {count}',
    'crq.order': 'Yang paling lama di tempat pertama.',
    'crq.more':
      'Yang menunggu lebih banyak daripada yang dipaparkan di halaman ini. Dipaparkan di sini, yang paling lama: {count}. Muat semula halaman untuk selebihnya selepas semua ini diputuskan.',
    'crq.stars': 'Bintang, daripada {max}: {count}',
    'crq.course': 'Kursus: {title}',
    'crq.noCourse': 'Kursus tidak dapat dibaca',
    'crq.by': 'Ditulis oleh: {name}',
    'crq.anon': 'Seorang pelajar',
    'crq.when': 'Dihantar: {date}',
    'crq.words': 'Apa yang ditulis oleh pelajar',
    'crq.reasonLabel': 'Sebab (wajib untuk menarik balik; pelajar membacanya)',
    'crq.reasonHint': 'Contohnya: menyebut nama pelajar lain, atau mengiklankan perkhidmatan lain',
    'crq.publish': 'Terbitkan',
    'crq.withdraw': 'Tarik balik',
    'crq.working': 'Sedang diproses…',
    'crq.published': 'Diterbitkan. Ulasan ada di halaman kursus dan penilaiannya dikira.',
    'crq.withdrawn':
      'Ditarik balik. Ulasan tidak dipaparkan dan tidak dikira, dan pelajar boleh membaca sebabnya.',
    'crq.foot':
      'Ulasan pelajar tidak pernah menentukan sama ada sesuatu kursus diterbitkan, dan tiada apa-apa di halaman ini yang meluluskan sesuatu kursus.',
    'crq.footLink': 'Semakan ilmiah',
    'crq.eSignedOut': 'Log masuk semula, kemudian buat keputusan.',
    'crq.eNotYours':
      'Hanya kakitangan yang memutuskan apa yang diterbitkan di sini. Tiada apa-apa yang berubah.',
    'crq.eReason': 'Tulis sebabnya dahulu. Ulasan tidak ditarik balik tanpa sebab.',
    'crq.eLong': 'Sebab itu terlalu panjang. Bilangan aksara paling banyak: {max}',
    'crq.eGone':
      'Ulasan itu sudah tiada. Mungkin pelajar telah membuangnya. Tiada apa-apa yang berubah.',
    'crq.eDecided':
      'Orang lain sudah memutuskan ulasan ini. Tiada apa-apa yang berubah. Muat semula halaman.',
    'crq.eEdited':
      'Pelajar mengubah ulasan ini selepas halaman ini dimuatkan. Tiada apa-apa yang diterbitkan atau ditarik balik. Muat semula halaman dan baca kandungannya sekarang.',
    'crq.eRefused': 'Tidak direkodkan. Muat semula halaman untuk melihat apa yang menunggu.',
    'crq.eUnsure':
      'Tiada sesiapa dapat memastikan sama ada itu direkodkan. Muat semula halaman dan lihat dahulu sebelum memutuskannya lagi.',
  },
  bn: {
    'crq.eyebrow': 'প্রশাসন',
    'crq.title': 'পড়ার অপেক্ষায় থাকা শিক্ষার্থীদের পর্যালোচনা',
    'crq.lede':
      'কোর্সে ভর্তি শিক্ষার্থীরা কোনো কোর্স সম্পর্কে যা লিখেছেন, একজন কর্মী তা পড়া পর্যন্ত আটকে রাখা হয়েছে। লেখা ছাড়া শুধু রেটিং আটকে রাখা হয় না এবং তা এখানে নেই। এটি কোর্স সম্পর্কে শিক্ষার্থীদের মত, আলেমদের পর্যালোচনা নয়।',
    'crq.rule':
      'এখানে অপেক্ষায় থাকা পর্যালোচনার রেটিং আগেই গণনা করা হয়েছে; শুধু তার লেখা অপেক্ষায় থাকে। আপনি যে পর্যালোচনা প্রকাশ করেন তা কোর্সের পাতায় দেখানো হয় এবং তার রেটিং গণনা করা হয়। আপনি যে পর্যালোচনা প্রত্যাহার করেন তা দেখানো হয় না, গণনাও করা হয় না, এবং আপনার কারণ শিক্ষার্থীকে দেখানো হয়। শিক্ষার্থীর লেখা কেউ বদলাতে পারে না।',
    'crq.flagOff':
      'সুইচ {flag} বন্ধ আছে, তাই কেউ নতুন পর্যালোচনা লিখতে পারবে না। যা আগে থেকে অপেক্ষায় আছে তার সিদ্ধান্ত এখনো নেওয়া যায়।',
    'crq.unread': 'পর্যালোচনাগুলো এখন পড়া যায়নি। কিছুই বদলায়নি। একটু পরে আবার চেষ্টা করুন।',
    'crq.none': 'পড়ার অপেক্ষায় কিছু নেই।',
    'crq.waiting': 'পড়ার অপেক্ষায়: {count}',
    'crq.order': 'সবচেয়ে পুরোনোটি প্রথমে।',
    'crq.more':
      'এই পাতা যতগুলো দেখাচ্ছে তার চেয়ে বেশি অপেক্ষায় আছে। এখানে দেখানো হয়েছে, সবচেয়ে পুরোনো: {count}। এগুলোর সিদ্ধান্ত হলে বাকিগুলোর জন্য পাতাটি আবার লোড করুন।',
    'crq.stars': 'তারা, {max}-এর মধ্যে: {count}',
    'crq.course': 'কোর্স: {title}',
    'crq.noCourse': 'কোর্সটি পড়া যায়নি',
    'crq.by': 'লিখেছেন: {name}',
    'crq.anon': 'একজন শিক্ষার্থী',
    'crq.when': 'পাঠানো হয়েছে: {date}',
    'crq.words': 'শিক্ষার্থী যা লিখেছেন',
    'crq.reasonLabel': 'কারণ (প্রত্যাহারের জন্য আবশ্যক; শিক্ষার্থী এটি পড়েন)',
    'crq.reasonHint': 'যেমন: এতে অন্য শিক্ষার্থীর নাম আছে, বা এটি অন্য কোনো সেবার বিজ্ঞাপন',
    'crq.publish': 'প্রকাশ করুন',
    'crq.withdraw': 'প্রত্যাহার করুন',
    'crq.working': 'কাজ চলছে…',
    'crq.published': 'প্রকাশিত হয়েছে। এটি কোর্সের পাতায় আছে এবং এর রেটিং গণনা করা হচ্ছে।',
    'crq.withdrawn':
      'প্রত্যাহার করা হয়েছে। এটি দেখানো হয় না, গণনাও করা হয় না, এবং শিক্ষার্থী কারণটি পড়তে পারেন।',
    'crq.foot':
      'শিক্ষার্থীর পর্যালোচনা কখনো ঠিক করে না কোনো কোর্স প্রকাশিত হবে কি না, এবং এই পাতার কিছুই কোনো কোর্স অনুমোদন করে না।',
    'crq.footLink': 'আলেমদের পর্যালোচনা',
    'crq.eSignedOut': 'আবার সাইন ইন করুন, তারপর সিদ্ধান্ত নিন।',
    'crq.eNotYours': 'এখানে কী প্রকাশিত হবে তা শুধু কর্মীরাই ঠিক করেন। কিছুই বদলায়নি।',
    'crq.eReason': 'আগে কারণটি লিখুন। কারণ ছাড়া কোনো পর্যালোচনা প্রত্যাহার করা হয় না।',
    'crq.eLong': 'এই কারণটি অনেক বড়। সর্বোচ্চ অক্ষর: {max}',
    'crq.eGone': 'এই পর্যালোচনাটি আর নেই। শিক্ষার্থী হয়তো এটি সরিয়ে ফেলেছেন। কিছুই বদলায়নি।',
    'crq.eDecided':
      'অন্য কেউ আগেই এই পর্যালোচনার সিদ্ধান্ত নিয়েছেন। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'crq.eEdited':
      'এই পাতা লোড হওয়ার পর শিক্ষার্থী এই পর্যালোচনাটি বদলেছেন। কিছুই প্রকাশিত বা প্রত্যাহার করা হয়নি। পাতাটি আবার লোড করুন এবং এখন এতে কী লেখা আছে পড়ুন।',
    'crq.eRefused': 'এটি নথিভুক্ত হয়নি। কী অপেক্ষায় আছে দেখতে পাতাটি আবার লোড করুন।',
    'crq.eUnsure':
      'এটি নথিভুক্ত হয়েছে কি না কেউ বলতে পারে না। পাতাটি আবার লোড করুন এবং আবার সিদ্ধান্ত নেওয়ার আগে দেখে নিন।',
  },
  hi: {
    'crq.eyebrow': 'प्रशासन',
    'crq.title': 'पढ़े जाने की प्रतीक्षा में शिक्षार्थियों की समीक्षाएँ',
    'crq.lede':
      'कोर्स में नामांकित शिक्षार्थियों ने किसी कोर्स के बारे में जो लिखा, वह तब तक रोका गया है जब तक कोई कर्मचारी उसे पढ़ न ले। बिना शब्दों की रेटिंग रोकी नहीं जाती और यहाँ नहीं है। यह कोर्स के बारे में शिक्षार्थियों की राय है, विद्वानों की समीक्षा नहीं।',
    'crq.rule':
      'जो समीक्षा यहाँ प्रतीक्षा में है उसकी रेटिंग पहले ही गिनी जा चुकी है; केवल उसके शब्द प्रतीक्षा करते हैं। जो समीक्षा आप प्रकाशित करते हैं वह कोर्स के पेज पर दिखाई जाती है और उसकी रेटिंग गिनी जाती है। जो समीक्षा आप वापस लेते हैं वह न दिखाई जाती है न गिनी जाती है, और शिक्षार्थी को आपका कारण दिखाया जाता है। शिक्षार्थी का लिखा कोई नहीं बदल सकता।',
    'crq.flagOff':
      'स्विच {flag} बंद है, इसलिए कोई नई समीक्षा नहीं लिख सकता। जो पहले से प्रतीक्षा में है उस पर अब भी निर्णय लिया जा सकता है।',
    'crq.unread': 'समीक्षाएँ अभी पढ़ी नहीं जा सकीं। कुछ नहीं बदला। थोड़ी देर में फिर कोशिश करें।',
    'crq.none': 'पढ़े जाने की प्रतीक्षा में कुछ नहीं है।',
    'crq.waiting': 'पढ़े जाने की प्रतीक्षा में: {count}',
    'crq.order': 'सबसे पुरानी सबसे पहले है।',
    'crq.more':
      'यह पेज जितनी दिखाता है उससे ज़्यादा प्रतीक्षा में हैं। यहाँ दिखाई गईं, सबसे पुरानी: {count}। इन पर निर्णय हो जाने के बाद बाक़ी के लिए पेज फिर से लोड करें।',
    'crq.stars': 'सितारे, {max} में से: {count}',
    'crq.course': 'कोर्स: {title}',
    'crq.noCourse': 'कोर्स पढ़ा नहीं जा सका',
    'crq.by': 'लिखने वाला: {name}',
    'crq.anon': 'एक शिक्षार्थी',
    'crq.when': 'भेजी गई: {date}',
    'crq.words': 'शिक्षार्थी ने जो लिखा',
    'crq.reasonLabel': 'कारण (वापस लेने के लिए ज़रूरी; शिक्षार्थी इसे पढ़ता है)',
    'crq.reasonHint':
      'उदाहरण के लिए: इसमें किसी और शिक्षार्थी का नाम है, या यह किसी और सेवा का विज्ञापन है',
    'crq.publish': 'प्रकाशित करें',
    'crq.withdraw': 'वापस लें',
    'crq.working': 'काम चल रहा है…',
    'crq.published': 'प्रकाशित हो गई। यह कोर्स के पेज पर है और इसकी रेटिंग गिनी जा रही है।',
    'crq.withdrawn':
      'वापस ले ली गई। यह न दिखाई जाती है न गिनी जाती है, और शिक्षार्थी कारण पढ़ सकता है।',
    'crq.foot':
      'शिक्षार्थी की समीक्षा कभी यह तय नहीं करती कि कोई कोर्स प्रकाशित होगा या नहीं, और इस पेज पर कुछ भी किसी कोर्स को स्वीकृत नहीं करता।',
    'crq.footLink': 'विद्वानों की समीक्षाएँ',
    'crq.eSignedOut': 'दोबारा साइन इन करें, फिर निर्णय लें।',
    'crq.eNotYours': 'यहाँ क्या प्रकाशित हो, यह केवल कर्मचारी तय करते हैं। कुछ नहीं बदला।',
    'crq.eReason': 'पहले कारण लिखें। बिना कारण के कोई समीक्षा वापस नहीं ली जाती।',
    'crq.eLong': 'यह कारण बहुत लंबा है। ज़्यादा से ज़्यादा अक्षर: {max}',
    'crq.eGone': 'यह समीक्षा अब नहीं है। हो सकता है शिक्षार्थी ने इसे हटा दिया हो। कुछ नहीं बदला।',
    'crq.eDecided':
      'किसी और ने इस समीक्षा पर पहले ही निर्णय ले लिया है। कुछ नहीं बदला। पेज फिर से लोड करें।',
    'crq.eEdited':
      'इस पेज के लोड होने के बाद शिक्षार्थी ने यह समीक्षा बदल दी। न कुछ प्रकाशित हुआ न वापस लिया गया। पेज फिर से लोड करें और पढ़ें कि अब इसमें क्या लिखा है।',
    'crq.eRefused': 'यह दर्ज नहीं हुआ। क्या प्रतीक्षा में है यह देखने के लिए पेज फिर से लोड करें।',
    'crq.eUnsure':
      'कोई नहीं बता सकता कि यह दर्ज हुआ या नहीं। पेज फिर से लोड करें और दोबारा निर्णय लेने से पहले देख लें।',
  },
  fr: {
    'crq.eyebrow': 'Administration',
    'crq.title': 'Avis d’apprenants en attente de lecture',
    'crq.lede':
      'Ce que des apprenants inscrits ont écrit sur un cours, retenu jusqu’à ce qu’un membre de l’équipe l’ait lu. Une note sans texte n’est pas retenue et n’est pas ici. C’est ce que les apprenants ont pensé d’un cours. Ce n’est pas une relecture par des savants.',
    'crq.rule':
      'La note d’un avis en attente ici est déjà comptée ; seul son texte attend. Un avis que vous publiez est affiché sur la page du cours et sa note est comptée. Un avis que vous retirez n’est ni affiché ni compté, et votre motif est montré à l’apprenant. Personne ne peut modifier ce qu’un apprenant a écrit.',
    'crq.flagOff':
      'L’interrupteur {flag} est éteint, donc personne ne peut écrire de nouvel avis. Ce qui attend déjà peut encore être décidé.',
    'crq.unread':
      'Les avis n’ont pas pu être lus pour l’instant. Rien n’a été modifié. Réessayez dans un instant.',
    'crq.none': 'Rien n’attend d’être lu.',
    'crq.waiting': 'En attente de lecture : {count}',
    'crq.order': 'Le plus ancien est en premier.',
    'crq.more':
      'Il en attend plus que cette page n’en montre. Montrés ici, les plus anciens : {count}. Rechargez la page pour le reste une fois ceux-ci décidés.',
    'crq.stars': 'Étoiles, sur {max} : {count}',
    'crq.course': 'Cours : {title}',
    'crq.noCourse': 'Le cours n’a pas pu être lu',
    'crq.by': 'Écrit par : {name}',
    'crq.anon': 'Un apprenant',
    'crq.when': 'Envoyé le : {date}',
    'crq.words': 'Ce que l’apprenant a écrit',
    'crq.reasonLabel': 'Motif (nécessaire pour retirer ; l’apprenant le lit)',
    'crq.reasonHint':
      'Par exemple : il nomme un autre apprenant, ou il fait la publicité d’un autre service',
    'crq.publish': 'Publier',
    'crq.withdraw': 'Retirer',
    'crq.working': 'En cours…',
    'crq.published': 'Publié. Il est sur la page du cours et sa note est comptée.',
    'crq.withdrawn': 'Retiré. Il n’est ni affiché ni compté, et l’apprenant peut lire le motif.',
    'crq.foot':
      'L’avis d’un apprenant ne décide jamais si un cours est publié, et rien sur cette page n’approuve un cours.',
    'crq.footLink': 'Relectures par des savants',
    'crq.eSignedOut': 'Reconnectez-vous, puis décidez.',
    'crq.eNotYours': 'Seule l’équipe décide de ce qui est publié ici. Rien n’a été modifié.',
    'crq.eReason': 'Écrivez d’abord le motif. Aucun avis n’est retiré sans motif.',
    'crq.eLong': 'Ce motif est trop long. Nombre maximal de caractères : {max}',
    'crq.eGone':
      'Cet avis n’est plus là. L’apprenant l’a peut-être supprimé. Rien n’a été modifié.',
    'crq.eDecided':
      'Quelqu’un d’autre a déjà décidé de cet avis. Rien n’a été modifié. Rechargez la page.',
    'crq.eEdited':
      'L’apprenant a modifié cet avis après le chargement de cette page. Rien n’a été publié ni retiré. Rechargez la page et lisez ce qu’il dit maintenant.',
    'crq.eRefused': 'Rien n’a été consigné. Rechargez la page pour voir ce qui attend.',
    'crq.eUnsure':
      'Personne ne peut dire si cela a été consigné. Rechargez la page et regardez avant de décider à nouveau.',
  },
  es: {
    'crq.eyebrow': 'Administración',
    'crq.title': 'Opiniones de alumnos en espera de lectura',
    'crq.lede':
      'Lo que alumnos inscritos escribieron sobre un curso, retenido hasta que alguien del personal lo haya leído. Una valoración sin texto no se retiene y no está aquí. Es lo que los alumnos pensaron de un curso. No es una revisión de eruditos.',
    'crq.rule':
      'La valoración de una opinión que espera aquí ya cuenta; solo su texto espera. Una opinión que usted publica se muestra en la página del curso y su valoración cuenta. Una opinión que usted retira no se muestra ni cuenta, y al alumno se le muestra su motivo. Nadie puede cambiar lo que escribió un alumno.',
    'crq.flagOff':
      'El interruptor {flag} está apagado, así que nadie puede escribir una opinión nueva. Lo que ya espera todavía se puede decidir.',
    'crq.unread':
      'No se pudieron leer las opiniones en este momento. No se cambió nada. Inténtelo de nuevo en un momento.',
    'crq.none': 'No hay nada esperando lectura.',
    'crq.waiting': 'Esperando lectura: {count}',
    'crq.order': 'La más antigua va primero.',
    'crq.more':
      'Esperan más de las que muestra esta página. Mostradas aquí, las más antiguas: {count}. Vuelva a cargar la página para ver el resto cuando estas estén decididas.',
    'crq.stars': 'Estrellas, de {max}: {count}',
    'crq.course': 'Curso: {title}',
    'crq.noCourse': 'No se pudo leer el curso',
    'crq.by': 'Escrita por: {name}',
    'crq.anon': 'Un alumno',
    'crq.when': 'Enviada: {date}',
    'crq.words': 'Lo que escribió el alumno',
    'crq.reasonLabel': 'Motivo (necesario para retirar; el alumno lo lee)',
    'crq.reasonHint': 'Por ejemplo: nombra a otro alumno, o hace publicidad de otro servicio',
    'crq.publish': 'Publicar',
    'crq.withdraw': 'Retirar',
    'crq.working': 'Procesando…',
    'crq.published': 'Publicada. Está en la página del curso y su valoración cuenta.',
    'crq.withdrawn': 'Retirada. No se muestra ni cuenta, y el alumno puede leer el motivo.',
    'crq.foot':
      'La opinión de un alumno nunca decide si un curso se publica, y nada en esta página aprueba un curso.',
    'crq.footLink': 'Revisiones de eruditos',
    'crq.eSignedOut': 'Inicie sesión de nuevo y luego decida.',
    'crq.eNotYours': 'Solo el personal decide qué se publica aquí. No se cambió nada.',
    'crq.eReason': 'Escriba primero el motivo. Ninguna opinión se retira sin motivo.',
    'crq.eLong': 'Ese motivo es demasiado largo. Número máximo de caracteres: {max}',
    'crq.eGone':
      'Esa opinión ya no está. Puede que el alumno la haya eliminado. No se cambió nada.',
    'crq.eDecided':
      'Otra persona ya decidió sobre esta opinión. No se cambió nada. Vuelva a cargar la página.',
    'crq.eEdited':
      'El alumno cambió esta opinión después de que se cargara esta página. No se publicó ni se retiró nada. Vuelva a cargar la página y lea lo que dice ahora.',
    'crq.eRefused': 'No se registró. Vuelva a cargar la página para ver qué espera.',
    'crq.eUnsure':
      'Nadie puede decir si eso se registró. Vuelva a cargar la página y mire antes de decidir otra vez.',
  },
  pt: {
    'crq.eyebrow': 'Administração',
    'crq.title': 'Opiniões de alunos à espera de leitura',
    'crq.lede':
      'O que alunos inscritos escreveram sobre um curso, retido até que alguém da equipa o tenha lido. Uma avaliação sem texto não é retida e não está aqui. É o que os alunos pensaram de um curso. Não é uma revisão de estudiosos.',
    'crq.rule':
      'A avaliação de uma opinião que aguarda aqui já conta; só o texto fica à espera. Uma opinião que publica é mostrada na página do curso e a sua avaliação conta. Uma opinião que retira não é mostrada nem conta, e o seu motivo é mostrado ao aluno. Ninguém pode alterar o que um aluno escreveu.',
    'crq.flagOff':
      'O interruptor {flag} está desligado, por isso ninguém pode escrever uma opinião nova. O que já está à espera ainda pode ser decidido.',
    'crq.unread':
      'Não foi possível ler as opiniões neste momento. Nada foi alterado. Tente de novo daqui a pouco.',
    'crq.none': 'Nada está à espera de leitura.',
    'crq.waiting': 'À espera de leitura: {count}',
    'crq.order': 'A mais antiga está em primeiro lugar.',
    'crq.more':
      'Há mais à espera do que esta página mostra. Mostradas aqui, as mais antigas: {count}. Volte a carregar a página para ver o resto quando estas estiverem decididas.',
    'crq.stars': 'Estrelas, de {max}: {count}',
    'crq.course': 'Curso: {title}',
    'crq.noCourse': 'Não foi possível ler o curso',
    'crq.by': 'Escrita por: {name}',
    'crq.anon': 'Um aluno',
    'crq.when': 'Enviada: {date}',
    'crq.words': 'O que o aluno escreveu',
    'crq.reasonLabel': 'Motivo (necessário para retirar; o aluno lê-o)',
    'crq.reasonHint': 'Por exemplo: nomeia outro aluno, ou faz publicidade a outro serviço',
    'crq.publish': 'Publicar',
    'crq.withdraw': 'Retirar',
    'crq.working': 'A processar…',
    'crq.published': 'Publicada. Está na página do curso e a sua avaliação conta.',
    'crq.withdrawn': 'Retirada. Não é mostrada nem conta, e o aluno pode ler o motivo.',
    'crq.foot':
      'A opinião de um aluno nunca decide se um curso é publicado, e nada nesta página aprova um curso.',
    'crq.footLink': 'Revisões de estudiosos',
    'crq.eSignedOut': 'Inicie sessão de novo e depois decida.',
    'crq.eNotYours': 'Só a equipa decide o que é publicado aqui. Nada foi alterado.',
    'crq.eReason': 'Escreva primeiro o motivo. Nenhuma opinião é retirada sem motivo.',
    'crq.eLong': 'Esse motivo é demasiado longo. Número máximo de caracteres: {max}',
    'crq.eGone': 'Essa opinião já não está lá. O aluno pode tê-la removido. Nada foi alterado.',
    'crq.eDecided':
      'Outra pessoa já decidiu sobre esta opinião. Nada foi alterado. Volte a carregar a página.',
    'crq.eEdited':
      'O aluno alterou esta opinião depois de esta página ter sido carregada. Nada foi publicado nem retirado. Volte a carregar a página e leia o que diz agora.',
    'crq.eRefused': 'Não foi registado. Volte a carregar a página para ver o que está à espera.',
    'crq.eUnsure':
      'Ninguém pode dizer se isso foi registado. Volte a carregar a página e veja antes de decidir outra vez.',
  },
  sw: {
    'crq.eyebrow': 'Usimamizi',
    'crq.title': 'Maoni ya wanafunzi yanayosubiri kusomwa',
    'crq.lede':
      'Yale ambayo wanafunzi waliosajiliwa wameandika kuhusu kozi, yamezuiwa hadi mfanyakazi ayasome. Tathmini isiyo na maneno haizuiwi na haipo hapa. Haya ni maoni ya wanafunzi kuhusu kozi. Si mapitio ya wanazuoni.',
    'crq.rule':
      'Tathmini ya maoni yanayosubiri hapa tayari imehesabiwa; ni maneno yake tu yanayosubiri. Maoni unayoyachapisha huonyeshwa kwenye ukurasa wa kozi na tathmini yake huhesabiwa. Maoni unayoyaondoa hayaonyeshwi wala hayahesabiwi, na mwanafunzi huonyeshwa sababu yako. Hakuna anayeweza kubadilisha alichoandika mwanafunzi.',
    'crq.flagOff':
      'Swichi {flag} imezimwa, kwa hiyo hakuna anayeweza kuandika maoni mapya. Yaliyokwisha kusubiri bado yanaweza kuamuliwa.',
    'crq.unread':
      'Maoni hayakuweza kusomwa kwa sasa. Hakuna kilichobadilishwa. Jaribu tena baada ya muda mfupi.',
    'crq.none': 'Hakuna kinachosubiri kusomwa.',
    'crq.waiting': 'Yanasubiri kusomwa: {count}',
    'crq.order': 'Ya zamani zaidi yako kwanza.',
    'crq.more':
      'Yanayosubiri ni mengi kuliko ukurasa huu unavyoonyesha. Yaliyoonyeshwa hapa, ya zamani zaidi: {count}. Pakia ukurasa upya kwa yaliyobaki baada ya haya kuamuliwa.',
    'crq.stars': 'Nyota, kati ya {max}: {count}',
    'crq.course': 'Kozi: {title}',
    'crq.noCourse': 'Kozi haikuweza kusomwa',
    'crq.by': 'Yameandikwa na: {name}',
    'crq.anon': 'Mwanafunzi',
    'crq.when': 'Yalitumwa: {date}',
    'crq.words': 'Alichoandika mwanafunzi',
    'crq.reasonLabel': 'Sababu (inahitajika ili kuondoa; mwanafunzi huisoma)',
    'crq.reasonHint': 'Kwa mfano: yanamtaja mwanafunzi mwingine, au yanatangaza huduma nyingine',
    'crq.publish': 'Chapisha',
    'crq.withdraw': 'Ondoa',
    'crq.working': 'Inafanya kazi…',
    'crq.published': 'Yamechapishwa. Yako kwenye ukurasa wa kozi na tathmini yake inahesabiwa.',
    'crq.withdrawn':
      'Yameondolewa. Hayaonyeshwi wala hayahesabiwi, na mwanafunzi anaweza kusoma sababu.',
    'crq.foot':
      'Maoni ya mwanafunzi kamwe hayaamui kama kozi itachapishwa, na hakuna chochote kwenye ukurasa huu kinachoidhinisha kozi.',
    'crq.footLink': 'Mapitio ya wanazuoni',
    'crq.eSignedOut': 'Ingia tena, kisha uamue.',
    'crq.eNotYours':
      'Ni wafanyakazi pekee wanaoamua kinachochapishwa hapa. Hakuna kilichobadilishwa.',
    'crq.eReason': 'Andika sababu kwanza. Maoni hayaondolewi bila sababu.',
    'crq.eLong': 'Sababu hiyo ni ndefu mno. Idadi kubwa zaidi ya herufi: {max}',
    'crq.eGone': 'Maoni hayo hayapo tena. Huenda mwanafunzi ameyaondoa. Hakuna kilichobadilishwa.',
    'crq.eDecided':
      'Mtu mwingine ameshaamua kuhusu maoni haya. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'crq.eEdited':
      'Mwanafunzi alibadilisha maoni haya baada ya ukurasa huu kupakiwa. Hakuna kilichochapishwa wala kuondolewa. Pakia ukurasa upya na usome yanavyosema sasa.',
    'crq.eRefused': 'Halikuandikwa. Pakia ukurasa upya uone kinachosubiri.',
    'crq.eUnsure':
      'Hakuna anayeweza kusema kama hilo liliandikwa. Pakia ukurasa upya na uangalie kabla ya kuamua tena.',
  },
  af: {
    'crq.eyebrow': 'Administrasie',
    'crq.title': 'Leerders se resensies wat wag om gelees te word',
    'crq.lede':
      'Wat ingeskrewe leerders oor ’n kursus geskryf het, teruggehou totdat ’n personeellid dit gelees het. ’n Gradering sonder woorde word nie teruggehou nie en is nie hier nie. Dit is wat leerders van ’n kursus gedink het. Dit is nie ’n beoordeling deur geleerdes nie.',
    'crq.rule':
      'Die gradering van ’n resensie wat hier wag, is reeds getel; net die woorde daarvan wag. ’n Resensie wat jy publiseer, word op die kursusbladsy gewys en die gradering daarvan word getel. ’n Resensie wat jy terugtrek, word nie gewys of getel nie, en jou rede word aan die leerder gewys. Niemand kan verander wat ’n leerder geskryf het nie.',
    'crq.flagOff':
      'Die skakelaar {flag} is af, dus kan niemand ’n nuwe resensie skryf nie. Daar kan steeds besluit word oor wat reeds wag.',
    'crq.unread':
      'Die resensies kon nie nou gelees word nie. Niks is verander nie. Probeer oor ’n oomblik weer.',
    'crq.none': 'Niks wag om gelees te word nie.',
    'crq.waiting': 'Wag om gelees te word: {count}',
    'crq.order': 'Die oudste is eerste.',
    'crq.more':
      'Meer wag as wat hierdie bladsy wys. Hier gewys, die oudstes: {count}. Laai die bladsy weer vir die res sodra oor hierdie besluit is.',
    'crq.stars': 'Sterre, uit {max}: {count}',
    'crq.course': 'Kursus: {title}',
    'crq.noCourse': 'Die kursus kon nie gelees word nie',
    'crq.by': 'Geskryf deur: {name}',
    'crq.anon': '’n Leerder',
    'crq.when': 'Gestuur: {date}',
    'crq.words': 'Wat die leerder geskryf het',
    'crq.reasonLabel': 'Rede (nodig om terug te trek; die leerder lees dit)',
    'crq.reasonHint':
      'Byvoorbeeld: dit noem ’n ander leerder by die naam, of dit adverteer ’n ander diens',
    'crq.publish': 'Publiseer',
    'crq.withdraw': 'Trek terug',
    'crq.working': 'Besig…',
    'crq.published': 'Gepubliseer. Dit is op die kursusbladsy en die gradering daarvan word getel.',
    'crq.withdrawn':
      'Teruggetrek. Dit word nie gewys of getel nie, en die leerder kan die rede lees.',
    'crq.foot':
      '’n Leerder se resensie besluit nooit of ’n kursus gepubliseer word nie, en niks op hierdie bladsy keur ’n kursus goed nie.',
    'crq.footLink': 'Beoordelings deur geleerdes',
    'crq.eSignedOut': 'Meld weer aan en besluit dan.',
    'crq.eNotYours': 'Net personeel besluit wat hier gepubliseer word. Niks is verander nie.',
    'crq.eReason': 'Skryf eers die rede. Geen resensie word sonder ’n rede teruggetrek nie.',
    'crq.eLong': 'Daardie rede is te lank. Die meeste karakters wat toegelaat word: {max}',
    'crq.eGone':
      'Daardie resensie is nie meer daar nie. Die leerder het dit dalk verwyder. Niks is verander nie.',
    'crq.eDecided':
      'Iemand anders het reeds oor hierdie resensie besluit. Niks is verander nie. Laai die bladsy weer.',
    'crq.eEdited':
      'Die leerder het hierdie resensie verander nadat hierdie bladsy gelaai is. Niks is gepubliseer of teruggetrek nie. Laai die bladsy weer en lees wat dit nou sê.',
    'crq.eRefused': 'Dit is nie aangeteken nie. Laai die bladsy weer om te sien wat wag.',
    'crq.eUnsure':
      'Niemand kan sê of dit aangeteken is nie. Laai die bladsy weer en kyk voordat jy weer besluit.',
  },
  'zh-hans': {
    'crq.eyebrow': '管理',
    'crq.title': '等待阅读的学习者评价',
    'crq.lede': '已报名的学习者对课程写下的文字，在工作人员读过之前先保留。没有文字的评分不会保留，也不在这里。这是学习者对课程的看法，不是学者的审阅。',
    'crq.rule':
      '在这里等待的评价，其评分已经计入；等待的只是文字。你发布的评价会显示在课程页面上，其评分也会计入。你撤下的评价不显示也不计入，学习者会看到你的理由。谁也不能改动学习者写的文字。',
    'crq.flagOff': '开关 {flag} 已关闭，所以没有人能写新的评价。已经在等待的仍然可以处理。',
    'crq.unread': '目前无法读取评价。没有任何更改。请稍后再试。',
    'crq.none': '没有等待阅读的内容。',
    'crq.waiting': '等待阅读：{count}',
    'crq.order': '最早的排在最前。',
    'crq.more': '等待的比本页显示的多。这里显示的是最早的：{count}。这些处理完后，请重新加载页面查看其余的。',
    'crq.stars': '星数，满分 {max}：{count}',
    'crq.course': '课程：{title}',
    'crq.noCourse': '无法读取课程',
    'crq.by': '作者：{name}',
    'crq.anon': '一位学习者',
    'crq.when': '提交日期：{date}',
    'crq.words': '学习者写的文字',
    'crq.reasonLabel': '理由（撤下时必填；学习者会读到）',
    'crq.reasonHint': '例如：点了另一位学习者的名，或为别的服务做广告',
    'crq.publish': '发布',
    'crq.withdraw': '撤下',
    'crq.working': '处理中…',
    'crq.published': '已发布。它在课程页面上，评分已计入。',
    'crq.withdrawn': '已撤下。它不显示也不计入，学习者可以读到理由。',
    'crq.foot': '学习者的评价从不决定课程是否发布，本页上也没有任何东西能批准课程。',
    'crq.footLink': '学者的审阅',
    'crq.eSignedOut': '请重新登录，然后再决定。',
    'crq.eNotYours': '只有工作人员决定这里发布什么。没有任何更改。',
    'crq.eReason': '请先写理由。没有理由就不能撤下评价。',
    'crq.eLong': '理由太长。最多允许的字符数：{max}',
    'crq.eGone': '这条评价已经不在了。可能是学习者删除了它。没有任何更改。',
    'crq.eDecided': '已经有别人处理了这条评价。没有任何更改。请重新加载页面。',
    'crq.eEdited': '本页加载之后，学习者修改了这条评价。没有发布也没有撤下任何内容。请重新加载页面，读一读它现在写了什么。',
    'crq.eRefused': '没有记录。请重新加载页面，查看还有什么在等待。',
    'crq.eUnsure': '无法确定是否已记录。请重新加载页面，先查看，再重新决定。',
  },
  'zh-hant': {
    'crq.eyebrow': '管理',
    'crq.title': '等待閱讀的學習者評價',
    'crq.lede': '已報名的學習者對課程寫下的文字，在工作人員讀過之前先保留。沒有文字的評分不會保留，也不在這裡。這是學習者對課程的看法，不是學者的審閱。',
    'crq.rule':
      '在這裡等待的評價，其評分已經計入；等待的只是文字。你發布的評價會顯示在課程頁面上，其評分也會計入。你撤下的評價不顯示也不計入，學習者會看到你的理由。誰也不能改動學習者寫的文字。',
    'crq.flagOff': '開關 {flag} 已關閉，所以沒有人能寫新的評價。已經在等待的仍然可以處理。',
    'crq.unread': '目前無法讀取評價。沒有任何變更。請稍後再試。',
    'crq.none': '沒有等待閱讀的內容。',
    'crq.waiting': '等待閱讀：{count}',
    'crq.order': '最早的排在最前。',
    'crq.more': '等待的比本頁顯示的多。這裡顯示的是最早的：{count}。這些處理完後，請重新載入頁面查看其餘的。',
    'crq.stars': '星數，滿分 {max}：{count}',
    'crq.course': '課程：{title}',
    'crq.noCourse': '無法讀取課程',
    'crq.by': '作者：{name}',
    'crq.anon': '一位學習者',
    'crq.when': '送出日期：{date}',
    'crq.words': '學習者寫的文字',
    'crq.reasonLabel': '理由（撤下時必填；學習者會讀到）',
    'crq.reasonHint': '例如：點了另一位學習者的名，或為別的服務做廣告',
    'crq.publish': '發布',
    'crq.withdraw': '撤下',
    'crq.working': '處理中…',
    'crq.published': '已發布。它在課程頁面上，評分已計入。',
    'crq.withdrawn': '已撤下。它不顯示也不計入，學習者可以讀到理由。',
    'crq.foot': '學習者的評價從不決定課程是否發布，本頁上也沒有任何東西能核准課程。',
    'crq.footLink': '學者的審閱',
    'crq.eSignedOut': '請重新登入，然後再決定。',
    'crq.eNotYours': '只有工作人員決定這裡發布什麼。沒有任何變更。',
    'crq.eReason': '請先寫理由。沒有理由就不能撤下評價。',
    'crq.eLong': '理由太長。最多允許的字元數：{max}',
    'crq.eGone': '這則評價已經不在了。可能是學習者刪除了它。沒有任何變更。',
    'crq.eDecided': '已經有別人處理了這則評價。沒有任何變更。請重新載入頁面。',
    'crq.eEdited': '本頁載入之後，學習者修改了這則評價。沒有發布也沒有撤下任何內容。請重新載入頁面，讀一讀它現在寫了什麼。',
    'crq.eRefused': '沒有記錄。請重新載入頁面，查看還有什麼在等待。',
    'crq.eUnsure': '無法確定是否已記錄。請重新載入頁面，先查看，再重新決定。',
  },
  vi: {
    'crq.eyebrow': 'Quản trị',
    'crq.title': 'Nhận xét của người học đang chờ được đọc',
    'crq.lede':
      'Những gì người học đã ghi danh viết về một khoá học, được giữ lại cho đến khi một nhân viên đọc xong. Điểm đánh giá không kèm lời thì không bị giữ lại và không có ở đây. Đây là điều người học nghĩ về khoá học. Đây không phải là thẩm định của học giả.',
    'crq.rule':
      'Điểm đánh giá của một nhận xét đang chờ ở đây đã được tính rồi; chỉ có lời viết là còn chờ. Nhận xét bạn cho đăng sẽ hiển thị trên trang khoá học và điểm đánh giá của nó được tính. Nhận xét bạn gỡ xuống thì không hiển thị và không được tính, và người học được cho xem lý do của bạn. Không ai có thể sửa lời người học đã viết.',
    'crq.flagOff':
      'Công tắc {flag} đang tắt, nên không ai có thể viết nhận xét mới. Những gì đã chờ sẵn vẫn có thể được quyết định.',
    'crq.unread':
      'Hiện không đọc được các nhận xét. Không có gì thay đổi. Hãy thử lại sau giây lát.',
    'crq.none': 'Không có gì đang chờ được đọc.',
    'crq.waiting': 'Đang chờ được đọc: {count}',
    'crq.order': 'Cũ nhất đứng trước.',
    'crq.more':
      'Số đang chờ nhiều hơn số trang này hiển thị. Hiển thị ở đây, những nhận xét cũ nhất: {count}. Hãy tải lại trang để xem phần còn lại sau khi những nhận xét này đã được quyết định.',
    'crq.stars': 'Số sao, trên {max}: {count}',
    'crq.course': 'Khoá học: {title}',
    'crq.noCourse': 'Không đọc được khoá học',
    'crq.by': 'Người viết: {name}',
    'crq.anon': 'Một người học',
    'crq.when': 'Đã gửi: {date}',
    'crq.words': 'Lời người học đã viết',
    'crq.reasonLabel': 'Lý do (bắt buộc khi gỡ xuống; người học sẽ đọc)',
    'crq.reasonHint': 'Ví dụ: nêu tên một người học khác, hoặc quảng cáo cho một dịch vụ khác',
    'crq.publish': 'Cho đăng',
    'crq.withdraw': 'Gỡ xuống',
    'crq.working': 'Đang xử lý…',
    'crq.published': 'Đã đăng. Nhận xét có trên trang khoá học và điểm đánh giá của nó được tính.',
    'crq.withdrawn':
      'Đã gỡ xuống. Nhận xét không hiển thị và không được tính, và người học có thể đọc lý do.',
    'crq.foot':
      'Nhận xét của người học không bao giờ quyết định một khoá học có được xuất bản hay không, và không có gì trên trang này phê duyệt một khoá học.',
    'crq.footLink': 'Thẩm định của học giả',
    'crq.eSignedOut': 'Hãy đăng nhập lại, rồi quyết định.',
    'crq.eNotYours': 'Chỉ nhân viên quyết định điều gì được đăng ở đây. Không có gì thay đổi.',
    'crq.eReason': 'Hãy viết lý do trước. Không nhận xét nào bị gỡ xuống mà không có lý do.',
    'crq.eLong': 'Lý do đó quá dài. Số ký tự tối đa: {max}',
    'crq.eGone': 'Nhận xét đó không còn nữa. Có thể người học đã xoá nó. Không có gì thay đổi.',
    'crq.eDecided':
      'Người khác đã quyết định về nhận xét này rồi. Không có gì thay đổi. Hãy tải lại trang.',
    'crq.eEdited':
      'Người học đã sửa nhận xét này sau khi trang này được tải. Không có gì được đăng hay gỡ xuống. Hãy tải lại trang và đọc xem bây giờ nó viết gì.',
    'crq.eRefused': 'Chưa được ghi nhận. Hãy tải lại trang để xem những gì đang chờ.',
    'crq.eUnsure':
      'Không ai có thể nói điều đó đã được ghi hay chưa. Hãy tải lại trang và xem trước khi quyết định lần nữa.',
  },
  th: {
    'crq.eyebrow': 'การดูแลระบบ',
    'crq.title': 'รีวิวของผู้เรียนที่รอการอ่าน',
    'crq.lede':
      'สิ่งที่ผู้เรียนที่ลงทะเบียนเขียนเกี่ยวกับหลักสูตร ถูกพักไว้จนกว่าเจ้าหน้าที่จะอ่าน คะแนนที่ไม่มีข้อความไม่ถูกพักไว้และไม่อยู่ที่นี่ นี่คือความเห็นของผู้เรียนต่อหลักสูตร ไม่ใช่การตรวจทานโดยนักวิชาการ',
    'crq.rule':
      'คะแนนของรีวิวที่รออยู่ที่นี่ถูกนับแล้ว มีเพียงข้อความเท่านั้นที่รอ รีวิวที่คุณเผยแพร่จะแสดงในหน้าหลักสูตรและคะแนนของรีวิวจะถูกนับ รีวิวที่คุณถอนออกจะไม่แสดงและไม่ถูกนับ และผู้เรียนจะเห็นเหตุผลของคุณ ไม่มีใครแก้ไขสิ่งที่ผู้เรียนเขียนได้',
    'crq.flagOff':
      'สวิตช์ {flag} ปิดอยู่ จึงไม่มีใครเขียนรีวิวใหม่ได้ สิ่งที่รออยู่แล้วยังตัดสินได้',
    'crq.unread': 'อ่านรีวิวไม่ได้ในขณะนี้ ไม่มีสิ่งใดเปลี่ยนแปลง โปรดลองอีกครั้งในอีกสักครู่',
    'crq.none': 'ไม่มีอะไรรอการอ่าน',
    'crq.waiting': 'รอการอ่าน: {count}',
    'crq.order': 'รายการเก่าที่สุดอยู่ก่อน',
    'crq.more':
      'มีรายการรออยู่มากกว่าที่หน้านี้แสดง ที่แสดงที่นี่ซึ่งเก่าที่สุด: {count} โปรดโหลดหน้านี้ใหม่เพื่อดูส่วนที่เหลือเมื่อตัดสินรายการเหล่านี้แล้ว',
    'crq.stars': 'ดาว จากเต็ม {max}: {count}',
    'crq.course': 'หลักสูตร: {title}',
    'crq.noCourse': 'อ่านหลักสูตรไม่ได้',
    'crq.by': 'เขียนโดย: {name}',
    'crq.anon': 'ผู้เรียนคนหนึ่ง',
    'crq.when': 'ส่งเมื่อ: {date}',
    'crq.words': 'สิ่งที่ผู้เรียนเขียน',
    'crq.reasonLabel': 'เหตุผล (จำเป็นเมื่อถอนออก ผู้เรียนจะได้อ่าน)',
    'crq.reasonHint': 'เช่น เอ่ยชื่อผู้เรียนคนอื่น หรือโฆษณาบริการอื่น',
    'crq.publish': 'เผยแพร่',
    'crq.withdraw': 'ถอนออก',
    'crq.working': 'กำลังดำเนินการ…',
    'crq.published': 'เผยแพร่แล้ว รีวิวอยู่ในหน้าหลักสูตรและคะแนนถูกนับ',
    'crq.withdrawn': 'ถอนออกแล้ว รีวิวไม่แสดงและไม่ถูกนับ และผู้เรียนอ่านเหตุผลได้',
    'crq.foot':
      'รีวิวของผู้เรียนไม่เคยเป็นตัวตัดสินว่าหลักสูตรจะเผยแพร่หรือไม่ และไม่มีสิ่งใดในหน้านี้ที่อนุมัติหลักสูตร',
    'crq.footLink': 'การตรวจทานโดยนักวิชาการ',
    'crq.eSignedOut': 'โปรดเข้าสู่ระบบอีกครั้ง แล้วจึงตัดสิน',
    'crq.eNotYours':
      'มีเพียงเจ้าหน้าที่เท่านั้นที่ตัดสินว่าจะเผยแพร่อะไรที่นี่ ไม่มีสิ่งใดเปลี่ยนแปลง',
    'crq.eReason': 'โปรดเขียนเหตุผลก่อน รีวิวจะไม่ถูกถอนออกโดยไม่มีเหตุผล',
    'crq.eLong': 'เหตุผลนั้นยาวเกินไป จำนวนอักขระมากที่สุด: {max}',
    'crq.eGone': 'รีวิวนั้นไม่อยู่แล้ว ผู้เรียนอาจลบออกไป ไม่มีสิ่งใดเปลี่ยนแปลง',
    'crq.eDecided': 'มีคนอื่นตัดสินรีวิวนี้ไปแล้ว ไม่มีสิ่งใดเปลี่ยนแปลง โปรดโหลดหน้านี้ใหม่',
    'crq.eEdited':
      'ผู้เรียนแก้ไขรีวิวนี้หลังจากโหลดหน้านี้ ไม่มีสิ่งใดถูกเผยแพร่หรือถอนออก โปรดโหลดหน้านี้ใหม่และอ่านว่าตอนนี้เขียนว่าอะไร',
    'crq.eRefused': 'ไม่ได้บันทึก โปรดโหลดหน้านี้ใหม่เพื่อดูว่ามีอะไรรออยู่',
    'crq.eUnsure':
      'ไม่มีใครบอกได้ว่าสิ่งนั้นถูกบันทึกหรือไม่ โปรดโหลดหน้านี้ใหม่และดูก่อนตัดสินอีกครั้ง',
  },
  fil: {
    'crq.eyebrow': 'Pangangasiwa',
    'crq.title': 'Mga review ng mag-aaral na naghihintay na mabasa',
    'crq.lede':
      'Ang isinulat ng mga naka-enroll na mag-aaral tungkol sa isang kurso, na pinipigil hanggang mabasa ng isang kawani. Hindi pinipigil ang rating na walang kasamang salita at wala ito rito. Ito ang palagay ng mga mag-aaral sa kurso. Hindi ito pagsusuri ng mga iskolar.',
    'crq.rule':
      'Nabilang na ang rating ng review na naghihintay dito; ang mga salita lang nito ang naghihintay. Ang review na inilalathala mo ay ipinapakita sa pahina ng kurso at binibilang ang rating nito. Ang review na binabawi mo ay hindi ipinapakita at hindi binibilang, at ipinapakita sa mag-aaral ang dahilan mo. Walang makapagbabago sa isinulat ng mag-aaral.',
    'crq.flagOff':
      'Naka-off ang switch na {flag}, kaya walang makasusulat ng bagong review. Mapagpapasyahan pa rin ang mga naghihintay na.',
    'crq.unread': 'Hindi mabasa ang mga review sa ngayon. Walang nabago. Subukan muli maya-maya.',
    'crq.none': 'Walang naghihintay na mabasa.',
    'crq.waiting': 'Naghihintay na mabasa: {count}',
    'crq.order': 'Nauuna ang pinakaluma.',
    'crq.more':
      'Mas marami ang naghihintay kaysa ipinapakita ng pahinang ito. Ipinapakita rito, ang mga pinakaluma: {count}. I-load muli ang pahina para sa iba kapag napagpasyahan na ang mga ito.',
    'crq.stars': 'Mga bituin, mula sa {max}: {count}',
    'crq.course': 'Kurso: {title}',
    'crq.noCourse': 'Hindi mabasa ang kurso',
    'crq.by': 'Isinulat ni: {name}',
    'crq.anon': 'Isang mag-aaral',
    'crq.when': 'Ipinadala: {date}',
    'crq.words': 'Ang isinulat ng mag-aaral',
    'crq.reasonLabel': 'Dahilan (kailangan para bawiin; mababasa ito ng mag-aaral)',
    'crq.reasonHint':
      'Halimbawa: pinapangalanan nito ang ibang mag-aaral, o nag-aanunsiyo ito ng ibang serbisyo',
    'crq.publish': 'Ilathala',
    'crq.withdraw': 'Bawiin',
    'crq.working': 'Ginagawa…',
    'crq.published': 'Nailathala. Nasa pahina ito ng kurso at binibilang ang rating nito.',
    'crq.withdrawn':
      'Binawi. Hindi ito ipinapakita at hindi binibilang, at mababasa ng mag-aaral ang dahilan.',
    'crq.foot':
      'Hindi kailanman pinagpapasyahan ng review ng mag-aaral kung ilalathala ang isang kurso, at walang anuman sa pahinang ito ang nag-aapruba ng kurso.',
    'crq.footLink': 'Mga pagsusuri ng mga iskolar',
    'crq.eSignedOut': 'Mag-sign in ulit, saka magpasya.',
    'crq.eNotYours': 'Mga kawani lang ang nagpapasya kung ano ang ilalathala rito. Walang nabago.',
    'crq.eReason': 'Isulat muna ang dahilan. Walang review na binabawi nang walang dahilan.',
    'crq.eLong':
      'Masyadong mahaba ang dahilang iyan. Pinakamaraming karakter na pinapayagan: {max}',
    'crq.eGone': 'Wala na ang review na iyon. Maaaring inalis ito ng mag-aaral. Walang nabago.',
    'crq.eDecided':
      'May iba nang nagpasya sa review na ito. Walang nabago. I-load muli ang pahina.',
    'crq.eEdited':
      'Binago ng mag-aaral ang review na ito matapos i-load ang pahinang ito. Walang nailathala o binawi. I-load muli ang pahina at basahin kung ano na ang sinasabi nito.',
    'crq.eRefused':
      'Hindi ito naitala. I-load muli ang pahina para makita kung ano ang naghihintay.',
    'crq.eUnsure':
      'Walang makapagsasabi kung naitala iyon. I-load muli ang pahina at tingnan muna bago magpasya ulit.',
  },
  uz: {
    'crq.eyebrow': 'Boshqaruv',
    'crq.title': 'Oʻqilishini kutayotgan oʻquvchilar fikrlari',
    'crq.lede':
      'Kursga yozilgan oʻquvchilarning kurs haqida yozganlari; xodimlardan biri oʻqimaguncha ushlab turiladi. Soʻzsiz baho ushlab turilmaydi va bu yerda yoʻq. Bu oʻquvchilarning kurs haqidagi fikri. Bu ulamolar taqrizi emas.',
    'crq.rule':
      'Bu yerda kutayotgan fikrning bahosi allaqachon hisobga olingan; faqat uning matni kutadi. Siz nashr etgan fikr kurs sahifasida koʻrsatiladi va uning bahosi hisobga olinadi. Siz olib qoʻygan fikr koʻrsatilmaydi va hisobga olinmaydi, sababingiz esa oʻquvchiga koʻrsatiladi. Oʻquvchi yozganini hech kim oʻzgartira olmaydi.',
    'crq.flagOff':
      '{flag} kaliti oʻchiq, shuning uchun hech kim yangi fikr yoza olmaydi. Allaqachon kutayotganlari boʻyicha hali ham qaror qilish mumkin.',
    'crq.unread':
      'Fikrlarni hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Birozdan soʻng qayta urinib koʻring.',
    'crq.none': 'Oʻqilishini kutayotgan hech narsa yoʻq.',
    'crq.waiting': 'Oʻqilishini kutmoqda: {count}',
    'crq.order': 'Eng eskisi birinchi.',
    'crq.more':
      'Bu sahifa koʻrsatganidan koʻprogʻi kutmoqda. Bu yerda koʻrsatilgan, eng eskilari: {count}. Bular boʻyicha qaror qilingach, qolganlari uchun sahifani qayta yuklang.',
    'crq.stars': 'Yulduzlar, {max} dan: {count}',
    'crq.course': 'Kurs: {title}',
    'crq.noCourse': 'Kursni oʻqib boʻlmadi',
    'crq.by': 'Yozgan: {name}',
    'crq.anon': 'Bir oʻquvchi',
    'crq.when': 'Yuborilgan: {date}',
    'crq.words': 'Oʻquvchi yozgani',
    'crq.reasonLabel': 'Sabab (olib qoʻyish uchun zarur; oʻquvchi uni oʻqiydi)',
    'crq.reasonHint':
      'Masalan: boshqa oʻquvchining ismini aytadi yoki boshqa xizmatni reklama qiladi',
    'crq.publish': 'Nashr etish',
    'crq.withdraw': 'Olib qoʻyish',
    'crq.working': 'Bajarilmoqda…',
    'crq.published': 'Nashr etildi. U kurs sahifasida va bahosi hisobga olinmoqda.',
    'crq.withdrawn':
      'Olib qoʻyildi. U koʻrsatilmaydi va hisobga olinmaydi, oʻquvchi esa sababni oʻqiy oladi.',
    'crq.foot':
      'Oʻquvchining fikri kurs nashr etilish-etilmasligini hech qachon hal qilmaydi va bu sahifadagi hech narsa kursni tasdiqlamaydi.',
    'crq.footLink': 'Ulamolar taqrizlari',
    'crq.eSignedOut': 'Qayta kiring, soʻng qaror qiling.',
    'crq.eNotYours':
      'Bu yerda nima nashr etilishini faqat xodimlar hal qiladi. Hech narsa oʻzgarmadi.',
    'crq.eReason': 'Avval sababni yozing. Hech bir fikr sababsiz olib qoʻyilmaydi.',
    'crq.eLong': 'Bu sabab juda uzun. Ruxsat etilgan eng koʻp belgi: {max}',
    'crq.eGone':
      'Bu fikr endi yoʻq. Uni oʻquvchi olib tashlagan boʻlishi mumkin. Hech narsa oʻzgarmadi.',
    'crq.eDecided':
      'Bu fikr boʻyicha boshqa birov allaqachon qaror qilgan. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'crq.eEdited':
      'Oʻquvchi bu fikrni shu sahifa yuklanganidan keyin oʻzgartirdi. Hech narsa nashr etilmadi ham, olib qoʻyilmadi ham. Sahifani qayta yuklang va hozir unda nima yozilganini oʻqing.',
    'crq.eRefused': 'Qayd etilmadi. Nima kutayotganini koʻrish uchun sahifani qayta yuklang.',
    'crq.eUnsure':
      'Bu qayd etilgan-etilmaganini hech kim ayta olmaydi. Sahifani qayta yuklang va qayta qaror qilishdan oldin qarang.',
  },
  kk: {
    'crq.eyebrow': 'Әкімшілік',
    'crq.title': 'Оқылуын күтіп тұрған оқушылар пікірлері',
    'crq.lede':
      'Курсқа тіркелген оқушылардың курс туралы жазғаны; қызметкерлердің бірі оқығанша ұсталып тұрады. Сөзсіз баға ұсталмайды және мұнда жоқ. Бұл оқушылардың курс туралы ойы. Бұл ғалымдардың сараптамасы емес.',
    'crq.rule':
      'Мұнда күтіп тұрған пікірдің бағасы есепке алынып қойған; тек оның мәтіні күтеді. Сіз жариялаған пікір курс бетінде көрсетіледі және оның бағасы есепке алынады. Сіз кері алған пікір көрсетілмейді және есепке алынбайды, ал себебіңіз оқушыға көрсетіледі. Оқушының жазғанын ешкім өзгерте алмайды.',
    'crq.flagOff':
      '{flag} қосқышы өшірулі, сондықтан ешкім жаңа пікір жаза алмайды. Күтіп тұрғандары бойынша әлі де шешім қабылдауға болады.',
    'crq.unread':
      'Пікірлерді қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Сәлден соң қайталап көріңіз.',
    'crq.none': 'Оқылуын күтіп тұрған ештеңе жоқ.',
    'crq.waiting': 'Оқылуын күтуде: {count}',
    'crq.order': 'Ең ескісі бірінші тұр.',
    'crq.more':
      'Осы бет көрсеткеннен көбірек пікір күтіп тұр. Мұнда көрсетілгені, ең ескілері: {count}. Осылар бойынша шешім қабылданған соң, қалғандары үшін бетті қайта жүктеңіз.',
    'crq.stars': 'Жұлдыздар, {max} ішінен: {count}',
    'crq.course': 'Курс: {title}',
    'crq.noCourse': 'Курсты оқу мүмкін болмады',
    'crq.by': 'Жазған: {name}',
    'crq.anon': 'Бір оқушы',
    'crq.when': 'Жіберілген: {date}',
    'crq.words': 'Оқушының жазғаны',
    'crq.reasonLabel': 'Себеп (кері алу үшін қажет; оқушы оны оқиды)',
    'crq.reasonHint': 'Мысалы: басқа оқушының атын атайды немесе басқа қызметті жарнамалайды',
    'crq.publish': 'Жариялау',
    'crq.withdraw': 'Кері алу',
    'crq.working': 'Орындалып жатыр…',
    'crq.published': 'Жарияланды. Ол курс бетінде және бағасы есепке алынуда.',
    'crq.withdrawn':
      'Кері алынды. Ол көрсетілмейді және есепке алынбайды, ал оқушы себебін оқи алады.',
    'crq.foot':
      'Оқушының пікірі курстың жариялану-жарияланбауын ешқашан шешпейді және осы беттегі ештеңе курсты мақұлдамайды.',
    'crq.footLink': 'Ғалымдардың сараптамалары',
    'crq.eSignedOut': 'Қайта кіріңіз, содан кейін шешім қабылдаңыз.',
    'crq.eNotYours': 'Мұнда не жарияланатынын тек қызметкерлер шешеді. Ештеңе өзгерген жоқ.',
    'crq.eReason': 'Алдымен себебін жазыңыз. Ешбір пікір себепсіз кері алынбайды.',
    'crq.eLong': 'Бұл себеп тым ұзын. Рұқсат етілген ең көп таңба: {max}',
    'crq.eGone': 'Бұл пікір енді жоқ. Оны оқушы алып тастаған болуы мүмкін. Ештеңе өзгерген жоқ.',
    'crq.eDecided':
      'Бұл пікір бойынша басқа біреу шешім қабылдап қойған. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'crq.eEdited':
      'Оқушы бұл пікірді осы бет жүктелгеннен кейін өзгертті. Ештеңе жарияланған да, кері алынған да жоқ. Бетті қайта жүктеп, қазір онда не жазылғанын оқыңыз.',
    'crq.eRefused': 'Тіркелмеді. Не күтіп тұрғанын көру үшін бетті қайта жүктеңіз.',
    'crq.eUnsure':
      'Мұның тіркелген-тіркелмегенін ешкім айта алмайды. Бетті қайта жүктеп, қайта шешім қабылдамас бұрын қараңыз.',
  },
  az: {
    'crq.eyebrow': 'İdarəetmə',
    'crq.title': 'Oxunmağı gözləyən şagird rəyləri',
    'crq.lede':
      'Kursa yazılmış şagirdlərin kurs haqqında yazdıqları; əməkdaşlardan biri oxuyana qədər saxlanılır. Sözsüz qiymət saxlanılmır və burada deyil. Bu, şagirdlərin kurs haqqında fikridir. Bu, alimlərin rəyi deyil.',
    'crq.rule':
      'Burada gözləyən rəyin qiyməti artıq sayılıb; yalnız onun mətni gözləyir. Dərc etdiyiniz rəy kurs səhifəsində göstərilir və onun qiyməti sayılır. Geri götürdüyünüz rəy göstərilmir və sayılmır, səbəbiniz isə şagirdə göstərilir. Şagirdin yazdığını heç kim dəyişə bilməz.',
    'crq.flagOff':
      '{flag} açarı söndürülüb, ona görə heç kim yeni rəy yaza bilməz. Artıq gözləyənlər barədə yenə də qərar vermək olar.',
    'crq.unread':
      'Rəyləri hazırda oxumaq mümkün olmadı. Heç nə dəyişmədi. Bir azdan yenidən cəhd edin.',
    'crq.none': 'Oxunmağı gözləyən heç nə yoxdur.',
    'crq.waiting': 'Oxunmağı gözləyir: {count}',
    'crq.order': 'Ən köhnəsi birincidir.',
    'crq.more':
      'Bu səhifənin göstərdiyindən çoxu gözləyir. Burada göstərilən, ən köhnələri: {count}. Bunlar barədə qərar verildikdən sonra qalanları üçün səhifəni yenidən yükləyin.',
    'crq.stars': 'Ulduzlar, {max} üzərindən: {count}',
    'crq.course': 'Kurs: {title}',
    'crq.noCourse': 'Kursu oxumaq mümkün olmadı',
    'crq.by': 'Yazan: {name}',
    'crq.anon': 'Bir şagird',
    'crq.when': 'Göndərilib: {date}',
    'crq.words': 'Şagirdin yazdığı',
    'crq.reasonLabel': 'Səbəb (geri götürmək üçün lazımdır; şagird onu oxuyur)',
    'crq.reasonHint': 'Məsələn: başqa şagirdin adını çəkir və ya başqa xidməti reklam edir',
    'crq.publish': 'Dərc et',
    'crq.withdraw': 'Geri götür',
    'crq.working': 'İcra olunur…',
    'crq.published': 'Dərc olundu. Kurs səhifəsindədir və qiyməti sayılır.',
    'crq.withdrawn': 'Geri götürüldü. Göstərilmir və sayılmır, şagird isə səbəbi oxuya bilər.',
    'crq.foot':
      'Şagirdin rəyi kursun dərc edilib-edilməyəcəyini heç vaxt müəyyən etmir və bu səhifədəki heç nə kursu təsdiqləmir.',
    'crq.footLink': 'Alimlərin rəyləri',
    'crq.eSignedOut': 'Yenidən daxil olun, sonra qərar verin.',
    'crq.eNotYours':
      'Burada nəyin dərc olunacağına yalnız əməkdaşlar qərar verir. Heç nə dəyişmədi.',
    'crq.eReason': 'Əvvəlcə səbəbi yazın. Heç bir rəy səbəbsiz geri götürülmür.',
    'crq.eLong': 'Bu səbəb çox uzundur. İcazə verilən ən çox simvol: {max}',
    'crq.eGone': 'Bu rəy artıq yoxdur. Ola bilsin, şagird onu silib. Heç nə dəyişmədi.',
    'crq.eDecided':
      'Bu rəy barədə başqası artıq qərar verib. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'crq.eEdited':
      'Şagird bu rəyi bu səhifə yükləndikdən sonra dəyişib. Heç nə dərc olunmadı və geri götürülmədi. Səhifəni yenidən yükləyin və indi orada nə yazıldığını oxuyun.',
    'crq.eRefused': 'Qeyd olunmadı. Nəyin gözlədiyini görmək üçün səhifəni yenidən yükləyin.',
    'crq.eUnsure':
      'Bunun qeyd olunub-olunmadığını heç kim deyə bilməz. Səhifəni yenidən yükləyin və yenidən qərar verməzdən əvvəl baxın.',
  },
  tg: {
    'crq.eyebrow': 'Маъмурият',
    'crq.title': 'Фикрҳои донишомӯзон дар интизори хондан',
    'crq.lede':
      'Он чи донишомӯзони ба курс сабти ном шуда дар бораи курс навиштаанд; то вақте ки яке аз кормандон онро нахонад, нигоҳ дошта мешавад. Баҳои бе матн нигоҳ дошта намешавад ва дар ин ҷо нест. Ин фикри донишомӯзон дар бораи курс аст. Ин баррасии уламо нест.',
    'crq.rule':
      'Баҳои фикре, ки дар ин ҷо интизор аст, аллакай ба ҳисоб гирифта шудааст; танҳо матни он интизор мемонад. Фикре, ки шумо нашр мекунед, дар саҳифаи курс нишон дода мешавад ва баҳои он ба ҳисоб гирифта мешавад. Фикре, ки шумо бозпас мегиред, нишон дода намешавад ва ба ҳисоб гирифта намешавад, ва сабаби шумо ба донишомӯз нишон дода мешавад. Навиштаи донишомӯзро ҳеҷ кас тағйир дода наметавонад.',
    'crq.flagOff':
      'Калиди {flag} хомӯш аст, бинобар ин ҳеҷ кас фикри нав навишта наметавонад. Дар бораи он чи аллакай интизор аст, ҳанӯз қарор қабул кардан мумкин аст.',
    'crq.unread':
      'Фикрҳоро ҳоло хондан имкон нашуд. Ҳеҷ чиз тағйир наёфт. Каме баъдтар дубора кӯшиш кунед.',
    'crq.none': 'Ҳеҷ чиз дар интизори хондан нест.',
    'crq.waiting': 'Дар интизори хондан: {count}',
    'crq.order': 'Кӯҳнатарин аввал аст.',
    'crq.more':
      'Аз он чи ин саҳифа нишон медиҳад, бештар интизор аст. Дар ин ҷо нишон дода шудааст, кӯҳнатаринҳо: {count}. Пас аз қарор дар бораи инҳо, барои боқимонда саҳифаро аз нав бор кунед.',
    'crq.stars': 'Ситораҳо, аз {max}: {count}',
    'crq.course': 'Курс: {title}',
    'crq.noCourse': 'Курсро хондан имкон нашуд',
    'crq.by': 'Навишт: {name}',
    'crq.anon': 'Як донишомӯз',
    'crq.when': 'Фиристода шуд: {date}',
    'crq.words': 'Он чи донишомӯз навиштааст',
    'crq.reasonLabel': 'Сабаб (барои бозпас гирифтан лозим аст; донишомӯз онро мехонад)',
    'crq.reasonHint': 'Масалан: номи донишомӯзи дигарро мебарад ё хидмати дигарро таблиғ мекунад',
    'crq.publish': 'Нашр кардан',
    'crq.withdraw': 'Бозпас гирифтан',
    'crq.working': 'Кор карда истодааст…',
    'crq.published': 'Нашр шуд. Он дар саҳифаи курс аст ва баҳояш ба ҳисоб гирифта мешавад.',
    'crq.withdrawn':
      'Бозпас гирифта шуд. Он нишон дода намешавад ва ба ҳисоб гирифта намешавад, ва донишомӯз сабабро хонда метавонад.',
    'crq.foot':
      'Фикри донишомӯз ҳеҷ гоҳ муайян намекунад, ки курс нашр мешавад ё не, ва ҳеҷ чиз дар ин саҳифа курсро тасдиқ намекунад.',
    'crq.footLink': 'Баррасиҳои уламо',
    'crq.eSignedOut': 'Аз нав ворид шавед, баъд қарор қабул кунед.',
    'crq.eNotYours':
      'Дар ин ҷо чӣ нашр мешавад, танҳо кормандон қарор медиҳанд. Ҳеҷ чиз тағйир наёфт.',
    'crq.eReason': 'Аввал сабабро нависед. Ҳеҷ як фикр бе сабаб бозпас гирифта намешавад.',
    'crq.eLong': 'Ин сабаб хеле дароз аст. Шумораи бештарини аломатҳо: {max}',
    'crq.eGone': 'Ин фикр дигар нест. Шояд донишомӯз онро нест карда бошад. Ҳеҷ чиз тағйир наёфт.',
    'crq.eDecided':
      'Каси дигар аллакай дар бораи ин фикр қарор қабул кардааст. Ҳеҷ чиз тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'crq.eEdited':
      'Донишомӯз ин фикрро пас аз бор шудани ин саҳифа тағйир дод. Ҳеҷ чиз нашр ё бозпас гирифта нашуд. Саҳифаро аз нав бор кунед ва хонед, ки ҳоло дар он чӣ навишта шудааст.',
    'crq.eRefused': 'Сабт нашуд. Саҳифаро аз нав бор кунед, то бинед, ки чӣ интизор аст.',
    'crq.eUnsure':
      'Ҳеҷ кас гуфта наметавонад, ки ин сабт шуд ё не. Саҳифаро аз нав бор кунед ва пеш аз дубора қарор қабул кардан нигаред.',
  },
  ky: {
    'crq.eyebrow': 'Башкаруу',
    'crq.title': 'Окулушун күтүп турган окуучулардын пикирлери',
    'crq.lede':
      'Курска катталган окуучулардын курс тууралуу жазгандары; кызматкерлердин бири окуганга чейин кармалып турат. Сөзсүз баа кармалбайт жана бул жерде жок. Бул окуучулардын курс тууралуу ою. Бул аалымдардын серептөөсү эмес.',
    'crq.rule':
      'Бул жерде күтүп турган пикирдин баасы эсепке алынып калган; анын тексти гана күтөт. Сиз жарыялаган пикир курстун барагында көрсөтүлөт жана анын баасы эсепке алынат. Сиз кайра алган пикир көрсөтүлбөйт жана эсепке алынбайт, ал эми себебиңиз окуучуга көрсөтүлөт. Окуучунун жазганын эч ким өзгөртө албайт.',
    'crq.flagOff':
      '{flag} которгучу өчүк, ошондуктан эч ким жаңы пикир жаза албайт. Күтүп тургандары боюнча дагы эле чечим кабыл алууга болот.',
    'crq.unread':
      'Пикирлерди азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Бир аздан кийин кайра аракет кылыңыз.',
    'crq.none': 'Окулушун күтүп турган эч нерсе жок.',
    'crq.waiting': 'Окулушун күтүүдө: {count}',
    'crq.order': 'Эң эскиси биринчи турат.',
    'crq.more':
      'Бул барак көрсөткөндөн көбүрөөк пикир күтүп турат. Бул жерде көрсөтүлгөнү, эң эскилери: {count}. Булар боюнча чечим кабыл алынгандан кийин, калгандары үчүн баракты кайра жүктөңүз.',
    'crq.stars': 'Жылдыздар, {max} ичинен: {count}',
    'crq.course': 'Курс: {title}',
    'crq.noCourse': 'Курсту окуу мүмкүн болгон жок',
    'crq.by': 'Жазган: {name}',
    'crq.anon': 'Бир окуучу',
    'crq.when': 'Жиберилген: {date}',
    'crq.words': 'Окуучунун жазганы',
    'crq.reasonLabel': 'Себеп (кайра алуу үчүн керек; окуучу аны окуйт)',
    'crq.reasonHint': 'Мисалы: башка окуучунун атын атайт же башка кызматты жарнамалайт',
    'crq.publish': 'Жарыялоо',
    'crq.withdraw': 'Кайра алуу',
    'crq.working': 'Иштеп жатат…',
    'crq.published': 'Жарыяланды. Ал курстун барагында жана баасы эсепке алынууда.',
    'crq.withdrawn':
      'Кайра алынды. Ал көрсөтүлбөйт жана эсепке алынбайт, ал эми окуучу себебин окуй алат.',
    'crq.foot':
      'Окуучунун пикири курстун жарыяланар-жарыяланбасын эч качан чечпейт жана бул барактагы эч нерсе курсту жактырбайт.',
    'crq.footLink': 'Аалымдардын серептөөлөрү',
    'crq.eSignedOut': 'Кайра кириңиз, андан кийин чечим кабыл алыңыз.',
    'crq.eNotYours': 'Бул жерде эмне жарыяланарын кызматкерлер гана чечет. Эч нерсе өзгөргөн жок.',
    'crq.eReason': 'Адегенде себебин жазыңыз. Эч бир пикир себепсиз кайра алынбайт.',
    'crq.eLong': 'Бул себеп өтө узун. Уруксат берилген эң көп белги: {max}',
    'crq.eGone': 'Бул пикир эми жок. Аны окуучу алып салган болушу мүмкүн. Эч нерсе өзгөргөн жок.',
    'crq.eDecided':
      'Бул пикир боюнча башка бирөө чечим кабыл алып койгон. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'crq.eEdited':
      'Окуучу бул пикирди ушул барак жүктөлгөндөн кийин өзгөрттү. Эч нерсе жарыяланган да, кайра алынган да жок. Баракты кайра жүктөп, азыр анда эмне жазылганын окуңуз.',
    'crq.eRefused': 'Катталган жок. Эмне күтүп турганын көрүү үчүн баракты кайра жүктөңүз.',
    'crq.eUnsure':
      'Мунун катталганын же катталбаганын эч ким айта албайт. Баракты кайра жүктөп, кайра чечим кабыл алардан мурда караңыз.',
  },
  tk: {
    'crq.eyebrow': 'Dolandyryş',
    'crq.title': 'Okalmagyna garaşýan okuwçy pikirleri',
    'crq.lede':
      'Kursa ýazylan okuwçylaryň kurs barada ýazanlary; işgärleriň biri okaýança saklanýar. Sözsüz baha saklanmaýar we bu ýerde ýok. Bu okuwçylaryň kurs baradaky pikiri. Bu alymlaryň syny däl.',
    'crq.rule':
      'Bu ýerde garaşýan pikiriň bahasy eýýäm hasaba alnandyr; diňe onuň ýazgysy garaşýar. Siziň çap eden pikiriňiz kurs sahypasynda görkezilýär we onuň bahasy hasaba alynýar. Siziň yzyna alan pikiriňiz görkezilmeýär we hasaba alynmaýar, sebäbiňiz bolsa okuwça görkezilýär. Okuwçynyň ýazanyny hiç kim üýtgedip bilmez.',
    'crq.flagOff':
      '{flag} açary öçürilen, şonuň üçin hiç kim täze pikir ýazyp bilmez. Eýýäm garaşýanlar barada henizem karar berip bolýar.',
    'crq.unread':
      'Pikirleri häzir okap bolmady. Hiç zat üýtgemedi. Biraz wagtdan gaýtadan synanyşyň.',
    'crq.none': 'Okalmagyna garaşýan zat ýok.',
    'crq.waiting': 'Okalmagyna garaşýar: {count}',
    'crq.order': 'Iň könesi birinji.',
    'crq.more':
      'Bu sahypanyň görkezýäninden köpüsi garaşýar. Bu ýerde görkezilen, iň köneleri: {count}. Bular barada karar berlenden soň, galanlary üçin sahypany täzeden ýükläň.',
    'crq.stars': 'Ýyldyzlar, {max} içinden: {count}',
    'crq.course': 'Kurs: {title}',
    'crq.noCourse': 'Kursy okap bolmady',
    'crq.by': 'Ýazan: {name}',
    'crq.anon': 'Bir okuwçy',
    'crq.when': 'Iberilen: {date}',
    'crq.words': 'Okuwçynyň ýazany',
    'crq.reasonLabel': 'Sebäp (yzyna almak üçin zerur; okuwçy ony okaýar)',
    'crq.reasonHint':
      'Mysal üçin: başga okuwçynyň adyny tutýar ýa-da başga hyzmaty mahabatlandyrýar',
    'crq.publish': 'Çap etmek',
    'crq.withdraw': 'Yzyna almak',
    'crq.working': 'Işlenýär…',
    'crq.published': 'Çap edildi. Ol kurs sahypasynda we bahasy hasaba alynýar.',
    'crq.withdrawn':
      'Yzyna alyndy. Ol görkezilmeýär we hasaba alynmaýar, okuwçy bolsa sebäbini okap bilýär.',
    'crq.foot':
      'Okuwçynyň pikiri kursuň çap ediljekdigini ýa-da edilmejekdigini hiç haçan kesgitlemeýär we bu sahypadaky hiç zat kursy tassyklamaýar.',
    'crq.footLink': 'Alymlaryň synlary',
    'crq.eSignedOut': 'Täzeden giriň, soň karar beriň.',
    'crq.eNotYours':
      'Bu ýerde nämäniň çap ediljegini diňe işgärler kesgitleýär. Hiç zat üýtgemedi.',
    'crq.eReason': 'Ilki sebäbini ýazyň. Hiç bir pikir sebäpsiz yzyna alynmaýar.',
    'crq.eLong': 'Bu sebäp örän uzyn. Rugsat berlen iň köp nyşan: {max}',
    'crq.eGone': 'Bu pikir indi ýok. Ony okuwçy aýran bolmagy mümkin. Hiç zat üýtgemedi.',
    'crq.eDecided':
      'Bu pikir barada başga biri eýýäm karar berdi. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'crq.eEdited':
      'Okuwçy bu pikiri şu sahypa ýüklenenden soň üýtgetdi. Hiç zat çap edilmedi we yzyna alynmady. Sahypany täzeden ýükläň we häzir onda näme ýazylandygyny okaň.',
    'crq.eRefused':
      'Ýazga geçirilmedi. Nämäniň garaşýandygyny görmek üçin sahypany täzeden ýükläň.',
    'crq.eUnsure':
      'Munuň ýazga geçirilendigini ýa-da geçirilmändigini hiç kim aýdyp bilmez. Sahypany täzeden ýükläň we täzeden karar bermezden öň serediň.',
  },
  ta: {
    'crq.eyebrow': 'நிர்வாகம்',
    'crq.title': 'படிக்கக் காத்திருக்கும் கற்பவர் கருத்துகள்',
    'crq.lede':
      'பாடநெறியில் சேர்க்கப்பட்ட கற்பவர்கள் ஒரு பாடநெறியைப் பற்றி எழுதியவை; பணியாளர் ஒருவர் படிக்கும் வரை நிறுத்தி வைக்கப்படுகின்றன. சொற்கள் இல்லாத மதிப்பீடு நிறுத்தி வைக்கப்படுவதில்லை; அது இங்கே இல்லை. இது பாடநெறியைப் பற்றிக் கற்பவர்கள் நினைத்தது. இது அறிஞர்களின் மீளாய்வு அல்ல.',
    'crq.rule':
      'இங்கே காத்திருக்கும் கருத்தின் மதிப்பீடு ஏற்கெனவே கணக்கில் சேர்க்கப்பட்டுள்ளது; அதன் சொற்கள் மட்டுமே காத்திருக்கின்றன. நீங்கள் வெளியிடும் கருத்து பாடநெறிப் பக்கத்தில் காட்டப்படும்; அதன் மதிப்பீடு கணக்கில் சேர்க்கப்படும். நீங்கள் திரும்பப் பெறும் கருத்து காட்டப்படாது, கணக்கிலும் சேர்க்கப்படாது; உங்கள் காரணம் கற்பவருக்குக் காட்டப்படும். கற்பவர் எழுதியதை யாராலும் மாற்ற முடியாது.',
    'crq.flagOff':
      '{flag} சுவிட்ச் அணைக்கப்பட்டுள்ளது, எனவே யாராலும் புதிய கருத்து எழுத முடியாது. ஏற்கெனவே காத்திருப்பவை பற்றி இன்னும் முடிவு செய்யலாம்.',
    'crq.unread':
      'கருத்துகளை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. சிறிது நேரத்தில் மீண்டும் முயலவும்.',
    'crq.none': 'படிக்கக் காத்திருப்பது எதுவும் இல்லை.',
    'crq.waiting': 'படிக்கக் காத்திருப்பவை: {count}',
    'crq.order': 'மிகப் பழையது முதலில் உள்ளது.',
    'crq.more':
      'இந்தப் பக்கம் காட்டுவதை விட அதிகமானவை காத்திருக்கின்றன. இங்கே காட்டப்படுபவை, மிகப் பழையவை: {count}. இவை பற்றி முடிவு செய்த பின், மீதமுள்ளவற்றுக்குப் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'crq.stars': 'நட்சத்திரங்கள், {max}-இல்: {count}',
    'crq.course': 'பாடநெறி: {title}',
    'crq.noCourse': 'பாடநெறியைப் படிக்க முடியவில்லை',
    'crq.by': 'எழுதியவர்: {name}',
    'crq.anon': 'ஒரு கற்பவர்',
    'crq.when': 'அனுப்பப்பட்டது: {date}',
    'crq.words': 'கற்பவர் எழுதியது',
    'crq.reasonLabel': 'காரணம் (திரும்பப் பெறத் தேவை; கற்பவர் இதைப் படிப்பார்)',
    'crq.reasonHint':
      'எடுத்துக்காட்டாக: வேறொரு கற்பவரின் பெயரைக் குறிப்பிடுகிறது, அல்லது வேறொரு சேவையை விளம்பரப்படுத்துகிறது',
    'crq.publish': 'வெளியிடு',
    'crq.withdraw': 'திரும்பப் பெறு',
    'crq.working': 'செயல்படுகிறது…',
    'crq.published':
      'வெளியிடப்பட்டது. இது பாடநெறிப் பக்கத்தில் உள்ளது; இதன் மதிப்பீடு கணக்கில் சேர்க்கப்படுகிறது.',
    'crq.withdrawn':
      'திரும்பப் பெறப்பட்டது. இது காட்டப்படாது, கணக்கிலும் சேர்க்கப்படாது; கற்பவர் காரணத்தைப் படிக்கலாம்.',
    'crq.foot':
      'ஒரு பாடநெறி வெளியிடப்படுமா என்பதைக் கற்பவரின் கருத்து ஒருபோதும் தீர்மானிப்பதில்லை; இந்தப் பக்கத்தில் உள்ள எதுவும் ஒரு பாடநெறியை அங்கீகரிப்பதில்லை.',
    'crq.footLink': 'அறிஞர்களின் மீளாய்வுகள்',
    'crq.eSignedOut': 'மீண்டும் உள்நுழைந்து, பிறகு முடிவு செய்யுங்கள்.',
    'crq.eNotYours':
      'இங்கே எது வெளியிடப்படும் என்பதைப் பணியாளர்கள் மட்டுமே முடிவு செய்கிறார்கள். எதுவும் மாற்றப்படவில்லை.',
    'crq.eReason':
      'முதலில் காரணத்தை எழுதுங்கள். காரணம் இல்லாமல் எந்தக் கருத்தும் திரும்பப் பெறப்படாது.',
    'crq.eLong': 'இந்தக் காரணம் மிக நீளமானது. அனுமதிக்கப்படும் அதிகபட்ச எழுத்துகள்: {max}',
    'crq.eGone':
      'அந்தக் கருத்து இனி இல்லை. கற்பவர் அதை நீக்கியிருக்கலாம். எதுவும் மாற்றப்படவில்லை.',
    'crq.eDecided':
      'இந்தக் கருத்து பற்றி வேறொருவர் ஏற்கெனவே முடிவு செய்துவிட்டார். எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'crq.eEdited':
      'இந்தப் பக்கம் ஏற்றப்பட்ட பிறகு கற்பவர் இந்தக் கருத்தை மாற்றினார். எதுவும் வெளியிடப்படவில்லை, திரும்பப் பெறப்படவும் இல்லை. பக்கத்தை மீண்டும் ஏற்றி, இப்போது அதில் என்ன எழுதப்பட்டுள்ளது என்று படியுங்கள்.',
    'crq.eRefused':
      'இது பதிவாகவில்லை. என்ன காத்திருக்கிறது என்று பார்க்கப் பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'crq.eUnsure':
      'அது பதிவானதா என்று யாராலும் சொல்ல முடியாது. பக்கத்தை மீண்டும் ஏற்றி, மீண்டும் முடிவு செய்யும் முன் பாருங்கள்.',
  },
  ne: {
    'crq.eyebrow': 'प्रशासन',
    'crq.title': 'पढिने प्रतीक्षामा रहेका सिकारुका समीक्षाहरू',
    'crq.lede':
      'कोर्समा भर्ना भएका सिकारुहरूले कुनै कोर्सबारे लेखेको कुरा, कुनै कर्मचारीले नपढेसम्म रोकिएको छ। शब्द नभएको रेटिङ रोकिँदैन र यहाँ छैन। यो कोर्सबारे सिकारुहरूको विचार हो। यो विद्वानहरूको समीक्षा होइन।',
    'crq.rule':
      'यहाँ प्रतीक्षामा रहेको समीक्षाको रेटिङ पहिले नै गनिएको छ; त्यसका शब्दहरू मात्र प्रतीक्षामा छन्। तपाईंले प्रकाशित गर्नुभएको समीक्षा कोर्सको पृष्ठमा देखाइन्छ र त्यसको रेटिङ गनिन्छ। तपाईंले फिर्ता लिनुभएको समीक्षा न देखाइन्छ न गनिन्छ, र सिकारुलाई तपाईंको कारण देखाइन्छ। सिकारुले लेखेको कुरा कसैले बदल्न सक्दैन।',
    'crq.flagOff':
      'स्विच {flag} बन्द छ, त्यसैले कसैले नयाँ समीक्षा लेख्न सक्दैन। पहिले नै प्रतीक्षामा रहेकाबारे अझै निर्णय गर्न सकिन्छ।',
    'crq.unread':
      'समीक्षाहरू अहिले पढ्न सकिएन। केही पनि परिवर्तन भएन। केही बेरमा फेरि प्रयास गर्नुहोस्।',
    'crq.none': 'पढिने प्रतीक्षामा केही छैन।',
    'crq.waiting': 'पढिने प्रतीक्षामा: {count}',
    'crq.order': 'सबैभन्दा पुरानो पहिले छ।',
    'crq.more':
      'यो पृष्ठले देखाएभन्दा बढी प्रतीक्षामा छन्। यहाँ देखाइएका, सबैभन्दा पुराना: {count}। यिनको निर्णय भएपछि बाँकीका लागि पृष्ठ फेरि लोड गर्नुहोस्।',
    'crq.stars': 'तारा, {max} मध्ये: {count}',
    'crq.course': 'कोर्स: {title}',
    'crq.noCourse': 'कोर्स पढ्न सकिएन',
    'crq.by': 'लेख्ने: {name}',
    'crq.anon': 'एक जना सिकारु',
    'crq.when': 'पठाइएको: {date}',
    'crq.words': 'सिकारुले लेखेको कुरा',
    'crq.reasonLabel': 'कारण (फिर्ता लिन आवश्यक; सिकारुले यो पढ्छ)',
    'crq.reasonHint':
      'उदाहरणका लागि: यसमा अर्को सिकारुको नाम छ, वा यसले अर्को सेवाको विज्ञापन गर्छ',
    'crq.publish': 'प्रकाशित गर्नुहोस्',
    'crq.withdraw': 'फिर्ता लिनुहोस्',
    'crq.working': 'काम भइरहेको छ…',
    'crq.published': 'प्रकाशित भयो। यो कोर्सको पृष्ठमा छ र यसको रेटिङ गनिँदै छ।',
    'crq.withdrawn': 'फिर्ता लिइयो। यो न देखाइन्छ न गनिन्छ, र सिकारुले कारण पढ्न सक्छ।',
    'crq.foot':
      'सिकारुको समीक्षाले कुनै कोर्स प्रकाशित हुने कि नहुने भनेर कहिल्यै निर्णय गर्दैन, र यो पृष्ठको कुनै पनि कुराले कोर्स स्वीकृत गर्दैन।',
    'crq.footLink': 'विद्वानहरूको समीक्षा',
    'crq.eSignedOut': 'फेरि साइन इन गर्नुहोस्, अनि निर्णय गर्नुहोस्।',
    'crq.eNotYours':
      'यहाँ के प्रकाशित हुने भन्ने कर्मचारीले मात्र निर्णय गर्छन्। केही पनि परिवर्तन भएन।',
    'crq.eReason': 'पहिले कारण लेख्नुहोस्। कारण बिना कुनै समीक्षा फिर्ता लिइँदैन।',
    'crq.eLong': 'यो कारण धेरै लामो भयो। बढीमा अक्षर: {max}',
    'crq.eGone': 'त्यो समीक्षा अब छैन। सिकारुले हटाएको हुन सक्छ। केही पनि परिवर्तन भएन।',
    'crq.eDecided':
      'अरू कसैले यो समीक्षाबारे पहिले नै निर्णय गरिसकेको छ। केही पनि परिवर्तन भएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'crq.eEdited':
      'यो पृष्ठ लोड भएपछि सिकारुले यो समीक्षा बदल्यो। केही पनि प्रकाशित वा फिर्ता भएन। पृष्ठ फेरि लोड गर्नुहोस् र अहिले यसमा के लेखिएको छ पढ्नुहोस्।',
    'crq.eRefused': 'यो दर्ता भएन। के प्रतीक्षामा छ हेर्न पृष्ठ फेरि लोड गर्नुहोस्।',
    'crq.eUnsure':
      'यो दर्ता भयो कि भएन कसैले भन्न सक्दैन। पृष्ठ फेरि लोड गर्नुहोस् र फेरि निर्णय गर्नुअघि हेर्नुहोस्।',
  },
};
