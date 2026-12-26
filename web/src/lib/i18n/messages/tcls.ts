import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * A teacher's dated classes for one course, `/teach/[courseId]/cohorts`:
 * making a class, opening it for joining, closing it to new joiners,
 * cancelling it, how many places it has, and the day joining closes. Every
 * refusal of one of those is said by name.
 *
 * Written on 2026-11-30, in the same twenty-seven languages as the rest of
 * the teacher's side (`teach.ts`, `tcrs.ts`, `tcur.ts`). **Written by the
 * people who built the site and read by no speaker.** Several sentences say
 * what a teacher can rely on: that a class closed to new joiners goes on
 * for the people in it and cannot be opened for joining again, that a
 * cancelled class cannot be opened again, that the places cannot go below
 * the people already in the class and nobody is taken out to make a number
 * true, that a teacher cannot put anybody into a class, that with dated
 * classes switched off a class can still be closed or cancelled and left,
 * and that the times typed are on the clock of the device. A wrong one of
 * those has a teacher closing a class they meant to pause, or waiting for a
 * door that will not open again. Nothing here enforces any of it: the
 * database decides, whatever the sentence says. `tcls.closeSure`,
 * `tcls.cancelSure`, `tcls.sizeHint`, `tcls.off`, `tcls.newLede` and
 * `tcls.clock` are the ones a speaker should read first.
 *
 * None of the fifty sentences says in English what an older sentence says.
 * What already has a name is not named again here: a class's four states,
 * its two dates, its limit and when its registration closes are what a
 * learner reads of the same class (`course.cohort…`, `cparts.class…`,
 * `cparts.reg…`), and "Saving…", the version's number and five of the
 * refusals are the teacher's course page's (`tcrs.…`). The list asks for
 * them from there, so a teacher and a learner read one word for one thing
 * and a speaker who corrects it corrects it once. The other side of that: a
 * hold put on `course.`, `cparts.` or `tcrs.` for a language would leave
 * those words English inside a page that is otherwise in that language.
 *
 * The word for a class is the one the learner's pages already use in each
 * language, and "joining" is the verb of `cparts.joinSelf`. Where the
 * learner's page says "registration closes", several languages here say the
 * same noun for the field a teacher fills in (`tcls.fJoinBy`), so that the
 * label and the fact printed under a class read as one thing.
 *
 * The two sentences that end in a count (`tcls.members`, `tcls.left`) end
 * with it in every language, so that no language needs a number in the
 * middle of a clause whose grammar depends on it. The two length limits
 * (`tcls.eName`, `tcls.eAbout`) are numbers the code fixes.
 *
 * Not here: the name of a class and the words about it, which are the
 * teacher's own in whatever language they were typed. Nothing the database
 * says in its own words is here either: a refusal reaches the reader as one
 * of the `tcls.e…` or `tcrs.e…` sentences or not at all. The sentence the
 * route sends beside a refusal's name is English and is for whoever reads
 * the network log; the page does not show it. The page of one class (who is
 * in it and how they are getting on) has its own part, `tros.`.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/tcls.txt`.
 */
export const TCLS: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'tcls.lede':
      'يدرس الصف المحدَّد بتاريخ إصدارًا منشورًا واحدًا من هذه الدورة معًا، ابتداءً من يوم تختاره. تعرض هذه الصفحة عدد من في كل صف ولا تعرض من هم.',
    'tcls.unread': 'تعذّرت قراءة صفوف هذه الدورة الآن. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tcls.countUnread': 'تعذّرت الآن قراءة عدد من فيه.',
    'tcls.off':
      'الصفوف المحدَّدة بتاريخ متوقفة في هذا الموقع الآن. لا يمكن إنشاء صف ولا فتحه للانضمام، ولا يستطيع أحد أن ينضم إلى صف. ما زال ممكنًا إغلاق صف أو إلغاؤه، ومن هم في صف ما زالوا يرونه ويستطيعون مغادرته.',
    'tcls.newTitle': 'أنشئ صفًّا',
    'tcls.newLede':
      'المتعلّم، أو وليّه إن كان طفلًا، هو من يختار الانضمام إلى صف. لا تستطيع أن تضع أحدًا في صف.',
    'tcls.fVersion': 'الإصدار المنشور',
    'tcls.noPublished': 'يحتاج الصف إلى إصدار منشور، وليس لهذه الدورة إصدار منشور بعد.',
    'tcls.fName': 'اسم الصف',
    'tcls.fAbout': 'كلمات قليلة عنه (اختياري)',
    'tcls.fStarts': 'يبدأ',
    'tcls.fEnds': 'ينتهي',
    'tcls.fEndsHint': 'إن تُرك فارغًا فلا تاريخ انتهاء للصف.',
    'tcls.fPlaces': 'المقاعد',
    'tcls.fPlacesHint': 'إن تُرك فارغًا فلا حد.',
    'tcls.fJoinBy': 'يُغلق الانضمام',
    'tcls.fJoinByHint':
      'إن تُرك فارغًا أُغلق الانضمام عند بدء الصف. يمكن نقله لاحقًا ما لم يُغلق الصف أو يُلغَ.',
    'tcls.clock': 'الأوقات التي تكتبها هنا هي بحسب ساعة هذا الجهاز.',
    'tcls.create': 'أنشئ الصف',
    'tcls.none': 'لا صفوف بعد.',
    'tcls.members': 'في الصف الآن: {count}',
    'tcls.left': 'غادروا: {count}',
    'tcls.toRoster': 'كيف يسير الصف',
    'tcls.open': 'افتحه للانضمام',
    'tcls.close': 'أغلقه أمام المنضمّين الجدد',
    'tcls.closeSure':
      'هل تغلق هذا الصف أمام المنضمّين الجدد؟ يستمر لمن هم فيه، ولا يمكن فتحه للانضمام مرة أخرى.',
    'tcls.cancel': 'ألغِ الصف',
    'tcls.cancelSure': 'هل تلغي هذا الصف؟ الصف الملغى لا يمكن فتحه من جديد.',
    'tcls.keep': 'لا، اتركه كما هو',
    'tcls.sizeSave': 'غيّر المقاعد',
    'tcls.sizeHint':
      'لا يمكن أن تقلّ المقاعد عن عدد من هم في الصف الآن: لا يُخرَج أحد ليصحّ رقم. يُعرض على المتعلّمين عدد المقاعد المشغولة، والصف الذي لم يبقَ فيه مقعد يُعرض ممتلئًا.',
    'tcls.windowSave': 'انقل التاريخ',
    'tcls.windowHint': 'نقله إلى وقت لاحق يُدخل من جاء متأخرًا. لا يمكن أن يكون بعد نهاية الصف.',
    'tcls.nMade': 'أُنشئ الصف ولم يُفتح بعد. افتحه حين يجوز للناس الانضمام.',
    'tcls.nOpened': 'الصف مفتوح للانضمام.',
    'tcls.nClosed': 'أُغلق الصف أمام المنضمّين الجدد.',
    'tcls.nCancelled': 'أُلغي الصف.',
    'tcls.nSize': 'تغيّرت المقاعد.',
    'tcls.nWindow': 'نُقل يوم إغلاق الانضمام.',
    'tcls.eOff':
      'الصفوف المحدَّدة بتاريخ متوقفة في هذا الموقع الآن، فلا يمكن إنشاء صف ولا فتحه. لم يتغيّر شيء.',
    'tcls.eVersion': 'يحتاج الصف إلى دورة نشطة وإلى إصدار منشور منها. لم يتغيّر شيء.',
    'tcls.eName': 'اكتب اسمًا للصف، بما لا يزيد على {max} حرفًا.',
    'tcls.eAbout': 'اجعل الكلمات عنه لا تزيد على {max} حرفًا.',
    'tcls.eStarts': 'اختر متى يبدأ الصف، في وقت بعد الآن.',
    'tcls.eEnds': 'يجب أن ينتهي الصف بعد أن يبدأ.',
    'tcls.ePlaces': 'المقاعد عدد صحيح، واحد أو أكثر. اتركه فارغًا إن لم يكن هناك حد.',
    'tcls.eTooSmall': 'في هذا الصف الآن أكثر من ذلك، ولا يمكن أن تقلّ المقاعد عنهم. لم يتغيّر شيء.',
    'tcls.eJoinBy': 'يجب أن يُغلق الانضمام في وقت بعد الآن، وألّا يتأخر عن نهاية الصف.',
    'tcls.eMoved': 'لم يعد هذا الصف كما عرضته هذه الصفحة. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tcls.eLate': 'كان موعد بدء هذا الصف قبل الآن، فلا يمكن فتحه. أنشئ صفًّا جديدًا.',
  },
  ur: {
    'tcls.lede':
      'تاریخ وار کلاس اس کورس کا ایک شائع شدہ نسخہ ساتھ مل کر پڑھتی ہے، اُس دن سے جو آپ چنیں۔ یہ صفحہ بتاتا ہے کہ ہر کلاس میں کتنے لوگ ہیں، یہ نہیں کہ وہ کون ہیں۔',
    'tcls.unread': 'اس کورس کی کلاسیں ابھی پڑھی نہیں جا سکیں۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcls.countUnread': 'اس میں کتنے لوگ ہیں، یہ ابھی پڑھا نہیں جا سکا۔',
    'tcls.off':
      'اس سائٹ پر تاریخ وار کلاسیں ابھی بند ہیں۔ کوئی کلاس نہ بنائی جا سکتی ہے نہ شامل ہونے کے لیے کھولی جا سکتی ہے، اور کوئی کسی کلاس میں شامل نہیں ہو سکتا۔ کلاس اب بھی بند یا منسوخ کی جا سکتی ہے، اور جو لوگ پہلے سے کسی کلاس میں ہیں وہ اسے اب بھی دیکھ اور چھوڑ سکتے ہیں۔',
    'tcls.newTitle': 'کلاس بنائیں',
    'tcls.newLede':
      'سیکھنے والا، یا بچے کی طرف سے اُس کا سرپرست، خود کلاس میں شامل ہونا چنتا ہے۔ آپ کسی کو کلاس میں نہیں ڈال سکتے۔',
    'tcls.fVersion': 'شائع شدہ نسخہ',
    'tcls.noPublished': 'کلاس کے لیے ایک شائع شدہ نسخہ چاہیے، اور اس کورس کا ابھی کوئی نہیں۔',
    'tcls.fName': 'کلاس کا نام',
    'tcls.fAbout': 'اس کے بارے میں چند الفاظ (اختیاری)',
    'tcls.fStarts': 'آغاز',
    'tcls.fEnds': 'اختتام',
    'tcls.fEndsHint': 'خالی چھوڑنے پر کلاس کے اختتام کی کوئی تاریخ نہیں ہوتی۔',
    'tcls.fPlaces': 'نشستیں',
    'tcls.fPlacesHint': 'خالی چھوڑنے پر کوئی حد نہیں ہوتی۔',
    'tcls.fJoinBy': 'شامل ہونا بند ہو گا',
    'tcls.fJoinByHint':
      'خالی چھوڑنے پر شامل ہونا کلاس شروع ہونے پر بند ہو جاتا ہے۔ اسے بعد میں آگے پیچھے کیا جا سکتا ہے، جب تک کلاس بند یا منسوخ نہ ہو۔',
    'tcls.clock': 'جو اوقات آپ یہاں لکھتے ہیں وہ اس ڈیوائس کی گھڑی کے مطابق ہیں۔',
    'tcls.create': 'یہ کلاس بنائیں',
    'tcls.none': 'ابھی کوئی کلاس نہیں۔',
    'tcls.members': 'اس وقت کلاس میں: {count}',
    'tcls.left': 'چھوڑ چکے ہیں: {count}',
    'tcls.toRoster': 'کلاس کیسی چل رہی ہے',
    'tcls.open': 'شامل ہونے کے لیے کھولیں',
    'tcls.close': 'نئے شامل ہونے والوں کے لیے بند کریں',
    'tcls.closeSure':
      'کیا یہ کلاس نئے شامل ہونے والوں کے لیے بند کرنی ہے؟ جو لوگ اس میں ہیں اُن کے لیے یہ جاری رہتی ہے، اور اسے شامل ہونے کے لیے دوبارہ نہیں کھولا جا سکتا۔',
    'tcls.cancel': 'کلاس منسوخ کریں',
    'tcls.cancelSure': 'کیا یہ کلاس منسوخ کرنی ہے؟ منسوخ کی گئی کلاس دوبارہ نہیں کھولی جا سکتی۔',
    'tcls.keep': 'نہیں، اسے جیسی ہے ویسی رہنے دیں',
    'tcls.sizeSave': 'نشستیں بدلیں',
    'tcls.sizeHint':
      'نشستیں اُن لوگوں کی تعداد سے کم نہیں ہو سکتیں جو پہلے سے کلاس میں ہیں: کسی عدد کو درست کرنے کے لیے کسی کو نکالا نہیں جاتا۔ سیکھنے والوں کو دکھایا جاتا ہے کہ کتنی نشستیں بھر چکی ہیں، اور جس کلاس میں کوئی نشست نہ بچے وہ بھری ہوئی دکھائی جاتی ہے۔',
    'tcls.windowSave': 'تاریخ بدلیں',
    'tcls.windowHint':
      'اسے آگے بڑھانے سے وہ شخص شامل ہو سکتا ہے جو دیر سے آیا۔ یہ کلاس کے اختتام کے بعد نہیں ہو سکتی۔',
    'tcls.nMade': 'کلاس بن گئی ہے اور ابھی کھلی نہیں۔ جب لوگ شامل ہو سکتے ہوں تب اسے کھولیں۔',
    'tcls.nOpened': 'کلاس شامل ہونے کے لیے کھلی ہے۔',
    'tcls.nClosed': 'کلاس نئے شامل ہونے والوں کے لیے بند ہے۔',
    'tcls.nCancelled': 'کلاس منسوخ ہو گئی۔',
    'tcls.nSize': 'نشستیں بدل گئیں۔',
    'tcls.nWindow': 'شامل ہونا بند ہونے کا دن بدل گیا۔',
    'tcls.eOff':
      'اس سائٹ پر تاریخ وار کلاسیں ابھی بند ہیں، اس لیے کوئی کلاس بنائی یا کھولی نہیں جا سکتی۔ کچھ نہیں بدلا۔',
    'tcls.eVersion': 'کلاس کے لیے ایک فعال کورس اور اُس کا ایک شائع شدہ نسخہ چاہیے۔ کچھ نہیں بدلا۔',
    'tcls.eName': 'کلاس کو ایک نام دیں، زیادہ سے زیادہ {max} حروف میں۔',
    'tcls.eAbout': 'اس کے بارے میں الفاظ زیادہ سے زیادہ {max} حروف میں رکھیں۔',
    'tcls.eStarts': 'چنیں کہ کلاس کب شروع ہو گی، اب کے بعد کا وقت۔',
    'tcls.eEnds': 'کلاس کو اپنے آغاز کے بعد ختم ہونا ہے۔',
    'tcls.ePlaces':
      'نشستیں ایک پورا عدد ہیں، ایک یا اس سے زیادہ۔ کوئی حد نہ ہو تو اسے خالی چھوڑیں۔',
    'tcls.eTooSmall':
      'اس کلاس میں پہلے ہی اس سے زیادہ لوگ ہیں، اور نشستیں اُن سے کم نہیں ہو سکتیں۔ کچھ نہیں بدلا۔',
    'tcls.eJoinBy': 'شامل ہونا اب کے بعد بند ہونا چاہیے، اور کلاس کے اختتام سے دیر میں نہیں۔',
    'tcls.eMoved':
      'یہ کلاس اب ویسی نہیں رہی جیسی اس صفحے نے دکھائی تھی۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tcls.eLate':
      'اس کلاس کو اب سے پہلے شروع ہونا تھا، اس لیے اسے کھولا نہیں جا سکتا۔ نئی کلاس بنائیں۔',
  },
  fa: {
    'tcls.lede':
      'کلاس تاریخ‌دار یک نسخهٔ منتشرشدهٔ این دوره را با هم می‌خواند، از روزی که شما برمی‌گزینید. این صفحه نشان می‌دهد در هر کلاس چند نفر هستند، نه اینکه چه کسانی‌اند.',
    'tcls.unread': 'کلاس‌های این دوره اکنون خوانده نشد. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tcls.countUnread': 'شمار کسانی که در آن هستند اکنون خوانده نشد.',
    'tcls.off':
      'کلاس‌های تاریخ‌دار هم‌اکنون در این سایت خاموش‌اند. نمی‌توان کلاسی ساخت یا برای پیوستن باز کرد، و کسی نمی‌تواند به کلاسی بپیوندد. همچنان می‌توان کلاسی را بست یا لغو کرد، و کسانی که در کلاسی هستند همچنان آن را می‌بینند و می‌توانند ترکش کنند.',
    'tcls.newTitle': 'ساختن کلاس',
    'tcls.newLede':
      'یادگیرنده، یا سرپرست کودک به جای او، خودش پیوستن به کلاس را برمی‌گزیند. شما نمی‌توانید کسی را در کلاسی بگذارید.',
    'tcls.fVersion': 'نسخهٔ منتشرشده',
    'tcls.noPublished': 'کلاس به نسخه‌ای منتشرشده نیاز دارد، و این دوره هنوز هیچ ندارد.',
    'tcls.fName': 'نام کلاس',
    'tcls.fAbout': 'چند کلمه دربارهٔ آن (اختیاری)',
    'tcls.fStarts': 'شروع',
    'tcls.fEnds': 'پایان',
    'tcls.fEndsHint': 'اگر خالی بماند، کلاس تاریخ پایان ندارد.',
    'tcls.fPlaces': 'جاها',
    'tcls.fPlacesHint': 'اگر خالی بماند، سقفی نیست.',
    'tcls.fJoinBy': 'بسته شدن پیوستن',
    'tcls.fJoinByHint':
      'اگر خالی بماند، پیوستن با شروع کلاس بسته می‌شود. بعداً می‌توان جابه‌جایش کرد، تا وقتی کلاس بسته یا لغو نشده است.',
    'tcls.clock': 'زمان‌هایی که اینجا می‌نویسید به ساعت همین دستگاه است.',
    'tcls.create': 'کلاس را بساز',
    'tcls.none': 'هنوز کلاسی نیست.',
    'tcls.members': 'اکنون در کلاس: {count}',
    'tcls.left': 'ترک کرده‌اند: {count}',
    'tcls.toRoster': 'کلاس چگونه پیش می‌رود',
    'tcls.open': 'برای پیوستن باز کن',
    'tcls.close': 'به روی اعضای تازه ببند',
    'tcls.closeSure':
      'این کلاس به روی اعضای تازه بسته شود؟ برای کسانی که در آن هستند ادامه دارد، و دیگر نمی‌توان آن را برای پیوستن باز کرد.',
    'tcls.cancel': 'کلاس را لغو کن',
    'tcls.cancelSure': 'این کلاس لغو شود؟ کلاس لغوشده را نمی‌توان دوباره باز کرد.',
    'tcls.keep': 'نه، همان‌طور که هست بماند',
    'tcls.sizeSave': 'جاها را تغییر بده',
    'tcls.sizeHint':
      'جاها نمی‌تواند از شمار کسانی که هم‌اکنون در کلاس هستند کمتر شود: کسی را بیرون نمی‌کنند تا عددی درست درآید. به یادگیرندگان نشان داده می‌شود چند جا پر شده است، و کلاسی که جایی برایش نمانده پر نشان داده می‌شود.',
    'tcls.windowSave': 'تاریخ را جابه‌جا کن',
    'tcls.windowHint':
      'دیرتر کردنش کسی را که دیر رسیده راه می‌دهد. نمی‌تواند دیرتر از پایان کلاس باشد.',
    'tcls.nMade': 'کلاس ساخته شد و هنوز باز نیست. وقتی افراد می‌توانند بپیوندند بازش کنید.',
    'tcls.nOpened': 'کلاس برای پیوستن باز است.',
    'tcls.nClosed': 'کلاس به روی اعضای تازه بسته است.',
    'tcls.nCancelled': 'کلاس لغو شد.',
    'tcls.nSize': 'جاها تغییر کرد.',
    'tcls.nWindow': 'روز بسته شدن پیوستن جابه‌جا شد.',
    'tcls.eOff':
      'کلاس‌های تاریخ‌دار هم‌اکنون در این سایت خاموش‌اند، پس نمی‌توان کلاسی ساخت یا باز کرد. چیزی تغییر نکرد.',
    'tcls.eVersion': 'کلاس به دوره‌ای فعال و نسخه‌ای منتشرشده از آن نیاز دارد. چیزی تغییر نکرد.',
    'tcls.eName': 'به کلاس نامی بدهید، در حداکثر {max} نویسه.',
    'tcls.eAbout': 'کلمه‌های دربارهٔ آن را در حداکثر {max} نویسه نگه دارید.',
    'tcls.eStarts': 'برگزینید کلاس کی شروع می‌شود، زمانی پس از اکنون.',
    'tcls.eEnds': 'کلاس باید پس از شروعش پایان یابد.',
    'tcls.ePlaces': 'جاها عددی صحیح است، یک یا بیشتر. اگر سقفی نیست خالی بگذارید.',
    'tcls.eTooSmall':
      'هم‌اکنون بیش از این در این کلاس هستند، و جاها نمی‌تواند از آنان کمتر شود. چیزی تغییر نکرد.',
    'tcls.eJoinBy': 'پیوستن باید پس از اکنون بسته شود، و نه دیرتر از پایان کلاس.',
    'tcls.eMoved':
      'این کلاس دیگر آن‌گونه نیست که این صفحه نشان داد. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tcls.eLate':
      'این کلاس باید پیش از اکنون شروع می‌شد، پس نمی‌توان بازش کرد. کلاس تازه‌ای بسازید.',
  },
  'fa-af': {
    'tcls.lede':
      'صنف تاریخ‌دار یک نسخهٔ نشرشدهٔ این کورس را یکجا می‌خواند، از روزی که شما انتخاب می‌کنید. این صفحه نشان می‌دهد در هر صنف چند نفر هستند، نه اینکه کی‌ها هستند.',
    'tcls.unread': 'صنف‌های این کورس حالا خوانده نشد. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tcls.countUnread': 'شمار کسانی که در آن هستند حالا خوانده نشد.',
    'tcls.off':
      'صنف‌های تاریخ‌دار همین حالا در این سایت خاموش‌اند. نمی‌توان صنفی ساخت یا برای پیوستن باز کرد، و کسی به صنفی پیوسته نمی‌تواند. هنوز می‌توان صنفی را بست یا لغو کرد، و کسانی که در صنفی هستند هنوز آن را می‌بینند و ترکش کرده می‌توانند.',
    'tcls.newTitle': 'ساختن صنف',
    'tcls.newLede':
      'شاگرد، یا سرپرست طفل به جای او، خودش پیوستن به صنف را انتخاب می‌کند. شما کسی را در صنفی گذاشته نمی‌توانید.',
    'tcls.fVersion': 'نسخهٔ نشرشده',
    'tcls.noPublished': 'صنف به نسخه‌ای نشرشده نیاز دارد، و این کورس هنوز هیچ ندارد.',
    'tcls.fName': 'نام صنف',
    'tcls.fAbout': 'چند کلمه دربارهٔ آن (اختیاری)',
    'tcls.fStarts': 'آغاز',
    'tcls.fEnds': 'پایان',
    'tcls.fEndsHint': 'اگر خالی بماند، صنف تاریخ ختم ندارد.',
    'tcls.fPlaces': 'جای‌ها',
    'tcls.fPlacesHint': 'اگر خالی بماند، حدی نیست.',
    'tcls.fJoinBy': 'بسته شدن پیوستن',
    'tcls.fJoinByHint':
      'اگر خالی بماند، پیوستن با آغاز صنف بسته می‌شود. بعداً می‌توان جابه‌جایش کرد، تا وقتی صنف بسته یا لغو نشده است.',
    'tcls.clock': 'وقت‌هایی که اینجا می‌نویسید به ساعت همین دستگاه است.',
    'tcls.create': 'صنف را بساز',
    'tcls.none': 'هنوز صنفی نیست.',
    'tcls.members': 'حالا در صنف: {count}',
    'tcls.left': 'ترک کرده‌اند: {count}',
    'tcls.toRoster': 'صنف چگونه پیش می‌رود',
    'tcls.open': 'برای پیوستن باز کن',
    'tcls.close': 'به روی شاگردان تازه ببند',
    'tcls.closeSure':
      'این صنف به روی شاگردان تازه بسته شود؟ برای کسانی که در آن هستند ادامه دارد، و دیگر نمی‌توان آن را برای پیوستن باز کرد.',
    'tcls.cancel': 'صنف را لغو کن',
    'tcls.cancelSure': 'این صنف لغو شود؟ صنف لغوشده را نمی‌توان دوباره باز کرد.',
    'tcls.keep': 'نه، همان‌طور که هست بماند',
    'tcls.sizeSave': 'جای‌ها را تغییر بده',
    'tcls.sizeHint':
      'جای‌ها از شمار کسانی که همین حالا در صنف هستند کمتر شده نمی‌تواند: کسی را بیرون نمی‌کنند تا عددی درست شود. به شاگردان نشان داده می‌شود چند جای پر شده است، و صنفی که جایی برایش نمانده پر نشان داده می‌شود.',
    'tcls.windowSave': 'تاریخ را جابه‌جا کن',
    'tcls.windowHint':
      'دیرتر کردنش کسی را که ناوقت رسیده راه می‌دهد. از پایان صنف دیرتر بوده نمی‌تواند.',
    'tcls.nMade': 'صنف ساخته شد و هنوز باز نیست. وقتی مردم پیوسته می‌توانند بازش کنید.',
    'tcls.nOpened': 'صنف برای پیوستن باز است.',
    'tcls.nClosed': 'صنف به روی شاگردان تازه بسته است.',
    'tcls.nCancelled': 'صنف لغو شد.',
    'tcls.nSize': 'جای‌ها تغییر کرد.',
    'tcls.nWindow': 'روز بسته شدن پیوستن جابه‌جا شد.',
    'tcls.eOff':
      'صنف‌های تاریخ‌دار همین حالا در این سایت خاموش‌اند، پس نمی‌توان صنفی ساخت یا باز کرد. چیزی تغییر نکرد.',
    'tcls.eVersion': 'صنف به کورسی فعال و نسخه‌ای نشرشده از آن نیاز دارد. چیزی تغییر نکرد.',
    'tcls.eName': 'به صنف نامی بدهید، در حداکثر {max} حرف.',
    'tcls.eAbout': 'کلمه‌های دربارهٔ آن را در حداکثر {max} حرف نگه دارید.',
    'tcls.eStarts': 'انتخاب کنید صنف چه وقت آغاز می‌شود، وقتی پس از حالا.',
    'tcls.eEnds': 'صنف باید پس از آغازش پایان یابد.',
    'tcls.ePlaces': 'جای‌ها یک عدد تام است، یک یا بیشتر. اگر حدی نیست خالی بگذارید.',
    'tcls.eTooSmall':
      'همین حالا بیشتر از این در این صنف هستند، و جای‌ها از آنان کمتر شده نمی‌تواند. چیزی تغییر نکرد.',
    'tcls.eJoinBy': 'پیوستن باید پس از حالا بسته شود، و نه دیرتر از پایان صنف.',
    'tcls.eMoved':
      'این صنف دیگر آن‌طور نیست که این صفحه نشان داد. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tcls.eLate': 'این صنف باید پیش از حالا آغاز می‌شد، پس نمی‌توان بازش کرد. صنف نوی بسازید.',
  },
  tr: {
    'tcls.lede':
      'Tarihli bir sınıf, bu kursun yayımlanmış tek bir sürümünü sizin seçtiğiniz günden başlayarak birlikte çalışır. Bu sayfa her sınıfta kaç kişi olduğunu gösterir, kim olduklarını göstermez.',
    'tcls.unread':
      'Bu kursun sınıfları şu anda okunamadı. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tcls.countUnread': 'İçinde kaç kişi olduğu şu anda okunamadı.',
    'tcls.off':
      'Tarihli sınıflar şu anda bu sitede kapalı. Sınıf oluşturulamaz ve katılıma açılamaz, kimse de bir sınıfa katılamaz. Bir sınıf yine de kapatılabilir veya iptal edilebilir; sınıfta olanlar onu görmeyi sürdürür ve sınıftan ayrılabilir.',
    'tcls.newTitle': 'Sınıf oluştur',
    'tcls.newLede':
      'Bir sınıfa katılmayı öğrenci, çocuk içinse velisi seçer. Kimseyi bir sınıfa siz koyamazsınız.',
    'tcls.fVersion': 'Yayımlanmış sürüm',
    'tcls.noPublished': 'Bir sınıf için yayımlanmış bir sürüm gerekir ve bu kursun henüz yok.',
    'tcls.fName': 'Sınıfın adı',
    'tcls.fAbout': 'Hakkında birkaç söz (isteğe bağlı)',
    'tcls.fStarts': 'Başlangıç',
    'tcls.fEnds': 'Bitiş',
    'tcls.fEndsHint': 'Boş bırakılırsa sınıfın bitiş tarihi olmaz.',
    'tcls.fPlaces': 'Yer sayısı',
    'tcls.fPlacesHint': 'Boş bırakılırsa sınır olmaz.',
    'tcls.fJoinBy': 'Katılımın kapanışı',
    'tcls.fJoinByHint':
      'Boş bırakılırsa katılım, sınıf başladığında kapanır. Sınıf kapatılana veya iptal edilene kadar sonradan değiştirilebilir.',
    'tcls.clock': 'Buraya yazdığınız saatler bu cihazın saatine göredir.',
    'tcls.create': 'Sınıfı oluştur',
    'tcls.none': 'Henüz sınıf yok.',
    'tcls.members': 'Şu anda sınıfta: {count}',
    'tcls.left': 'Ayrılanlar: {count}',
    'tcls.toRoster': 'Sınıf nasıl gidiyor',
    'tcls.open': 'Katılıma aç',
    'tcls.close': 'Yeni katılımcılara kapat',
    'tcls.closeSure':
      'Bu sınıf yeni katılımcılara kapatılsın mı? İçindekiler için sürer ve bir daha katılıma açılamaz.',
    'tcls.cancel': 'Sınıfı iptal et',
    'tcls.cancelSure': 'Bu sınıf iptal edilsin mi? İptal edilen sınıf yeniden açılamaz.',
    'tcls.keep': 'Hayır, olduğu gibi kalsın',
    'tcls.sizeSave': 'Yer sayısını değiştir',
    'tcls.sizeHint':
      'Yer sayısı, sınıfta şimdiden bulunan kişi sayısının altına inemez: bir sayı tutsun diye kimse çıkarılmaz. Öğrencilere kaç yerin dolduğu gösterilir; yeri kalmayan sınıf dolu olarak gösterilir.',
    'tcls.windowSave': 'Tarihi değiştir',
    'tcls.windowHint':
      'Daha ileri bir tarihe almak, geç kalan birinin girmesini sağlar. Sınıfın bitişinden sonra olamaz.',
    'tcls.nMade': 'Sınıf oluşturuldu ve henüz açık değil. İnsanlar katılabilecek olduğunda açın.',
    'tcls.nOpened': 'Sınıf katılıma açık.',
    'tcls.nClosed': 'Sınıf yeni katılımcılara kapalı.',
    'tcls.nCancelled': 'Sınıf iptal edildi.',
    'tcls.nSize': 'Yer sayısı değişti.',
    'tcls.nWindow': 'Katılımın kapandığı gün değişti.',
    'tcls.eOff':
      'Tarihli sınıflar şu anda bu sitede kapalı, bu yüzden sınıf oluşturulamaz ve açılamaz. Hiçbir şey değişmedi.',
    'tcls.eVersion':
      'Bir sınıf için etkin bir kurs ve onun yayımlanmış bir sürümü gerekir. Hiçbir şey değişmedi.',
    'tcls.eName': 'Sınıfa en fazla {max} karakterlik bir ad verin.',
    'tcls.eAbout': 'Hakkındaki sözleri en fazla {max} karakterde tutun.',
    'tcls.eStarts': 'Sınıfın ne zaman başlayacağını seçin; şimdiden sonra olmalı.',
    'tcls.eEnds': 'Sınıf, başladıktan sonra bitmelidir.',
    'tcls.ePlaces':
      'Yer sayısı bir tam sayıdır, bir veya daha fazla. Sınır olmasın istiyorsanız boş bırakın.',
    'tcls.eTooSmall':
      'Bu sınıfta şimdiden bundan fazla kişi var ve yer sayısı onların altına inemez. Hiçbir şey değişmedi.',
    'tcls.eJoinBy': 'Katılım şimdiden sonra kapanmalı ve sınıfın bitişinden geç olmamalı.',
    'tcls.eMoved':
      'Bu sınıf artık bu sayfanın gösterdiği gibi değil. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tcls.eLate':
      'Bu sınıfın şimdiden önce başlaması gerekiyordu, bu yüzden açılamaz. Yeni bir sınıf oluşturun.',
  },
  id: {
    'tcls.lede':
      'Kelas bertanggal mempelajari satu versi kursus ini yang sudah diterbitkan secara bersama-sama, mulai dari hari yang Anda pilih. Halaman ini menampilkan berapa orang yang ada di tiap kelas, bukan siapa mereka.',
    'tcls.unread':
      'Kelas-kelas kursus ini belum dapat dibaca saat ini. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tcls.countUnread': 'Berapa orang yang ada di dalamnya belum dapat dibaca saat ini.',
    'tcls.off':
      'Kelas bertanggal sedang dimatikan di situs ini. Kelas tidak dapat dibuat atau dibuka untuk diikuti, dan tidak ada yang dapat bergabung. Kelas tetap dapat ditutup atau dibatalkan, dan orang yang sudah berada di sebuah kelas tetap dapat melihatnya dan keluar darinya.',
    'tcls.newTitle': 'Buat kelas',
    'tcls.newLede':
      'Pelajar, atau wali untuk seorang anak, yang memilih bergabung dengan kelas. Anda tidak dapat memasukkan siapa pun ke dalam kelas.',
    'tcls.fVersion': 'Versi yang diterbitkan',
    'tcls.noPublished':
      'Kelas memerlukan versi yang sudah diterbitkan, dan kursus ini belum punya.',
    'tcls.fName': 'Nama kelas',
    'tcls.fAbout': 'Beberapa kata tentang kelas ini (opsional)',
    'tcls.fStarts': 'Mulai',
    'tcls.fEnds': 'Selesai',
    'tcls.fEndsHint': 'Jika dikosongkan, kelas tidak punya tanggal selesai.',
    'tcls.fPlaces': 'Tempat',
    'tcls.fPlacesHint': 'Jika dikosongkan, tidak ada batas.',
    'tcls.fJoinBy': 'Pendaftaran ditutup',
    'tcls.fJoinByHint':
      'Jika dikosongkan, pendaftaran ditutup saat kelas dimulai. Tanggal ini dapat digeser nanti, selama kelas belum ditutup atau dibatalkan.',
    'tcls.clock': 'Waktu yang Anda ketik di sini mengikuti jam perangkat ini.',
    'tcls.create': 'Buat kelas ini',
    'tcls.none': 'Belum ada kelas.',
    'tcls.members': 'Di kelas sekarang: {count}',
    'tcls.left': 'Sudah keluar: {count}',
    'tcls.toRoster': 'Bagaimana kelas ini berjalan',
    'tcls.open': 'Buka untuk diikuti',
    'tcls.close': 'Tutup bagi peserta baru',
    'tcls.closeSure':
      'Tutup kelas ini bagi peserta baru? Kelas tetap berjalan bagi orang yang ada di dalamnya, dan tidak dapat dibuka lagi untuk diikuti.',
    'tcls.cancel': 'Batalkan kelas',
    'tcls.cancelSure': 'Batalkan kelas ini? Kelas yang dibatalkan tidak dapat dibuka lagi.',
    'tcls.keep': 'Tidak, biarkan seperti adanya',
    'tcls.sizeSave': 'Ubah jumlah tempat',
    'tcls.sizeHint':
      'Jumlah tempat tidak dapat lebih kecil daripada jumlah orang yang sudah ada di kelas: tidak ada yang dikeluarkan demi membuat sebuah angka benar. Pelajar diperlihatkan berapa tempat yang terisi, dan kelas yang tidak bersisa tempat ditampilkan sebagai penuh.',
    'tcls.windowSave': 'Geser tanggalnya',
    'tcls.windowHint':
      'Menggesernya ke waktu yang lebih lambat memberi jalan bagi orang yang datang terlambat. Tanggal ini tidak boleh lebih lambat daripada akhir kelas.',
    'tcls.nMade': 'Kelas sudah dibuat dan belum dibuka. Bukalah ketika orang boleh bergabung.',
    'tcls.nOpened': 'Kelas dibuka untuk diikuti.',
    'tcls.nClosed': 'Kelas ditutup bagi peserta baru.',
    'tcls.nCancelled': 'Kelas dibatalkan.',
    'tcls.nSize': 'Jumlah tempat diubah.',
    'tcls.nWindow': 'Hari penutupan pendaftaran digeser.',
    'tcls.eOff':
      'Kelas bertanggal sedang dimatikan di situs ini, jadi kelas tidak dapat dibuat atau dibuka. Tidak ada yang berubah.',
    'tcls.eVersion':
      'Kelas memerlukan kursus yang aktif dan satu versinya yang sudah diterbitkan. Tidak ada yang berubah.',
    'tcls.eName': 'Beri kelas ini nama, paling banyak {max} karakter.',
    'tcls.eAbout': 'Jaga kata-kata tentang kelas ini paling banyak {max} karakter.',
    'tcls.eStarts': 'Pilih kapan kelas dimulai, setelah saat ini.',
    'tcls.eEnds': 'Kelas harus selesai setelah dimulai.',
    'tcls.ePlaces':
      'Jumlah tempat adalah bilangan bulat, satu atau lebih. Kosongkan jika tidak ada batas.',
    'tcls.eTooSmall':
      'Orang di kelas ini sudah lebih banyak daripada itu, dan jumlah tempat tidak dapat lebih kecil daripada mereka. Tidak ada yang berubah.',
    'tcls.eJoinBy':
      'Pendaftaran harus ditutup setelah saat ini, dan tidak lebih lambat daripada akhir kelas.',
    'tcls.eMoved':
      'Kelas ini sudah tidak seperti yang ditampilkan halaman ini. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tcls.eLate':
      'Kelas ini seharusnya sudah dimulai sebelum saat ini, jadi tidak dapat dibuka. Buat kelas baru.',
  },
  ms: {
    'tcls.lede':
      'Kelas bertarikh mempelajari satu versi kursus ini yang telah diterbitkan secara bersama-sama, bermula dari hari yang anda pilih. Halaman ini menunjukkan berapa orang yang berada dalam setiap kelas, bukan siapa mereka.',
    'tcls.unread':
      'Kelas-kelas kursus ini tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tcls.countUnread': 'Bilangan orang di dalamnya tidak dapat dibaca sekarang.',
    'tcls.off':
      'Kelas bertarikh dimatikan di laman ini buat masa ini. Kelas tidak boleh dibuat atau dibuka untuk disertai, dan tiada sesiapa boleh menyertainya. Kelas masih boleh ditutup atau dibatalkan, dan orang yang sudah berada dalam sesebuah kelas masih boleh melihatnya dan keluar daripadanya.',
    'tcls.newTitle': 'Buat kelas',
    'tcls.newLede':
      'Pelajar, atau penjaga bagi seorang kanak-kanak, yang memilih untuk menyertai kelas. Anda tidak boleh memasukkan sesiapa ke dalam kelas.',
    'tcls.fVersion': 'Versi yang diterbitkan',
    'tcls.noPublished':
      'Kelas memerlukan versi yang telah diterbitkan, dan kursus ini belum mempunyainya.',
    'tcls.fName': 'Nama kelas',
    'tcls.fAbout': 'Beberapa patah kata tentang kelas ini (pilihan)',
    'tcls.fStarts': 'Mula',
    'tcls.fEnds': 'Tamat',
    'tcls.fEndsHint': 'Jika dibiarkan kosong, kelas tiada tarikh tamat.',
    'tcls.fPlaces': 'Tempat',
    'tcls.fPlacesHint': 'Jika dibiarkan kosong, tiada had.',
    'tcls.fJoinBy': 'Penyertaan ditutup',
    'tcls.fJoinByHint':
      'Jika dibiarkan kosong, penyertaan ditutup apabila kelas bermula. Tarikh ini boleh dialihkan kemudian, selagi kelas belum ditutup atau dibatalkan.',
    'tcls.clock': 'Masa yang anda taip di sini mengikut jam peranti ini.',
    'tcls.create': 'Buat kelas ini',
    'tcls.none': 'Belum ada kelas.',
    'tcls.members': 'Dalam kelas sekarang: {count}',
    'tcls.left': 'Sudah keluar: {count}',
    'tcls.toRoster': 'Bagaimana kelas ini berjalan',
    'tcls.open': 'Buka untuk disertai',
    'tcls.close': 'Tutup kepada peserta baharu',
    'tcls.closeSure':
      'Tutup kelas ini kepada peserta baharu? Kelas diteruskan bagi orang yang berada di dalamnya, dan tidak boleh dibuka lagi untuk disertai.',
    'tcls.cancel': 'Batalkan kelas',
    'tcls.cancelSure': 'Batalkan kelas ini? Kelas yang dibatalkan tidak boleh dibuka lagi.',
    'tcls.keep': 'Tidak, biarkan seperti sedia ada',
    'tcls.sizeSave': 'Ubah bilangan tempat',
    'tcls.sizeHint':
      'Bilangan tempat tidak boleh kurang daripada bilangan orang yang sudah berada dalam kelas: tiada sesiapa dikeluarkan untuk membetulkan sesuatu angka. Pelajar ditunjukkan berapa tempat yang telah diisi, dan kelas yang tiada baki tempat ditunjukkan sebagai penuh.',
    'tcls.windowSave': 'Alihkan tarikh',
    'tcls.windowHint':
      'Mengalihkannya ke masa yang lebih lewat membolehkan orang yang datang lewat masuk. Tarikh ini tidak boleh lebih lewat daripada tamatnya kelas.',
    'tcls.nMade': 'Kelas telah dibuat dan belum dibuka. Bukalah apabila orang boleh menyertainya.',
    'tcls.nOpened': 'Kelas dibuka untuk disertai.',
    'tcls.nClosed': 'Kelas ditutup kepada peserta baharu.',
    'tcls.nCancelled': 'Kelas dibatalkan.',
    'tcls.nSize': 'Bilangan tempat diubah.',
    'tcls.nWindow': 'Hari penyertaan ditutup telah dialihkan.',
    'tcls.eOff':
      'Kelas bertarikh dimatikan di laman ini buat masa ini, jadi kelas tidak boleh dibuat atau dibuka. Tiada apa-apa yang berubah.',
    'tcls.eVersion':
      'Kelas memerlukan kursus yang aktif dan satu versinya yang telah diterbitkan. Tiada apa-apa yang berubah.',
    'tcls.eName': 'Beri kelas ini nama, tidak lebih daripada {max} aksara.',
    'tcls.eAbout': 'Pastikan kata-kata tentang kelas ini tidak lebih daripada {max} aksara.',
    'tcls.eStarts': 'Pilih bila kelas bermula, selepas saat ini.',
    'tcls.eEnds': 'Kelas mesti tamat selepas ia bermula.',
    'tcls.ePlaces':
      'Bilangan tempat ialah nombor bulat, satu atau lebih. Biarkan kosong jika tiada had.',
    'tcls.eTooSmall':
      'Orang dalam kelas ini sudah lebih ramai daripada itu, dan bilangan tempat tidak boleh kurang daripada mereka. Tiada apa-apa yang berubah.',
    'tcls.eJoinBy':
      'Penyertaan mesti ditutup selepas saat ini, dan tidak lebih lewat daripada tamatnya kelas.',
    'tcls.eMoved':
      'Kelas ini tidak lagi seperti yang ditunjukkan oleh halaman ini. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tcls.eLate':
      'Kelas ini sepatutnya bermula sebelum saat ini, jadi ia tidak boleh dibuka. Buat kelas baharu.',
  },
  bn: {
    'tcls.lede':
      'তারিখ-নির্ধারিত ক্লাস এই কোর্সের একটি প্রকাশিত সংস্করণ একসঙ্গে পড়ে, আপনার বেছে নেওয়া দিন থেকে। এই পাতা দেখায় প্রতিটি ক্লাসে কতজন আছে, তারা কারা তা নয়।',
    'tcls.unread': 'এই কোর্সের ক্লাসগুলো এখন পড়া যায়নি। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tcls.countUnread': 'এতে কতজন আছে তা এখন পড়া যায়নি।',
    'tcls.off':
      'এই সাইটে তারিখ-নির্ধারিত ক্লাস এখন বন্ধ আছে। কোনো ক্লাস তৈরি করা বা যোগ দেওয়ার জন্য খোলা যায় না, আর কেউ কোনো ক্লাসে যোগ দিতে পারে না। ক্লাস তবু বন্ধ বা বাতিল করা যায়, আর যারা আগে থেকেই কোনো ক্লাসে আছে তারা এখনও সেটি দেখতে ও ছেড়ে দিতে পারে।',
    'tcls.newTitle': 'ক্লাস তৈরি করুন',
    'tcls.newLede':
      'শিক্ষার্থী, অথবা শিশুর পক্ষে তার অভিভাবক, নিজে ক্লাসে যোগ দেওয়া বেছে নেন। আপনি কাউকে কোনো ক্লাসে ঢোকাতে পারেন না।',
    'tcls.fVersion': 'প্রকাশিত সংস্করণ',
    'tcls.noPublished': 'ক্লাসের জন্য একটি প্রকাশিত সংস্করণ দরকার, আর এই কোর্সের এখনও একটিও নেই।',
    'tcls.fName': 'ক্লাসের নাম',
    'tcls.fAbout': 'এটি নিয়ে কয়েকটি কথা (ঐচ্ছিক)',
    'tcls.fStarts': 'শুরু',
    'tcls.fEnds': 'শেষ',
    'tcls.fEndsHint': 'ফাঁকা রাখলে ক্লাসের শেষের তারিখ থাকে না।',
    'tcls.fPlaces': 'আসন',
    'tcls.fPlacesHint': 'ফাঁকা রাখলে কোনো সীমা থাকে না।',
    'tcls.fJoinBy': 'যোগ দেওয়া বন্ধ হবে',
    'tcls.fJoinByHint':
      'ফাঁকা রাখলে ক্লাস শুরু হলে যোগ দেওয়া বন্ধ হয়। ক্লাস বন্ধ বা বাতিল না হওয়া পর্যন্ত এটি পরে সরানো যায়।',
    'tcls.clock': 'এখানে আপনি যে সময় লেখেন তা এই ডিভাইসের ঘড়ি অনুযায়ী।',
    'tcls.create': 'ক্লাসটি তৈরি করুন',
    'tcls.none': 'এখনও কোনো ক্লাস নেই।',
    'tcls.members': 'এখন ক্লাসে আছে: {count}',
    'tcls.left': 'ছেড়ে গেছে: {count}',
    'tcls.toRoster': 'ক্লাসটি কেমন চলছে',
    'tcls.open': 'যোগ দেওয়ার জন্য খুলুন',
    'tcls.close': 'নতুনদের জন্য বন্ধ করুন',
    'tcls.closeSure':
      'এই ক্লাস নতুনদের জন্য বন্ধ করবেন? যারা এতে আছে তাদের জন্য এটি চলতে থাকে, আর যোগ দেওয়ার জন্য এটি আবার খোলা যায় না।',
    'tcls.cancel': 'ক্লাস বাতিল করুন',
    'tcls.cancelSure': 'এই ক্লাস বাতিল করবেন? বাতিল করা ক্লাস আবার খোলা যায় না।',
    'tcls.keep': 'না, যেমন আছে তেমন থাকুক',
    'tcls.sizeSave': 'আসন বদলান',
    'tcls.sizeHint':
      'আসন ক্লাসে আগে থেকে থাকা মানুষের সংখ্যার নিচে নামতে পারে না: একটি সংখ্যা ঠিক রাখতে কাউকে বের করা হয় না। শিক্ষার্থীদের দেখানো হয় কতটি আসন ভরেছে, আর যে ক্লাসে আসন বাকি নেই তা পূর্ণ হিসেবে দেখানো হয়।',
    'tcls.windowSave': 'তারিখ সরান',
    'tcls.windowHint':
      'এটি পিছিয়ে দিলে দেরিতে আসা কেউ ঢুকতে পারে। এটি ক্লাসের শেষের পরে হতে পারে না।',
    'tcls.nMade': 'ক্লাসটি তৈরি হয়েছে এবং এখনও খোলা নয়। মানুষ যখন যোগ দিতে পারবে তখন এটি খুলুন।',
    'tcls.nOpened': 'ক্লাসটি যোগ দেওয়ার জন্য খোলা।',
    'tcls.nClosed': 'ক্লাসটি নতুনদের জন্য বন্ধ।',
    'tcls.nCancelled': 'ক্লাসটি বাতিল হয়েছে।',
    'tcls.nSize': 'আসন বদলেছে।',
    'tcls.nWindow': 'যোগ দেওয়া বন্ধ হওয়ার দিন সরানো হয়েছে।',
    'tcls.eOff':
      'এই সাইটে তারিখ-নির্ধারিত ক্লাস এখন বন্ধ আছে, তাই কোনো ক্লাস তৈরি করা বা খোলা যায় না। কিছুই বদলায়নি।',
    'tcls.eVersion':
      'ক্লাসের জন্য একটি সক্রিয় কোর্স ও তার একটি প্রকাশিত সংস্করণ দরকার। কিছুই বদলায়নি।',
    'tcls.eName': 'ক্লাসটির একটি নাম দিন, সর্বোচ্চ {max} অক্ষরে।',
    'tcls.eAbout': 'এটি নিয়ে কথাগুলো সর্বোচ্চ {max} অক্ষরের মধ্যে রাখুন।',
    'tcls.eStarts': 'ক্লাস কখন শুরু হবে তা বেছে নিন, এখনের পরের কোনো সময়।',
    'tcls.eEnds': 'ক্লাসকে শুরুর পরে শেষ হতে হবে।',
    'tcls.ePlaces': 'আসন একটি পূর্ণ সংখ্যা, এক বা তার বেশি। সীমা না চাইলে ফাঁকা রাখুন।',
    'tcls.eTooSmall':
      'এই ক্লাসে আগে থেকেই এর চেয়ে বেশি মানুষ আছে, আর আসন তাদের নিচে নামতে পারে না। কিছুই বদলায়নি।',
    'tcls.eJoinBy': 'যোগ দেওয়া এখনের পরে বন্ধ হতে হবে, এবং ক্লাসের শেষের পরে নয়।',
    'tcls.eMoved':
      'এই ক্লাস আর তেমন নেই যেমন এই পাতা দেখিয়েছিল। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tcls.eLate':
      'এই ক্লাসের এখনের আগেই শুরু হওয়ার কথা ছিল, তাই এটি খোলা যায় না। নতুন একটি তৈরি করুন।',
  },
  hi: {
    'tcls.lede':
      'तारीख़ वाली कक्षा इस कोर्स का एक प्रकाशित संस्करण साथ मिलकर पढ़ती है, उस दिन से जो आप चुनते हैं। यह पृष्ठ दिखाता है कि हर कक्षा में कितने लोग हैं, यह नहीं कि वे कौन हैं।',
    'tcls.unread':
      'इस कोर्स की कक्षाएँ अभी पढ़ी नहीं जा सकीं। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tcls.countUnread': 'इसमें कितने लोग हैं, यह अभी पढ़ा नहीं जा सका।',
    'tcls.off':
      'इस साइट पर तारीख़ वाली कक्षाएँ अभी बंद हैं। कोई कक्षा न बनाई जा सकती है, न शामिल होने के लिए खोली जा सकती है, और कोई किसी कक्षा में शामिल नहीं हो सकता। कक्षा अब भी बंद या रद्द की जा सकती है, और जो लोग पहले से किसी कक्षा में हैं वे उसे अब भी देख और छोड़ सकते हैं।',
    'tcls.newTitle': 'कक्षा बनाएँ',
    'tcls.newLede':
      'शिक्षार्थी, या बच्चे की ओर से उसका अभिभावक, ख़ुद कक्षा में शामिल होना चुनता है। आप किसी को कक्षा में नहीं डाल सकते।',
    'tcls.fVersion': 'प्रकाशित संस्करण',
    'tcls.noPublished': 'कक्षा के लिए एक प्रकाशित संस्करण चाहिए, और इस कोर्स का अभी कोई नहीं है।',
    'tcls.fName': 'कक्षा का नाम',
    'tcls.fAbout': 'इसके बारे में कुछ शब्द (वैकल्पिक)',
    'tcls.fStarts': 'शुरू',
    'tcls.fEnds': 'समाप्त',
    'tcls.fEndsHint': 'ख़ाली छोड़ने पर कक्षा की समाप्ति की कोई तारीख़ नहीं होती।',
    'tcls.fPlaces': 'स्थान',
    'tcls.fPlacesHint': 'ख़ाली छोड़ने पर कोई सीमा नहीं होती।',
    'tcls.fJoinBy': 'शामिल होना बंद होगा',
    'tcls.fJoinByHint':
      'ख़ाली छोड़ने पर शामिल होना कक्षा शुरू होने पर बंद होता है। जब तक कक्षा बंद या रद्द न हो, इसे बाद में खिसकाया जा सकता है।',
    'tcls.clock': 'जो समय आप यहाँ लिखते हैं वे इस डिवाइस की घड़ी के अनुसार हैं।',
    'tcls.create': 'यह कक्षा बनाएँ',
    'tcls.none': 'अभी कोई कक्षा नहीं है।',
    'tcls.members': 'अभी कक्षा में: {count}',
    'tcls.left': 'छोड़ चुके हैं: {count}',
    'tcls.toRoster': 'कक्षा कैसी चल रही है',
    'tcls.open': 'शामिल होने के लिए खोलें',
    'tcls.close': 'नए लोगों के लिए बंद करें',
    'tcls.closeSure':
      'क्या यह कक्षा नए लोगों के लिए बंद करनी है? जो लोग इसमें हैं उनके लिए यह चलती रहती है, और इसे शामिल होने के लिए दोबारा नहीं खोला जा सकता।',
    'tcls.cancel': 'कक्षा रद्द करें',
    'tcls.cancelSure': 'क्या यह कक्षा रद्द करनी है? रद्द की गई कक्षा दोबारा नहीं खोली जा सकती।',
    'tcls.keep': 'नहीं, इसे जैसी है वैसी रहने दें',
    'tcls.sizeSave': 'स्थान बदलें',
    'tcls.sizeHint':
      'स्थान उन लोगों की संख्या से कम नहीं हो सकते जो पहले से कक्षा में हैं: किसी संख्या को सही करने के लिए किसी को निकाला नहीं जाता। शिक्षार्थियों को दिखाया जाता है कि कितने स्थान भर चुके हैं, और जिस कक्षा में कोई स्थान नहीं बचा वह भरी हुई दिखाई जाती है।',
    'tcls.windowSave': 'तारीख़ खिसकाएँ',
    'tcls.windowHint':
      'इसे आगे खिसकाने से देर से आया कोई व्यक्ति शामिल हो पाता है। यह कक्षा की समाप्ति के बाद नहीं हो सकती।',
    'tcls.nMade': 'कक्षा बन गई है और अभी खुली नहीं है। जब लोग शामिल हो सकें तब इसे खोलें।',
    'tcls.nOpened': 'कक्षा शामिल होने के लिए खुली है।',
    'tcls.nClosed': 'कक्षा नए लोगों के लिए बंद है।',
    'tcls.nCancelled': 'कक्षा रद्द हो गई।',
    'tcls.nSize': 'स्थान बदल गए।',
    'tcls.nWindow': 'शामिल होना बंद होने का दिन खिसका दिया गया।',
    'tcls.eOff':
      'इस साइट पर तारीख़ वाली कक्षाएँ अभी बंद हैं, इसलिए कोई कक्षा बनाई या खोली नहीं जा सकती। कुछ नहीं बदला।',
    'tcls.eVersion':
      'कक्षा के लिए एक सक्रिय कोर्स और उसका एक प्रकाशित संस्करण चाहिए। कुछ नहीं बदला।',
    'tcls.eName': 'कक्षा को एक नाम दें, अधिकतम {max} अक्षरों में।',
    'tcls.eAbout': 'इसके बारे में शब्द अधिकतम {max} अक्षरों में रखें।',
    'tcls.eStarts': 'चुनें कि कक्षा कब शुरू होगी, अभी के बाद का कोई समय।',
    'tcls.eEnds': 'कक्षा को अपने शुरू होने के बाद समाप्त होना है।',
    'tcls.ePlaces':
      'स्थान एक पूर्ण संख्या है, एक या उससे अधिक। कोई सीमा न चाहिए तो इसे ख़ाली छोड़ें।',
    'tcls.eTooSmall':
      'इस कक्षा में पहले से इससे ज़्यादा लोग हैं, और स्थान उनसे कम नहीं हो सकते। कुछ नहीं बदला।',
    'tcls.eJoinBy': 'शामिल होना अभी के बाद बंद होना चाहिए, और कक्षा की समाप्ति के बाद नहीं।',
    'tcls.eMoved':
      'यह कक्षा अब वैसी नहीं है जैसी इस पृष्ठ ने दिखाई थी। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tcls.eLate':
      'इस कक्षा को अभी से पहले शुरू होना था, इसलिए इसे खोला नहीं जा सकता। नई कक्षा बनाएँ।',
  },
  fr: {
    'tcls.lede':
      'Une classe à dates fixes étudie ensemble une seule version publiée de ce cours, à partir d’un jour que vous choisissez. Cette page indique combien de personnes se trouvent dans chaque classe, et non qui elles sont.',
    'tcls.unread':
      'Les classes de ce cours n’ont pas pu être lues pour l’instant. Rien n’a été modifié. Rechargez la page.',
    'tcls.countUnread':
      'Le nombre de personnes qui s’y trouvent n’a pas pu être lu pour l’instant.',
    'tcls.off':
      'Les classes à dates fixes sont désactivées sur ce site en ce moment. Aucune classe ne peut être créée ni ouverte aux inscriptions, et personne ne peut en rejoindre une. Une classe peut toujours être fermée ou annulée, et les personnes qui s’y trouvent déjà peuvent toujours la voir et la quitter.',
    'tcls.newTitle': 'Créer une classe',
    'tcls.newLede':
      'C’est l’apprenant, ou un tuteur pour un enfant, qui choisit de rejoindre une classe. Vous ne pouvez y placer personne.',
    'tcls.fVersion': 'Version publiée',
    'tcls.noPublished': 'Une classe a besoin d’une version publiée, et ce cours n’en a pas encore.',
    'tcls.fName': 'Nom de la classe',
    'tcls.fAbout': 'Quelques mots à son sujet (facultatif)',
    'tcls.fStarts': 'Début',
    'tcls.fEnds': 'Fin',
    'tcls.fEndsHint': 'Laissé vide, la classe n’a pas de date de fin.',
    'tcls.fPlaces': 'Nombre de places',
    'tcls.fPlacesHint': 'Laissé vide, il n’y a pas de limite.',
    'tcls.fJoinBy': 'Clôture des inscriptions',
    'tcls.fJoinByHint':
      'Laissé vide, les inscriptions ferment au début de la classe. La date peut être déplacée plus tard, tant que la classe n’est ni fermée ni annulée.',
    'tcls.clock': 'Les heures que vous saisissez ici sont celles de l’horloge de cet appareil.',
    'tcls.create': 'Créer la classe',
    'tcls.none': 'Aucune classe pour l’instant.',
    'tcls.members': 'Dans la classe en ce moment : {count}',
    'tcls.left': 'Ont quitté la classe : {count}',
    'tcls.toRoster': 'Comment se passe la classe',
    'tcls.open': 'Ouvrir aux inscriptions',
    'tcls.close': 'Fermer aux nouveaux participants',
    'tcls.closeSure':
      'Fermer cette classe aux nouveaux participants ? Elle se poursuit pour les personnes qui s’y trouvent, et elle ne pourra plus être ouverte aux inscriptions.',
    'tcls.cancel': 'Annuler la classe',
    'tcls.cancelSure': 'Annuler cette classe ? Une classe annulée ne peut pas être rouverte.',
    'tcls.keep': 'Non, la laisser telle quelle',
    'tcls.sizeSave': 'Modifier les places',
    'tcls.sizeHint':
      'Le nombre de places ne peut pas descendre sous le nombre de personnes déjà dans la classe : personne n’est retiré pour qu’un chiffre soit exact. Les apprenants voient combien de places sont prises, et une classe où il n’en reste plus est affichée comme complète.',
    'tcls.windowSave': 'Déplacer la date',
    'tcls.windowHint':
      'La reculer laisse entrer quelqu’un qui est arrivé trop tard. Elle ne peut pas dépasser la fin de la classe.',
    'tcls.nMade':
      'La classe est créée et n’est pas encore ouverte. Ouvrez-la lorsque l’on pourra la rejoindre.',
    'tcls.nOpened': 'La classe est ouverte aux inscriptions.',
    'tcls.nClosed': 'La classe est fermée aux nouveaux participants.',
    'tcls.nCancelled': 'La classe est annulée.',
    'tcls.nSize': 'Les places sont modifiées.',
    'tcls.nWindow': 'Le jour de clôture des inscriptions est déplacé.',
    'tcls.eOff':
      'Les classes à dates fixes sont désactivées sur ce site en ce moment, une classe ne peut donc être ni créée ni ouverte. Rien n’a été modifié.',
    'tcls.eVersion':
      'Une classe a besoin d’un cours actif et d’une version publiée de celui-ci. Rien n’a été modifié.',
    'tcls.eName': 'Donnez un nom à la classe, en {max} caractères au plus.',
    'tcls.eAbout': 'Limitez les mots à son sujet à {max} caractères au plus.',
    'tcls.eStarts': 'Choisissez quand la classe commence, plus tard que maintenant.',
    'tcls.eEnds': 'La classe doit se terminer après son début.',
    'tcls.ePlaces':
      'Les places sont un nombre entier, un ou plus. Laissez vide pour ne pas fixer de limite.',
    'tcls.eTooSmall':
      'Il y a déjà plus de personnes que cela dans cette classe, et les places ne peuvent pas descendre sous leur nombre. Rien n’a été modifié.',
    'tcls.eJoinBy':
      'Les inscriptions doivent fermer plus tard que maintenant, et au plus tard à la fin de la classe.',
    'tcls.eMoved':
      'Cette classe n’est plus telle que cette page la montrait. Rien n’a été modifié. Rechargez la page.',
    'tcls.eLate':
      'Cette classe devait commencer avant maintenant, elle ne peut donc pas être ouverte. Créez-en une nouvelle.',
  },
  es: {
    'tcls.lede':
      'Una clase con fecha estudia junta una sola versión publicada de este curso, desde el día que usted elija. Esta página muestra cuántas personas hay en cada clase, no quiénes son.',
    'tcls.unread':
      'Las clases de este curso no se han podido leer ahora. No se cambió nada. Vuelva a cargar la página.',
    'tcls.countUnread': 'No se ha podido leer ahora cuántas personas hay en ella.',
    'tcls.off':
      'Las clases con fecha están desactivadas en este sitio ahora mismo. No se puede crear una clase ni abrirla para unirse, y nadie puede unirse a ninguna. Una clase todavía puede cerrarse o cancelarse, y quienes ya están en una pueden seguir viéndola y salir de ella.',
    'tcls.newTitle': 'Crear una clase',
    'tcls.newLede':
      'Es el alumno, o un tutor en nombre de un niño, quien elige unirse a una clase. Usted no puede meter a nadie en una.',
    'tcls.fVersion': 'Versión publicada',
    'tcls.noPublished':
      'Una clase necesita una versión publicada, y este curso aún no tiene ninguna.',
    'tcls.fName': 'Nombre de la clase',
    'tcls.fAbout': 'Unas palabras sobre ella (opcional)',
    'tcls.fStarts': 'Empieza',
    'tcls.fEnds': 'Termina',
    'tcls.fEndsHint': 'Si se deja vacío, la clase no tiene fecha de fin.',
    'tcls.fPlaces': 'Plazas',
    'tcls.fPlacesHint': 'Si se deja vacío, no hay límite.',
    'tcls.fJoinBy': 'Cierre de la inscripción',
    'tcls.fJoinByHint':
      'Si se deja vacío, la inscripción cierra cuando empieza la clase. Puede moverse más adelante, mientras la clase no esté cerrada ni cancelada.',
    'tcls.clock': 'Las horas que escribe aquí son las del reloj de este dispositivo.',
    'tcls.create': 'Crear la clase',
    'tcls.none': 'Todavía no hay clases.',
    'tcls.members': 'En la clase ahora: {count}',
    'tcls.left': 'Han salido: {count}',
    'tcls.toRoster': 'Cómo va la clase',
    'tcls.open': 'Abrir para unirse',
    'tcls.close': 'Cerrar a nuevos participantes',
    'tcls.closeSure':
      '¿Cerrar esta clase a nuevos participantes? Sigue para quienes están en ella, y no podrá abrirse de nuevo para unirse.',
    'tcls.cancel': 'Cancelar la clase',
    'tcls.cancelSure': '¿Cancelar esta clase? Una clase cancelada no puede volver a abrirse.',
    'tcls.keep': 'No, dejarla como está',
    'tcls.sizeSave': 'Cambiar las plazas',
    'tcls.sizeHint':
      'Las plazas no pueden bajar del número de personas que ya están en la clase: no se saca a nadie para que una cifra cuadre. A los alumnos se les muestra cuántas plazas están ocupadas, y una clase sin plazas libres se muestra como completa.',
    'tcls.windowSave': 'Mover la fecha',
    'tcls.windowHint':
      'Moverla a más tarde deja entrar a quien llegó tarde. No puede ser posterior al final de la clase.',
    'tcls.nMade':
      'La clase está creada y aún no está abierta. Ábrala cuando la gente pueda unirse.',
    'tcls.nOpened': 'La clase está abierta para unirse.',
    'tcls.nClosed': 'La clase está cerrada a nuevos participantes.',
    'tcls.nCancelled': 'La clase está cancelada.',
    'tcls.nSize': 'Las plazas se han cambiado.',
    'tcls.nWindow': 'El día en que cierra la inscripción se ha movido.',
    'tcls.eOff':
      'Las clases con fecha están desactivadas en este sitio ahora mismo, así que no se puede crear ni abrir una clase. No se cambió nada.',
    'tcls.eVersion':
      'Una clase necesita un curso activo y una versión publicada de él. No se cambió nada.',
    'tcls.eName': 'Dé un nombre a la clase, con un máximo de {max} caracteres.',
    'tcls.eAbout': 'Mantenga las palabras sobre ella en un máximo de {max} caracteres.',
    'tcls.eStarts': 'Elija cuándo empieza la clase, más tarde que ahora.',
    'tcls.eEnds': 'La clase tiene que terminar después de empezar.',
    'tcls.ePlaces': 'Las plazas son un número entero, uno o más. Déjelo vacío si no hay límite.',
    'tcls.eTooSmall':
      'Ya hay más personas que eso en esta clase, y las plazas no pueden bajar de ese número. No se cambió nada.',
    'tcls.eJoinBy':
      'La inscripción tiene que cerrar más tarde que ahora, y no después del final de la clase.',
    'tcls.eMoved':
      'Esta clase ya no está como la mostraba esta página. No se cambió nada. Vuelva a cargar la página.',
    'tcls.eLate':
      'Esta clase debía empezar antes de ahora, así que no puede abrirse. Cree una nueva.',
  },
  pt: {
    'tcls.lede':
      'Uma turma com datas estuda em conjunto uma única versão publicada deste curso, a partir de um dia que escolher. Esta página mostra quantas pessoas estão em cada turma, e não quem são.',
    'tcls.unread':
      'Não foi possível ler as turmas deste curso agora. Nada foi alterado. Volte a carregar a página.',
    'tcls.countUnread': 'Não foi possível ler agora quantas pessoas estão nela.',
    'tcls.off':
      'As turmas com datas estão desligadas neste site neste momento. Não é possível criar uma turma nem abri-la para entradas, e ninguém pode entrar em nenhuma. Uma turma ainda pode ser fechada ou cancelada, e quem já está numa turma continua a vê-la e pode sair dela.',
    'tcls.newTitle': 'Criar uma turma',
    'tcls.newLede':
      'É o aluno, ou um tutor em nome de uma criança, quem escolhe entrar numa turma. Não pode colocar ninguém numa turma.',
    'tcls.fVersion': 'Versão publicada',
    'tcls.noPublished':
      'Uma turma precisa de uma versão publicada, e este curso ainda não tem nenhuma.',
    'tcls.fName': 'Nome da turma',
    'tcls.fAbout': 'Algumas palavras sobre ela (opcional)',
    'tcls.fStarts': 'Começa',
    'tcls.fEnds': 'Termina',
    'tcls.fEndsHint': 'Se ficar vazio, a turma não tem data de fim.',
    'tcls.fPlaces': 'Lugares',
    'tcls.fPlacesHint': 'Se ficar vazio, não há limite.',
    'tcls.fJoinBy': 'Fecho das inscrições',
    'tcls.fJoinByHint':
      'Se ficar vazio, as inscrições fecham quando a turma começa. A data pode ser mudada mais tarde, enquanto a turma não for fechada nem cancelada.',
    'tcls.clock': 'As horas que escreve aqui são as do relógio deste dispositivo.',
    'tcls.create': 'Criar a turma',
    'tcls.none': 'Ainda não há turmas.',
    'tcls.members': 'Na turma agora: {count}',
    'tcls.left': 'Saíram: {count}',
    'tcls.toRoster': 'Como está a correr a turma',
    'tcls.open': 'Abrir para entradas',
    'tcls.close': 'Fechar a novas entradas',
    'tcls.closeSure':
      'Fechar esta turma a novas entradas? Ela continua para quem está nela, e não pode voltar a ser aberta para entradas.',
    'tcls.cancel': 'Cancelar a turma',
    'tcls.cancelSure': 'Cancelar esta turma? Uma turma cancelada não pode voltar a ser aberta.',
    'tcls.keep': 'Não, deixar como está',
    'tcls.sizeSave': 'Alterar os lugares',
    'tcls.sizeHint':
      'Os lugares não podem descer abaixo do número de pessoas que já estão na turma: ninguém é retirado para que um número fique certo. Os alunos veem quantos lugares estão ocupados, e uma turma sem lugares livres é mostrada como cheia.',
    'tcls.windowSave': 'Mudar a data',
    'tcls.windowHint':
      'Mudá-la para mais tarde deixa entrar quem chegou tarde demais. Não pode ser depois do fim da turma.',
    'tcls.nMade':
      'A turma está criada e ainda não está aberta. Abra-a quando as pessoas puderem entrar.',
    'tcls.nOpened': 'A turma está aberta para entradas.',
    'tcls.nClosed': 'A turma está fechada a novas entradas.',
    'tcls.nCancelled': 'A turma está cancelada.',
    'tcls.nSize': 'Os lugares foram alterados.',
    'tcls.nWindow': 'O dia em que as inscrições fecham foi mudado.',
    'tcls.eOff':
      'As turmas com datas estão desligadas neste site neste momento, por isso não é possível criar nem abrir uma turma. Nada foi alterado.',
    'tcls.eVersion':
      'Uma turma precisa de um curso ativo e de uma versão publicada dele. Nada foi alterado.',
    'tcls.eName': 'Dê um nome à turma, com {max} caracteres no máximo.',
    'tcls.eAbout': 'Mantenha as palavras sobre ela em {max} caracteres no máximo.',
    'tcls.eStarts': 'Escolha quando a turma começa, mais tarde do que agora.',
    'tcls.eEnds': 'A turma tem de terminar depois de começar.',
    'tcls.ePlaces':
      'Os lugares são um número inteiro, um ou mais. Deixe vazio se não houver limite.',
    'tcls.eTooSmall':
      'Já há mais pessoas do que isso nesta turma, e os lugares não podem descer abaixo desse número. Nada foi alterado.',
    'tcls.eJoinBy':
      'As inscrições têm de fechar mais tarde do que agora, e não depois do fim da turma.',
    'tcls.eMoved':
      'Esta turma já não está como esta página a mostrava. Nada foi alterado. Volte a carregar a página.',
    'tcls.eLate':
      'Esta turma devia ter começado antes de agora, por isso não pode ser aberta. Crie uma nova.',
  },
  sw: {
    'tcls.lede':
      'Darasa lenye tarehe husoma kwa pamoja toleo moja lililochapishwa la kozi hii, kuanzia siku unayoichagua. Ukurasa huu unaonyesha ni watu wangapi walio katika kila darasa, si ni akina nani.',
    'tcls.unread':
      'Madarasa ya kozi hii hayakuweza kusomwa sasa hivi. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tcls.countUnread': 'Idadi ya watu waliomo haikuweza kusomwa sasa hivi.',
    'tcls.off':
      'Madarasa yenye tarehe yamezimwa kwenye tovuti hii kwa sasa. Darasa haliwezi kuundwa wala kufunguliwa kwa kujiunga, na hakuna anayeweza kujiunga na darasa. Darasa bado linaweza kufungwa au kughairiwa, na walio tayari darasani bado wanaweza kuliona na kuondoka.',
    'tcls.newTitle': 'Unda darasa',
    'tcls.newLede':
      'Mwanafunzi, au mlezi kwa niaba ya mtoto, ndiye huchagua kujiunga na darasa. Huwezi kumweka mtu yeyote darasani.',
    'tcls.fVersion': 'Toleo lililochapishwa',
    'tcls.noPublished': 'Darasa linahitaji toleo lililochapishwa, na kozi hii bado haina.',
    'tcls.fName': 'Jina la darasa',
    'tcls.fAbout': 'Maneno machache kulihusu (si lazima)',
    'tcls.fStarts': 'Linaanza',
    'tcls.fEnds': 'Linaisha',
    'tcls.fEndsHint': 'Likiachwa tupu, darasa halina tarehe ya mwisho.',
    'tcls.fPlaces': 'Nafasi',
    'tcls.fPlacesHint': 'Likiachwa tupu, hakuna kikomo.',
    'tcls.fJoinBy': 'Kujiunga kunafungwa',
    'tcls.fJoinByHint':
      'Likiachwa tupu, kujiunga hufungwa darasa linapoanza. Tarehe hii inaweza kusogezwa baadaye, mradi darasa halijafungwa wala kughairiwa.',
    'tcls.clock': 'Nyakati unazoandika hapa ni kwa saa ya kifaa hiki.',
    'tcls.create': 'Unda darasa hili',
    'tcls.none': 'Bado hakuna madarasa.',
    'tcls.members': 'Darasani sasa: {count}',
    'tcls.left': 'Wameondoka: {count}',
    'tcls.toRoster': 'Jinsi darasa linavyoendelea',
    'tcls.open': 'Fungua kwa kujiunga',
    'tcls.close': 'Funga kwa wanaojiunga wapya',
    'tcls.closeSure':
      'Ufunge darasa hili kwa wanaojiunga wapya? Linaendelea kwa waliomo, na haliwezi kufunguliwa tena kwa kujiunga.',
    'tcls.cancel': 'Ghairi darasa',
    'tcls.cancelSure': 'Ughairi darasa hili? Darasa lililoghairiwa haliwezi kufunguliwa tena.',
    'tcls.keep': 'Hapana, liache lilivyo',
    'tcls.sizeSave': 'Badilisha nafasi',
    'tcls.sizeHint':
      'Nafasi haziwezi kushuka chini ya idadi ya watu walio tayari darasani: hakuna anayetolewa ili namba iwe sahihi. Wanafunzi huonyeshwa ni nafasi ngapi zimechukuliwa, na darasa lisilobaki na nafasi huonyeshwa kuwa limejaa.',
    'tcls.windowSave': 'Sogeza tarehe',
    'tcls.windowHint':
      'Kuisogeza mbele humruhusu aliyechelewa kuingia. Haiwezi kuwa baada ya mwisho wa darasa.',
    'tcls.nMade':
      'Darasa limeundwa na bado halijafunguliwa. Lifungue watu watakaporuhusiwa kujiunga.',
    'tcls.nOpened': 'Darasa limefunguliwa kwa kujiunga.',
    'tcls.nClosed': 'Darasa limefungwa kwa wanaojiunga wapya.',
    'tcls.nCancelled': 'Darasa limeghairiwa.',
    'tcls.nSize': 'Nafasi zimebadilishwa.',
    'tcls.nWindow': 'Siku ya kufungwa kwa kujiunga imesogezwa.',
    'tcls.eOff':
      'Madarasa yenye tarehe yamezimwa kwenye tovuti hii kwa sasa, kwa hiyo darasa haliwezi kuundwa wala kufunguliwa. Hakuna kilichobadilishwa.',
    'tcls.eVersion':
      'Darasa linahitaji kozi iliyo hai na toleo lake lililochapishwa. Hakuna kilichobadilishwa.',
    'tcls.eName': 'Lipe darasa jina, kwa herufi zisizozidi {max}.',
    'tcls.eAbout': 'Maneno kulihusu yasizidi herufi {max}.',
    'tcls.eStarts': 'Chagua darasa linaanza lini, baada ya sasa.',
    'tcls.eEnds': 'Darasa lazima liishe baada ya kuanza.',
    'tcls.ePlaces': 'Nafasi ni namba kamili, moja au zaidi. Acha tupu ikiwa hakuna kikomo.',
    'tcls.eTooSmall':
      'Tayari kuna watu wengi zaidi ya hao katika darasa hili, na nafasi haziwezi kushuka chini yao. Hakuna kilichobadilishwa.',
    'tcls.eJoinBy': 'Kujiunga lazima kufungwe baada ya sasa, na si baada ya mwisho wa darasa.',
    'tcls.eMoved':
      'Darasa hili haliko tena kama ukurasa huu ulivyolionyesha. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tcls.eLate':
      'Darasa hili lilipaswa kuanza kabla ya sasa, kwa hiyo haliwezi kufunguliwa. Unda jipya.',
  },
  af: {
    'tcls.lede':
      '’n Klas met datums bestudeer saam een gepubliseerde weergawe van hierdie kursus, van ’n dag af wat jy kies. Hierdie bladsy wys hoeveel mense in elke klas is, nie wie hulle is nie.',
    'tcls.unread':
      'Die klasse van hierdie kursus kon nie nou gelees word nie. Niks is verander nie. Laai die bladsy weer.',
    'tcls.countUnread': 'Hoeveel mense daarin is, kon nie nou gelees word nie.',
    'tcls.off':
      'Klasse met datums is tans op hierdie werf afgeskakel. ’n Klas kan nie gemaak of vir aansluiting oopgemaak word nie, en niemand kan by een aansluit nie. ’n Klas kan steeds gesluit of gekanselleer word, en mense wat reeds in een is, kan dit steeds sien en verlaat.',
    'tcls.newTitle': 'Maak ’n klas',
    'tcls.newLede':
      '’n Leerder, of ’n voog namens ’n kind, kies self om by ’n klas aan te sluit. Jy kan niemand in ’n klas plaas nie.',
    'tcls.fVersion': 'Gepubliseerde weergawe',
    'tcls.noPublished':
      '’n Klas het ’n gepubliseerde weergawe nodig, en hierdie kursus het nog nie een nie.',
    'tcls.fName': 'Naam van die klas',
    'tcls.fAbout': '’n Paar woorde daaroor (opsioneel)',
    'tcls.fStarts': 'Begin',
    'tcls.fEnds': 'Eindig',
    'tcls.fEndsHint': 'As dit leeg gelaat word, het die klas geen einddatum nie.',
    'tcls.fPlaces': 'Plekke',
    'tcls.fPlacesHint': 'As dit leeg gelaat word, is daar geen limiet nie.',
    'tcls.fJoinBy': 'Aansluiting sluit',
    'tcls.fJoinByHint':
      'As dit leeg gelaat word, sluit aansluiting wanneer die klas begin. Dit kan later geskuif word, totdat die klas gesluit of gekanselleer is.',
    'tcls.clock': 'Die tye wat jy hier tik, is volgens die horlosie van hierdie toestel.',
    'tcls.create': 'Maak die klas',
    'tcls.none': 'Nog geen klasse nie.',
    'tcls.members': 'Nou in die klas: {count}',
    'tcls.left': 'Het die klas verlaat: {count}',
    'tcls.toRoster': 'Hoe dit met die klas gaan',
    'tcls.open': 'Maak oop vir aansluiting',
    'tcls.close': 'Sluit vir nuwe deelnemers',
    'tcls.closeSure':
      'Sluit hierdie klas vir nuwe deelnemers? Dit gaan voort vir die mense daarin, en dit kan nie weer vir aansluiting oopgemaak word nie.',
    'tcls.cancel': 'Kanselleer die klas',
    'tcls.cancelSure':
      'Kanselleer hierdie klas? ’n Gekanselleerde klas kan nie weer oopgemaak word nie.',
    'tcls.keep': 'Nee, los dit soos dit is',
    'tcls.sizeSave': 'Verander die plekke',
    'tcls.sizeHint':
      'Die plekke kan nie laer wees as die getal mense wat reeds in die klas is nie: niemand word uitgehaal om ’n getal te laat klop nie. Leerders word gewys hoeveel plekke geneem is, en ’n klas sonder oop plekke word as vol gewys.',
    'tcls.windowSave': 'Skuif die datum',
    'tcls.windowHint':
      'Om dit later te maak laat iemand in wat te laat gekom het. Dit kan nie later as die einde van die klas wees nie.',
    'tcls.nMade':
      'Die klas is gemaak en is nog nie oop nie. Maak dit oop wanneer mense mag aansluit.',
    'tcls.nOpened': 'Die klas is oop vir aansluiting.',
    'tcls.nClosed': 'Die klas is gesluit vir nuwe deelnemers.',
    'tcls.nCancelled': 'Die klas is gekanselleer.',
    'tcls.nSize': 'Die plekke is verander.',
    'tcls.nWindow': 'Die dag waarop aansluiting sluit, is geskuif.',
    'tcls.eOff':
      'Klasse met datums is tans op hierdie werf afgeskakel, dus kan ’n klas nie gemaak of oopgemaak word nie. Niks is verander nie.',
    'tcls.eVersion':
      '’n Klas het ’n aktiewe kursus en ’n gepubliseerde weergawe daarvan nodig. Niks is verander nie.',
    'tcls.eName': 'Gee die klas ’n naam, in hoogstens {max} karakters.',
    'tcls.eAbout': 'Hou die woorde daaroor by hoogstens {max} karakters.',
    'tcls.eStarts': 'Kies wanneer die klas begin, later as nou.',
    'tcls.eEnds': 'Die klas moet eindig nadat dit begin het.',
    'tcls.ePlaces': 'Plekke is ’n heelgetal, een of meer. Los dit leeg vir geen limiet.',
    'tcls.eTooSmall':
      'Daar is reeds meer mense as dit in hierdie klas, en die plekke kan nie onder hulle getal daal nie. Niks is verander nie.',
    'tcls.eJoinBy':
      'Aansluiting moet later as nou sluit, en nie later as die einde van die klas nie.',
    'tcls.eMoved':
      'Hierdie klas is nie meer soos hierdie bladsy dit gewys het nie. Niks is verander nie. Laai die bladsy weer.',
    'tcls.eLate':
      'Hierdie klas moes voor nou begin het, dus kan dit nie oopgemaak word nie. Maak ’n nuwe een.',
  },
  'zh-hans': {
    'tcls.lede': '定期班级从你选定的那一天起，一起学习这门课程的一个已发布版本。本页显示每个班级有多少人，不显示他们是谁。',
    'tcls.unread': '现在无法读取这门课程的班级。没有任何更改。请重新加载页面。',
    'tcls.countUnread': '现在无法读取班级里有多少人。',
    'tcls.off': '本站目前关闭了定期班级。不能创建班级，也不能开放加入，任何人都不能加入班级。班级仍然可以关闭或取消，已在班级里的人仍然可以看到并退出班级。',
    'tcls.newTitle': '创建班级',
    'tcls.newLede': '是否加入班级，由学习者自己选择，孩子则由监护人代为选择。你不能把任何人放进班级。',
    'tcls.fVersion': '已发布的版本',
    'tcls.noPublished': '班级需要一个已发布的版本，而这门课程还没有。',
    'tcls.fName': '班级名称',
    'tcls.fAbout': '简单介绍几句（可选）',
    'tcls.fStarts': '开始',
    'tcls.fEnds': '结束',
    'tcls.fEndsHint': '留空表示班级没有结束日期。',
    'tcls.fPlaces': '名额',
    'tcls.fPlacesHint': '留空表示没有上限。',
    'tcls.fJoinBy': '加入截止',
    'tcls.fJoinByHint': '留空表示班级开始时停止加入。在班级关闭或取消之前，可以再调整这个时间。',
    'tcls.clock': '你在这里输入的时间以这台设备的时钟为准。',
    'tcls.create': '创建这个班级',
    'tcls.none': '还没有班级。',
    'tcls.members': '目前在班级里：{count}',
    'tcls.left': '已退出：{count}',
    'tcls.toRoster': '班级的学习情况',
    'tcls.open': '开放加入',
    'tcls.close': '停止接收新成员',
    'tcls.closeSure': '要让这个班级停止接收新成员吗？班级对已在其中的人照常进行，但不能再次开放加入。',
    'tcls.cancel': '取消班级',
    'tcls.cancelSure': '要取消这个班级吗？已取消的班级不能重新开放。',
    'tcls.keep': '不，保持原样',
    'tcls.sizeSave': '修改名额',
    'tcls.sizeHint': '名额不能低于班级里已有的人数：不会为了让数字成立而把任何人移出。学习者能看到已占用多少名额，没有剩余名额的班级会显示为已满。',
    'tcls.windowSave': '调整日期',
    'tcls.windowHint': '把它往后调，可以让来晚的人加入。它不能晚于班级结束的时间。',
    'tcls.nMade': '班级已创建，但尚未开放。可以让人加入时再开放。',
    'tcls.nOpened': '班级已开放加入。',
    'tcls.nClosed': '班级已停止接收新成员。',
    'tcls.nCancelled': '班级已取消。',
    'tcls.nSize': '名额已修改。',
    'tcls.nWindow': '加入截止的日期已调整。',
    'tcls.eOff': '本站目前关闭了定期班级，所以不能创建或开放班级。没有任何更改。',
    'tcls.eVersion': '班级需要一门有效的课程和它的一个已发布版本。没有任何更改。',
    'tcls.eName': '请给班级起个名称，最多 {max} 个字符。',
    'tcls.eAbout': '介绍的文字请控制在 {max} 个字符以内。',
    'tcls.eStarts': '请选择班级的开始时间，要晚于现在。',
    'tcls.eEnds': '班级的结束时间必须晚于开始时间。',
    'tcls.ePlaces': '名额是整数，至少为一。没有上限就留空。',
    'tcls.eTooSmall': '这个班级里已有的人数超过了这个数，名额不能低于现有人数。没有任何更改。',
    'tcls.eJoinBy': '加入截止的时间必须晚于现在，并且不晚于班级结束。',
    'tcls.eMoved': '这个班级已经不是本页显示的样子了。没有任何更改。请重新加载页面。',
    'tcls.eLate': '这个班级本应在现在之前开始，所以不能开放。请创建一个新的班级。',
  },
  'zh-hant': {
    'tcls.lede': '定期班級從你選定的那一天起，一起學習這門課程的一個已發布版本。本頁顯示每個班級有多少人，不顯示他們是誰。',
    'tcls.unread': '現在無法讀取這門課程的班級。沒有任何變更。請重新載入頁面。',
    'tcls.countUnread': '現在無法讀取班級裡有多少人。',
    'tcls.off': '本站目前關閉了定期班級。不能建立班級，也不能開放加入，任何人都不能加入班級。班級仍然可以關閉或取消，已在班級裡的人仍然可以看到並退出班級。',
    'tcls.newTitle': '建立班級',
    'tcls.newLede': '是否加入班級，由學習者自己選擇，孩子則由監護人代為選擇。你不能把任何人放進班級。',
    'tcls.fVersion': '已發布的版本',
    'tcls.noPublished': '班級需要一個已發布的版本，而這門課程還沒有。',
    'tcls.fName': '班級名稱',
    'tcls.fAbout': '簡單介紹幾句（選填）',
    'tcls.fStarts': '開始',
    'tcls.fEnds': '結束',
    'tcls.fEndsHint': '留空表示班級沒有結束日期。',
    'tcls.fPlaces': '名額',
    'tcls.fPlacesHint': '留空表示沒有上限。',
    'tcls.fJoinBy': '加入截止',
    'tcls.fJoinByHint': '留空表示班級開始時停止加入。在班級關閉或取消之前，可以再調整這個時間。',
    'tcls.clock': '你在這裡輸入的時間以這台裝置的時鐘為準。',
    'tcls.create': '建立這個班級',
    'tcls.none': '還沒有班級。',
    'tcls.members': '目前在班級裡：{count}',
    'tcls.left': '已退出：{count}',
    'tcls.toRoster': '班級的學習情況',
    'tcls.open': '開放加入',
    'tcls.close': '停止接收新成員',
    'tcls.closeSure': '要讓這個班級停止接收新成員嗎？班級對已在其中的人照常進行，但不能再次開放加入。',
    'tcls.cancel': '取消班級',
    'tcls.cancelSure': '要取消這個班級嗎？已取消的班級不能重新開放。',
    'tcls.keep': '不，保持原樣',
    'tcls.sizeSave': '修改名額',
    'tcls.sizeHint': '名額不能低於班級裡已有的人數：不會為了讓數字成立而把任何人移出。學習者能看到已占用多少名額，沒有剩餘名額的班級會顯示為已滿。',
    'tcls.windowSave': '調整日期',
    'tcls.windowHint': '把它往後調，可以讓來晚的人加入。它不能晚於班級結束的時間。',
    'tcls.nMade': '班級已建立，但尚未開放。可以讓人加入時再開放。',
    'tcls.nOpened': '班級已開放加入。',
    'tcls.nClosed': '班級已停止接收新成員。',
    'tcls.nCancelled': '班級已取消。',
    'tcls.nSize': '名額已修改。',
    'tcls.nWindow': '加入截止的日期已調整。',
    'tcls.eOff': '本站目前關閉了定期班級，所以不能建立或開放班級。沒有任何變更。',
    'tcls.eVersion': '班級需要一門有效的課程和它的一個已發布版本。沒有任何變更。',
    'tcls.eName': '請給班級取個名稱，最多 {max} 個字元。',
    'tcls.eAbout': '介紹的文字請控制在 {max} 個字元以內。',
    'tcls.eStarts': '請選擇班級的開始時間，要晚於現在。',
    'tcls.eEnds': '班級的結束時間必須晚於開始時間。',
    'tcls.ePlaces': '名額是整數，至少為一。沒有上限就留空。',
    'tcls.eTooSmall': '這個班級裡已有的人數超過了這個數，名額不能低於現有人數。沒有任何變更。',
    'tcls.eJoinBy': '加入截止的時間必須晚於現在，並且不晚於班級結束。',
    'tcls.eMoved': '這個班級已經不是本頁顯示的樣子了。沒有任何變更。請重新載入頁面。',
    'tcls.eLate': '這個班級本應在現在之前開始，所以不能開放。請建立一個新的班級。',
  },
  vi: {
    'tcls.lede':
      'Một lớp có lịch cố định cùng nhau học đúng một phiên bản đã xuất bản của khoá học này, bắt đầu từ ngày bạn chọn. Trang này cho biết mỗi lớp có bao nhiêu người, không cho biết họ là ai.',
    'tcls.unread':
      'Hiện chưa đọc được các lớp của khoá học này. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tcls.countUnread': 'Hiện chưa đọc được trong lớp có bao nhiêu người.',
    'tcls.off':
      'Các lớp có lịch cố định hiện đang tắt trên trang này. Không thể tạo lớp hay mở lớp để tham gia, và không ai có thể tham gia lớp nào. Vẫn có thể đóng hoặc huỷ một lớp, và những người đã ở trong lớp vẫn xem được lớp và rời lớp được.',
    'tcls.newTitle': 'Tạo lớp',
    'tcls.newLede':
      'Người học, hoặc người giám hộ thay cho trẻ, là người chọn tham gia lớp. Bạn không thể đưa ai vào lớp.',
    'tcls.fVersion': 'Phiên bản đã xuất bản',
    'tcls.noPublished':
      'Một lớp cần một phiên bản đã xuất bản, và khoá học này chưa có phiên bản nào như vậy.',
    'tcls.fName': 'Tên lớp',
    'tcls.fAbout': 'Đôi lời về lớp (không bắt buộc)',
    'tcls.fStarts': 'Bắt đầu',
    'tcls.fEnds': 'Kết thúc',
    'tcls.fEndsHint': 'Nếu để trống, lớp không có ngày kết thúc.',
    'tcls.fPlaces': 'Số chỗ',
    'tcls.fPlacesHint': 'Nếu để trống, không có giới hạn.',
    'tcls.fJoinBy': 'Đóng nhận người tham gia',
    'tcls.fJoinByHint':
      'Nếu để trống, lớp đóng nhận người tham gia khi lớp bắt đầu. Có thể dời thời điểm này về sau, chừng nào lớp chưa bị đóng hay bị huỷ.',
    'tcls.clock': 'Giờ bạn nhập ở đây tính theo đồng hồ của thiết bị này.',
    'tcls.create': 'Tạo lớp này',
    'tcls.none': 'Chưa có lớp nào.',
    'tcls.members': 'Đang ở trong lớp: {count}',
    'tcls.left': 'Đã rời lớp: {count}',
    'tcls.toRoster': 'Lớp đang học thế nào',
    'tcls.open': 'Mở để tham gia',
    'tcls.close': 'Đóng với người mới',
    'tcls.closeSure':
      'Đóng lớp này với người mới? Lớp vẫn tiếp tục với những người đang ở trong lớp, và không thể mở lại để tham gia.',
    'tcls.cancel': 'Huỷ lớp',
    'tcls.cancelSure': 'Huỷ lớp này? Lớp đã huỷ không thể mở lại.',
    'tcls.keep': 'Không, cứ để nguyên',
    'tcls.sizeSave': 'Đổi số chỗ',
    'tcls.sizeHint':
      'Số chỗ không thể thấp hơn số người đã ở trong lớp: không ai bị đưa ra khỏi lớp chỉ để một con số được đúng. Người học được thấy bao nhiêu chỗ đã có người, và lớp không còn chỗ được hiển thị là đã đầy.',
    'tcls.windowSave': 'Dời ngày',
    'tcls.windowHint':
      'Dời muộn hơn sẽ cho người đến trễ được vào. Thời điểm này không thể muộn hơn lúc lớp kết thúc.',
    'tcls.nMade': 'Lớp đã được tạo và chưa mở. Hãy mở lớp khi mọi người được phép tham gia.',
    'tcls.nOpened': 'Lớp đã mở để tham gia.',
    'tcls.nClosed': 'Lớp đã đóng với người mới.',
    'tcls.nCancelled': 'Lớp đã bị huỷ.',
    'tcls.nSize': 'Số chỗ đã được đổi.',
    'tcls.nWindow': 'Ngày đóng nhận người tham gia đã được dời.',
    'tcls.eOff':
      'Các lớp có lịch cố định hiện đang tắt trên trang này, nên không thể tạo hay mở lớp. Không có gì bị thay đổi.',
    'tcls.eVersion':
      'Một lớp cần một khoá học đang hoạt động và một phiên bản đã xuất bản của khoá học đó. Không có gì bị thay đổi.',
    'tcls.eName': 'Hãy đặt tên cho lớp, tối đa {max} ký tự.',
    'tcls.eAbout': 'Hãy giữ đôi lời về lớp trong tối đa {max} ký tự.',
    'tcls.eStarts': 'Hãy chọn lúc lớp bắt đầu, muộn hơn hiện tại.',
    'tcls.eEnds': 'Lớp phải kết thúc sau khi bắt đầu.',
    'tcls.ePlaces': 'Số chỗ là một số nguyên, từ một trở lên. Hãy để trống nếu không giới hạn.',
    'tcls.eTooSmall':
      'Trong lớp này đã có nhiều người hơn số đó, và số chỗ không thể thấp hơn số người ấy. Không có gì bị thay đổi.',
    'tcls.eJoinBy':
      'Việc nhận người tham gia phải đóng muộn hơn hiện tại, và không muộn hơn lúc lớp kết thúc.',
    'tcls.eMoved':
      'Lớp này không còn như trang này đã hiển thị. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tcls.eLate': 'Lớp này lẽ ra đã bắt đầu trước lúc này, nên không thể mở. Hãy tạo một lớp mới.',
  },
  th: {
    'tcls.lede':
      'ชั้นเรียนตามกำหนดวันเรียนหลักสูตรนี้ฉบับที่เผยแพร่แล้วฉบับเดียวไปด้วยกัน เริ่มจากวันที่คุณเลือก หน้านี้แสดงว่าแต่ละชั้นเรียนมีกี่คน ไม่ได้แสดงว่าเป็นใคร',
    'tcls.unread':
      'ตอนนี้ยังอ่านชั้นเรียนของหลักสูตรนี้ไม่ได้ ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tcls.countUnread': 'ตอนนี้ยังอ่านไม่ได้ว่าในชั้นเรียนมีกี่คน',
    'tcls.off':
      'ชั้นเรียนตามกำหนดวันถูกปิดอยู่บนเว็บไซต์นี้ในขณะนี้ สร้างชั้นเรียนหรือเปิดให้เข้าร่วมไม่ได้ และไม่มีใครเข้าร่วมชั้นเรียนได้ ยังปิดหรือยกเลิกชั้นเรียนได้ และคนที่อยู่ในชั้นเรียนแล้วยังเห็นและออกจากชั้นเรียนได้',
    'tcls.newTitle': 'สร้างชั้นเรียน',
    'tcls.newLede':
      'ผู้เรียน หรือผู้ปกครองในนามของเด็ก เป็นผู้เลือกเข้าร่วมชั้นเรียนเอง คุณใส่ใครเข้าชั้นเรียนไม่ได้',
    'tcls.fVersion': 'ฉบับที่เผยแพร่แล้ว',
    'tcls.noPublished': 'ชั้นเรียนต้องมีฉบับที่เผยแพร่แล้ว และหลักสูตรนี้ยังไม่มี',
    'tcls.fName': 'ชื่อชั้นเรียน',
    'tcls.fAbout': 'คำอธิบายสั้น ๆ (ไม่บังคับ)',
    'tcls.fStarts': 'เริ่ม',
    'tcls.fEnds': 'สิ้นสุด',
    'tcls.fEndsHint': 'ถ้าเว้นว่างไว้ ชั้นเรียนจะไม่มีวันสิ้นสุด',
    'tcls.fPlaces': 'จำนวนที่',
    'tcls.fPlacesHint': 'ถ้าเว้นว่างไว้ จะไม่จำกัดจำนวน',
    'tcls.fJoinBy': 'ปิดรับเข้าร่วม',
    'tcls.fJoinByHint':
      'ถ้าเว้นว่างไว้ จะปิดรับเข้าร่วมเมื่อชั้นเรียนเริ่ม เลื่อนได้ในภายหลัง จนกว่าชั้นเรียนจะถูกปิดหรือยกเลิก',
    'tcls.clock': 'เวลาที่คุณพิมพ์ที่นี่เป็นเวลาตามนาฬิกาของอุปกรณ์นี้',
    'tcls.create': 'สร้างชั้นเรียนนี้',
    'tcls.none': 'ยังไม่มีชั้นเรียน',
    'tcls.members': 'อยู่ในชั้นเรียนตอนนี้: {count}',
    'tcls.left': 'ออกไปแล้ว: {count}',
    'tcls.toRoster': 'ชั้นเรียนเป็นอย่างไรบ้าง',
    'tcls.open': 'เปิดให้เข้าร่วม',
    'tcls.close': 'ปิดรับผู้เข้าร่วมใหม่',
    'tcls.closeSure':
      'ปิดรับผู้เข้าร่วมใหม่ของชั้นเรียนนี้หรือไม่ ชั้นเรียนยังดำเนินต่อสำหรับคนที่อยู่ในนั้น และเปิดให้เข้าร่วมอีกไม่ได้',
    'tcls.cancel': 'ยกเลิกชั้นเรียน',
    'tcls.cancelSure': 'ยกเลิกชั้นเรียนนี้หรือไม่ ชั้นเรียนที่ยกเลิกแล้วเปิดใหม่ไม่ได้',
    'tcls.keep': 'ไม่ ปล่อยไว้ตามเดิม',
    'tcls.sizeSave': 'เปลี่ยนจำนวนที่',
    'tcls.sizeHint':
      'จำนวนที่ต่ำกว่าจำนวนคนที่อยู่ในชั้นเรียนแล้วไม่ได้ ไม่มีใครถูกนำออกเพื่อให้ตัวเลขถูกต้อง ผู้เรียนจะเห็นว่ามีที่ถูกใช้ไปแล้วเท่าไร และชั้นเรียนที่ไม่เหลือที่จะแสดงว่าเต็มแล้ว',
    'tcls.windowSave': 'เลื่อนวัน',
    'tcls.windowHint':
      'การเลื่อนให้ช้าลงทำให้คนที่มาช้าเข้าได้ แต่ช้ากว่าวันสิ้นสุดของชั้นเรียนไม่ได้',
    'tcls.nMade': 'สร้างชั้นเรียนแล้วและยังไม่เปิด โปรดเปิดเมื่อให้คนเข้าร่วมได้',
    'tcls.nOpened': 'ชั้นเรียนเปิดให้เข้าร่วมแล้ว',
    'tcls.nClosed': 'ชั้นเรียนปิดรับผู้เข้าร่วมใหม่แล้ว',
    'tcls.nCancelled': 'ชั้นเรียนถูกยกเลิกแล้ว',
    'tcls.nSize': 'เปลี่ยนจำนวนที่แล้ว',
    'tcls.nWindow': 'เลื่อนวันปิดรับเข้าร่วมแล้ว',
    'tcls.eOff':
      'ชั้นเรียนตามกำหนดวันถูกปิดอยู่บนเว็บไซต์นี้ในขณะนี้ จึงสร้างหรือเปิดชั้นเรียนไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
    'tcls.eVersion':
      'ชั้นเรียนต้องมีหลักสูตรที่ใช้งานอยู่และฉบับที่เผยแพร่แล้วของหลักสูตรนั้น ไม่มีอะไรถูกเปลี่ยน',
    'tcls.eName': 'โปรดตั้งชื่อชั้นเรียน ไม่เกิน {max} อักขระ',
    'tcls.eAbout': 'โปรดให้คำอธิบายยาวไม่เกิน {max} อักขระ',
    'tcls.eStarts': 'โปรดเลือกว่าชั้นเรียนเริ่มเมื่อใด โดยต้องหลังจากตอนนี้',
    'tcls.eEnds': 'ชั้นเรียนต้องสิ้นสุดหลังจากที่เริ่ม',
    'tcls.ePlaces': 'จำนวนที่เป็นจำนวนเต็ม ตั้งแต่หนึ่งขึ้นไป เว้นว่างไว้หากไม่จำกัด',
    'tcls.eTooSmall':
      'ในชั้นเรียนนี้มีคนมากกว่านั้นอยู่แล้ว และจำนวนที่ต่ำกว่าจำนวนคนเหล่านั้นไม่ได้ ไม่มีอะไรถูกเปลี่ยน',
    'tcls.eJoinBy': 'การรับเข้าร่วมต้องปิดหลังจากตอนนี้ และไม่ช้ากว่าวันสิ้นสุดของชั้นเรียน',
    'tcls.eMoved':
      'ชั้นเรียนนี้ไม่ได้เป็นอย่างที่หน้านี้แสดงไว้แล้ว ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tcls.eLate': 'ชั้นเรียนนี้ควรเริ่มไปก่อนหน้านี้แล้ว จึงเปิดไม่ได้ โปรดสร้างชั้นเรียนใหม่',
  },
  fil: {
    'tcls.lede':
      'Ang klaseng may petsa ay sama-samang nag-aaral ng iisang nailathalang bersyon ng kursong ito, mula sa araw na pipiliin mo. Ipinapakita ng pahinang ito kung ilang tao ang nasa bawat klase, hindi kung sino sila.',
    'tcls.unread':
      'Hindi mabasa ang mga klase ng kursong ito ngayon. Walang nabago. I-load muli ang pahina.',
    'tcls.countUnread': 'Hindi mabasa ngayon kung ilang tao ang nasa loob nito.',
    'tcls.off':
      'Naka-off ngayon ang mga klaseng may petsa sa site na ito. Hindi makakagawa ng klase o makapagbubukas nito para salihan, at walang makakasali sa alinman. Maaari pa ring isara o kanselahin ang isang klase, at ang mga nasa klase na ay makikita pa rin ito at makakaalis dito.',
    'tcls.newTitle': 'Gumawa ng klase',
    'tcls.newLede':
      'Ang mag-aaral, o ang tagapag-alaga para sa bata, ang pumipili na sumali sa klase. Hindi mo mailalagay ang sinuman sa isang klase.',
    'tcls.fVersion': 'Nailathalang bersyon',
    'tcls.noPublished':
      'Kailangan ng klase ng nailathalang bersyon, at wala pa nito ang kursong ito.',
    'tcls.fName': 'Pangalan ng klase',
    'tcls.fAbout': 'Ilang salita tungkol dito (opsiyonal)',
    'tcls.fStarts': 'Magsisimula',
    'tcls.fEnds': 'Matatapos',
    'tcls.fEndsHint': 'Kapag iniwang blangko, walang petsa ng pagtatapos ang klase.',
    'tcls.fPlaces': 'Mga puwesto',
    'tcls.fPlacesHint': 'Kapag iniwang blangko, walang limitasyon.',
    'tcls.fJoinBy': 'Magsasara ang pagsali',
    'tcls.fJoinByHint':
      'Kapag iniwang blangko, magsasara ang pagsali kapag nagsimula ang klase. Maililipat ito sa ibang pagkakataon, hangga’t hindi pa sarado o kanselado ang klase.',
    'tcls.clock': 'Ang mga oras na itina-type mo rito ay ayon sa orasan ng device na ito.',
    'tcls.create': 'Gawin ang klase',
    'tcls.none': 'Wala pang klase.',
    'tcls.members': 'Nasa klase ngayon: {count}',
    'tcls.left': 'Umalis na: {count}',
    'tcls.toRoster': 'Kumusta ang takbo ng klase',
    'tcls.open': 'Buksan para salihan',
    'tcls.close': 'Isara sa mga bagong kasali',
    'tcls.closeSure':
      'Isara ang klaseng ito sa mga bagong kasali? Magpapatuloy ito para sa mga nasa loob nito, at hindi na ito mabubuksang muli para salihan.',
    'tcls.cancel': 'Kanselahin ang klase',
    'tcls.cancelSure':
      'Kanselahin ang klaseng ito? Hindi na mabubuksang muli ang klaseng kinansela.',
    'tcls.keep': 'Hindi, hayaan itong ganito',
    'tcls.sizeSave': 'Baguhin ang mga puwesto',
    'tcls.sizeHint':
      'Hindi maaaring bumaba ang mga puwesto sa bilang ng mga taong nasa klase na: walang inaalis para lang tumama ang isang bilang. Ipinapakita sa mga mag-aaral kung ilang puwesto ang kuha na, at ang klaseng wala nang natitirang puwesto ay ipinapakitang puno.',
    'tcls.windowSave': 'Ilipat ang petsa',
    'tcls.windowHint':
      'Kapag inilipat ito sa mas huling petsa, makakapasok ang dumating nang huli. Hindi ito maaaring lumampas sa pagtatapos ng klase.',
    'tcls.nMade':
      'Nagawa na ang klase at hindi pa ito bukas. Buksan ito kapag maaari nang sumali ang mga tao.',
    'tcls.nOpened': 'Bukas ang klase para salihan.',
    'tcls.nClosed': 'Sarado ang klase sa mga bagong kasali.',
    'tcls.nCancelled': 'Kinansela ang klase.',
    'tcls.nSize': 'Nabago ang mga puwesto.',
    'tcls.nWindow': 'Nailipat ang araw ng pagsasara ng pagsali.',
    'tcls.eOff':
      'Naka-off ngayon ang mga klaseng may petsa sa site na ito, kaya hindi makakagawa o makapagbubukas ng klase. Walang nabago.',
    'tcls.eVersion':
      'Kailangan ng klase ng kursong aktibo at ng nailathalang bersyon nito. Walang nabago.',
    'tcls.eName': 'Bigyan ng pangalan ang klase, sa hindi hihigit sa {max} character.',
    'tcls.eAbout': 'Panatilihin ang mga salita tungkol dito sa hindi hihigit sa {max} character.',
    'tcls.eStarts': 'Piliin kung kailan magsisimula ang klase, mas huli kaysa ngayon.',
    'tcls.eEnds': 'Kailangang matapos ang klase pagkatapos nitong magsimula.',
    'tcls.ePlaces':
      'Ang mga puwesto ay buong bilang, isa o higit pa. Iwanang blangko kung walang limitasyon.',
    'tcls.eTooSmall':
      'Mas marami na riyan ang mga tao sa klaseng ito, at hindi maaaring bumaba ang mga puwesto sa bilang nila. Walang nabago.',
    'tcls.eJoinBy':
      'Kailangang magsara ang pagsali nang mas huli kaysa ngayon, at hindi lalampas sa pagtatapos ng klase.',
    'tcls.eMoved':
      'Hindi na ganito ang klaseng ito gaya ng ipinakita ng pahinang ito. Walang nabago. I-load muli ang pahina.',
    'tcls.eLate':
      'Dapat sanang nagsimula na ang klaseng ito bago ngayon, kaya hindi ito mabubuksan. Gumawa ng bago.',
  },
  uz: {
    'tcls.lede':
      'Sanali sinf shu kursning bitta nashr etilgan versiyasini siz tanlagan kundan boshlab birgalikda oʻrganadi. Bu sahifa har bir sinfda necha kishi borligini koʻrsatadi, ular kim ekanini emas.',
    'tcls.unread':
      'Bu kursning sinflarini hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tcls.countUnread': 'Unda necha kishi borligini hozir oʻqib boʻlmadi.',
    'tcls.off':
      'Sanali sinflar hozir bu saytda oʻchirilgan. Sinf yaratib ham, qoʻshilish uchun ochib ham boʻlmaydi, hech kim sinfga qoʻshila olmaydi. Sinfni baribir yopish yoki bekor qilish mumkin, sinfda boʻlganlar esa uni hali ham koʻradi va tark eta oladi.',
    'tcls.newTitle': 'Sinf yaratish',
    'tcls.newLede':
      'Sinfga qoʻshilishni oʻquvchining oʻzi, bola uchun esa uning vasiysi tanlaydi. Siz hech kimni sinfga qoʻsha olmaysiz.',
    'tcls.fVersion': 'Nashr etilgan versiya',
    'tcls.noPublished': 'Sinf uchun nashr etilgan versiya kerak, bu kursda esa hali yoʻq.',
    'tcls.fName': 'Sinf nomi',
    'tcls.fAbout': 'U haqida bir necha soʻz (ixtiyoriy)',
    'tcls.fStarts': 'Boshlanishi',
    'tcls.fEnds': 'Tugashi',
    'tcls.fEndsHint': 'Boʻsh qoldirilsa, sinfning tugash sanasi boʻlmaydi.',
    'tcls.fPlaces': 'Oʻrinlar',
    'tcls.fPlacesHint': 'Boʻsh qoldirilsa, chegara boʻlmaydi.',
    'tcls.fJoinBy': 'Qoʻshilish yopilishi',
    'tcls.fJoinByHint':
      'Boʻsh qoldirilsa, qoʻshilish sinf boshlanganda yopiladi. Sinf yopilmaguncha yoki bekor qilinmaguncha uni keyin surish mumkin.',
    'tcls.clock': 'Bu yerda yozgan vaqtlaringiz shu qurilma soati boʻyicha.',
    'tcls.create': 'Sinfni yaratish',
    'tcls.none': 'Hali sinf yoʻq.',
    'tcls.members': 'Hozir sinfda: {count}',
    'tcls.left': 'Tark etganlar: {count}',
    'tcls.toRoster': 'Sinfda ishlar qanday ketmoqda',
    'tcls.open': 'Qoʻshilish uchun ochish',
    'tcls.close': 'Yangi qatnashchilar uchun yopish',
    'tcls.closeSure':
      'Bu sinf yangi qatnashchilar uchun yopilsinmi? Undagilar uchun u davom etadi va qoʻshilish uchun qayta ochib boʻlmaydi.',
    'tcls.cancel': 'Sinfni bekor qilish',
    'tcls.cancelSure': 'Bu sinf bekor qilinsinmi? Bekor qilingan sinfni qayta ochib boʻlmaydi.',
    'tcls.keep': 'Yoʻq, qanday boʻlsa shunday qolsin',
    'tcls.sizeSave': 'Oʻrinlarni oʻzgartirish',
    'tcls.sizeHint':
      'Oʻrinlar sinfda allaqachon boʻlgan kishilar sonidan kam boʻla olmaydi: son toʻgʻri chiqsin deb hech kim chiqarilmaydi. Oʻquvchilarga nechta oʻrin band ekani koʻrsatiladi, oʻrin qolmagan sinf esa toʻlgan deb koʻrsatiladi.',
    'tcls.windowSave': 'Sanani surish',
    'tcls.windowHint':
      'Uni keyinroqqa surish kech qolgan kishining kirishiga yoʻl beradi. U sinf tugashidan keyin boʻla olmaydi.',
    'tcls.nMade':
      'Sinf yaratildi va hali ochiq emas. Odamlar qoʻshila oladigan boʻlganda uni oching.',
    'tcls.nOpened': 'Sinf qoʻshilish uchun ochiq.',
    'tcls.nClosed': 'Sinf yangi qatnashchilar uchun yopiq.',
    'tcls.nCancelled': 'Sinf bekor qilindi.',
    'tcls.nSize': 'Oʻrinlar oʻzgartirildi.',
    'tcls.nWindow': 'Qoʻshilish yopiladigan kun surildi.',
    'tcls.eOff':
      'Sanali sinflar hozir bu saytda oʻchirilgan, shuning uchun sinf yaratib ham, ochib ham boʻlmaydi. Hech narsa oʻzgarmadi.',
    'tcls.eVersion':
      'Sinf uchun faol kurs va uning nashr etilgan versiyasi kerak. Hech narsa oʻzgarmadi.',
    'tcls.eName': 'Sinfga koʻpi bilan {max} ta belgidan iborat nom bering.',
    'tcls.eAbout': 'U haqidagi soʻzlarni koʻpi bilan {max} ta belgida saqlang.',
    'tcls.eStarts': 'Sinf qachon boshlanishini tanlang, hozirdan keyin boʻlsin.',
    'tcls.eEnds': 'Sinf boshlanganidan keyin tugashi kerak.',
    'tcls.ePlaces': 'Oʻrinlar butun son, bir yoki undan koʻp. Chegara boʻlmasa, boʻsh qoldiring.',
    'tcls.eTooSmall':
      'Bu sinfda allaqachon bundan koʻp kishi bor, oʻrinlar esa ularning sonidan kam boʻla olmaydi. Hech narsa oʻzgarmadi.',
    'tcls.eJoinBy':
      'Qoʻshilish hozirdan keyin yopilishi va sinf tugashidan kech boʻlmasligi kerak.',
    'tcls.eMoved':
      'Bu sinf endi bu sahifa koʻrsatgandek emas. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tcls.eLate':
      'Bu sinf hozirdan oldin boshlanishi kerak edi, shuning uchun uni ochib boʻlmaydi. Yangisini yarating.',
  },
  kk: {
    'tcls.lede':
      'Күні белгіленген сынып осы курстың бір жарияланған нұсқасын сіз таңдаған күннен бастап бірге оқиды. Бұл бет әр сыныпта неше адам бар екенін көрсетеді, олардың кім екенін емес.',
    'tcls.unread':
      'Бұл курстың сыныптарын қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tcls.countUnread': 'Онда неше адам бар екенін қазір оқу мүмкін болмады.',
    'tcls.off':
      'Күні белгіленген сыныптар қазір бұл сайтта өшірулі. Сыныпты жасауға да, қосылуға ашуға да болмайды, ешкім сыныпқа қосыла алмайды. Сыныпты бәрібір жабуға немесе одан бас тартуға болады, ал сыныптағы адамдар оны әлі де көреді және одан шыға алады.',
    'tcls.newTitle': 'Сынып жасау',
    'tcls.newLede':
      'Сыныпқа қосылуды оқушының өзі, ал бала үшін оның қамқоршысы таңдайды. Сіз ешкімді сыныпқа қоса алмайсыз.',
    'tcls.fVersion': 'Жарияланған нұсқа',
    'tcls.noPublished': 'Сыныпқа жарияланған нұсқа керек, ал бұл курста әлі жоқ.',
    'tcls.fName': 'Сыныптың атауы',
    'tcls.fAbout': 'Ол туралы бірнеше сөз (міндетті емес)',
    'tcls.fStarts': 'Басталуы',
    'tcls.fEnds': 'Аяқталуы',
    'tcls.fEndsHint': 'Бос қалдырылса, сыныптың аяқталу күні болмайды.',
    'tcls.fPlaces': 'Орындар',
    'tcls.fPlacesHint': 'Бос қалдырылса, шек болмайды.',
    'tcls.fJoinBy': 'Қосылудың жабылуы',
    'tcls.fJoinByHint':
      'Бос қалдырылса, қосылу сынып басталғанда жабылады. Сынып жабылғанша немесе одан бас тартылғанша оны кейін жылжытуға болады.',
    'tcls.clock': 'Мұнда жазған уақыттарыңыз осы құрылғының сағаты бойынша.',
    'tcls.create': 'Сыныпты жасау',
    'tcls.none': 'Әлі сынып жоқ.',
    'tcls.members': 'Қазір сыныпта: {count}',
    'tcls.left': 'Шығып кеткендер: {count}',
    'tcls.toRoster': 'Сыныптың жағдайы қалай',
    'tcls.open': 'Қосылуға ашу',
    'tcls.close': 'Жаңа қатысушыларға жабу',
    'tcls.closeSure':
      'Бұл сынып жаңа қатысушыларға жабылсын ба? Ішіндегілер үшін ол жалғасады, ал қосылуға қайта ашу мүмкін болмайды.',
    'tcls.cancel': 'Сыныптан бас тарту',
    'tcls.cancelSure':
      'Бұл сыныптан бас тартылсын ба? Бас тартылған сыныпты қайта ашу мүмкін емес.',
    'tcls.keep': 'Жоқ, сол күйінде қалсын',
    'tcls.sizeSave': 'Орындарды өзгерту',
    'tcls.sizeHint':
      'Орындар сыныпта қазірдің өзінде бар адамдар санынан төмен бола алмайды: сан дұрыс шығуы үшін ешкім шығарылмайды. Оқушыларға неше орын бос емес екені көрсетіледі, ал орын қалмаған сынып толған деп көрсетіледі.',
    'tcls.windowSave': 'Күнді жылжыту',
    'tcls.windowHint':
      'Оны кейінге жылжыту кешігіп келген адамға кіруге жол береді. Ол сыныптың аяқталуынан кеш бола алмайды.',
    'tcls.nMade': 'Сынып жасалды және әлі ашық емес. Адамдар қосыла алатын кезде оны ашыңыз.',
    'tcls.nOpened': 'Сынып қосылуға ашық.',
    'tcls.nClosed': 'Сынып жаңа қатысушыларға жабық.',
    'tcls.nCancelled': 'Сыныптан бас тартылды.',
    'tcls.nSize': 'Орындар өзгертілді.',
    'tcls.nWindow': 'Қосылу жабылатын күн жылжытылды.',
    'tcls.eOff':
      'Күні белгіленген сыныптар қазір бұл сайтта өшірулі, сондықтан сыныпты жасауға да, ашуға да болмайды. Ештеңе өзгерген жоқ.',
    'tcls.eVersion':
      'Сыныпқа белсенді курс пен оның жарияланған нұсқасы керек. Ештеңе өзгерген жоқ.',
    'tcls.eName': 'Сыныпқа ең көбі {max} таңбадан тұратын атау беріңіз.',
    'tcls.eAbout': 'Ол туралы сөздерді ең көбі {max} таңбада ұстаңыз.',
    'tcls.eStarts': 'Сыныптың қашан басталатынын таңдаңыз, қазірден кейін болсын.',
    'tcls.eEnds': 'Сынып басталғаннан кейін аяқталуы керек.',
    'tcls.ePlaces': 'Орындар бүтін сан, бір немесе одан көп. Шек болмаса, бос қалдырыңыз.',
    'tcls.eTooSmall':
      'Бұл сыныпта қазірдің өзінде бұдан көп адам бар, ал орындар олардың санынан төмен бола алмайды. Ештеңе өзгерген жоқ.',
    'tcls.eJoinBy':
      'Қосылу қазірден кейін жабылуы керек және сыныптың аяқталуынан кеш болмауы керек.',
    'tcls.eMoved':
      'Бұл сынып енді осы бет көрсеткендей емес. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tcls.eLate':
      'Бұл сынып қазірден бұрын басталуы керек еді, сондықтан оны ашу мүмкін емес. Жаңасын жасаңыз.',
  },
  az: {
    'tcls.lede':
      'Tarixli sinif bu kursun dərc olunmuş bir versiyasını sizin seçdiyiniz gündən başlayaraq birlikdə öyrənir. Bu səhifə hər sinifdə neçə nəfər olduğunu göstərir, onların kim olduğunu yox.',
    'tcls.unread':
      'Bu kursun siniflərini indi oxumaq mümkün olmadı. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tcls.countUnread': 'Orada neçə nəfər olduğunu indi oxumaq mümkün olmadı.',
    'tcls.off':
      'Tarixli siniflər hazırda bu saytda söndürülüb. Sinif yaratmaq da, onu qoşulmaq üçün açmaq da olmur, heç kim sinfə qoşula bilmir. Sinfi yenə də bağlamaq və ya ləğv etmək olar, sinifdə olanlar isə onu hələ də görür və tərk edə bilir.',
    'tcls.newTitle': 'Sinif yarat',
    'tcls.newLede':
      'Sinfə qoşulmağı öyrənənin özü, uşaq üçün isə onun qəyyumu seçir. Siz heç kimi sinfə sala bilməzsiniz.',
    'tcls.fVersion': 'Dərc olunmuş versiya',
    'tcls.noPublished': 'Sinif üçün dərc olunmuş versiya lazımdır, bu kursda isə hələ yoxdur.',
    'tcls.fName': 'Sinfin adı',
    'tcls.fAbout': 'Onun haqqında bir neçə söz (məcburi deyil)',
    'tcls.fStarts': 'Başlayır',
    'tcls.fEnds': 'Bitir',
    'tcls.fEndsHint': 'Boş saxlanılsa, sinfin bitmə tarixi olmur.',
    'tcls.fPlaces': 'Yerlər',
    'tcls.fPlacesHint': 'Boş saxlanılsa, hədd olmur.',
    'tcls.fJoinBy': 'Qoşulmanın bağlanması',
    'tcls.fJoinByHint':
      'Boş saxlanılsa, qoşulma sinif başlayanda bağlanır. Sinif bağlanana və ya ləğv edilənə qədər onu sonra dəyişmək olar.',
    'tcls.clock': 'Burada yazdığınız vaxtlar bu cihazın saatı ilədir.',
    'tcls.create': 'Sinfi yarat',
    'tcls.none': 'Hələ sinif yoxdur.',
    'tcls.members': 'İndi sinifdə: {count}',
    'tcls.left': 'Tərk edənlər: {count}',
    'tcls.toRoster': 'Sinifdə işlər necə gedir',
    'tcls.open': 'Qoşulmaq üçün aç',
    'tcls.close': 'Yeni iştirakçılara bağla',
    'tcls.closeSure':
      'Bu sinif yeni iştirakçılara bağlansın? İçindəkilər üçün o davam edir və onu qoşulmaq üçün yenidən açmaq olmur.',
    'tcls.cancel': 'Sinfi ləğv et',
    'tcls.cancelSure': 'Bu sinif ləğv edilsin? Ləğv edilmiş sinfi yenidən açmaq olmur.',
    'tcls.keep': 'Xeyr, olduğu kimi qalsın',
    'tcls.sizeSave': 'Yerləri dəyiş',
    'tcls.sizeHint':
      'Yerlər sinifdə artıq olan adamların sayından aşağı düşə bilməz: bir rəqəm düz çıxsın deyə heç kim çıxarılmır. Öyrənənlərə neçə yerin tutulduğu göstərilir, yeri qalmayan sinif isə dolmuş kimi göstərilir.',
    'tcls.windowSave': 'Tarixi dəyiş',
    'tcls.windowHint':
      'Onu daha gecə keçirmək gecikən adamın daxil olmasına imkan verir. O, sinfin bitməsindən gec ola bilməz.',
    'tcls.nMade': 'Sinif yaradıldı və hələ açıq deyil. İnsanlar qoşula biləndə onu açın.',
    'tcls.nOpened': 'Sinif qoşulmaq üçün açıqdır.',
    'tcls.nClosed': 'Sinif yeni iştirakçılara bağlıdır.',
    'tcls.nCancelled': 'Sinif ləğv edildi.',
    'tcls.nSize': 'Yerlər dəyişdirildi.',
    'tcls.nWindow': 'Qoşulmanın bağlandığı gün dəyişdirildi.',
    'tcls.eOff':
      'Tarixli siniflər hazırda bu saytda söndürülüb, ona görə sinif yaratmaq və ya açmaq olmur. Heç nə dəyişmədi.',
    'tcls.eVersion':
      'Sinif üçün aktiv kurs və onun dərc olunmuş versiyası lazımdır. Heç nə dəyişmədi.',
    'tcls.eName': 'Sinfə ən çoxu {max} simvoldan ibarət ad verin.',
    'tcls.eAbout': 'Onun haqqındakı sözləri ən çoxu {max} simvolda saxlayın.',
    'tcls.eStarts': 'Sinfin nə vaxt başlayacağını seçin, indidən sonra olsun.',
    'tcls.eEnds': 'Sinif başladıqdan sonra bitməlidir.',
    'tcls.ePlaces': 'Yerlər tam ədəddir, bir və ya daha çox. Hədd olmasın deyə boş saxlayın.',
    'tcls.eTooSmall':
      'Bu sinifdə artıq bundan çox adam var, yerlər isə onların sayından aşağı düşə bilməz. Heç nə dəyişmədi.',
    'tcls.eJoinBy': 'Qoşulma indidən sonra bağlanmalı və sinfin bitməsindən gec olmamalıdır.',
    'tcls.eMoved':
      'Bu sinif artıq bu səhifənin göstərdiyi kimi deyil. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tcls.eLate':
      'Bu sinif indidən əvvəl başlamalı idi, ona görə onu açmaq olmur. Yenisini yaradın.',
  },
  tg: {
    'tcls.lede':
      'Синфи санадор як нусхаи нашршудаи ин курсро якҷоя меомӯзад, аз рӯзе ки шумо интихоб мекунед. Ин саҳифа нишон медиҳад, ки дар ҳар синф чанд нафар ҳаст, на ин ки онҳо кистанд.',
    'tcls.unread':
      'Синфҳои ин курсро ҳозир хондан муяссар нашуд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tcls.countUnread': 'Ҳозир хондан муяссар нашуд, ки дар он чанд нафар ҳаст.',
    'tcls.off':
      'Синфҳои санадор ҳоло дар ин сомона хомӯшанд. Синфро на сохтан мумкин аст ва на барои ҳамроҳ шудан кушодан, ва ҳеҷ кас ба синф ҳамроҳ шуда наметавонад. Синфро ба ҳар ҳол бастан ё бекор кардан мумкин аст, ва онҳое ки аллакай дар синф ҳастанд, онро ҳанӯз мебинанд ва тарк карда метавонанд.',
    'tcls.newTitle': 'Сохтани синф',
    'tcls.newLede':
      'Ҳамроҳ шудан ба синфро худи донишомӯз, ё барои кӯдак сарпарасти ӯ, интихоб мекунад. Шумо ҳеҷ касро ба синф гузошта наметавонед.',
    'tcls.fVersion': 'Нусхаи нашршуда',
    'tcls.noPublished': 'Барои синф нусхаи нашршуда лозим аст, ва ин курс ҳанӯз надорад.',
    'tcls.fName': 'Номи синф',
    'tcls.fAbout': 'Чанд сухан дар бораи он (ихтиёрӣ)',
    'tcls.fStarts': 'Оғоз',
    'tcls.fEnds': 'Анҷом',
    'tcls.fEndsHint': 'Агар холӣ монад, синф санаи анҷом надорад.',
    'tcls.fPlaces': 'Ҷойҳо',
    'tcls.fPlacesHint': 'Агар холӣ монад, ҳад нест.',
    'tcls.fJoinBy': 'Баста шудани ҳамроҳшавӣ',
    'tcls.fJoinByHint':
      'Агар холӣ монад, ҳамроҳшавӣ ҳангоми оғози синф баста мешавад. То синф баста ё бекор нашавад, онро баъдтар кӯчондан мумкин аст.',
    'tcls.clock': 'Вақтҳое ки шумо ин ҷо менависед, аз рӯи соати ҳамин дастгоҳ мебошанд.',
    'tcls.create': 'Синфро созед',
    'tcls.none': 'Ҳанӯз синфе нест.',
    'tcls.members': 'Ҳоло дар синф: {count}',
    'tcls.left': 'Тарк кардаанд: {count}',
    'tcls.toRoster': 'Корҳои синф чӣ гуна мераванд',
    'tcls.open': 'Барои ҳамроҳ шудан кушоед',
    'tcls.close': 'Барои иштирокчиёни нав бандед',
    'tcls.closeSure':
      'Ин синф барои иштирокчиёни нав баста шавад? Барои онҳое ки дар он ҳастанд, идома меёбад, ва онро барои ҳамроҳ шудан дубора кушодан мумкин нест.',
    'tcls.cancel': 'Синфро бекор кунед',
    'tcls.cancelSure': 'Ин синф бекор карда шавад? Синфи бекоршударо дубора кушодан мумкин нест.',
    'tcls.keep': 'Не, ҳамон тавр ки ҳаст монад',
    'tcls.sizeSave': 'Ҷойҳоро тағйир диҳед',
    'tcls.sizeHint':
      'Ҷойҳо аз шумораи одамоне ки аллакай дар синф ҳастанд, кам шуда наметавонанд: барои дуруст шудани як рақам касеро намебароранд. Ба донишомӯзон нишон дода мешавад, ки чанд ҷой банд аст, ва синфе ки ҷой надорад, пур нишон дода мешавад.',
    'tcls.windowSave': 'Санаро кӯчонед',
    'tcls.windowHint':
      'Дертар кардани он ба касе ки дер омадааст, роҳ медиҳад. Он аз анҷоми синф дертар буда наметавонад.',
    'tcls.nMade':
      'Синф сохта шуд ва ҳанӯз кушода нест. Вақте ки одамон ҳамроҳ шуда метавонанд, онро кушоед.',
    'tcls.nOpened': 'Синф барои ҳамроҳ шудан кушода аст.',
    'tcls.nClosed': 'Синф барои иштирокчиёни нав баста аст.',
    'tcls.nCancelled': 'Синф бекор шуд.',
    'tcls.nSize': 'Ҷойҳо тағйир ёфтанд.',
    'tcls.nWindow': 'Рӯзи баста шудани ҳамроҳшавӣ кӯчонда шуд.',
    'tcls.eOff':
      'Синфҳои санадор ҳоло дар ин сомона хомӯшанд, бинобар ин синфро сохтан ё кушодан мумкин нест. Чизе тағйир наёфт.',
    'tcls.eVersion': 'Барои синф курси фаъол ва нусхаи нашршудаи он лозим аст. Чизе тағйир наёфт.',
    'tcls.eName': 'Ба синф ном диҳед, на бештар аз {max} аломат.',
    'tcls.eAbout': 'Суханҳои дар бораи онро на бештар аз {max} аломат нигоҳ доред.',
    'tcls.eStarts': 'Интихоб кунед, ки синф кай оғоз мешавад, дертар аз ҳозир.',
    'tcls.eEnds': 'Синф бояд пас аз оғозаш анҷом ёбад.',
    'tcls.ePlaces': 'Ҷойҳо адади бутун аст, як ё бештар. Агар ҳад набошад, холӣ гузоред.',
    'tcls.eTooSmall':
      'Дар ин синф аллакай аз ин бештар одам ҳаст, ва ҷойҳо аз шумораи онҳо кам шуда наметавонанд. Чизе тағйир наёфт.',
    'tcls.eJoinBy': 'Ҳамроҳшавӣ бояд дертар аз ҳозир баста шавад, ва на дертар аз анҷоми синф.',
    'tcls.eMoved':
      'Ин синф дигар он тавр нест, ки ин саҳифа нишон дода буд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tcls.eLate':
      'Ин синф бояд пеш аз ҳозир оғоз мешуд, бинобар ин онро кушодан мумкин нест. Синфи нав созед.',
  },
  ky: {
    'tcls.lede':
      'Датасы белгиленген класс ушул курстун жарыяланган бир версиясын сиз тандаган күндөн баштап чогуу окуйт. Бул барак ар бир класста канча киши бар экенин көрсөтөт, алардын ким экенин эмес.',
    'tcls.unread':
      'Бул курстун класстарын азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tcls.countUnread': 'Анда канча киши бар экенин азыр окуу мүмкүн болгон жок.',
    'tcls.off':
      'Датасы белгиленген класстар азыр бул сайтта өчүрүлгөн. Классты түзүүгө да, кошулууга ачууга да болбойт, эч ким класска кошула албайт. Классты баары бир жабууга же жокко чыгарууга болот, ал эми класстагылар аны дагы эле көрүп, андан чыга алышат.',
    'tcls.newTitle': 'Класс түзүү',
    'tcls.newLede':
      'Класска кошулууну окуучу өзү, ал эми бала үчүн анын камкорчусу тандайт. Сиз эч кимди класска кошо албайсыз.',
    'tcls.fVersion': 'Жарыяланган версия',
    'tcls.noPublished': 'Класска жарыяланган версия керек, ал эми бул курста азырынча жок.',
    'tcls.fName': 'Класстын аталышы',
    'tcls.fAbout': 'Ал жөнүндө бир нече сөз (милдеттүү эмес)',
    'tcls.fStarts': 'Башталышы',
    'tcls.fEnds': 'Аякталышы',
    'tcls.fEndsHint': 'Бош калтырылса, класстын аяктоо датасы болбойт.',
    'tcls.fPlaces': 'Орундар',
    'tcls.fPlacesHint': 'Бош калтырылса, чек болбойт.',
    'tcls.fJoinBy': 'Кошулуунун жабылышы',
    'tcls.fJoinByHint':
      'Бош калтырылса, кошулуу класс башталганда жабылат. Класс жабылганга же жокко чыгарылганга чейин аны кийин жылдырса болот.',
    'tcls.clock': 'Бул жерде жазган убакыттарыңыз ушул түзмөктүн сааты боюнча.',
    'tcls.create': 'Классты түзүү',
    'tcls.none': 'Азырынча класс жок.',
    'tcls.members': 'Азыр класста: {count}',
    'tcls.left': 'Чыгып кеткендер: {count}',
    'tcls.toRoster': 'Класстын иши кандай жүрүп жатат',
    'tcls.open': 'Кошулууга ачуу',
    'tcls.close': 'Жаңы катышуучуларга жабуу',
    'tcls.closeSure':
      'Бул класс жаңы катышуучуларга жабылсынбы? Ичиндегилер үчүн ал улана берет жана аны кошулууга кайра ачууга болбойт.',
    'tcls.cancel': 'Классты жокко чыгаруу',
    'tcls.cancelSure':
      'Бул класс жокко чыгарылсынбы? Жокко чыгарылган классты кайра ачууга болбойт.',
    'tcls.keep': 'Жок, ошол бойдон калсын',
    'tcls.sizeSave': 'Орундарды өзгөртүү',
    'tcls.sizeHint':
      'Орундар класста мурунтан эле бар адамдардын санынан төмөн боло албайт: сан туура чыксын деп эч ким чыгарылбайт. Окуучуларга канча орун ээленгени көрсөтүлөт, ал эми орун калбаган класс толгон деп көрсөтүлөт.',
    'tcls.windowSave': 'Датаны жылдыруу',
    'tcls.windowHint':
      'Аны кийинкиге жылдыруу кечигип келген кишиге кирүүгө жол берет. Ал класстын аяктоосунан кеч боло албайт.',
    'tcls.nMade':
      'Класс түзүлдү жана азырынча ачык эмес. Адамдар кошула ала турган болгондо аны ачыңыз.',
    'tcls.nOpened': 'Класс кошулууга ачык.',
    'tcls.nClosed': 'Класс жаңы катышуучуларга жабык.',
    'tcls.nCancelled': 'Класс жокко чыгарылды.',
    'tcls.nSize': 'Орундар өзгөртүлдү.',
    'tcls.nWindow': 'Кошулуу жабыла турган күн жылдырылды.',
    'tcls.eOff':
      'Датасы белгиленген класстар азыр бул сайтта өчүрүлгөн, ошондуктан классты түзүүгө да, ачууга да болбойт. Эч нерсе өзгөргөн жок.',
    'tcls.eVersion':
      'Класска активдүү курс жана анын жарыяланган версиясы керек. Эч нерсе өзгөргөн жок.',
    'tcls.eName': 'Класска эң көп дегенде {max} белгиден турган аталыш бериңиз.',
    'tcls.eAbout': 'Ал жөнүндөгү сөздөрдү эң көп дегенде {max} белгиде кармаңыз.',
    'tcls.eStarts': 'Класс качан башталарын тандаңыз, азыркыдан кийин болсун.',
    'tcls.eEnds': 'Класс башталгандан кийин аякташы керек.',
    'tcls.ePlaces': 'Орундар бүтүн сан, бир же андан көп. Чек болбосо, бош калтырыңыз.',
    'tcls.eTooSmall':
      'Бул класста мурунтан эле мындан көп адам бар, ал эми орундар алардын санынан төмөн боло албайт. Эч нерсе өзгөргөн жок.',
    'tcls.eJoinBy':
      'Кошулуу азыркыдан кийин жабылышы керек жана класстын аяктоосунан кеч болбошу керек.',
    'tcls.eMoved':
      'Бул класс эми ушул барак көрсөткөндөй эмес. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tcls.eLate':
      'Бул класс азыркыдан мурда башталышы керек эле, ошондуктан аны ачууга болбойт. Жаңысын түзүңүз.',
  },
  tk: {
    'tcls.lede':
      'Senesi bellenen synp şu kursuň çap edilen bir wersiýasyny siziň saýlan günüňizden başlap bilelikde öwrenýär. Bu sahypa her synpda näçe adamyň bardygyny görkezýär, olaryň kimdigini däl.',
    'tcls.unread':
      'Bu kursuň synplaryny häzir okap bolmady. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tcls.countUnread': 'Onda näçe adamyň bardygyny häzir okap bolmady.',
    'tcls.off':
      'Senesi bellenen synplar häzir bu saýtda öçürilen. Synp döredip hem, ony goşulmak üçin açyp hem bolmaýar, hiç kim synpa goşulyp bilmeýär. Synpy şonda-da ýapmak ýa-da ýatyrmak bolýar, synpda bolanlar bolsa ony henizem görýär we ondan çykyp bilýär.',
    'tcls.newTitle': 'Synp döretmek',
    'tcls.newLede':
      'Synpa goşulmagy okuwçynyň özi, çaga üçin bolsa onuň howandary saýlaýar. Siz hiç kimi synpa goşup bilmeýärsiňiz.',
    'tcls.fVersion': 'Çap edilen wersiýa',
    'tcls.noPublished': 'Synp üçin çap edilen wersiýa gerek, bu kursda bolsa entek ýok.',
    'tcls.fName': 'Synpyň ady',
    'tcls.fAbout': 'Ol barada birnäçe söz (hökmany däl)',
    'tcls.fStarts': 'Başlanýar',
    'tcls.fEnds': 'Gutarýar',
    'tcls.fEndsHint': 'Boş goýulsa, synpyň gutarýan senesi bolmaýar.',
    'tcls.fPlaces': 'Orunlar',
    'tcls.fPlacesHint': 'Boş goýulsa, çäk bolmaýar.',
    'tcls.fJoinBy': 'Goşulmagyň ýapylmagy',
    'tcls.fJoinByHint':
      'Boş goýulsa, goşulmak synp başlanda ýapylýar. Synp ýapylýança ýa-da ýatyrylýança ony soň süýşürmek bolýar.',
    'tcls.clock': 'Bu ýerde ýazýan wagtlaryňyz şu enjamyň sagady boýunça.',
    'tcls.create': 'Synpy döretmek',
    'tcls.none': 'Entek synp ýok.',
    'tcls.members': 'Häzir synpda: {count}',
    'tcls.left': 'Çykyp gidenler: {count}',
    'tcls.toRoster': 'Synpyň işi nähili barýar',
    'tcls.open': 'Goşulmak üçin açmak',
    'tcls.close': 'Täze gatnaşyjylara ýapmak',
    'tcls.closeSure':
      'Bu synp täze gatnaşyjylara ýapylsynmy? Içindäkiler üçin ol dowam edýär we ony goşulmak üçin täzeden açyp bolmaýar.',
    'tcls.cancel': 'Synpy ýatyrmak',
    'tcls.cancelSure': 'Bu synp ýatyrylsynmy? Ýatyrylan synpy täzeden açyp bolmaýar.',
    'tcls.keep': 'Ýok, bolşy ýaly galsyn',
    'tcls.sizeSave': 'Orunlary üýtgetmek',
    'tcls.sizeHint':
      'Orunlar synpda eýýäm bar adamlaryň sanyndan pes bolup bilmeýär: san dogry çyksyn diýip hiç kim çykarylmaýar. Okuwçylara näçe ornuň eýelenendigi görkezilýär, orun galmadyk synp bolsa dolan diýip görkezilýär.',
    'tcls.windowSave': 'Senäni süýşürmek',
    'tcls.windowHint':
      'Ony gijräk etmek giç gelen adamyň girmegine ýol berýär. Ol synpyň gutarýan wagtyndan giç bolup bilmeýär.',
    'tcls.nMade': 'Synp döredildi we entek açyk däl. Adamlar goşulyp bilýän wagty ony açyň.',
    'tcls.nOpened': 'Synp goşulmak üçin açyk.',
    'tcls.nClosed': 'Synp täze gatnaşyjylara ýapyk.',
    'tcls.nCancelled': 'Synp ýatyryldy.',
    'tcls.nSize': 'Orunlar üýtgedildi.',
    'tcls.nWindow': 'Goşulmagyň ýapylýan güni süýşürildi.',
    'tcls.eOff':
      'Senesi bellenen synplar häzir bu saýtda öçürilen, şonuň üçin synp döredip hem, açyp hem bolmaýar. Hiç zat üýtgemedi.',
    'tcls.eVersion': 'Synp üçin işjeň kurs we onuň çap edilen wersiýasy gerek. Hiç zat üýtgemedi.',
    'tcls.eName': 'Synpa iň köp {max} nyşandan ybarat at beriň.',
    'tcls.eAbout': 'Ol baradaky sözleri iň köp {max} nyşanda saklaň.',
    'tcls.eStarts': 'Synpyň haçan başlanýandygyny saýlaň, häzirden soň bolsun.',
    'tcls.eEnds': 'Synp başlanyndan soň gutarmaly.',
    'tcls.ePlaces': 'Orunlar bitin san, bir ýa-da ondan köp. Çäk bolmasa, boş goýuň.',
    'tcls.eTooSmall':
      'Bu synpda eýýäm mundan köp adam bar, orunlar bolsa olaryň sanyndan pes bolup bilmeýär. Hiç zat üýtgemedi.',
    'tcls.eJoinBy': 'Goşulmak häzirden soň ýapylmaly we synpyň gutarýan wagtyndan giç bolmaly däl.',
    'tcls.eMoved':
      'Bu synp indi şu sahypanyň görkezişi ýaly däl. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tcls.eLate':
      'Bu synp häzirden öň başlanmalydy, şonuň üçin ony açyp bolmaýar. Täzesini dörediň.',
  },
  ta: {
    'tcls.lede':
      'தேதியிட்ட வகுப்பு இந்தப் பாடநெறியின் வெளியிடப்பட்ட ஒரு பதிப்பை, நீங்கள் தேர்ந்தெடுக்கும் நாளிலிருந்து, ஒன்றாகப் படிக்கிறது. ஒவ்வொரு வகுப்பிலும் எத்தனை பேர் உள்ளனர் என்பதை இந்தப் பக்கம் காட்டுகிறது, அவர்கள் யார் என்பதை அல்ல.',
    'tcls.unread':
      'இந்தப் பாடநெறியின் வகுப்புகளை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcls.countUnread': 'அதில் எத்தனை பேர் உள்ளனர் என்பதை இப்போது படிக்க முடியவில்லை.',
    'tcls.off':
      'தேதியிட்ட வகுப்புகள் இப்போது இந்தத் தளத்தில் அணைக்கப்பட்டுள்ளன. வகுப்பை உருவாக்கவோ சேர்வதற்குத் திறக்கவோ முடியாது, யாரும் எந்த வகுப்பிலும் சேர முடியாது. வகுப்பை இன்னும் மூடலாம் அல்லது ரத்து செய்யலாம், ஏற்கனவே வகுப்பில் உள்ளவர்கள் அதை இன்னும் பார்க்கலாம், அதிலிருந்து விலகலாம்.',
    'tcls.newTitle': 'வகுப்பை உருவாக்கு',
    'tcls.newLede':
      'வகுப்பில் சேர்வதைக் கற்பவரே, அல்லது குழந்தைக்காக அவரது பாதுகாவலரே, தேர்ந்தெடுக்கிறார். நீங்கள் யாரையும் வகுப்பில் சேர்க்க முடியாது.',
    'tcls.fVersion': 'வெளியிடப்பட்ட பதிப்பு',
    'tcls.noPublished':
      'வகுப்புக்கு வெளியிடப்பட்ட பதிப்பு தேவை, இந்தப் பாடநெறிக்கு இன்னும் எதுவும் இல்லை.',
    'tcls.fName': 'வகுப்பின் பெயர்',
    'tcls.fAbout': 'அதைப் பற்றிச் சில சொற்கள் (விருப்பத்தேர்வு)',
    'tcls.fStarts': 'தொடக்கம்',
    'tcls.fEnds': 'முடிவு',
    'tcls.fEndsHint': 'காலியாக விட்டால், வகுப்புக்கு முடிவுத் தேதி இல்லை.',
    'tcls.fPlaces': 'இடங்கள்',
    'tcls.fPlacesHint': 'காலியாக விட்டால், வரம்பு இல்லை.',
    'tcls.fJoinBy': 'சேர்வது மூடப்படும்',
    'tcls.fJoinByHint':
      'காலியாக விட்டால், வகுப்பு தொடங்கும்போது சேர்வது மூடப்படும். வகுப்பு மூடப்படும் வரை அல்லது ரத்து செய்யப்படும் வரை இதைப் பின்னர் நகர்த்தலாம்.',
    'tcls.clock': 'நீங்கள் இங்கே உள்ளிடும் நேரங்கள் இந்தச் சாதனத்தின் கடிகாரப்படி உள்ளன.',
    'tcls.create': 'இந்த வகுப்பை உருவாக்கு',
    'tcls.none': 'இன்னும் வகுப்புகள் இல்லை.',
    'tcls.members': 'இப்போது வகுப்பில்: {count}',
    'tcls.left': 'விலகியவர்கள்: {count}',
    'tcls.toRoster': 'வகுப்பு எப்படி நடக்கிறது',
    'tcls.open': 'சேர்வதற்குத் திற',
    'tcls.close': 'புதியவர்களுக்கு மூடு',
    'tcls.closeSure':
      'இந்த வகுப்பைப் புதியவர்களுக்கு மூடவா? அதில் உள்ளவர்களுக்கு அது தொடரும், சேர்வதற்கு அதை மீண்டும் திறக்க முடியாது.',
    'tcls.cancel': 'வகுப்பை ரத்து செய்',
    'tcls.cancelSure':
      'இந்த வகுப்பை ரத்து செய்யவா? ரத்து செய்யப்பட்ட வகுப்பை மீண்டும் திறக்க முடியாது.',
    'tcls.keep': 'வேண்டாம், அப்படியே இருக்கட்டும்',
    'tcls.sizeSave': 'இடங்களை மாற்று',
    'tcls.sizeHint':
      'இடங்கள் வகுப்பில் ஏற்கனவே உள்ளவர்களின் எண்ணிக்கைக்குக் கீழே செல்ல முடியாது: ஓர் எண் சரியாக வர வேண்டும் என்பதற்காக யாரும் வெளியேற்றப்படுவதில்லை. எத்தனை இடங்கள் நிரம்பியுள்ளன என்பது கற்பவர்களுக்குக் காட்டப்படும், இடம் மீதமில்லாத வகுப்பு நிரம்பியதாகக் காட்டப்படும்.',
    'tcls.windowSave': 'தேதியை நகர்த்து',
    'tcls.windowHint':
      'அதைப் பின்னுக்கு நகர்த்தினால் தாமதமாக வந்தவர் சேர முடியும். அது வகுப்பின் முடிவுக்குப் பிறகு இருக்க முடியாது.',
    'tcls.nMade':
      'வகுப்பு உருவாக்கப்பட்டது, இன்னும் திறக்கப்படவில்லை. மக்கள் சேரலாம் என்றபோது அதைத் திறங்கள்.',
    'tcls.nOpened': 'வகுப்பு சேர்வதற்குத் திறந்துள்ளது.',
    'tcls.nClosed': 'வகுப்பு புதியவர்களுக்கு மூடப்பட்டுள்ளது.',
    'tcls.nCancelled': 'வகுப்பு ரத்து செய்யப்பட்டது.',
    'tcls.nSize': 'இடங்கள் மாற்றப்பட்டன.',
    'tcls.nWindow': 'சேர்வது மூடப்படும் நாள் நகர்த்தப்பட்டது.',
    'tcls.eOff':
      'தேதியிட்ட வகுப்புகள் இப்போது இந்தத் தளத்தில் அணைக்கப்பட்டுள்ளன, எனவே வகுப்பை உருவாக்கவோ திறக்கவோ முடியாது. எதுவும் மாற்றப்படவில்லை.',
    'tcls.eVersion':
      'வகுப்புக்குச் செயலில் உள்ள பாடநெறியும் அதன் வெளியிடப்பட்ட பதிப்பும் தேவை. எதுவும் மாற்றப்படவில்லை.',
    'tcls.eName': 'வகுப்புக்கு ஒரு பெயர் கொடுங்கள், அதிகபட்சம் {max} எழுத்துகளில்.',
    'tcls.eAbout': 'அதைப் பற்றிய சொற்களை அதிகபட்சம் {max} எழுத்துகளுக்குள் வையுங்கள்.',
    'tcls.eStarts': 'வகுப்பு எப்போது தொடங்கும் என்பதைத் தேர்ந்தெடுங்கள், இப்போதைக்குப் பிறகு.',
    'tcls.eEnds': 'வகுப்பு தொடங்கிய பிறகே முடிய வேண்டும்.',
    'tcls.ePlaces':
      'இடங்கள் ஒரு முழு எண், ஒன்று அல்லது அதற்கு மேல். வரம்பு வேண்டாம் என்றால் காலியாக விடுங்கள்.',
    'tcls.eTooSmall':
      'இந்த வகுப்பில் ஏற்கனவே அதைவிட அதிகமானோர் உள்ளனர், இடங்கள் அவர்களின் எண்ணிக்கைக்குக் கீழே செல்ல முடியாது. எதுவும் மாற்றப்படவில்லை.',
    'tcls.eJoinBy':
      'சேர்வது இப்போதைக்குப் பிறகு மூடப்பட வேண்டும், வகுப்பின் முடிவுக்குப் பிந்தாமல்.',
    'tcls.eMoved':
      'இந்த வகுப்பு இனி இந்தப் பக்கம் காட்டியபடி இல்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tcls.eLate':
      'இந்த வகுப்பு இதற்கு முன்பே தொடங்கியிருக்க வேண்டும், எனவே அதைத் திறக்க முடியாது. புதிய ஒன்றை உருவாக்குங்கள்.',
  },
  ne: {
    'tcls.lede':
      'मिति तोकिएको कक्षाले यो कोर्सको एउटा प्रकाशित संस्करण सँगै पढ्छ, तपाईंले रोजेको दिनदेखि। यो पृष्ठले हरेक कक्षामा कति जना छन् भनेर देखाउँछ, उनीहरू को हुन् भनेर होइन।',
    'tcls.unread': 'यो कोर्सका कक्षाहरू अहिले पढ्न सकिएन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcls.countUnread': 'त्यसमा कति जना छन् भनेर अहिले पढ्न सकिएन।',
    'tcls.off':
      'मिति तोकिएका कक्षाहरू अहिले यो साइटमा बन्द गरिएका छन्। कक्षा बनाउन वा सामेल हुन खोल्न सकिँदैन, र कोही पनि कक्षामा सामेल हुन सक्दैन। कक्षा अझै बन्द वा रद्द गर्न सकिन्छ, र पहिल्यै कक्षामा भएकाहरूले त्यसलाई अझै देख्न र छोड्न सक्छन्।',
    'tcls.newTitle': 'कक्षा बनाउनुहोस्',
    'tcls.newLede':
      'कक्षामा सामेल हुने कुरा सिकारु आफैंले, वा बालबालिकाका लागि उनका संरक्षकले रोज्छन्। तपाईंले कसैलाई कक्षामा राख्न सक्नुहुन्न।',
    'tcls.fVersion': 'प्रकाशित संस्करण',
    'tcls.noPublished': 'कक्षालाई प्रकाशित संस्करण चाहिन्छ, र यो कोर्ससँग अझै छैन।',
    'tcls.fName': 'कक्षाको नाम',
    'tcls.fAbout': 'यसबारे केही शब्द (ऐच्छिक)',
    'tcls.fStarts': 'सुरु',
    'tcls.fEnds': 'अन्त्य',
    'tcls.fEndsHint': 'खाली छोडिएमा कक्षाको अन्त्य मिति हुँदैन।',
    'tcls.fPlaces': 'स्थान',
    'tcls.fPlacesHint': 'खाली छोडिएमा कुनै सीमा हुँदैन।',
    'tcls.fJoinBy': 'सामेल हुन बन्द हुने समय',
    'tcls.fJoinByHint':
      'खाली छोडिएमा कक्षा सुरु हुँदा सामेल हुन बन्द हुन्छ। कक्षा बन्द वा रद्द नभएसम्म यसलाई पछि सार्न सकिन्छ।',
    'tcls.clock': 'तपाईंले यहाँ लेख्ने समय यो उपकरणको घडीअनुसार हुन्।',
    'tcls.create': 'यो कक्षा बनाउनुहोस्',
    'tcls.none': 'अझै कुनै कक्षा छैन।',
    'tcls.members': 'अहिले कक्षामा: {count}',
    'tcls.left': 'छोडेका: {count}',
    'tcls.toRoster': 'कक्षा कसरी चलिरहेको छ',
    'tcls.open': 'सामेल हुन खोल्नुहोस्',
    'tcls.close': 'नयाँ सहभागीका लागि बन्द गर्नुहोस्',
    'tcls.closeSure':
      'यो कक्षा नयाँ सहभागीका लागि बन्द गर्ने? यसमा भएकाहरूका लागि यो चलिरहन्छ, र सामेल हुन यसलाई फेरि खोल्न सकिँदैन।',
    'tcls.cancel': 'कक्षा रद्द गर्नुहोस्',
    'tcls.cancelSure': 'यो कक्षा रद्द गर्ने? रद्द गरिएको कक्षा फेरि खोल्न सकिँदैन।',
    'tcls.keep': 'होइन, जस्तो छ त्यस्तै रहोस्',
    'tcls.sizeSave': 'स्थान फेर्नुहोस्',
    'tcls.sizeHint':
      'स्थान कक्षामा पहिल्यै भएका मानिसको सङ्ख्याभन्दा तल जान सक्दैन: एउटा सङ्ख्या मिलाउन कसैलाई निकालिँदैन। सिकारुहरूलाई कति स्थान भरिएका छन् भनेर देखाइन्छ, र स्थान नबचेको कक्षा भरिएको भनेर देखाइन्छ।',
    'tcls.windowSave': 'मिति सार्नुहोस्',
    'tcls.windowHint':
      'यसलाई पछि सार्दा ढिलो आएको व्यक्ति सामेल हुन पाउँछ। यो कक्षाको अन्त्यभन्दा पछि हुन सक्दैन।',
    'tcls.nMade': 'कक्षा बनेको छ र अझै खुलेको छैन। मानिसहरू सामेल हुन पाउने बेला यसलाई खोल्नुहोस्।',
    'tcls.nOpened': 'कक्षा सामेल हुन खुला छ।',
    'tcls.nClosed': 'कक्षा नयाँ सहभागीका लागि बन्द छ।',
    'tcls.nCancelled': 'कक्षा रद्द भयो।',
    'tcls.nSize': 'स्थान फेरियो।',
    'tcls.nWindow': 'सामेल हुन बन्द हुने दिन सारियो।',
    'tcls.eOff':
      'मिति तोकिएका कक्षाहरू अहिले यो साइटमा बन्द गरिएका छन्, त्यसैले कक्षा बनाउन वा खोल्न सकिँदैन। केही फेरिएन।',
    'tcls.eVersion': 'कक्षालाई सक्रिय कोर्स र त्यसको प्रकाशित संस्करण चाहिन्छ। केही फेरिएन।',
    'tcls.eName': 'कक्षालाई एउटा नाम दिनुहोस्, बढीमा {max} अक्षरमा।',
    'tcls.eAbout': 'यसबारेका शब्द बढीमा {max} अक्षरभित्र राख्नुहोस्।',
    'tcls.eStarts': 'कक्षा कहिले सुरु हुन्छ रोज्नुहोस्, अहिलेभन्दा पछि।',
    'tcls.eEnds': 'कक्षा सुरु भएपछि मात्र अन्त्य हुनुपर्छ।',
    'tcls.ePlaces': 'स्थान पूर्ण सङ्ख्या हो, एक वा बढी। सीमा नचाहिए खाली छोड्नुहोस्।',
    'tcls.eTooSmall':
      'यो कक्षामा पहिल्यै त्योभन्दा बढी मानिस छन्, र स्थान उनीहरूको सङ्ख्याभन्दा तल जान सक्दैन। केही फेरिएन।',
    'tcls.eJoinBy': 'सामेल हुन अहिलेभन्दा पछि बन्द हुनुपर्छ, र कक्षाको अन्त्यभन्दा ढिलो होइन।',
    'tcls.eMoved': 'यो कक्षा अब यो पृष्ठले देखाएजस्तो छैन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tcls.eLate':
      'यो कक्षा अहिलेभन्दा अघि नै सुरु हुनुपर्थ्यो, त्यसैले यसलाई खोल्न सकिँदैन। नयाँ बनाउनुहोस्।',
  },
};
