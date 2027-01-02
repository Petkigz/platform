import type { LocaleCode } from '../locales.ts';
import type { Messages } from './en.ts';

/**
 * The page of one class for the teacher who made it,
 * `/teach/[courseId]/cohorts/[cohortId]`: who is in the class, where each
 * of them stands in the version the class studies, and the door to the
 * file of that list.
 *
 * Written on 2026-11-30, in the same twenty-seven languages as the rest of
 * the teacher's side (`teach.ts`, `tcrs.ts`, `tcur.ts`, `tcls.ts`).
 * **Written by the people who built the site and read by no speaker.** The
 * page is mostly about children, and several sentences say what a teacher
 * can rely on: that the page shows names and lesson progress and not a
 * family, an account or contact details; that somebody who leaves the
 * class leaves the page; that a learner who took the course without a
 * class is not there; that a teacher cannot put anybody into a class; that
 * a copy of the list is recorded against the teacher's account and stays
 * wherever it was put; and that the file is in English. A wrong one of
 * those has a teacher believing a file is forgotten when it is recorded,
 * or looking here for a learner who was never going to be shown. Nothing
 * here enforces any of it: the database decides who is shown, whatever the
 * sentence says. `tros.what`, `tros.copy`, `tros.none`, `tros.off` and
 * `tros.sheetNote` are the ones a speaker should read first.
 *
 * Five sentences say where a learner stands (`tros.pNotEnrolled`,
 * `tros.pStalled`, `tros.pNotStarted`, `tros.pWorking`, `tros.pFinished`).
 * They are said of a person whose sex the page does not know, and in the
 * languages that mark it they were written in the form the rest of the
 * site uses for a learner; a speaker may well want another. They are not
 * the words an older part has for a lesson or an enrolment that is "not
 * started" or "finished", because those agree with a lesson, not a person.
 * For the same reason "last opened a lesson" (`tros.seen`) is this part's
 * own and not the sentence a device has for when it was last seen.
 *
 * None of the twenty-six sentences says in English what an older sentence
 * says. What already has a name is not named again: a class's four states,
 * its two dates and "no end date" are what a learner reads of the same
 * class (`course.cohort…`, `cparts.classNoEnd`); the version's number, the
 * course that could not be read and the way back are the teacher's course
 * page's (`tcrs.…`); the classes that could not be read and the page's
 * title are the list of classes' (`tcls.unread`, `tcls.toRoster`); an age
 * band is the family page's (`family.ages`, `family.bandAdult`); "{done}
 * of {total} lessons" and the four states of an enrolment worth saying are
 * the learner's own list's (`learn.lessonsDone`, `learn.status…`). The
 * other side of that: a hold put on one of those parts for a language
 * would leave those words English inside a page otherwise in that
 * language.
 *
 * The five sentences with a gap end with it in every language (a count, a
 * moment, a state), so that no language needs a number in the middle of a
 * clause whose grammar depends on it. A moment is drawn by the page on the
 * reader's own clock.
 *
 * Not here: the name of the class, of the course and of each learner, which
 * are as they were typed. Nothing the database says in its own words is
 * here either: a list that could not be read is one of `tros.off`,
 * `tros.notYours` and `tros.unread` or nothing. The file a teacher
 * downloads from the page is English, headings and all
 * (`lib/cohort-csv.ts`); the page says so beside the link.
 *
 * Made by `scripts/catalogue-part/gen.py` from
 * `scripts/catalogue-part/data/tros.txt`.
 */
export const TROS: Partial<Record<LocaleCode, Partial<Messages>>> = {
  ar: {
    'tros.lede': 'من في هذا الصف، وإلى أين وصل كل واحد منهم في الإصدار الذي يدرسه الصف.',
    'tros.off':
      'هذه القائمة متوقفة في هذا الموقع الآن، فلا يُعرض هنا أحد ممن في هذا الصف. التواريخ والحالة أعلاه تخص الصف نفسه ولا تتوقف على هذه القائمة.',
    'tros.unread': 'تعذّرت الآن قراءة من في هذا الصف. لم يتغيّر شيء. حمّل الصفحة من جديد.',
    'tros.notYours': 'لا يُعرض من في هذا الصف إلا للمعلّم الذي أنشأه.',
    'tros.none':
      'لا أحد في هذا الصف بعد. المتعلّم ينضم إليه بنفسه، أو يضم الوليّ طفله إليه. لا تستطيع أن تضع أحدًا فيه.',
    'tros.fewer': 'في هذا الصف ولا يُعرضون هنا: {count}',
    'tros.sIn': 'في الصف',
    'tros.sNudge': 'قد يحتاجون إلى تذكير',
    'tros.sAverage': 'متوسط الإنجاز',
    'tros.pFinished': 'أنهى الدروس',
    'tros.pWorking': 'يتقدّم في الدروس',
    'tros.pNotStarted': 'لم يبدأ بعد',
    'tros.sheet': 'نزّل هذه القائمة كجدول بيانات',
    'tros.sheetNote': 'السطور نفسها التي في هذه الصفحة ولا شيء غيرها. الملف بالإنجليزية.',
    'tros.joined': 'انضم: {date}',
    'tros.pNotEnrolled': 'غير مسجّل بعد',
    'tros.pStalled': 'أيام بلا نشاط: {count}',
    'tros.notInVersion': 'غير مسجّل في الإصدار الذي يدرسه هذا الصف',
    'tros.noLessons': 'ليس في هذا الإصدار دروس',
    'tros.open': 'دروس بُدئت ولم تكتمل: {count}',
    'tros.seen': 'آخر مرة فُتح فيها درس: {date}',
    'tros.neverSeen': 'لم يُفتح أي درس بعد',
    'tros.enrolment': 'التسجيل: {status}',
    'tros.what':
      'تعرض هذه الصفحة أسماء من في هذا الصف وتقدّمهم في الدروس، في الإصدار الذي يدرسه الصف، ما داموا فيه. لا تعرض أسرة المتعلّم ولا حسابه ولا بيانات الاتصال به. من يغادر الصف يغادر هذه الصفحة معه، والمتعلّم الذي أخذ الدورة بلا صف ليس هنا أصلًا.',
    'tros.copy':
      'النسخة التي خرجت من الموقع تبقى حيث وضعتها، فعامل الملف كما تعامل سجلًّا ورقيًّا للحضور. كل نسخة تُسجَّل على حسابك، مع التاريخ وعدد المتعلّمين الذين كانت تضمهم.',
    'tros.back': 'العودة إلى الصفوف',
  },
  ur: {
    'tros.lede': 'اس کلاس میں کون ہے، اور ہر ایک اُس نسخے میں کہاں تک پہنچا ہے جو کلاس پڑھتی ہے۔',
    'tros.off':
      'یہ فہرست اس سائٹ پر ابھی بند ہے، اس لیے اس کلاس کا کوئی فرد یہاں نہیں دکھایا جاتا۔ اوپر کی تاریخیں اور حالت کلاس کی اپنی ہیں اور اس فہرست پر منحصر نہیں۔',
    'tros.unread': 'اس کلاس کے لوگ ابھی پڑھے نہیں جا سکے۔ کچھ نہیں بدلا۔ صفحہ دوبارہ لوڈ کریں۔',
    'tros.notYours': 'اس کلاس میں کون ہے، یہ صرف اُس استاد کو دکھایا جاتا ہے جس نے یہ کلاس بنائی۔',
    'tros.none':
      'اس کلاس میں ابھی کوئی نہیں۔ سیکھنے والا خود اس میں شامل ہوتا ہے، یا سرپرست بچے کو شامل کرتا ہے۔ آپ کسی کو اس میں نہیں ڈال سکتے۔',
    'tros.fewer': 'اس کلاس کے وہ لوگ جو یہاں نہیں دکھائے گئے: {count}',
    'tros.sIn': 'کلاس میں',
    'tros.sNudge': 'یاد دہانی کی ضرورت ہو سکتی ہے',
    'tros.sAverage': 'اوسطاً مکمل',
    'tros.pFinished': 'مکمل کر لیا',
    'tros.pWorking': 'پڑھائی جاری ہے',
    'tros.pNotStarted': 'ابھی شروع نہیں کیا',
    'tros.sheet': 'یہ فہرست اسپریڈ شیٹ کے طور پر ڈاؤن لوڈ کریں',
    'tros.sheetNote': 'وہی سطریں جو اس صفحے پر ہیں، اور کچھ نہیں۔ فائل انگریزی میں ہے۔',
    'tros.joined': 'شامل ہوئے: {date}',
    'tros.pNotEnrolled': 'ابھی اندراج نہیں',
    'tros.pStalled': 'بغیر سرگرمی کے دن: {count}',
    'tros.notInVersion': 'اُس نسخے میں اندراج نہیں جو یہ کلاس پڑھتی ہے',
    'tros.noLessons': 'اس نسخے میں کوئی سبق نہیں',
    'tros.open': 'شروع کیے گئے اور نامکمل اسباق: {count}',
    'tros.seen': 'آخری بار سبق کھولا: {date}',
    'tros.neverSeen': 'ابھی کوئی سبق نہیں کھولا گیا',
    'tros.enrolment': 'اندراج: {status}',
    'tros.what':
      'یہ صفحہ اس کلاس کے لوگوں کے نام اور اسباق میں اُن کی پیش رفت دکھاتا ہے، اُس نسخے میں جو کلاس پڑھتی ہے، جب تک وہ کلاس میں ہیں۔ یہ سیکھنے والے کا خاندان، اکاؤنٹ یا رابطے کی تفصیلات نہیں دکھاتا۔ جو کلاس چھوڑتا ہے وہ اس کے ساتھ یہ صفحہ بھی چھوڑ دیتا ہے، اور جس سیکھنے والے نے کورس کلاس کے بغیر لیا وہ یہاں ہے ہی نہیں۔',
    'tros.copy':
      'جو نقل سائٹ سے باہر چلی گئی وہ وہیں رہتی ہے جہاں آپ نے اسے رکھا، اس لیے فائل کے ساتھ ویسا ہی برتاؤ کریں جیسا کاغذی حاضری رجسٹر کے ساتھ کرتے۔ ہر نقل آپ کے اکاؤنٹ کے نام درج ہوتی ہے، تاریخ اور اس میں موجود سیکھنے والوں کی تعداد کے ساتھ۔',
    'tros.back': 'کلاسوں پر واپس',
  },
  fa: {
    'tros.lede':
      'چه کسانی در این کلاس‌اند، و هر یک در نسخه‌ای که کلاس می‌خواند تا کجا پیش رفته است.',
    'tros.off':
      'این فهرست هم‌اکنون در این سایت خاموش است، پس هیچ‌کس از این کلاس اینجا نشان داده نمی‌شود. تاریخ‌ها و وضعیت بالا از آنِ خود کلاس‌اند و به این فهرست بستگی ندارند.',
    'tros.unread': 'افراد این کلاس اکنون خوانده نشدند. چیزی تغییر نکرد. صفحه را دوباره بار کنید.',
    'tros.notYours':
      'اینکه چه کسانی در این کلاس‌اند فقط به معلمی نشان داده می‌شود که آن را ساخته است.',
    'tros.none':
      'هنوز کسی در این کلاس نیست. یادگیرنده خودش به آن می‌پیوندد، یا سرپرست کودک را عضو آن می‌کند. شما نمی‌توانید کسی را در آن بگذارید.',
    'tros.fewer': 'افراد این کلاس که اینجا نشان داده نشده‌اند: {count}',
    'tros.sIn': 'در کلاس',
    'tros.sNudge': 'شاید یادآوری بخواهند',
    'tros.sAverage': 'میانگین تکمیل',
    'tros.pFinished': 'تمام کرده است',
    'tros.pWorking': 'در حال پیشروی',
    'tros.pNotStarted': 'هنوز شروع نکرده است',
    'tros.sheet': 'بارگیری این فهرست به‌صورت صفحه‌گسترده',
    'tros.sheetNote': 'همان سطرهای این صفحه و نه چیزی بیشتر. پرونده به انگلیسی است.',
    'tros.joined': 'پیوستن: {date}',
    'tros.pNotEnrolled': 'هنوز ثبت‌نام نکرده است',
    'tros.pStalled': 'روزهای بدون فعالیت: {count}',
    'tros.notInVersion': 'در نسخه‌ای که این کلاس می‌خواند ثبت‌نام نکرده است',
    'tros.noLessons': 'این نسخه هیچ درسی ندارد',
    'tros.open': 'درس‌های آغازشده و تمام‌نشده: {count}',
    'tros.seen': 'آخرین باری که درسی باز شد: {date}',
    'tros.neverSeen': 'هنوز هیچ درسی باز نشده است',
    'tros.enrolment': 'ثبت‌نام: {status}',
    'tros.what':
      'این صفحه نام افراد این کلاس و پیشرفتشان در درس‌ها را نشان می‌دهد، در نسخه‌ای که کلاس می‌خواند و تا وقتی در کلاس‌اند. خانواده، حساب یا اطلاعات تماس یادگیرنده را نشان نمی‌دهد. کسی که کلاس را ترک کند همراه آن از این صفحه هم می‌رود، و یادگیرنده‌ای که دوره را بدون کلاس گذرانده اصلاً اینجا نیست.',
    'tros.copy':
      'رونوشتی که از سایت بیرون رفته همان‌جا می‌ماند که شما گذاشته‌اید، پس با پرونده همان‌گونه رفتار کنید که با دفتر حضور و غیاب کاغذی. هر رونوشت به نام حساب شما ثبت می‌شود، با تاریخ و شمار یادگیرندگانی که در آن بودند.',
    'tros.back': 'بازگشت به کلاس‌ها',
  },
  'fa-af': {
    'tros.lede':
      'کی‌ها در این صنف هستند، و هر کدام در نسخه‌ای که صنف می‌خواند تا کجا پیش رفته است.',
    'tros.off':
      'این فهرست همین حالا در این سایت خاموش است، پس هیچ‌کس از این صنف اینجا نشان داده نمی‌شود. تاریخ‌ها و وضعیت بالا از خود صنف است و به این فهرست وابسته نیست.',
    'tros.unread': 'افراد این صنف حالا خوانده نشدند. چیزی تغییر نکرد. صفحه را دوباره باز کنید.',
    'tros.notYours':
      'اینکه کی‌ها در این صنف هستند تنها به آموزگاری نشان داده می‌شود که آن را ساخته است.',
    'tros.none':
      'هنوز کسی در این صنف نیست. شاگرد خودش به آن می‌پیوندد، یا سرپرست طفل را شامل آن می‌سازد. شما کسی را در آن گذاشته نمی‌توانید.',
    'tros.fewer': 'افراد این صنف که اینجا نشان داده نشده‌اند: {count}',
    'tros.sIn': 'در صنف',
    'tros.sNudge': 'شاید به یادآوری ضرورت داشته باشند',
    'tros.sAverage': 'اوسط تکمیل',
    'tros.pFinished': 'خلاص کرده است',
    'tros.pWorking': 'در حال پیشرفت',
    'tros.pNotStarted': 'هنوز شروع نکرده است',
    'tros.sheet': 'داونلود این فهرست به شکل صفحهٔ جدولی',
    'tros.sheetNote': 'همان سطرهای این صفحه و نه چیزی بیشتر. فایل به انگلیسی است.',
    'tros.joined': 'پیوستن: {date}',
    'tros.pNotEnrolled': 'هنوز ثبت‌نام نکرده است',
    'tros.pStalled': 'روزهای بدون فعالیت: {count}',
    'tros.notInVersion': 'در نسخه‌ای که این صنف می‌خواند ثبت‌نام نکرده است',
    'tros.noLessons': 'این نسخه هیچ درسی ندارد',
    'tros.open': 'درس‌های شروع‌شده و خلاص‌نشده: {count}',
    'tros.seen': 'آخرین باری که درسی باز شد: {date}',
    'tros.neverSeen': 'هنوز هیچ درسی باز نشده است',
    'tros.enrolment': 'ثبت‌نام: {status}',
    'tros.what':
      'این صفحه نام افراد این صنف و پیشرفت‌شان در درس‌ها را نشان می‌دهد، در نسخه‌ای که صنف می‌خواند و تا وقتی که در صنف هستند. فامیل، حساب یا معلومات تماس شاگرد را نشان نمی‌دهد. کسی که صنف را ترک کند همراه آن از این صفحه هم می‌رود، و شاگردی که کورس را بدون صنف خوانده اصلاً اینجا نیست.',
    'tros.copy':
      'کاپی‌ای که از سایت بیرون رفته همان‌جا می‌ماند که شما گذاشته‌اید، پس با فایل همان‌طور رفتار کنید که با کتاب حاضری کاغذی. هر کاپی به نام حساب شما ثبت می‌شود، با تاریخ و شمار شاگردانی که در آن بودند.',
    'tros.back': 'برگشت به صنف‌ها',
  },
  tr: {
    'tros.lede': 'Bu sınıfta kimler var ve her biri sınıfın çalıştığı sürümde nereye kadar geldi.',
    'tros.off':
      'Bu liste şu anda bu sitede kapalı, bu yüzden bu sınıftaki kimse burada gösterilmiyor. Yukarıdaki tarihler ve durum sınıfın kendisine aittir ve bu listeye bağlı değildir.',
    'tros.unread':
      'Bu sınıftaki kişiler şu anda okunamadı. Hiçbir şey değişmedi. Sayfayı yeniden yükleyin.',
    'tros.notYours': 'Bu sınıfta kimlerin olduğu yalnızca sınıfı oluşturan öğretmene gösterilir.',
    'tros.none':
      'Bu sınıfta henüz kimse yok. Öğrenci sınıfa kendisi katılır, çocuğu ise velisi katar. Kimseyi bu sınıfa siz koyamazsınız.',
    'tros.fewer': 'Bu sınıfta olup burada gösterilmeyenler: {count}',
    'tros.sIn': 'Sınıfta',
    'tros.sNudge': 'Hatırlatma gerekebilir',
    'tros.sAverage': 'Ortalama tamamlama',
    'tros.pFinished': 'Bitirdi',
    'tros.pWorking': 'Üzerinde çalışıyor',
    'tros.pNotStarted': 'Başlamadı',
    'tros.sheet': 'Bu listeyi elektronik tablo olarak indir',
    'tros.sheetNote': 'Bu sayfadaki satırların aynısı, fazlası değil. Dosya İngilizcedir.',
    'tros.joined': 'Katıldı: {date}',
    'tros.pNotEnrolled': 'Henüz kayıtlı değil',
    'tros.pStalled': 'Etkinlik olmayan gün sayısı: {count}',
    'tros.notInVersion': 'Bu sınıfın çalıştığı sürüme kayıtlı değil',
    'tros.noLessons': 'Bu sürümde ders yok',
    'tros.open': 'Başlanıp bitirilmeyen dersler: {count}',
    'tros.seen': 'Son ders açma zamanı: {date}',
    'tros.neverSeen': 'Henüz hiçbir ders açılmadı',
    'tros.enrolment': 'Kayıt: {status}',
    'tros.what':
      'Bu sayfa, bu sınıftaki kişilerin adlarını ve sınıfın çalıştığı sürümdeki ders ilerlemelerini, sınıfta oldukları sürece gösterir. Öğrencinin ailesini, hesabını veya iletişim bilgilerini göstermez. Sınıftan ayrılan kişi bu sayfadan da ayrılır; kursu sınıf olmadan alan bir öğrenci ise burada hiç yer almaz.',
    'tros.copy':
      'Siteden çıkan bir kopya onu koyduğunuz yerde kalır; bu yüzden dosyaya kâğıt bir yoklama defterine davrandığınız gibi davranın. Her kopya, tarihi ve içerdiği öğrenci sayısıyla birlikte hesabınıza kaydedilir.',
    'tros.back': 'Sınıflara dön',
  },
  id: {
    'tros.lede':
      'Siapa saja yang ada di kelas ini, dan sejauh mana masing-masing sudah sampai pada versi yang dipelajari kelas ini.',
    'tros.off':
      'Daftar ini sedang dimatikan di situs ini, jadi tidak seorang pun di kelas ini ditampilkan di sini. Tanggal dan status di atas adalah milik kelas itu sendiri dan tidak bergantung pada daftar ini.',
    'tros.unread':
      'Orang-orang di kelas ini belum dapat dibaca saat ini. Tidak ada yang berubah. Muat ulang halaman ini.',
    'tros.notYours':
      'Siapa yang ada di kelas ini hanya ditampilkan kepada pengajar yang membuatnya.',
    'tros.none':
      'Belum ada siapa pun di kelas ini. Pelajar bergabung sendiri, atau wali menggabungkan seorang anak. Anda tidak dapat memasukkan siapa pun ke dalamnya.',
    'tros.fewer': 'Orang di kelas ini yang tidak ditampilkan di sini: {count}',
    'tros.sIn': 'Di kelas',
    'tros.sNudge': 'Mungkin perlu diingatkan',
    'tros.sAverage': 'Rata-rata selesai',
    'tros.pFinished': 'Sudah selesai',
    'tros.pWorking': 'Sedang mengerjakan',
    'tros.pNotStarted': 'Belum mulai',
    'tros.sheet': 'Unduh daftar ini sebagai lembar kerja',
    'tros.sheetNote':
      'Baris yang sama dengan di halaman ini dan tidak lebih. Berkasnya berbahasa Inggris.',
    'tros.joined': 'Bergabung: {date}',
    'tros.pNotEnrolled': 'Belum terdaftar',
    'tros.pStalled': 'Hari tanpa aktivitas: {count}',
    'tros.notInVersion': 'Tidak terdaftar pada versi yang dipelajari kelas ini',
    'tros.noLessons': 'Versi ini tidak memiliki pelajaran',
    'tros.open': 'Pelajaran yang dimulai dan belum selesai: {count}',
    'tros.seen': 'Terakhir membuka pelajaran: {date}',
    'tros.neverSeen': 'Belum ada pelajaran yang dibuka',
    'tros.enrolment': 'Pendaftaran: {status}',
    'tros.what':
      'Halaman ini menampilkan nama dan kemajuan pelajaran orang-orang di kelas ini, pada versi yang dipelajari kelas ini, selama mereka berada di dalamnya. Halaman ini tidak menampilkan keluarga, akun, atau data kontak seorang pelajar. Orang yang keluar dari kelas juga keluar dari halaman ini, dan pelajar yang mengikuti kursus tanpa kelas sama sekali tidak ada di sini.',
    'tros.copy':
      'Salinan yang sudah keluar dari situs tetap berada di tempat Anda menaruhnya, jadi perlakukan berkas itu seperti buku daftar hadir dari kertas. Setiap salinan dicatat pada akun Anda, beserta tanggal dan jumlah pelajar yang dimuatnya.',
    'tros.back': 'Kembali ke kelas-kelas',
  },
  ms: {
    'tros.lede':
      'Siapa yang berada dalam kelas ini, dan sejauh mana setiap seorang telah sampai dalam versi yang dipelajari oleh kelas ini.',
    'tros.off':
      'Senarai ini dimatikan di laman ini buat masa ini, jadi tiada sesiapa dalam kelas ini ditunjukkan di sini. Tarikh dan status di atas ialah milik kelas itu sendiri dan tidak bergantung pada senarai ini.',
    'tros.unread':
      'Orang dalam kelas ini tidak dapat dibaca sekarang. Tiada apa-apa yang berubah. Muatkan halaman ini semula.',
    'tros.notYours':
      'Siapa yang berada dalam kelas ini hanya ditunjukkan kepada guru yang membuatnya.',
    'tros.none':
      'Belum ada sesiapa dalam kelas ini. Pelajar menyertainya sendiri, atau penjaga memasukkan seorang kanak-kanak. Anda tidak boleh memasukkan sesiapa ke dalamnya.',
    'tros.fewer': 'Orang dalam kelas ini yang tidak ditunjukkan di sini: {count}',
    'tros.sIn': 'Dalam kelas',
    'tros.sNudge': 'Mungkin perlu peringatan',
    'tros.sAverage': 'Purata siap',
    'tros.pFinished': 'Sudah tamat',
    'tros.pWorking': 'Sedang mengikutinya',
    'tros.pNotStarted': 'Belum bermula',
    'tros.sheet': 'Muat turun senarai ini sebagai hamparan',
    'tros.sheetNote':
      'Baris yang sama seperti di halaman ini dan tidak lebih. Fail ini dalam bahasa Inggeris.',
    'tros.joined': 'Menyertai: {date}',
    'tros.pNotEnrolled': 'Belum mendaftar',
    'tros.pStalled': 'Hari tanpa aktiviti: {count}',
    'tros.notInVersion': 'Tidak mendaftar dalam versi yang dipelajari oleh kelas ini',
    'tros.noLessons': 'Versi ini tiada pelajaran',
    'tros.open': 'Pelajaran yang dimulakan dan belum selesai: {count}',
    'tros.seen': 'Kali terakhir membuka pelajaran: {date}',
    'tros.neverSeen': 'Tiada pelajaran dibuka lagi',
    'tros.enrolment': 'Pendaftaran: {status}',
    'tros.what':
      'Halaman ini menunjukkan nama dan kemajuan pelajaran orang dalam kelas ini, dalam versi yang dipelajari oleh kelas ini, selagi mereka berada di dalamnya. Halaman ini tidak menunjukkan keluarga, akaun atau butiran hubungan seseorang pelajar. Sesiapa yang keluar daripada kelas turut keluar daripada halaman ini, dan pelajar yang mengikuti kursus tanpa kelas tidak ada di sini sama sekali.',
    'tros.copy':
      'Salinan yang telah keluar dari laman ini kekal di tempat anda meletakkannya, jadi layani fail itu seperti buku daftar kertas. Setiap salinan direkodkan pada akaun anda, bersama tarikh dan bilangan pelajar yang terkandung di dalamnya.',
    'tros.back': 'Kembali ke senarai kelas',
  },
  bn: {
    'tros.lede': 'এই ক্লাসে কারা আছে, আর ক্লাস যে সংস্করণ পড়ে তাতে প্রত্যেকে কত দূর এগিয়েছে।',
    'tros.off':
      'এই তালিকা এখন এই সাইটে বন্ধ আছে, তাই এই ক্লাসের কাউকে এখানে দেখানো হচ্ছে না। ওপরের তারিখ ও অবস্থা ক্লাসের নিজের, এই তালিকার ওপর নির্ভর করে না।',
    'tros.unread': 'এই ক্লাসের লোকদের এখন পড়া যায়নি। কিছুই বদলায়নি। পাতাটি আবার লোড করুন।',
    'tros.notYours': 'এই ক্লাসে কারা আছে তা কেবল সেই শিক্ষককে দেখানো হয় যিনি ক্লাসটি তৈরি করেছেন।',
    'tros.none':
      'এই ক্লাসে এখনো কেউ নেই। শিক্ষার্থী নিজে এতে যোগ দেয়, অথবা অভিভাবক শিশুকে যোগ করান। আপনি কাউকে এতে রাখতে পারেন না।',
    'tros.fewer': 'এই ক্লাসের যাদের এখানে দেখানো হয়নি: {count}',
    'tros.sIn': 'ক্লাসে আছে',
    'tros.sNudge': 'মনে করিয়ে দেওয়া লাগতে পারে',
    'tros.sAverage': 'গড়ে সম্পন্ন',
    'tros.pFinished': 'শেষ করেছে',
    'tros.pWorking': 'পড়া চলছে',
    'tros.pNotStarted': 'শুরু করেনি',
    'tros.sheet': 'এই তালিকা স্প্রেডশিট হিসেবে ডাউনলোড করুন',
    'tros.sheetNote': 'এই পাতার সারিগুলোই, তার বেশি কিছু নয়। ফাইলটি ইংরেজিতে।',
    'tros.joined': 'যোগ দিয়েছে: {date}',
    'tros.pNotEnrolled': 'এখনো ভর্তি হয়নি',
    'tros.pStalled': 'কোনো কার্যকলাপ ছাড়া দিন: {count}',
    'tros.notInVersion': 'এই ক্লাস যে সংস্করণ পড়ে তাতে ভর্তি নয়',
    'tros.noLessons': 'এই সংস্করণে কোনো পাঠ নেই',
    'tros.open': 'শুরু করা কিন্তু শেষ না হওয়া পাঠ: {count}',
    'tros.seen': 'শেষবার পাঠ খুলেছে: {date}',
    'tros.neverSeen': 'এখনো কোনো পাঠ খোলা হয়নি',
    'tros.enrolment': 'ভর্তি: {status}',
    'tros.what':
      'এই পাতা এই ক্লাসের লোকদের নাম ও পাঠের অগ্রগতি দেখায়, ক্লাস যে সংস্করণ পড়ে তাতে, যত দিন তারা ক্লাসে আছে। এটি শিক্ষার্থীর পরিবার, অ্যাকাউন্ট বা যোগাযোগের তথ্য দেখায় না। কেউ ক্লাস ছেড়ে গেলে এই পাতা থেকেও চলে যায়, আর যে শিক্ষার্থী ক্লাস ছাড়া কোর্সটি করেছে সে এখানে একেবারেই নেই।',
    'tros.copy':
      'যে কপি সাইট ছেড়ে গেছে তা আপনি যেখানে রেখেছেন সেখানেই থাকে, তাই ফাইলটিকে কাগজের হাজিরা খাতার মতোই যত্নে রাখুন। প্রতিটি কপি আপনার অ্যাকাউন্টের নামে নথিভুক্ত হয়, তারিখ ও তাতে কতজন শিক্ষার্থী ছিল তা-সহ।',
    'tros.back': 'ক্লাসগুলোতে ফিরে যান',
  },
  hi: {
    'tros.lede':
      'इस कक्षा में कौन है, और कक्षा जो संस्करण पढ़ती है उसमें हर कोई कहाँ तक पहुँचा है।',
    'tros.off':
      'यह सूची इस साइट पर अभी बंद है, इसलिए इस कक्षा का कोई भी व्यक्ति यहाँ नहीं दिखाया जाता। ऊपर की तारीख़ें और स्थिति कक्षा की अपनी हैं और इस सूची पर निर्भर नहीं।',
    'tros.unread': 'इस कक्षा के लोग अभी पढ़े नहीं जा सके। कुछ नहीं बदला। पृष्ठ फिर से लोड करें।',
    'tros.notYours':
      'इस कक्षा में कौन है, यह केवल उस शिक्षक को दिखाया जाता है जिसने यह कक्षा बनाई।',
    'tros.none':
      'इस कक्षा में अभी कोई नहीं है। शिक्षार्थी ख़ुद इसमें शामिल होता है, या अभिभावक बच्चे को शामिल करता है। आप किसी को इसमें नहीं डाल सकते।',
    'tros.fewer': 'इस कक्षा के वे लोग जो यहाँ नहीं दिखाए गए: {count}',
    'tros.sIn': 'कक्षा में',
    'tros.sNudge': 'याद दिलाने की ज़रूरत हो सकती है',
    'tros.sAverage': 'औसतन पूरा',
    'tros.pFinished': 'पूरा कर लिया',
    'tros.pWorking': 'पढ़ाई जारी है',
    'tros.pNotStarted': 'अभी शुरू नहीं किया',
    'tros.sheet': 'यह सूची स्प्रेडशीट के रूप में डाउनलोड करें',
    'tros.sheetNote': 'वही पंक्तियाँ जो इस पृष्ठ पर हैं, और कुछ नहीं। फ़ाइल अंग्रेज़ी में है।',
    'tros.joined': 'शामिल हुए: {date}',
    'tros.pNotEnrolled': 'अभी नामांकन नहीं',
    'tros.pStalled': 'बिना गतिविधि के दिन: {count}',
    'tros.notInVersion': 'उस संस्करण में नामांकन नहीं जो यह कक्षा पढ़ती है',
    'tros.noLessons': 'इस संस्करण में कोई पाठ नहीं',
    'tros.open': 'शुरू किए गए और अधूरे पाठ: {count}',
    'tros.seen': 'आख़िरी बार पाठ खोला: {date}',
    'tros.neverSeen': 'अभी कोई पाठ नहीं खोला गया',
    'tros.enrolment': 'नामांकन: {status}',
    'tros.what':
      'यह पृष्ठ इस कक्षा के लोगों के नाम और पाठों में उनकी प्रगति दिखाता है, उस संस्करण में जो कक्षा पढ़ती है, जब तक वे कक्षा में हैं। यह शिक्षार्थी का परिवार, खाता या संपर्क विवरण नहीं दिखाता। जो कक्षा छोड़ता है वह इसके साथ यह पृष्ठ भी छोड़ देता है, और जिस शिक्षार्थी ने कोर्स बिना कक्षा के किया वह यहाँ है ही नहीं।',
    'tros.copy':
      'जो प्रति साइट से बाहर चली गई वह वहीं रहती है जहाँ आपने उसे रखा, इसलिए फ़ाइल के साथ वैसा ही बरताव करें जैसा काग़ज़ के हाज़िरी रजिस्टर के साथ करते। हर प्रति आपके खाते के नाम दर्ज होती है, तारीख़ और उसमें मौजूद शिक्षार्थियों की संख्या के साथ।',
    'tros.back': 'कक्षाओं पर वापस',
  },
  fr: {
    'tros.lede':
      'Qui est dans cette classe, et jusqu’où chacun est arrivé dans la version que la classe étudie.',
    'tros.off':
      'Cette liste est désactivée sur ce site en ce moment, donc personne de cette classe n’est affiché ici. Les dates et l’état ci-dessus appartiennent à la classe et ne dépendent pas de cette liste.',
    'tros.unread':
      'Les personnes de cette classe n’ont pas pu être lues pour l’instant. Rien n’a été modifié. Rechargez la page.',
    'tros.notYours': 'Seul l’enseignant qui a créé cette classe voit qui s’y trouve.',
    'tros.none':
      'Personne n’est encore dans cette classe. Un apprenant la rejoint lui-même, ou un tuteur y inscrit un enfant. Vous ne pouvez y placer personne.',
    'tros.fewer': 'Personnes de cette classe qui ne sont pas affichées ici : {count}',
    'tros.sIn': 'Dans la classe',
    'tros.sNudge': 'Un rappel peut être utile',
    'tros.sAverage': 'Achevé en moyenne',
    'tros.pFinished': 'A terminé',
    'tros.pWorking': 'En train d’avancer',
    'tros.pNotStarted': 'N’a pas commencé',
    'tros.sheet': 'Télécharger cette liste sous forme de tableur',
    'tros.sheetNote':
      'Les mêmes lignes que sur cette page et rien de plus. Le fichier est en anglais.',
    'tros.joined': 'A rejoint la classe : {date}',
    'tros.pNotEnrolled': 'Pas encore inscrit',
    'tros.pStalled': 'Jours sans activité : {count}',
    'tros.notInVersion': 'Non inscrit à la version que cette classe étudie',
    'tros.noLessons': 'Cette version n’a aucune leçon',
    'tros.open': 'Leçons commencées et non terminées : {count}',
    'tros.seen': 'Dernière ouverture d’une leçon : {date}',
    'tros.neverSeen': 'Aucune leçon ouverte pour l’instant',
    'tros.enrolment': 'Inscription : {status}',
    'tros.what':
      'Cette page montre les noms et la progression dans les leçons des personnes de cette classe, dans la version que la classe étudie, tant qu’elles y sont. Elle ne montre ni la famille, ni le compte, ni les coordonnées d’un apprenant. Quelqu’un qui quitte la classe quitte cette page avec elle, et un apprenant qui a suivi le cours sans classe n’est pas ici du tout.',
    'tros.copy':
      'Une copie qui a quitté le site reste là où vous l’avez mise ; traitez donc le fichier comme vous traiteriez un registre papier. Chaque copie est enregistrée sur votre compte, avec la date et le nombre d’apprenants qu’elle contenait.',
    'tros.back': 'Retour aux classes',
  },
  es: {
    'tros.lede':
      'Quién está en esta clase y hasta dónde ha llegado cada uno en la versión que la clase estudia.',
    'tros.off':
      'Esta lista está desactivada en este sitio ahora mismo, así que aquí no se muestra a nadie de esta clase. Las fechas y el estado de arriba son de la propia clase y no dependen de esta lista.',
    'tros.unread':
      'Las personas de esta clase no se han podido leer ahora. No se cambió nada. Vuelva a cargar la página.',
    'tros.notYours': 'Solo al docente que creó esta clase se le muestra quién está en ella.',
    'tros.none':
      'Todavía no hay nadie en esta clase. El alumno se une por sí mismo, o un tutor une a un niño. Usted no puede meter a nadie en ella.',
    'tros.fewer': 'Personas de esta clase que no se muestran aquí: {count}',
    'tros.sIn': 'En la clase',
    'tros.sNudge': 'Quizá necesiten un recordatorio',
    'tros.sAverage': 'Completado de media',
    'tros.pFinished': 'Ha terminado',
    'tros.pWorking': 'Va avanzando',
    'tros.pNotStarted': 'No ha empezado',
    'tros.sheet': 'Descargar esta lista como hoja de cálculo',
    'tros.sheetNote': 'Las mismas filas que en esta página y nada más. El archivo está en inglés.',
    'tros.joined': 'Se unió: {date}',
    'tros.pNotEnrolled': 'Aún sin inscribirse',
    'tros.pStalled': 'Días sin actividad: {count}',
    'tros.notInVersion': 'Sin inscripción en la versión que esta clase estudia',
    'tros.noLessons': 'Esta versión no tiene lecciones',
    'tros.open': 'Lecciones empezadas y sin terminar: {count}',
    'tros.seen': 'Última vez que abrió una lección: {date}',
    'tros.neverSeen': 'Aún no se ha abierto ninguna lección',
    'tros.enrolment': 'Inscripción: {status}',
    'tros.what':
      'Esta página muestra los nombres y el progreso en las lecciones de las personas de esta clase, en la versión que la clase estudia, mientras estén en ella. No muestra la familia, la cuenta ni los datos de contacto de un alumno. Quien deja la clase deja con ella esta página, y un alumno que hizo el curso sin clase no está aquí en absoluto.',
    'tros.copy':
      'Una copia que ha salido del sitio se queda donde usted la ponga, así que trate el archivo como trataría un registro en papel. Cada copia queda registrada en su cuenta, con la fecha y cuántos alumnos contenía.',
    'tros.back': 'Volver a las clases',
  },
  pt: {
    'tros.lede': 'Quem está nesta turma e até onde cada um chegou na versão que a turma estuda.',
    'tros.off':
      'Esta lista está desligada neste site neste momento, por isso ninguém desta turma é mostrado aqui. As datas e o estado acima pertencem à própria turma e não dependem desta lista.',
    'tros.unread':
      'Não foi possível ler as pessoas desta turma agora. Nada foi alterado. Volte a carregar a página.',
    'tros.notYours': 'Só o professor que criou esta turma vê quem está nela.',
    'tros.none':
      'Ainda não há ninguém nesta turma. O aluno entra por si próprio, ou um tutor inscreve uma criança. Não pode colocar ninguém nela.',
    'tros.fewer': 'Pessoas desta turma que não são mostradas aqui: {count}',
    'tros.sIn': 'Na turma',
    'tros.sNudge': 'Podem precisar de um lembrete',
    'tros.sAverage': 'Concluído em média',
    'tros.pFinished': 'Já terminou',
    'tros.pWorking': 'Está a avançar',
    'tros.pNotStarted': 'Ainda não começou',
    'tros.sheet': 'Descarregar esta lista como folha de cálculo',
    'tros.sheetNote': 'As mesmas linhas desta página e nada mais. O ficheiro está em inglês.',
    'tros.joined': 'Entrou: {date}',
    'tros.pNotEnrolled': 'Ainda sem inscrição',
    'tros.pStalled': 'Dias sem atividade: {count}',
    'tros.notInVersion': 'Sem inscrição na versão que esta turma estuda',
    'tros.noLessons': 'Esta versão não tem aulas',
    'tros.open': 'Aulas começadas e não terminadas: {count}',
    'tros.seen': 'Última vez que abriu uma aula: {date}',
    'tros.neverSeen': 'Ainda nenhuma aula aberta',
    'tros.enrolment': 'Inscrição: {status}',
    'tros.what':
      'Esta página mostra os nomes e o progresso nas aulas das pessoas desta turma, na versão que a turma estuda, enquanto estiverem nela. Não mostra a família, a conta nem os contactos de um aluno. Quem sai da turma sai também desta página, e um aluno que fez o curso sem turma não está aqui de todo.',
    'tros.copy':
      'Uma cópia que saiu do site fica onde a puser, por isso trate o ficheiro como trataria um registo em papel. Cada cópia fica registada na sua conta, com a data e quantos alunos continha.',
    'tros.back': 'Voltar às turmas',
  },
  sw: {
    'tros.lede':
      'Nani yumo katika darasa hili, na kila mmoja amefika wapi katika toleo ambalo darasa linasoma.',
    'tros.off':
      'Orodha hii imezimwa kwenye tovuti hii kwa sasa, kwa hiyo hakuna aliye katika darasa hili anayeonyeshwa hapa. Tarehe na hali zilizo hapo juu ni za darasa lenyewe na hazitegemei orodha hii.',
    'tros.unread':
      'Watu walio katika darasa hili hawakuweza kusomwa sasa hivi. Hakuna kilichobadilishwa. Pakia ukurasa upya.',
    'tros.notYours': 'Ni mwalimu aliyeunda darasa hili pekee anayeonyeshwa walio ndani yake.',
    'tros.none':
      'Bado hakuna mtu katika darasa hili. Mwanafunzi hujiunga mwenyewe, au mlezi humwunga mtoto. Huwezi kumweka mtu yeyote ndani yake.',
    'tros.fewer': 'Walio katika darasa hili ambao hawaonyeshwi hapa: {count}',
    'tros.sIn': 'Darasani',
    'tros.sNudge': 'Huenda wakahitaji kukumbushwa',
    'tros.sAverage': 'Wastani wa kukamilisha',
    'tros.pFinished': 'Amemaliza',
    'tros.pWorking': 'Anaendelea nalo',
    'tros.pNotStarted': 'Hajaanza',
    'tros.sheet': 'Pakua orodha hii kama lahajedwali',
    'tros.sheetNote':
      'Mistari ileile iliyo kwenye ukurasa huu na si zaidi. Faili iko kwa Kiingereza.',
    'tros.joined': 'Alijiunga: {date}',
    'tros.pNotEnrolled': 'Bado hajasajiliwa',
    'tros.pStalled': 'Siku bila shughuli: {count}',
    'tros.notInVersion': 'Hajasajiliwa kwenye toleo ambalo darasa hili linasoma',
    'tros.noLessons': 'Toleo hili halina vipindi',
    'tros.open': 'Vipindi vilivyoanzwa na havijamalizika: {count}',
    'tros.seen': 'Mara ya mwisho kufungua kipindi: {date}',
    'tros.neverSeen': 'Bado hakuna kipindi kilichofunguliwa',
    'tros.enrolment': 'Uandikishaji: {status}',
    'tros.what':
      'Ukurasa huu unaonyesha majina na maendeleo ya vipindi ya watu walio katika darasa hili, katika toleo ambalo darasa linasoma, muda wote wanapokuwa ndani yake. Hauonyeshi familia, akaunti wala mawasiliano ya mwanafunzi. Anayeondoka darasani huondoka pia kwenye ukurasa huu, na mwanafunzi aliyesoma kozi bila darasa hayupo hapa kabisa.',
    'tros.copy':
      'Nakala iliyotoka kwenye tovuti hubaki pale ulipoiweka, kwa hiyo itunze faili kama ambavyo ungetunza rejista ya karatasi. Kila nakala hurekodiwa kwenye akaunti yako, pamoja na tarehe na idadi ya wanafunzi iliyokuwa nayo.',
    'tros.back': 'Rudi kwenye madarasa',
  },
  af: {
    'tros.lede':
      'Wie in hierdie klas is, en hoe ver elkeen gevorder het in die weergawe wat die klas bestudeer.',
    'tros.off':
      'Hierdie lys is tans op hierdie werf afgeskakel, dus word niemand in hierdie klas hier gewys nie. Die datums en die toestand hierbo behoort aan die klas self en hang nie van hierdie lys af nie.',
    'tros.unread':
      'Die mense in hierdie klas kon nie nou gelees word nie. Niks is verander nie. Laai die bladsy weer.',
    'tros.notYours': 'Net die onderwyser wat hierdie klas gemaak het, word gewys wie daarin is.',
    'tros.none':
      'Daar is nog niemand in hierdie klas nie. ’n Leerder sluit self aan, of ’n voog laat ’n kind aansluit. Jy kan niemand daarin plaas nie.',
    'tros.fewer': 'Mense in hierdie klas wat nie hier gewys word nie: {count}',
    'tros.sIn': 'In die klas',
    'tros.sNudge': 'Het dalk ’n herinnering nodig',
    'tros.sAverage': 'Gemiddeld voltooi',
    'tros.pFinished': 'Het klaargemaak',
    'tros.pWorking': 'Werk daardeur',
    'tros.pNotStarted': 'Het nog nie begin nie',
    'tros.sheet': 'Laai hierdie lys as ’n sigblad af',
    'tros.sheetNote': 'Dieselfde rye as op hierdie bladsy en niks meer nie. Die lêer is in Engels.',
    'tros.joined': 'Aangesluit: {date}',
    'tros.pNotEnrolled': 'Nog nie ingeskryf nie',
    'tros.pStalled': 'Dae sonder aktiwiteit: {count}',
    'tros.notInVersion': 'Nie ingeskryf vir die weergawe wat hierdie klas bestudeer nie',
    'tros.noLessons': 'Hierdie weergawe het geen lesse nie',
    'tros.open': 'Lesse wat begin en nie voltooi is nie: {count}',
    'tros.seen': 'Laas ’n les oopgemaak: {date}',
    'tros.neverSeen': 'Nog geen les oopgemaak nie',
    'tros.enrolment': 'Inskrywing: {status}',
    'tros.what':
      'Hierdie bladsy wys die name en die lesvordering van die mense in hierdie klas, in die weergawe wat die klas bestudeer, solank hulle daarin is. Dit wys nie ’n leerder se gesin, rekening of kontakbesonderhede nie. Iemand wat die klas verlaat, verlaat hierdie bladsy daarmee saam, en ’n leerder wat die kursus sonder ’n klas gedoen het, is glad nie hier nie.',
    'tros.copy':
      '’n Kopie wat die werf verlaat het, bly waar jy dit gesit het, so behandel die lêer soos jy ’n papierregister sou behandel. Elke kopie word teen jou rekening aangeteken, met die datum en hoeveel leerders daarin was.',
    'tros.back': 'Terug na die klasse',
  },
  'zh-hans': {
    'tros.lede': '这个班级里有谁，以及每个人在班级学习的版本里学到了哪里。',
    'tros.off': '本站目前关闭了这份名单，所以这里不显示这个班级里的任何人。上面的日期和状态属于班级本身，不受这份名单影响。',
    'tros.unread': '现在无法读取这个班级里的人。没有任何更改。请重新加载页面。',
    'tros.notYours': '只有创建这个班级的教师才能看到班级里有谁。',
    'tros.none': '这个班级里还没有人。学习者自己加入，孩子则由监护人为其加入。你不能把任何人放进来。',
    'tros.fewer': '在这个班级里但这里没有显示的人数：{count}',
    'tros.sIn': '在班级里',
    'tros.sNudge': '可能需要提醒',
    'tros.sAverage': '平均完成度',
    'tros.pFinished': '已学完',
    'tros.pWorking': '正在学习',
    'tros.pNotStarted': '还没开始',
    'tros.sheet': '把这份名单下载为电子表格',
    'tros.sheetNote': '与本页相同的各行，没有更多内容。文件是英文的。',
    'tros.joined': '加入时间：{date}',
    'tros.pNotEnrolled': '尚未报名',
    'tros.pStalled': '没有活动的天数：{count}',
    'tros.notInVersion': '没有报名这个班级学习的版本',
    'tros.noLessons': '这个版本没有课',
    'tros.open': '已开始但未完成的课：{count}',
    'tros.seen': '上次打开课的时间：{date}',
    'tros.neverSeen': '还没有打开过任何一节课',
    'tros.enrolment': '报名：{status}',
    'tros.what':
      '本页显示这个班级里的人的姓名和学习进度，范围是班级学习的版本，并且只在他们还在班级里的时候显示。本页不显示学习者的家庭、账户或联系方式。离开班级的人也随之离开本页，没有通过班级而自行学习这门课程的学习者完全不在这里。',
    'tros.copy': '副本一旦离开本站，就留在你放它的地方，所以请像对待纸质名册那样对待这个文件。每一份副本都会记在你的账户名下，并记下日期和其中有多少学习者。',
    'tros.back': '返回班级列表',
  },
  'zh-hant': {
    'tros.lede': '這個班級裡有誰，以及每個人在班級學習的版本裡學到了哪裡。',
    'tros.off': '本站目前關閉了這份名單，所以這裡不顯示這個班級裡的任何人。上面的日期和狀態屬於班級本身，不受這份名單影響。',
    'tros.unread': '現在無法讀取這個班級裡的人。沒有任何變更。請重新載入頁面。',
    'tros.notYours': '只有建立這個班級的教師才能看到班級裡有誰。',
    'tros.none': '這個班級裡還沒有人。學習者自己加入，孩子則由監護人為其加入。你不能把任何人放進來。',
    'tros.fewer': '在這個班級裡但這裡沒有顯示的人數：{count}',
    'tros.sIn': '在班級裡',
    'tros.sNudge': '可能需要提醒',
    'tros.sAverage': '平均完成度',
    'tros.pFinished': '已學完',
    'tros.pWorking': '正在學習',
    'tros.pNotStarted': '還沒開始',
    'tros.sheet': '把這份名單下載為試算表',
    'tros.sheetNote': '與本頁相同的各列，沒有更多內容。檔案是英文的。',
    'tros.joined': '加入時間：{date}',
    'tros.pNotEnrolled': '尚未報名',
    'tros.pStalled': '沒有活動的天數：{count}',
    'tros.notInVersion': '沒有報名這個班級學習的版本',
    'tros.noLessons': '這個版本沒有單元',
    'tros.open': '已開始但未完成的單元：{count}',
    'tros.seen': '上次開啟單元的時間：{date}',
    'tros.neverSeen': '還沒有開啟過任何單元',
    'tros.enrolment': '報名：{status}',
    'tros.what':
      '本頁顯示這個班級裡的人的姓名和學習進度，範圍是班級學習的版本，並且只在他們還在班級裡的時候顯示。本頁不顯示學習者的家庭、帳號或聯絡方式。離開班級的人也隨之離開本頁，沒有透過班級而自行學習這門課程的學習者完全不在這裡。',
    'tros.copy': '副本一旦離開本站，就留在你放它的地方，所以請像對待紙本名冊那樣對待這個檔案。每一份副本都會記在你的帳號名下，並記下日期和其中有多少學習者。',
    'tros.back': '返回班級列表',
  },
  vi: {
    'tros.lede':
      'Những ai đang ở trong lớp này, và mỗi người đã học đến đâu trong phiên bản mà lớp đang học.',
    'tros.off':
      'Danh sách này hiện đang tắt trên trang này, nên không ai trong lớp này được hiển thị ở đây. Ngày tháng và trạng thái ở trên là của chính lớp và không phụ thuộc vào danh sách này.',
    'tros.unread':
      'Hiện chưa đọc được những người trong lớp này. Không có gì bị thay đổi. Hãy tải lại trang.',
    'tros.notYours': 'Chỉ giáo viên đã tạo lớp này mới được xem ai đang ở trong lớp.',
    'tros.none':
      'Chưa có ai trong lớp này. Người học tự tham gia, hoặc người giám hộ cho trẻ tham gia. Bạn không thể đưa ai vào lớp.',
    'tros.fewer': 'Người trong lớp này không được hiển thị ở đây: {count}',
    'tros.sIn': 'Trong lớp',
    'tros.sNudge': 'Có thể cần nhắc nhở',
    'tros.sAverage': 'Hoàn thành trung bình',
    'tros.pFinished': 'Đã học xong',
    'tros.pWorking': 'Đang học',
    'tros.pNotStarted': 'Chưa bắt đầu học',
    'tros.sheet': 'Tải danh sách này xuống dưới dạng bảng tính',
    'tros.sheetNote': 'Đúng những dòng có trên trang này và không gì thêm. Tệp bằng tiếng Anh.',
    'tros.joined': 'Tham gia: {date}',
    'tros.pNotEnrolled': 'Chưa ghi danh',
    'tros.pStalled': 'Số ngày không hoạt động: {count}',
    'tros.notInVersion': 'Chưa ghi danh vào phiên bản mà lớp này đang học',
    'tros.noLessons': 'Phiên bản này không có bài học nào',
    'tros.open': 'Bài học đã bắt đầu nhưng chưa xong: {count}',
    'tros.seen': 'Lần cuối mở một bài học: {date}',
    'tros.neverSeen': 'Chưa mở bài học nào',
    'tros.enrolment': 'Ghi danh: {status}',
    'tros.what':
      'Trang này hiển thị tên và tiến độ bài học của những người trong lớp này, trong phiên bản mà lớp đang học, chừng nào họ còn ở trong lớp. Trang không hiển thị gia đình, tài khoản hay thông tin liên hệ của người học. Ai rời lớp thì cũng rời khỏi trang này, và người học đã học khoá học mà không qua lớp thì hoàn toàn không có ở đây.',
    'tros.copy':
      'Bản sao đã rời khỏi trang web sẽ nằm ở nơi bạn đặt nó, vì vậy hãy giữ tệp như cách bạn giữ một cuốn sổ điểm danh bằng giấy. Mỗi bản sao đều được ghi lại theo tài khoản của bạn, cùng ngày tháng và số người học có trong đó.',
    'tros.back': 'Quay lại các lớp',
  },
  th: {
    'tros.lede': 'ใครอยู่ในชั้นเรียนนี้บ้าง และแต่ละคนเรียนไปถึงไหนแล้วในฉบับที่ชั้นเรียนนี้เรียน',
    'tros.off':
      'รายชื่อนี้ถูกปิดอยู่บนเว็บไซต์นี้ในขณะนี้ จึงไม่มีใครในชั้นเรียนนี้แสดงที่นี่ วันที่และสถานะด้านบนเป็นของชั้นเรียนเองและไม่ขึ้นกับรายชื่อนี้',
    'tros.unread':
      'ตอนนี้ยังอ่านรายชื่อคนในชั้นเรียนนี้ไม่ได้ ไม่มีอะไรถูกเปลี่ยน โปรดโหลดหน้านี้ใหม่',
    'tros.notYours': 'มีเพียงครูที่สร้างชั้นเรียนนี้เท่านั้นที่จะเห็นว่าใครอยู่ในชั้นเรียน',
    'tros.none':
      'ยังไม่มีใครอยู่ในชั้นเรียนนี้ ผู้เรียนเข้าร่วมด้วยตนเอง หรือผู้ปกครองพาเด็กเข้าร่วม คุณใส่ใครเข้ามาไม่ได้',
    'tros.fewer': 'คนในชั้นเรียนนี้ที่ไม่ได้แสดงที่นี่: {count}',
    'tros.sIn': 'อยู่ในชั้นเรียน',
    'tros.sNudge': 'อาจต้องเตือน',
    'tros.sAverage': 'เรียนจบโดยเฉลี่ย',
    'tros.pFinished': 'เรียนครบแล้ว',
    'tros.pWorking': 'กำลังเรียนอยู่',
    'tros.pNotStarted': 'ยังไม่ได้เริ่มเรียน',
    'tros.sheet': 'ดาวน์โหลดรายชื่อนี้เป็นสเปรดชีต',
    'tros.sheetNote': 'แถวเดียวกับในหน้านี้และไม่มีอะไรมากกว่านั้น ไฟล์เป็นภาษาอังกฤษ',
    'tros.joined': 'เข้าร่วมเมื่อ: {date}',
    'tros.pNotEnrolled': 'ยังไม่ได้ลงทะเบียน',
    'tros.pStalled': 'จำนวนวันที่ไม่มีความเคลื่อนไหว: {count}',
    'tros.notInVersion': 'ไม่ได้ลงทะเบียนในฉบับที่ชั้นเรียนนี้เรียน',
    'tros.noLessons': 'ฉบับนี้ไม่มีบทเรียน',
    'tros.open': 'บทเรียนที่เริ่มแล้วแต่ยังไม่จบ: {count}',
    'tros.seen': 'เปิดบทเรียนครั้งล่าสุด: {date}',
    'tros.neverSeen': 'ยังไม่ได้เปิดบทเรียนใดเลย',
    'tros.enrolment': 'การลงทะเบียน: {status}',
    'tros.what':
      'หน้านี้แสดงชื่อและความคืบหน้าของบทเรียนของคนในชั้นเรียนนี้ ในฉบับที่ชั้นเรียนเรียน ตราบเท่าที่พวกเขายังอยู่ในชั้นเรียน หน้านี้ไม่แสดงครอบครัว บัญชี หรือข้อมูลติดต่อของผู้เรียน ใครออกจากชั้นเรียนก็ออกจากหน้านี้ไปด้วย และผู้เรียนที่เรียนหลักสูตรโดยไม่มีชั้นเรียนจะไม่อยู่ที่นี่เลย',
    'tros.copy':
      'สำเนาที่ออกจากเว็บไซต์ไปแล้วจะอยู่ในที่ที่คุณวางไว้ จึงควรดูแลไฟล์เหมือนที่คุณดูแลสมุดรายชื่อที่เป็นกระดาษ สำเนาทุกฉบับถูกบันทึกไว้กับบัญชีของคุณ พร้อมวันที่และจำนวนผู้เรียนที่อยู่ในนั้น',
    'tros.back': 'กลับไปที่ชั้นเรียนทั้งหมด',
  },
  fil: {
    'tros.lede':
      'Kung sino ang nasa klaseng ito, at kung gaano na kalayo ang narating ng bawat isa sa bersyong pinag-aaralan ng klase.',
    'tros.off':
      'Naka-off ngayon ang listahang ito sa site na ito, kaya walang sinuman sa klaseng ito ang ipinapakita rito. Ang mga petsa at ang kalagayan sa itaas ay sa klase mismo at hindi nakasalalay sa listahang ito.',
    'tros.unread':
      'Hindi mabasa ngayon ang mga tao sa klaseng ito. Walang nabago. I-load muli ang pahina.',
    'tros.notYours':
      'Ang gurong gumawa ng klaseng ito lamang ang pinapakitaan kung sino ang nasa loob nito.',
    'tros.none':
      'Wala pang sinuman sa klaseng ito. Ang mag-aaral mismo ang sumasali, o isinasali ng tagapag-alaga ang bata. Hindi mo mailalagay ang sinuman dito.',
    'tros.fewer': 'Mga tao sa klaseng ito na hindi ipinapakita rito: {count}',
    'tros.sIn': 'Nasa klase',
    'tros.sNudge': 'Maaaring kailangang paalalahanan',
    'tros.sAverage': 'Karaniwang natapos',
    'tros.pFinished': 'Nakatapos na',
    'tros.pWorking': 'Kasalukuyang nag-aaral',
    'tros.pNotStarted': 'Hindi pa nagsisimula',
    'tros.sheet': 'I-download ang listahang ito bilang spreadsheet',
    'tros.sheetNote': 'Ang mga hilerang nasa pahinang ito at wala nang iba. Nasa Ingles ang file.',
    'tros.joined': 'Sumali: {date}',
    'tros.pNotEnrolled': 'Hindi pa naka-enrol',
    'tros.pStalled': 'Mga araw na walang aktibidad: {count}',
    'tros.notInVersion': 'Hindi naka-enrol sa bersyong pinag-aaralan ng klaseng ito',
    'tros.noLessons': 'Walang aralin ang bersyong ito',
    'tros.open': 'Mga araling nasimulan at hindi pa tapos: {count}',
    'tros.seen': 'Huling nagbukas ng aralin: {date}',
    'tros.neverSeen': 'Wala pang nabubuksang aralin',
    'tros.enrolment': 'Pagpapatala: {status}',
    'tros.what':
      'Ipinapakita ng pahinang ito ang mga pangalan at ang pag-usad sa mga aralin ng mga tao sa klaseng ito, sa bersyong pinag-aaralan ng klase, habang nasa loob sila nito. Hindi nito ipinapakita ang pamilya, ang account o ang mga detalye sa pakikipag-ugnayan ng isang mag-aaral. Ang umalis sa klase ay umaalis din sa pahinang ito, at ang mag-aaral na kumuha ng kurso nang walang klase ay wala rito.',
    'tros.copy':
      'Ang kopyang nakalabas na sa site ay nananatili kung saan mo ito inilagay, kaya ituring ang file gaya ng pagturing mo sa isang talaang papel. Bawat kopya ay itinatala sa iyong account, kasama ang petsa at kung ilang mag-aaral ang laman nito.',
    'tros.back': 'Bumalik sa mga klase',
  },
  uz: {
    'tros.lede': 'Bu sinfda kimlar bor va har biri sinf oʻrganayotgan versiyada qayergacha yetgan.',
    'tros.off':
      'Bu roʻyxat hozir bu saytda oʻchirilgan, shuning uchun bu sinfdagi hech kim bu yerda koʻrsatilmaydi. Yuqoridagi sanalar va holat sinfning oʻziga tegishli va bu roʻyxatga bogʻliq emas.',
    'tros.unread':
      'Bu sinfdagi kishilarni hozir oʻqib boʻlmadi. Hech narsa oʻzgarmadi. Sahifani qayta yuklang.',
    'tros.notYours': 'Bu sinfda kimlar borligi faqat uni yaratgan oʻqituvchiga koʻrsatiladi.',
    'tros.none':
      'Bu sinfda hali hech kim yoʻq. Oʻquvchi unga oʻzi qoʻshiladi, bolani esa vasiysi qoʻshadi. Siz hech kimni unga qoʻsha olmaysiz.',
    'tros.fewer': 'Bu sinfda boʻlib, bu yerda koʻrsatilmaganlar: {count}',
    'tros.sIn': 'Sinfda',
    'tros.sNudge': 'Eslatish kerak boʻlishi mumkin',
    'tros.sAverage': 'Oʻrtacha bajarilgan',
    'tros.pFinished': 'Tugatgan',
    'tros.pWorking': 'Oʻrganmoqda',
    'tros.pNotStarted': 'Boshlamagan',
    'tros.sheet': 'Bu roʻyxatni elektron jadval sifatida yuklab olish',
    'tros.sheetNote':
      'Shu sahifadagi qatorlarning oʻzi, ortiqcha hech narsa yoʻq. Fayl ingliz tilida.',
    'tros.joined': 'Qoʻshilgan: {date}',
    'tros.pNotEnrolled': 'Hali yozilmagan',
    'tros.pStalled': 'Faoliyatsiz kunlar: {count}',
    'tros.notInVersion': 'Bu sinf oʻrganayotgan versiyaga yozilmagan',
    'tros.noLessons': 'Bu versiyada darslar yoʻq',
    'tros.open': 'Boshlangan va tugatilmagan darslar: {count}',
    'tros.seen': 'Oxirgi marta dars ochgan: {date}',
    'tros.neverSeen': 'Hali birorta dars ochilmagan',
    'tros.enrolment': 'Yozilish: {status}',
    'tros.what':
      'Bu sahifa shu sinfdagi kishilarning ismlarini va sinf oʻrganayotgan versiyadagi darslar boʻyicha olgʻa siljishini, ular sinfda ekan, koʻrsatadi. Oʻquvchining oilasi, hisobi yoki aloqa maʼlumotlarini koʻrsatmaydi. Sinfni tark etgan kishi bu sahifani ham tark etadi, kursni sinfsiz oʻtgan oʻquvchi esa bu yerda umuman yoʻq.',
    'tros.copy':
      'Saytdan chiqib ketgan nusxa siz qoʻygan joyda qoladi, shuning uchun faylga qogʻoz jurnalga qaragandek qarang. Har bir nusxa sana va unda nechta oʻquvchi boʻlgani bilan birga hisobingizga qayd etiladi.',
    'tros.back': 'Sinflarga qaytish',
  },
  kk: {
    'tros.lede': 'Бұл сыныпта кімдер бар және әрқайсысы сынып оқып жатқан нұсқада қай жерге жетті.',
    'tros.off':
      'Бұл тізім қазір бұл сайтта өшірулі, сондықтан бұл сыныптағы ешкім мұнда көрсетілмейді. Жоғарыдағы күндер мен күй сыныптың өзіне тиесілі және бұл тізімге тәуелді емес.',
    'tros.unread':
      'Бұл сыныптағы адамдарды қазір оқу мүмкін болмады. Ештеңе өзгерген жоқ. Бетті қайта жүктеңіз.',
    'tros.notYours': 'Бұл сыныпта кімдер бар екені тек оны жасаған мұғалімге көрсетіледі.',
    'tros.none':
      'Бұл сыныпта әлі ешкім жоқ. Оқушы оған өзі қосылады, ал баланы қамқоршысы қосады. Сіз оған ешкімді қоса алмайсыз.',
    'tros.fewer': 'Осы сыныпта болып, мұнда көрсетілмегендер: {count}',
    'tros.sIn': 'Сыныпта',
    'tros.sNudge': 'Еске салу қажет болуы мүмкін',
    'tros.sAverage': 'Орташа орындалғаны',
    'tros.pFinished': 'Аяқтады',
    'tros.pWorking': 'Оқып жатыр',
    'tros.pNotStarted': 'Бастаған жоқ',
    'tros.sheet': 'Бұл тізімді электрондық кесте ретінде жүктеп алу',
    'tros.sheetNote': 'Осы беттегі жолдардың өзі, артық ештеңе жоқ. Файл ағылшын тілінде.',
    'tros.joined': 'Қосылған: {date}',
    'tros.pNotEnrolled': 'Әлі тіркелмеген',
    'tros.pStalled': 'Белсенділік болмаған күндер: {count}',
    'tros.notInVersion': 'Бұл сынып оқып жатқан нұсқаға тіркелмеген',
    'tros.noLessons': 'Бұл нұсқада сабақ жоқ',
    'tros.open': 'Басталып, аяқталмаған сабақтар: {count}',
    'tros.seen': 'Соңғы рет сабақ ашқан: {date}',
    'tros.neverSeen': 'Әлі бірде-бір сабақ ашылған жоқ',
    'tros.enrolment': 'Жазылу: {status}',
    'tros.what':
      'Бұл бет осы сыныптағы адамдардың аттарын және сынып оқып жатқан нұсқадағы сабақтар бойынша ілгерілеуін, олар сыныпта болған кезде көрсетеді. Оқушының отбасын, тіркелгісін немесе байланыс деректерін көрсетпейді. Сыныптан шыққан адам осы беттен де шығады, ал курсты сыныпсыз оқыған оқушы мұнда мүлде жоқ.',
    'tros.copy':
      'Сайттан шығып кеткен көшірме сіз қойған жерде қалады, сондықтан файлға қағаз журналға қарағандай қараңыз. Әр көшірме күнімен және онда неше оқушы болғанымен бірге тіркелгіңізге жазылады.',
    'tros.back': 'Сыныптарға оралу',
  },
  az: {
    'tros.lede': 'Bu sinifdə kimlər var və hər biri sinfin öyrəndiyi versiyada hara qədər gəlib.',
    'tros.off':
      'Bu siyahı hazırda bu saytda söndürülüb, ona görə də bu sinifdəki heç kim burada göstərilmir. Yuxarıdakı tarixlər və vəziyyət sinfin özünə aiddir və bu siyahıdan asılı deyil.',
    'tros.unread':
      'Bu sinifdəki adamları indi oxumaq mümkün olmadı. Heç nə dəyişmədi. Səhifəni yenidən yükləyin.',
    'tros.notYours': 'Bu sinifdə kimlərin olduğu yalnız onu yaradan müəllimə göstərilir.',
    'tros.none':
      'Bu sinifdə hələ heç kim yoxdur. Öyrənən ona özü qoşulur, uşağı isə qəyyumu qoşur. Siz heç kimi ora sala bilməzsiniz.',
    'tros.fewer': 'Bu sinifdə olub burada göstərilməyənlər: {count}',
    'tros.sIn': 'Sinifdə',
    'tros.sNudge': 'Xatırlatma lazım ola bilər',
    'tros.sAverage': 'Orta hesabla tamamlanıb',
    'tros.pFinished': 'Bitirib',
    'tros.pWorking': 'Öyrənməkdədir',
    'tros.pNotStarted': 'Başlamayıb',
    'tros.sheet': 'Bu siyahını elektron cədvəl kimi endir',
    'tros.sheetNote': 'Bu səhifədəki sətirlərin özü, artıq heç nə. Fayl ingilis dilindədir.',
    'tros.joined': 'Qoşulub: {date}',
    'tros.pNotEnrolled': 'Hələ yazılmayıb',
    'tros.pStalled': 'Fəaliyyətsiz günlər: {count}',
    'tros.notInVersion': 'Bu sinfin öyrəndiyi versiyaya yazılmayıb',
    'tros.noLessons': 'Bu versiyada dərs yoxdur',
    'tros.open': 'Başlanıb bitirilməyən dərslər: {count}',
    'tros.seen': 'Sonuncu dəfə dərs açıb: {date}',
    'tros.neverSeen': 'Hələ heç bir dərs açılmayıb',
    'tros.enrolment': 'Yazılma: {status}',
    'tros.what':
      'Bu səhifə bu sinifdəki adamların adlarını və sinfin öyrəndiyi versiyadakı dərslər üzrə irəliləyişini, onlar sinifdə olduqca göstərir. Öyrənənin ailəsini, hesabını və ya əlaqə məlumatlarını göstərmir. Sinifdən çıxan adam bu səhifədən də çıxır, kursu sinifsiz keçən öyrənən isə burada ümumiyyətlə yoxdur.',
    'tros.copy':
      'Saytdan çıxmış surət onu qoyduğunuz yerdə qalır, ona görə də fayla kağız jurnala yanaşdığınız kimi yanaşın. Hər surət tarixi və içində neçə öyrənənin olduğu ilə birlikdə hesabınıza qeyd olunur.',
    'tros.back': 'Siniflərə qayıt',
  },
  tg: {
    'tros.lede':
      'Дар ин синф киҳо ҳастанд ва ҳар кадом дар нусхае, ки синф меомӯзад, то куҷо расидааст.',
    'tros.off':
      'Ин рӯйхат ҳоло дар ин сомона хомӯш аст, бинобар ин ҳеҷ касе аз ин синф дар ин ҷо нишон дода намешавад. Санаҳо ва ҳолати дар боло овардашуда аз худи синф мебошанд ва ба ин рӯйхат вобаста нестанд.',
    'tros.unread':
      'Одамони ин синфро ҳозир хондан муяссар нашуд. Чизе тағйир наёфт. Саҳифаро аз нав бор кунед.',
    'tros.notYours':
      'Дар ин синф киҳо будан танҳо ба муаллиме нишон дода мешавад, ки онро сохтааст.',
    'tros.none':
      'Дар ин синф ҳанӯз касе нест. Донишомӯз худаш ба он ҳамроҳ мешавад, ё сарпараст кӯдакро ҳамроҳ мекунад. Шумо ҳеҷ касро ба он гузошта наметавонед.',
    'tros.fewer': 'Онҳое, ки дар ин синфанд ва дар ин ҷо нишон дода нашудаанд: {count}',
    'tros.sIn': 'Дар синф',
    'tros.sNudge': 'Шояд ёдоварӣ лозим шавад',
    'tros.sAverage': 'Ба ҳисоби миёна анҷомёфта',
    'tros.pFinished': 'Тамом кардааст',
    'tros.pWorking': 'Омӯхта истодааст',
    'tros.pNotStarted': 'Оғоз накардааст',
    'tros.sheet': 'Ин рӯйхатро ҳамчун ҷадвали электронӣ боргирӣ кунед',
    'tros.sheetNote':
      'Ҳамон сатрҳое, ки дар ин саҳифа ҳастанд, ва дигар ҳеҷ чиз. Файл ба забони англисӣ аст.',
    'tros.joined': 'Ҳамроҳ шуд: {date}',
    'tros.pNotEnrolled': 'Ҳанӯз номнавис нашудааст',
    'tros.pStalled': 'Рӯзҳои бефаъолият: {count}',
    'tros.notInVersion': 'Ба нусхае, ки ин синф меомӯзад, номнавис нашудааст',
    'tros.noLessons': 'Дар ин нусха дарс нест',
    'tros.open': 'Дарсҳои оғозшуда ва анҷомнаёфта: {count}',
    'tros.seen': 'Бори охир дарсро кушод: {date}',
    'tros.neverSeen': 'Ҳанӯз ягон дарс кушода нашудааст',
    'tros.enrolment': 'Номнависӣ: {status}',
    'tros.what':
      'Ин саҳифа номҳои одамони ин синф ва пешрафти онҳоро дар дарсҳо нишон медиҳад, дар нусхае, ки синф меомӯзад, то даме ки онҳо дар синфанд. Оила, ҳисоб ё маълумоти тамоси донишомӯзро нишон намедиҳад. Касе, ки синфро тарк мекунад, ин саҳифаро низ тарк мекунад, ва донишомӯзе, ки курсро бе синф гузаштааст, дар ин ҷо умуман нест.',
    'tros.copy':
      'Файли боргирифташуда, ки аз сомона берун рафтааст, ҳамон ҷое мемонад, ки шумо гузоштаед, бинобар ин бо он мисли дафтари қайди коғазӣ муносибат кунед. Ҳар боргирӣ ба ҳисоби шумо сабт мешавад, бо сана ва шумораи донишомӯзоне, ки дар он буданд.',
    'tros.back': 'Бозгашт ба синфҳо',
  },
  ky: {
    'tros.lede':
      'Бул класста кимдер бар жана ар бири класс окуп жаткан версияда каякка чейин жетти.',
    'tros.off':
      'Бул тизме азыр бул сайтта өчүрүлгөн, ошондуктан бул класстагы эч ким бул жерде көрсөтүлбөйт. Жогорудагы даталар менен абал класстын өзүнө таандык жана бул тизмеге көз каранды эмес.',
    'tros.unread':
      'Бул класстагы адамдарды азыр окуу мүмкүн болгон жок. Эч нерсе өзгөргөн жок. Баракты кайра жүктөңүз.',
    'tros.notYours': 'Бул класста кимдер бар экени аны түзгөн мугалимге гана көрсөтүлөт.',
    'tros.none':
      'Бул класста азырынча эч ким жок. Окуучу ага өзү кошулат, ал эми баланы камкорчусу кошот. Сиз ага эч кимди кошо албайсыз.',
    'tros.fewer': 'Бул класста болуп, бул жерде көрсөтүлбөгөндөр: {count}',
    'tros.sIn': 'Класста',
    'tros.sNudge': 'Эскертүү керек болушу мүмкүн',
    'tros.sAverage': 'Орточо аткарылганы',
    'tros.pFinished': 'Бүтүрдү',
    'tros.pWorking': 'Окуп жатат',
    'tros.pNotStarted': 'Баштай элек',
    'tros.sheet': 'Бул тизмени электрондук жадыбал катары жүктөп алуу',
    'tros.sheetNote': 'Ушул барактагы саптардын өзү, ашыкча эч нерсе жок. Файл англис тилинде.',
    'tros.joined': 'Кошулган: {date}',
    'tros.pNotEnrolled': 'Азырынча жазыла элек',
    'tros.pStalled': 'Активдүүлүк болбогон күндөр: {count}',
    'tros.notInVersion': 'Бул класс окуп жаткан версияга жазылган эмес',
    'tros.noLessons': 'Бул версияда сабак жок',
    'tros.open': 'Башталып, бүтпөгөн сабактар: {count}',
    'tros.seen': 'Акыркы жолу сабак ачкан: {date}',
    'tros.neverSeen': 'Азырынча бир да сабак ачыла элек',
    'tros.enrolment': 'Жазылуу: {status}',
    'tros.what':
      'Бул барак ушул класстагы адамдардын аттарын жана класс окуп жаткан версиядагы сабактар боюнча илгерилөөсүн, алар класста турганда көрсөтөт. Окуучунун үй-бүлөсүн, аккаунтун же байланыш маалыматтарын көрсөтпөйт. Класстан чыккан адам бул барактан да чыгат, ал эми курсту класссыз окуган окуучу бул жерде таптакыр жок.',
    'tros.copy':
      'Сайттан чыгып кеткен көчүрмө сиз койгон жерде калат, ошондуктан файлга кагаз журналга карагандай мамиле кылыңыз. Ар бир көчүрмө датасы жана анда канча окуучу болгону менен кошо аккаунтуңузга жазылат.',
    'tros.back': 'Класстарга кайтуу',
  },
  tk: {
    'tros.lede':
      'Bu synpda kimler bar we olaryň her biri synpyň öwrenýän wersiýasynda nirä çenli ýetdi.',
    'tros.off':
      'Bu sanaw häzir bu saýtda öçürilen, şonuň üçin bu synpdaky hiç kim bu ýerde görkezilmeýär. Ýokardaky seneler we ýagdaý synpyň özüne degişli we bu sanawa bagly däl.',
    'tros.unread':
      'Bu synpdaky adamlary häzir okap bolmady. Hiç zat üýtgemedi. Sahypany täzeden ýükläň.',
    'tros.notYours': 'Bu synpda kimleriň bardygy diňe ony döreden mugallyma görkezilýär.',
    'tros.none':
      'Bu synpda entek hiç kim ýok. Okuwçy oňa özi goşulýar, çagany bolsa howandary goşýar. Siz oňa hiç kimi goşup bilmeýärsiňiz.',
    'tros.fewer': 'Bu synpda bolup, bu ýerde görkezilmeýänler: {count}',
    'tros.sIn': 'Synpda',
    'tros.sNudge': 'Ýatlatma gerek bolmagy mümkin',
    'tros.sAverage': 'Ortaça tamamlanany',
    'tros.pFinished': 'Tamamlady',
    'tros.pWorking': 'Öwrenýär',
    'tros.pNotStarted': 'Başlamady',
    'tros.sheet': 'Bu sanawy elektron tablisa hökmünde göçürip al',
    'tros.sheetNote': 'Şu sahypadaky setirleriň özi, artykmaç hiç zat ýok. Faýl iňlis dilinde.',
    'tros.joined': 'Goşuldy: {date}',
    'tros.pNotEnrolled': 'Entek ýazylmadyk',
    'tros.pStalled': 'Işjeňlik bolmadyk günler: {count}',
    'tros.notInVersion': 'Bu synpyň öwrenýän wersiýasyna ýazylmadyk',
    'tros.noLessons': 'Bu wersiýada sapak ýok',
    'tros.open': 'Başlanyp, tamamlanmadyk sapaklar: {count}',
    'tros.seen': 'Soňky gezek sapak açdy: {date}',
    'tros.neverSeen': 'Entek ýeke sapak hem açylmady',
    'tros.enrolment': 'Ýazylma: {status}',
    'tros.what':
      'Bu sahypa şu synpdaky adamlaryň atlaryny we synpyň öwrenýän wersiýasyndaky sapaklar boýunça öňe gidişini, olar synpda bolan wagty görkezýär. Okuwçynyň maşgalasyny, hasabyny ýa-da habarlaşmak maglumatlaryny görkezmeýär. Synpdan çykan adam bu sahypadan hem çykýar, kursy synpsyz geçen okuwçy bolsa bu ýerde asla ýok.',
    'tros.copy':
      'Saýtdan çykan nusga siziň goýan ýeriňizde galýar, şonuň üçin faýla kagyz žurnala garaýşyňyz ýaly garaň. Her nusga senesi we onda näçe okuwçynyň bardygy bilen bilelikde hasabyňyza ýazylýar.',
    'tros.back': 'Synplara dolan',
  },
  ta: {
    'tros.lede':
      'இந்த வகுப்பில் யார் இருக்கிறார்கள், வகுப்பு படிக்கும் பதிப்பில் ஒவ்வொருவரும் எதுவரை வந்திருக்கிறார்கள்.',
    'tros.off':
      'இந்தப் பட்டியல் இப்போது இந்தத் தளத்தில் அணைக்கப்பட்டுள்ளது, எனவே இந்த வகுப்பில் உள்ள யாரும் இங்கே காட்டப்படுவதில்லை. மேலே உள்ள தேதிகளும் நிலையும் வகுப்புக்கே உரியவை, இந்தப் பட்டியலைச் சார்ந்தவை அல்ல.',
    'tros.unread':
      'இந்த வகுப்பில் உள்ளவர்களை இப்போது படிக்க முடியவில்லை. எதுவும் மாற்றப்படவில்லை. பக்கத்தை மீண்டும் ஏற்றுங்கள்.',
    'tros.notYours':
      'இந்த வகுப்பில் யார் இருக்கிறார்கள் என்பது அதை உருவாக்கிய ஆசிரியருக்கு மட்டுமே காட்டப்படும்.',
    'tros.none':
      'இந்த வகுப்பில் இன்னும் யாரும் இல்லை. கற்பவர் தாமே சேர்கிறார், அல்லது பாதுகாவலர் குழந்தையைச் சேர்க்கிறார். நீங்கள் யாரையும் இதில் சேர்க்க முடியாது.',
    'tros.fewer': 'இந்த வகுப்பில் இருந்தும் இங்கே காட்டப்படாதவர்கள்: {count}',
    'tros.sIn': 'வகுப்பில்',
    'tros.sNudge': 'நினைவூட்டல் தேவைப்படலாம்',
    'tros.sAverage': 'சராசரியாக நிறைவு',
    'tros.pFinished': 'முடித்துவிட்டார்',
    'tros.pWorking': 'படித்துக்கொண்டிருக்கிறார்',
    'tros.pNotStarted': 'இன்னும் தொடங்கவில்லை',
    'tros.sheet': 'இந்தப் பட்டியலை விரிதாளாகப் பதிவிறக்கு',
    'tros.sheetNote':
      'இந்தப் பக்கத்தில் உள்ள அதே வரிகள், வேறெதுவும் இல்லை. கோப்பு ஆங்கிலத்தில் உள்ளது.',
    'tros.joined': 'சேர்ந்தது: {date}',
    'tros.pNotEnrolled': 'இன்னும் பதிவு செய்யவில்லை',
    'tros.pStalled': 'செயல்பாடு இல்லாத நாட்கள்: {count}',
    'tros.notInVersion': 'இந்த வகுப்பு படிக்கும் பதிப்பில் பதிவு செய்யவில்லை',
    'tros.noLessons': 'இந்தப் பதிப்பில் பாடங்கள் இல்லை',
    'tros.open': 'தொடங்கி முடிக்காத பாடங்கள்: {count}',
    'tros.seen': 'கடைசியாகப் பாடம் திறந்தது: {date}',
    'tros.neverSeen': 'இன்னும் எந்தப் பாடமும் திறக்கப்படவில்லை',
    'tros.enrolment': 'பதிவு: {status}',
    'tros.what':
      'இந்தப் பக்கம் இந்த வகுப்பில் உள்ளவர்களின் பெயர்களையும் பாடங்களில் அவர்களின் முன்னேற்றத்தையும், வகுப்பு படிக்கும் பதிப்பில், அவர்கள் வகுப்பில் இருக்கும் வரை காட்டுகிறது. கற்பவரின் குடும்பம், கணக்கு, தொடர்பு விவரங்கள் ஆகியவற்றைக் காட்டாது. வகுப்பை விட்டு வெளியேறுபவர் இந்தப் பக்கத்தையும் விட்டு வெளியேறுகிறார்; வகுப்பு இல்லாமல் பாடநெறியைப் படித்த கற்பவர் இங்கே இல்லவே இல்லை.',
    'tros.copy':
      'தளத்தை விட்டு வெளியேறிய நகல் நீங்கள் வைத்த இடத்திலேயே இருக்கும், எனவே கோப்பைக் காகித வருகைப் பதிவேட்டைப் போலவே கையாளுங்கள். ஒவ்வொரு நகலும் உங்கள் கணக்கின் பெயரில் பதிவு செய்யப்படுகிறது, தேதியுடனும் அதில் எத்தனை கற்பவர்கள் இருந்தார்கள் என்பதுடனும்.',
    'tros.back': 'வகுப்புகளுக்குத் திரும்பு',
  },
  ne: {
    'tros.lede': 'यो कक्षामा को को छन्, र कक्षाले पढ्ने संस्करणमा हरेक जना कहाँसम्म पुगेका छन्।',
    'tros.off':
      'यो सूची अहिले यो साइटमा बन्द गरिएको छ, त्यसैले यो कक्षाका कोही पनि यहाँ देखाइँदैनन्। माथिका मिति र अवस्था कक्षाकै हुन् र यो सूचीमा भर पर्दैनन्।',
    'tros.unread': 'यो कक्षाका मानिसहरू अहिले पढ्न सकिएन। केही फेरिएन। पृष्ठ फेरि लोड गर्नुहोस्।',
    'tros.notYours': 'यो कक्षामा को को छन् भन्ने कुरा यो कक्षा बनाउने शिक्षकलाई मात्र देखाइन्छ।',
    'tros.none':
      'यो कक्षामा अहिलेसम्म कोही छैन। सिकारु आफैं सामेल हुन्छन्, वा संरक्षकले बालबालिकालाई सामेल गराउँछन्। तपाईंले कसैलाई यसमा राख्न सक्नुहुन्न।',
    'tros.fewer': 'यो कक्षामा भएका तर यहाँ नदेखाइएका मानिस: {count}',
    'tros.sIn': 'कक्षामा',
    'tros.sNudge': 'सम्झाउनु पर्न सक्छ',
    'tros.sAverage': 'औसतमा पूरा',
    'tros.pFinished': 'पूरा गरिसके',
    'tros.pWorking': 'पढ्दै छन्',
    'tros.pNotStarted': 'सुरु गरेका छैनन्',
    'tros.sheet': 'यो सूची स्प्रेडसिटका रूपमा डाउनलोड गर्नुहोस्',
    'tros.sheetNote': 'यही पृष्ठका पङ्क्तिहरू मात्र, अरू केही होइन। फाइल अङ्ग्रेजीमा छ।',
    'tros.joined': 'सामेल भएको: {date}',
    'tros.pNotEnrolled': 'अहिलेसम्म भर्ना भएको छैन',
    'tros.pStalled': 'गतिविधि नभएका दिन: {count}',
    'tros.notInVersion': 'यो कक्षाले पढ्ने संस्करणमा भर्ना भएको छैन',
    'tros.noLessons': 'यो संस्करणमा पाठ छैन',
    'tros.open': 'सुरु गरिएका तर पूरा नभएका पाठ: {count}',
    'tros.seen': 'अन्तिम पटक पाठ खोलेको: {date}',
    'tros.neverSeen': 'अहिलेसम्म कुनै पाठ खोलिएको छैन',
    'tros.enrolment': 'भर्ना: {status}',
    'tros.what':
      'यो पृष्ठले यो कक्षाका मानिसहरूको नाम र पाठमा उनीहरूको प्रगति देखाउँछ, कक्षाले पढ्ने संस्करणमा, उनीहरू कक्षामा रहुन्जेल। यसले सिकारुको परिवार, खाता वा सम्पर्क विवरण देखाउँदैन। कक्षा छोड्ने व्यक्तिले यो पृष्ठ पनि सँगै छोड्छन्, र कक्षाबिना कोर्स पढेका सिकारु यहाँ हुँदै हुँदैनन्।',
    'tros.copy':
      'साइटबाट बाहिर गएको प्रतिलिपि तपाईंले राखेकै ठाउँमा रहन्छ, त्यसैले फाइललाई कागजको हाजिरी रजिस्टरलाई जस्तै व्यवहार गर्नुहोस्। हरेक प्रतिलिपि तपाईंको खातामा दर्ता हुन्छ, मिति र त्यसमा कति जना सिकारु थिए भन्ने कुरासहित।',
    'tros.back': 'कक्षाहरूमा फर्कनुहोस्',
  },
};
