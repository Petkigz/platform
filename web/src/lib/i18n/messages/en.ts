/**
 * The strings, in the language everybody's translation is checked against.
 *
 * English is the source, not the priority: a key exists here first, and a
 * catalogue in another language supplies whatever it has. A key that has no
 * translation falls back to this file rather than showing a blank or a key name,
 * so a half-translated interface reads as *mostly translated* instead of broken.
 *
 * **Placeholders are `{name}` and are not optional.** `{year}` in the copyright
 * line is filled at render time; leaving it out of a translation is a mistake the
 * tests catch, because a translation that drops a placeholder is a sentence that
 * has quietly lost a number.
 *
 * Kept short on purpose. Every key here is one that appears on every page — the
 * frame, the language settings and the few words a visitor meets before signing
 * in. A key nobody uses is a string nobody maintains.
 */

export const en = {
  'skip.toContent': 'Skip to content',

  'nav.main': 'Main',
  'nav.catalogue': 'Catalogue',
  'nav.learn': 'My learning',
  'nav.family': 'My family',
  'nav.plans': 'Plans',
  'nav.subscriptions': 'Subscriptions',
  'nav.teach': 'Teach',
  'nav.review': 'Review',
  'nav.certificates': 'Certificates',

  'footer.tagline': 'Islamic learning for children and adults, worldwide.',
  'footer.rights': '© {year} AyahSpring',
  'footer.about': 'About',
  'footer.terms': 'Terms and privacy',
  'footer.help': 'Help',
  'footer.verify': 'Check a certificate',
  'footer.area': 'Your area',
  'footer.notifications': 'Notifications',

  'action.signIn': 'Sign in',
  'action.getStarted': 'Get started',
  'action.signOut': 'Sign out',
  'action.save': 'Save',
  'action.cancel': 'Cancel',

  'chrome.theme': 'Theme',
  'chrome.themeChange': 'Change theme',
  'chrome.themeSystem': 'System',
  'chrome.themeDark': 'Dark',
  'chrome.themeLight': 'Light',

  'auth.verseToday': 'A verse for today',
  'auth.verseCitation': 'Qur’an {reference}',

  'region.africa': 'Africa',
  'region.middleEast': 'Middle East',
  'region.asia': 'Asia',
  'region.west': 'Europe and the Americas',
  'language.title': 'Language',
  'language.lede':
    'The interface is shown in the language you choose here. This browser starts with the language your device asks for, and follows it until you choose one.',
  'language.current': 'Currently showing',
  'language.chosen': 'You chose this language on this browser.',
  'language.device': 'This is the language your device asked for. Choose one below to change it.',
  'language.default': 'Your device asked for a language this interface does not have yet, so it is in English.',
  'language.pick': 'Show the interface in',
  'language.deviceOption': 'My device’s language',
  'language.change': 'Change language',
  'language.saved': 'Saved. The interface is now in {language}.',
  'language.coverage': '{percent}% of these interface strings are translated into {language}. Anything not yet translated is shown in English.',
  'language.coverageAll':
    'Every screen prepared for translation so far is written in this language. Some screens have not been prepared yet and are in English for everyone.',
  'language.browser': 'The choice is kept on this browser, not on your account, so another device will ask its own device which language to use.',
  // The shelf. A catalogue that says "Find a course" in Yoruba and
  // "Showing 25-48 of 137" in English has translated the decoration and left
  // the sentence that tells you where you are.
  'catalogue.title': 'Find a course',
  'catalogue.lede':
    'Every course is reviewed before publication. Browse by subject, or search for a course, a subject or a teacher.',
  'catalogue.doorChild': 'Learning is for a child',
  'catalogue.doorAdult': 'Learning is for me',
  'catalogue.searchPlaceholder': 'Search courses, subjects, teachers…',
  'catalogue.searchPlaceholderLessons': 'Search courses, lessons, subjects, teachers…',
  'catalogue.searchLabel': 'Search courses',
  'catalogue.searchLabelLessons': 'Search courses and lessons',
  'catalogue.audience': 'Audience',
  'catalogue.search': 'Search',
  'catalogue.allSubjects': 'All subjects',
  'catalogue.anyLanguage': 'Any language',
  'catalogue.languageRow': 'Language the course is taught in',
  'catalogue.pages': 'Pages',
  'catalogue.previous': 'Previous',
  'catalogue.next': 'Next',
  'catalogue.pageOf': 'Page {page} of {pages}',
  'catalogue.emptyPage': 'There is nothing on this page. It may be past the end of the shelf.',
  'catalogue.emptyQuery':
    'Nothing matched “{query}”. Try a subject, a teacher’s name, or a word from a lesson.',
  'catalogue.emptyQueryLessons': 'No course matched “{query}”, but the lessons below did.',
  'catalogue.emptyShelf':
    'No courses yet. Once a teacher publishes one it will appear here — nothing is shown until it has passed review.',
  'catalogue.countOne': '{count} course',
  'catalogue.countOther': '{count} courses',
  'catalogue.showing': 'Showing {from}–{to} of {total}',

  'audience.child': 'Young learners',
  'audience.adult': 'Adults',
  'audience.both': 'All ages',

  'difficulty.beginner': 'Beginner',
  'difficulty.intermediate': 'Intermediate',
  'difficulty.advanced': 'Advanced',

  'price.free': 'Free',
  'price.included': 'Included in your access',
  'price.notOneOff': 'Not sold as a one-off course',
  'price.ambiguous': 'Price needs a correct currency',
  'price.notAvailable': 'Not available in your country yet',

  'card.sectionsOne': '{count} section',
  'card.sectionsOther': '{count} sections',
  'card.lessonsOne': '{count} lesson',
  'card.lessonsOther': '{count} lessons',
  'card.minutes': '{count} min',
  'card.hours': '{count} hr',
  'card.hoursMinutes': '{hours}h {minutes}m',

  // Sign-in and sign-up. The two screens a person meets before they have any
  // reason to trust the site, so they are the first forms translated rather than
  // the last.
  'auth.signInTitle': 'Sign in',
  'auth.signUpTitle': 'Create an account',
  'auth.signInLede': 'Welcome back.',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.showPassword': 'Show password',
  'auth.hidePassword': 'Hide password',
  'auth.mobile': 'Mobile number',
  'auth.countryCode': 'Country code',
  'auth.otpCode': 'Text message code',
  'auth.tabPassword': 'Email and password',
  'auth.tabPhone': 'Phone code',
  'auth.google': 'Continue with Google',
  'auth.sendCode': 'Send code',
  'auth.verifyCode': 'Verify code',
  'auth.resendCode': 'Resend code',
  'auth.changeNumber': 'Change number',
  'auth.forgot': 'Forgot password?',
  'auth.noAccount': 'Create an account',
  'auth.haveAccount': 'Already have an account?',
  'auth.working': 'Working…',
  'auth.invalidPhone':
    'That does not look like a valid phone number. Include the country code.',
  'auth.somethingWrong': 'Something went wrong.',
  'auth.orGoogle': 'or use one of these',
  'auth.orCreate': 'or create an account with an email or a phone number',
  'auth.phoneAs': 'Will be stored as {phone}',
  'auth.international': 'Already in international format.',
  'auth.passwordNote': 'We never store it. Supabase Auth holds the credential.',
  'auth.codeSent': 'If an account exists for {phone}, a code is on its way.',
  'auth.codeResent': 'A new code has been sent to {phone}.',
  'auth.checkEmail': 'Account created. Check your email to confirm the address, then sign in.',
  'auth.accountCreated': 'Account created for {phone}.',

  // The two doors off the catalogue. They share the shelf's cards and pager, so
  // translating the shelf and not the doors would leave one English heading on
  // a page otherwise in Yoruba.
  'doors.askAdult': 'Looking for yourself?',
  'doors.askChild': 'Choosing for a child?',
  'doors.adultsShelf': 'The adults’ shelf',
  'doors.youngShelf': 'The young learners’ shelf',
  'doors.wholeCatalogue': 'Whole catalogue',
  'young.eyebrow': 'Young learners',
  'young.title': 'For the children first.',
  'young.lede':
    'Courses written to be taught to children — recitation, the Arabic alphabet, the stories they should hear first. Every one of them has passed scholarly review before it appears here.',
  'young.notice':
    'A child does not sign up on their own. A parent or guardian holds the account, adds the child as a learner, and decides what opens; a teacher may enrol them on their own account. Nothing on this page is a child’s account, and none of it is a child’s data.',
  'young.everyAge': 'Every age',
  'young.emptyBand': 'Nothing is listed for ages {band} yet. Try another age, or the whole catalogue.',
  'young.empty':
    'No courses for young learners have been published yet. Everything here has to pass review first.',
  'adults.eyebrow': 'Adults',
  'adults.title': 'Study it properly.',
  'adults.lede':
    'Courses written for adults — Arabic grammar, fiqh, tafsir, tajweed at depth. Every one of them has passed scholarly review before it appears here, and each one you buy is your own: one purchase, one learner.',
  'adults.notice':
    'This is your own account, not a child’s. If a child also learns in your family, the learner switcher moves between you without mixing the two.',
  'adults.empty':
    'No courses for adults have been published yet. Everything here has to pass review first.',

  // The two password screens. Our own sentences only: what Supabase Auth says
  // about a password comes back in its own words and is shown as it arrives.
  'auth.forgotTitle': 'Reset your password',
  'auth.forgotLede':
    'Enter the email address on your account. We will send a secure link if it is registered.',
  'auth.sendLink': 'Send reset link',
  'auth.sending': 'Sending…',
  'auth.resetSent':
    'If an account uses that email address, a password reset link is on its way. Check your inbox and spam folder.',
  'auth.resetFailed':
    'We could not send a reset link right now. Check the address and try again later.',
  'auth.backToSignIn': 'Back to sign in',
  'auth.accountSettings': 'Account settings',
  'auth.chooseTitle': 'Choose a new password',
  'auth.chooseLede': 'Set a new password for this account. Your reset link is single-use.',
  'auth.newPassword': 'New password',
  'auth.confirmPassword': 'Confirm new password',
  'auth.noMatch': 'The passwords do not match.',
  'auth.enterPassword': 'Enter your new password.',
  'auth.updatePassword': 'Update password',
  'auth.updating': 'Updating…',
  'auth.offline': 'Could not reach the server. Check your connection and try again.',

  // The front door. It was the last page in English, which was the wrong page to
  // leave: it is the one a stranger reads before deciding whether this is for
  // them, and a platform that greets a reader in Yoruba on the shelf and in
  // English on the way in has told them which of the two it really meant.
  'home.eyebrow': 'Islamic learning, worldwide',
  'home.title': 'Learn your deen, at the pace that suits you.',
  'home.lede':
    'Qur’an, Arabic, Fiqh, Hadith and more — taught by qualified teachers to children and adults, wherever you are.',
  'home.browse': 'Browse the catalogue',
  'home.createAccount': 'Create a free account',
  'home.continue': 'Continue learning',
  'home.paths': 'Explore learning paths',
  'home.note':
    'Looking costs nothing. You pay when you enrol, for one named learner, and a child is never asked for an email address.',
  'home.meansEyebrow': 'What that means',
  'home.meansTitle': 'Three things the platform refuses to do',
  'home.assure1Title': 'Reviewed before it is listed',
  'home.assure1Body':
    'Courses come from qualified teachers and are approved by someone authorised for the subject. An author cannot approve their own work, and every publication is recorded.',
  'home.assure2Title': 'A child’s login is made by their guardian',
  'home.assure2Body':
    'A child learns under a parent’s account by default, and only gets a sign-in of their own if the parent makes it — a username they choose and a password they set, with no email address asked of the child. The parent can remove it again without touching a lesson.',
  'home.assure3Title': 'A certificate that can still be checked',
  'home.assure3Body':
    'Each one carries a number anyone can look up, and it stays verifiable even if the course is later withdrawn.',
  'home.studyTitle': 'What you can study',
  'home.studyCountOne': '{count} subject, each taught by a teacher reviewed for it.',
  'home.studyCountOther': '{count} subjects, each taught by a teacher reviewed for it.',
  'home.studyEmpty':
    'Subjects appear here as courses are added. The catalogue is always the full list.',
  'home.doorChildBody':
    'Written for young learners, held by a parent or guardian’s account, and given a sign-in of their own only when that adult makes one.',
  'home.doorAdultBody':
    'Study for yourself, at your own level, with certificates you can show to anyone who asks.',
  'home.doorOpen': 'Look at what is there',
  'home.doorCatalogue': 'See them in the catalogue',
  'home.howTitle': 'How it works',
  'home.step': 'Step {number}',
  'home.step1Title': 'Choose who is learning',
  'home.step1Body':
    'Yourself, or a child you are responsible for. A course is bought for one named learner, so a family buying together still knows whose progress is whose.',
  'home.step2Title': 'Study at your own pace',
  'home.step2Body':
    'Lessons, practice questions that check an answer without marking it, and a place that remembers where you stopped on every lesson you have opened.',
  'home.step3Title': 'Keep something afterwards',
  'home.step3Body':
    'Progress, a receipt that is never rewritten, and a certificate whose number can be checked years later.',
  'home.aboutLink': 'How a course gets here, and what happens to a child’s data',
  'home.teachEyebrow': 'For teachers',
  'home.teachTitle': 'Bring your students with you.',
  'home.teachBody1':
    'If you already teach, the platform is the part you should not have to build: sections and lessons, review by someone who knows the subject, prices set with staff, and what you have earned shown per currency on one page.',
  'home.teachBody2':
    'Teachers keep half of every sale. Teaching here is by appointment — the owner adds teachers one at a time — and no provider moves money yet, so the earnings page says what is owed rather than claiming it has been sent.',
  'home.teachArea': 'The teaching area',
  'home.teachReview': 'How courses are reviewed',
  'home.closingTitle': 'Start with the catalogue.',
  'home.closingSignedOut':
    'Every published course is listed with what it contains and who teaches it. Create an account when you find one you want to keep.',
  'home.closingSignedIn':
    'Every published course is listed with what it contains and who teaches it. Your enrolments, progress and certificates are in one place.',

  // The companion tools: prayer times, the Hijri date and the private counter.
  // These three screens sit behind the `companion.*` flags, and they were the
  // last surfaces on the site written in English — the wrong place to leave
  // them, because a reader who chose their language for the shelf should not
  // meet English when they open the tool they actually came for. The prayer
  // names (Fajr, Dhuhr) and the calculation method names are proper names and
  // stay as they are, the way a brand does.
  'companion.eyebrow': 'Companion',
  'companion.backToLearning': 'Back to my learning',
  'companion.prayerTitle': 'Calculated prayer times',
  'companion.prayerOff': 'Calculated prayer times are not switched on.',
  'companion.hijriTitle': 'Calculated Hijri date',
  'companion.hijriOff': 'The calculated date display is not switched on.',
  'companion.counterTitle': 'Private counter',
  'companion.counterOff': 'The private counter is not switched on.',
  'companion.counterLede': 'A simple tool for keeping a count while this page is open.',
  'companion.counterPrivacy':
    'Your count is not saved or sent to AyahSpring. Reloading clears it. Your browser may temporarily restore the page if you navigate back. It does not sync across devices or accounts.',
  'companion.cardPrayerBody': 'Estimate times on your device and check them with your local community.',
  'companion.cardPrayerLink': 'Open prayer times',
  'companion.cardHijriBody': 'See a labelled Umm al-Qura civil date; local announcements may differ.',
  'companion.cardHijriLink': 'Open the date display',
  'companion.cardCounterBody': 'Keep a count on this page without saving it to your account.',
  'companion.cardCounterLink': 'Open the counter',

  'companion.prayerHeading': "Today's estimated times",
  'companion.prayerLede':
    'Calculations may differ from your mosque or local authority. Confirm prayer times and calculation choices with your community, especially at high latitudes. Sunrise is shown for reference; it is not a prayer.',
  'companion.prayerPrivacy':
    'Location is used on this device and is not saved or sent to AyahSpring. Your browser or operating system may use a location provider. Reloading clears the entries; browser back navigation may restore them.',
  'companion.prayerLocating': 'Finding location…',
  'companion.prayerUseLocation': 'Use device location',
  'companion.prayerLatitude': 'Latitude',
  'companion.prayerLongitude': 'Longitude',
  'companion.prayerMethodIntro':
    'Choose a method used by your community. The calculation library suggests the Moonsighting Committee method for North America and the UK, but this is not a local-authority ruling.',
  'companion.prayerExample':
    'Your device is set to {zone}. If your location is in {place}, you could consider {method}; check your mosque or local authority first. A time zone does not identify your location, and other methods may be used there.',
  'companion.prayerUseMethod': 'Use this method',
  'companion.prayerMethodLabel': 'Calculation method',
  'companion.prayerMethodChoose': 'Choose a method',
  'companion.prayerSingaporeBefore':
    'This calculation is not the official Singapore timetable and can differ by minutes. For Singapore, check the',
  'companion.prayerSingaporeLink': 'MUIS prayer timetable',
  'companion.prayerSingaporeAfter': 'especially around the start or end of a prayer time.',
  'companion.prayerAsrLabel': 'Asr calculation',
  'companion.prayerAsrChoose': 'Choose an Asr method',
  'companion.prayerAsrStandard': 'Standard (earlier)',
  'companion.prayerAsrHanafi': 'Hanafi (later)',
  'companion.prayerAsrNote':
    'Standard uses a shadow factor of one; Hanafi uses a factor of two, in addition to the noon shadow. Ask your community if you are unsure.',
  'companion.prayerMoonsightingNote':
    'This method uses its own seasonal adjustments and a one-seventh approximation at northern latitudes of 55° or above; no separate night rule is needed.',
  'companion.prayerNightLabel': 'High-latitude night rule',
  'companion.prayerNightChoose': 'Choose a night rule',
  'companion.prayerNightMiddle': 'Middle of the night',
  'companion.prayerNightSeventh': 'One seventh of the night',
  'companion.prayerNightAngle': 'Twilight angle',
  'companion.prayerNightNote':
    'These rules divide the night to limit Fajr and Isha: one half, one seventh, or a portion based on the twilight angle. They can apply even outside polar regions. Ask your community which rule it follows.',
  'companion.prayerNoPolar':
    'No polar fallback is applied. If a complete set of times cannot be calculated, consult your local mosque or authority.',
  'companion.prayerZone': 'Your device time zone is {zone}. It must match the coordinates, including daylight saving.',
  'companion.prayerZoneUnavailable': 'unavailable',
  'companion.prayerZoneConfirm': 'My device time zone matches this location.',
  'companion.prayerCalculate': 'Calculate today',
  'companion.prayerTimesFor': 'Times for {date}',
  'companion.prayerSummary': '{zone} · {method} · Asr: {asr} · Night rule: {night}',
  'companion.prayerSummaryMoonsighting': 'Moonsighting Committee seasonal rule',
  'companion.prayerResultNote':
    'Times do not recalculate automatically. Check the date and recalculate after a location or time-zone change. An old display is cleared when a date or zone change is detected.',
  'companion.prayerMsgZoneChanged':
    'The device time zone changed. Check your location, method and time zone before calculating.',
  'companion.prayerMsgDateChanged': 'The date changed. Check your settings and calculate again.',
  'companion.prayerMsgNoGeo': 'Location is not available in this browser. You can enter coordinates manually.',
  'companion.prayerMsgLocationReceived':
    'Location received. Estimated accuracy: {accuracy} metres. Check that this location and your device time zone are correct.',
  'companion.prayerMsgLocationDenied':
    'Location was unavailable or permission was denied. You can enter coordinates manually.',
  'companion.prayerMsgIncomplete':
    'Enter coordinates, choose the calculation settings and confirm your device time zone.',
  'companion.prayerMsgRange': 'Enter a latitude between −90 and 90 and a longitude between −180 and 180.',
  'companion.prayerMsgZoneUnknown': 'Your device time zone could not be identified.',
  'companion.prayerMsgZoneChangedAgain': 'Your device time zone changed. Check it and confirm again.',
  'companion.prayerMsgCannotCalculate':
    'A complete, consistent set of times could not be calculated for this location and date. At high latitudes normal solar events can be unavailable or fall in an unexpected order. Check the location and time zone and follow a timetable from your local mosque or authority. No polar approximation has been applied.',

  'companion.hijriHeading': 'Umm al-Qura civil calendar',
  'companion.hijriLede':
    "This is a calculated civil date, not a moon-sighting announcement. Local religious dates may differ; check your community's announcements for Ramadan, Eid and other observances.",
  'companion.hijriClock':
    "The date uses your device's clock and time zone and changes at midnight, not sunset. Browser calendar data may vary. Refresh to update the date.",
  'companion.hijriLoading': 'Loading date…',
  'companion.hijriUnsupported': 'This browser cannot display this calendar.',
  'companion.hijriDeviceDate': 'Device civil date: {date}',
  'companion.hijriRefresh': 'Refresh date',

  'companion.counterHeading': 'Your count',
  'companion.counterToolLede': 'Use this for a count of your choice. There is no required target.',
  'companion.counterCurrent': 'Current count',
  'companion.counterOne': 'Count one',
  'companion.counterUndo': 'Undo one',
  'companion.counterReset': 'Reset',
  'companion.counterConfirmLabel': 'Confirm reset',
  'companion.counterConfirmQuestion': 'Reset this count to zero?',
  'companion.counterYes': 'Yes, reset',
  'companion.counterKeep': 'Keep count',
  'companion.counterLimit': 'The counter has reached its limit.',

  'language.reviewed': 'A first-language speaker has read this translation.',
  // Between "nobody has read this" and "somebody has". A part read is a real
  // fact and it is not the whole claim, so it gets its own sentence rather than
  // being rounded to either neighbour.
  'language.partial':
    'First-language speakers have read {read} of the {total} parts of this translation.',
  'language.unreviewed':
    'No first-language speaker has read this translation yet. It was written by the people who built the platform — if a word looks wrong to you, that is a mistake we owe you.',
  'language.notTranslated':
    'Interface translation only. Course titles, lessons, teacher pages and the published policies appear in the language they were written in.',

  // The learner dashboard. Written in twenty-seven languages (`learn.ts`); the
  // rest read these in English until a speaker has written theirs.
  'learn.greeting': 'Assalamu alaikum, {name}',
  'learn.yourCourses': 'Your courses',
  'learn.signedInAs': 'Signed in as {identity}.',
  'learn.shortcuts': 'Learning shortcuts',
  'learn.account': 'Account settings',
  'learn.saved': 'Saved courses',
  'learn.savedCount': 'Saved courses ({count})',
  'learn.onDevice': 'On this device',
  'learn.ask': 'Ask about a lesson',
  'learn.errorEnrolments': 'Could not load enrolments.',
  'learn.errorProfile': 'Could not load your profile.',
  'learn.empty': 'No enrolments yet.',
  'learn.me': 'Me',
  'learn.someoneElse': 'Someone else',
  'learn.untitled': 'Untitled course',
  'learn.statusActive': 'In progress',
  'learn.statusCompleted': 'Completed',
  'learn.statusWithdrawn': 'Withdrawn',
  'learn.statusSuspended': 'Suspended',
  'learn.statusExpired': 'Expired',
  'learn.progressLabel': '{course} progress',
  'learn.lessonsDone': '{done} of {total} lessons · {percent}%',
  'learn.start': 'Start course',
  'learn.continue': 'Continue',
  'learn.carryResume': 'Carry on where you stopped',
  'learn.carryStart': 'Start the course',
  'learn.carryNext': 'Next up',
  'learn.carryContinue': 'Continue lesson {number}',
  'learn.carryOpen': 'Open lesson {number}',
  'learn.carryMeta': 'Lesson {index} of {total}',
  // The prompt shown on the dashboard to an account with no learner profile.
  'learn.needProfile': 'Enrolling needs a learner profile, and this account does not have one yet.',
  'learn.claimNote': 'A course is always for a named learner. This makes you one on this account.',
  'learn.claim': 'Learn on this account',
  'learn.claimBusy': 'Setting up…',
  'learn.claimDone': 'You are ready',
  'learn.claimReady': 'You can now enrol in a course, buy one, or share your own progress.',
  'learn.claimFailed': 'Your learner profile could not be set up.',

  // The course page. Written in the same twenty-seven languages (`course.ts`).
  'course.fallbackTitle': 'Course',
  'course.version': 'Version {number} · {language}',
  'course.progressOff':
    'Progress tracking is not enabled yet. You can still read the course and play its lessons; nothing is being recorded.',
  'course.progressLabel': 'Course progress',
  'course.lessonsComplete': '{done} of {total} lessons complete · {percent}%',
  'course.completeHeading': 'Course complete.',
  'course.completeBody': 'Certificates are issued by the platform once your completion has been reviewed.',
  'course.stillToDo': 'Still to do:',
  'course.noOutline': 'This course has no published outline yet.',
  'course.preview': 'Preview',
  'course.markComplete': 'Mark complete',
  'course.undo': 'Undo',
  'course.saving': 'Saving…',
  'course.unconfirmed':
    'Could not confirm whether progress was saved. Reload this page to check before trying again.',
  'course.reload': 'Reload page',
  'course.back': 'Back to my learning',
  // The dated classes a learner is in for this enrolment.
  'course.cohortHeading': 'Dated classes for this enrolment',
  'course.cohortPaused': 'Joining classes is paused. You can still leave a class you already joined.',
  'course.cohortStatusDraft': 'Not open yet',
  'course.cohortStatusOpen': 'Open',
  'course.cohortStatusClosed': 'Closed',
  'course.cohortStatusCancelled': 'Cancelled',
  'course.cohortStarts': 'Starts {date}',
  'course.cohortEnds': 'Ends {date}',
  'course.cohortLeave': 'Leave class',
  'course.cohortLeaving': 'Leaving…',
  'course.cohortLeft': 'You have left the class.',
  'course.cohortLeaveFailed':
    'Leaving the class could not be confirmed. Reload the page to see whether you are still in it.',

  // The lesson page's own frame. Same twenty-seven languages (`lesson.ts`).
  'lesson.crumbs': 'Breadcrumb',
  'lesson.previewLesson': 'Preview lesson',
  'lesson.completed': 'Completed',
  'lesson.notStarted': 'Not started',
  'lesson.transcript': 'Transcript',
  'lesson.materials': 'Materials',
  'lesson.noMaterials': 'No materials have been attached to this lesson yet.',
  'lesson.noAccess': 'You do not have access to this lesson’s materials. Enrol in {course} to open them.',
  'lesson.noAccessUntitled': 'You do not have access to this lesson’s materials. Enrol in the course to open them.',
  'lesson.typeVideo': 'Video',
  'lesson.typeAudio': 'Audio',
  'lesson.typeDocument': 'Document',
  'lesson.typeWorksheet': 'Worksheet',
  'lesson.typeLink': 'Link',
  'lesson.typeQuiz': 'Quiz',
  'lesson.typeOther': 'Resource',
  'lesson.backToCourse': 'Back to course',
  'lesson.markedComplete': 'Marked complete.',
  'lesson.navLabel': 'Lesson navigation',
  'lesson.contents': 'Course contents',
  'lesson.discussion': 'Discussion',
  'lesson.discussionClosed': 'Discussion is not open on this lesson.',
  // The open discussion (the switch `learning.discussion` is off, so what
  // ships is the closed card above). `{name}` is a person's own name, or
  // `lesson.discussionSomeone`. The too-long sentence and "Sending…" are the
  // report form's (`lesson.reportTooLong`, `lesson.reportSending`).
  'lesson.discussionIntro':
    'Ask about this lesson, or answer someone else. Learner questions and replies are reviewed before they appear. Course author and staff posts appear immediately.',
  'lesson.discussionEmpty': 'No questions yet.',
  'lesson.discussionEmptyAsk': 'No questions yet. Ask the first one.',
  'lesson.discussionTeacher': 'teacher',
  'lesson.discussionSomeone': 'Someone',
  'lesson.discussionAwaiting': 'Awaiting review',
  'lesson.discussionWithdrawn': 'Not shown after review',
  'lesson.discussionReply': 'Reply',
  'lesson.discussionReportPost': 'Report this post',
  'lesson.discussionReportReply': 'Report this reply',
  'lesson.discussionReplyTo': 'Reply to {name}',
  'lesson.discussionSend': 'Send',
  'lesson.discussionAsk': 'Ask a question',
  'lesson.discussionAskPlaceholder': 'Ask a question about this lesson',
  'lesson.discussionCancelReply': 'Cancel reply',
  'lesson.discussionHeld': 'Sent. It will appear once a person has reviewed it.',
  'lesson.discussionPosted': 'Posted.',
  'lesson.discussionWriteFirst': 'Write something first.',
  'lesson.discussionClosedNow': 'Discussion is not open on this lesson right now.',
  'lesson.discussionReplyGone': 'That question is no longer open for replies.',
  'lesson.discussionSignIn': 'Sign in to join the discussion.',
  'lesson.discussionRefused': 'That could not be posted. Reload the page and try again.',
  'lesson.discussionUncertain':
    'We could not confirm that this was posted. Reload the page to check before sending it again.',
  'lesson.reportOpen': 'Report a problem',
  'lesson.reportIntro': 'A person reviews every report. Please say what is wrong, not only that you disagree.',
  'lesson.reportKind': 'What kind of problem?',
  'lesson.reportKindDoctrinal': 'Doctrinal error',
  'lesson.reportKindTranslation': 'Translation or wording error',
  'lesson.reportKindInappropriate': 'Inappropriate content',
  'lesson.reportKindMisattribution': 'Misattribution',
  'lesson.reportKindCopyright': 'Copyright',
  'lesson.reportKindTechnical': 'Technical fault',
  'lesson.reportKindOther': 'Something else',
  'lesson.reportWhat': 'What is wrong?',
  'lesson.reportPlaceholder': 'Quote the part you mean, if you can',
  'lesson.reportSend': 'Send report',
  'lesson.reportSending': 'Sending…',
  'lesson.reportCancel': 'Cancel',
  'lesson.reportSent': 'Sent. A person will look at it.',
  'lesson.reportTooLong': 'Please keep it under {max} characters.',
  'lesson.reportNotVisible': 'You cannot report something you cannot see.',
  'lesson.reportDuplicate': 'You already have an open report of this kind here. It has not been ignored.',
  'lesson.reportRefused': 'That report could not be accepted. Reload the page and try again.',
  'lesson.reportUncertain': 'We could not confirm that your report was sent. Please send it again.',

  // What is said in place of a recording that cannot be played, and above the
  // materials when a lesson has one. Two situations that ask opposite things
  // of the learner: wait, or tell somebody. None of them gives a time, blames
  // the reader, or names the machinery. `lib/playback-standing.ts` chooses.
  'lesson.recPreparingHead': 'Not ready yet',
  'lesson.recPreparing':
    'The recording for this lesson is still being prepared, so there is nothing to play yet. You can read the rest of the lesson and come back to this.',
  'lesson.recUnavailableHead': 'Not available',
  'lesson.recUnavailable':
    'This recording cannot be played at the moment, and waiting will not fix it — somebody has to look at it. If you need it for this lesson, tell us and it becomes a person’s job rather than yours.',
  'lesson.recSummaryOne': 'One recording cannot be played',
  'lesson.recSummarySome': 'Some recordings cannot be played',
  'lesson.recSummaryBroken':
    'This is not something waiting will fix — somebody has to look at it. The rest of the lesson is below, and telling us turns it into a person’s job rather than yours.',
  'lesson.recSummaryPreparingHead': 'Some of this is still being prepared',
  'lesson.recSummaryPreparing':
    'The parts that are ready are below. Anything not ready yet will not appear by refreshing, so there is no need to keep trying; read what is here and come back to the rest.',
  // The link that opens the report form on "technical fault".
  'lesson.recTell': 'Tell us about this recording',

  // The questions at the foot of a lesson that are not the quiz: nothing is
  // recorded and no attempt is used. Its other words are the quiz's own
  // (`assess.untitledQuestion`, `assess.yourAnswer`, `assess.true`,
  // `assess.false`). A check that fails says so in one sentence; it is safe to
  // say "try again" because checking writes nothing.
  'lesson.practiceHeading': 'Check yourself',
  'lesson.practiceIntro':
    'These are not marked and do not count as an attempt. Answering them changes nothing except what you know — the quiz, if this course has one, is a separate sitting.',
  'lesson.practiceCheck': 'Check',
  'lesson.practiceChecking': 'Checking…',
  'lesson.practiceRight': 'That’s right.',
  'lesson.practiceWrong': 'Not quite.',
  'lesson.practiceRetry': 'Try again, or read that part of the lesson once more.',
  'lesson.practiceFailed': 'That could not be checked. Try again.',

  // A learner's own note on a lesson, and the bookmark. Saving twice leaves
  // one note and one bookmark, so "try again" is safe here too. The busy word
  // on the button is `course.saving`.
  'lesson.studyLabel': 'Your private study tools',
  'lesson.studyHeading': 'Your study tools',
  'lesson.studyBookmark': 'Bookmark lesson',
  'lesson.studyUnbookmark': 'Remove bookmark',
  'lesson.studyNoteLabel': 'Private lesson note',
  'lesson.studyPlaceholder': 'Save a thought or reminder for yourself…',
  'lesson.studySave': 'Save note',
  'lesson.studyClear': 'Clear note',
  'lesson.studySaved': 'Note saved privately.',
  'lesson.studyCleared': 'Note removed.',
  'lesson.studyBookmarked': 'Lesson bookmarked.',
  'lesson.studyUnbookmarked': 'Bookmark removed.',
  'lesson.studyPrivate': 'Notes and bookmarks are private to your account.',
  'lesson.studyFailed': 'We could not confirm that change. Try again.',
  'lesson.studySignIn': 'Sign in again to save notes and bookmarks.',

  // The card that lists what a lesson rests on. `{place}` is where in the
  // lesson a source is used, as the teacher wrote it, and comes last. The ten
  // kinds are the ones the database accepts (`SOURCE_TYPES`); a source's
  // title, author, edition and reference are the teacher's and not translated.
  'lesson.sourcesHeading': 'Sources and references',
  'lesson.sourcesNone': 'No references are listed for this lesson yet.',
  'lesson.sourcesUsedAt': 'Used at: {place}',
  'lesson.sourcesOpen': 'Open the source',
  'lesson.sourceQuran': 'Qur’an',
  'lesson.sourceHadith': 'Hadith',
  'lesson.sourceTafsir': 'Tafsir',
  'lesson.sourceFiqh': 'Fiqh reference',
  'lesson.sourceBook': 'Book',
  'lesson.sourceArticle': 'Article',
  'lesson.sourceLecture': 'Lecture',
  'lesson.sourceFatwa': 'Fatwa',
  'lesson.sourceManuscript': 'Manuscript',
  'lesson.sourceOther': 'Other',

  // Taking an assessment: the page and the quiz on it. Same twenty-seven
  // languages (`assess.ts`). No sentence here types a number or a percent
  // sign; `{count}`, `{earned}`, `{possible}`, `{number}`, `{answered}`,
  // `{total}` and `{percent}` arrive already written the reader's way.
  'assess.label': 'Assessment',
  'assess.typePractice': 'Practice',
  'assess.typeGraded': 'Graded',
  'assess.typeFinal': 'Final assessment',
  'assess.passAt': 'Pass mark: {percent}',
  'assess.attemptsOne': '{count} attempt allowed',
  'assess.attemptsOther': '{count} attempts allowed',
  'assess.noQuestions': 'This assessment has no questions yet.',
  'assess.attemptN': 'Attempt {number}',
  'assess.savesAsYouGo': 'Your answers are saved as you go.',
  'assess.limitReached':
    'You have used all your attempts for this assessment. Ask your teacher if you need another.',
  'assess.cannotStart': 'This assessment could not be opened just now. Reload the page to try again.',
  'assess.startAnother': 'Start another attempt',
  'assess.startUsesAttempt': 'Starting uses one of your attempts.',
  'assess.awaitingMarking': 'Waiting for your teacher to mark it.',
  'assess.markedAttempts': 'Your marked attempts',
  'assess.score': 'Score: {earned} of {possible}',
  'assess.passed': 'Passed',
  'assess.notPassed': 'Not passed',
  'assess.markedNoComment': 'Marked, with no comment.',
  'assess.back': 'Back to the course',
  'assess.untitledQuestion': 'Untitled question',
  'assess.pointsOne': '{count} point',
  'assess.pointsOther': '{count} points',
  'assess.yourAnswer': 'Your answer',
  'assess.saved': 'Saved',
  'assess.true': 'True',
  'assess.false': 'False',
  'assess.answered': '{answered} of {total} answered',
  'assess.submit': 'Submit',
  'assess.submitting': 'Submitting…',
  'assess.submitted': 'Submitted.',
  'assess.submittedManual': 'Submitted. Some answers need a teacher to mark them.',
  'assess.saveFailed': 'That answer could not be saved. Check your connection and answer again.',
  'assess.submitFailed': 'Your answers could not be submitted. Check your connection and try again.',
  'assess.alreadySubmitted': 'This attempt has already been submitted.',
  'assess.unanswered': 'Answer every question before you submit.',
  // The assessment list on the course page.
  'assess.heading': 'Assessments',
  'assess.practise': 'Practise',
  'assess.take': 'Take',

  // The assignment page: a written answer, handed in, marked and revised.
  // The files part of that page (uploads) is further down, as `assign.file*`.
  // Five sentences are the quiz's and are not said twice: `assess.back`,
  // `assess.pointsOne`, `assess.pointsOther`, `assess.score`, `assess.submitting`.
  'assign.label': 'Assignment',
  'assign.selfPaced': 'Self-paced',
  'assign.cohortWork': 'Class work',
  'assign.lateAccepted': 'Late work accepted',
  'assign.yourWork': 'Your work',
  'assign.version': 'Version {number}',
  'assign.due': 'Due: {date}',
  'assign.dueLateOk': 'Late work is accepted.',
  'assign.deadlinePassed': 'The deadline has passed and late work is not accepted.',
  'assign.submittedResponse': 'Your submitted response',
  'assign.marked': 'Marked',
  'assign.score': 'Score: {earned}',
  'assign.waiting': 'Submitted and waiting for marking.',
  'assign.written': 'Written response',
  'assign.placeholder': 'Write your answer here…',
  'assign.draftSaved': 'Draft saved',
  'assign.saveDraft': 'Save draft',
  'assign.saving': 'Saving…',
  'assign.submit': 'Submit assignment',
  'assign.submitRevision': 'Submit revision',
  'assign.revise': 'Revise this work',
  'assign.working': 'Working…',
  'assign.reviseExplain':
    'Revising clears this mark so you can hand the work in again. The version you were marked on is kept below.',
  'assign.revisionsLeftOne': 'You have {count} revision left.',
  'assign.revisionsLeftOther': 'You have {count} revisions left.',
  'assign.blockedClosed': 'This assignment is closed.',
  'assign.blockedDeadline': 'The deadline has passed, so this mark stands.',
  'assign.blockedOnce': 'This work is marked once; the teacher has not allowed revisions.',
  'assign.blockedLimit': 'This was the last version this task allows.',
  'assign.earlierOne': 'Earlier version',
  'assign.earlierOther': 'Earlier versions',
  'assign.markedOn': 'Marked: {date}',
  'assign.late': 'Late',
  'assign.closedDraft': 'This assignment is closed; a saved draft can no longer be submitted.',
  'assign.msgDraftSaved': 'Draft saved privately.',
  'assign.msgSubmitted': 'Submitted. Your work is now with your teacher for marking.',
  'assign.msgSubmittedVersion': 'Version {number} submitted. Your work is with your teacher for marking.',
  'assign.msgReopened':
    'Your marked version is saved below. Edit your work and submit it again as version {number}.',
  'assign.errUnconfirmed':
    'The result could not be confirmed. Before trying again, copy any unsaved text somewhere private, reload the page, and check the current work.',
  'assign.errUnavailable': 'Assignments are not available right now.',
  'assign.errSignIn': 'Sign in again to do that.',
  'assign.errNotEnrolled': 'This learner is not enrolled in the course right now.',
  'assign.errNotAllowed': 'You do not have permission to do that.',
  'assign.errNotFound': 'That assignment or submission could not be found.',
  'assign.errDeadline': 'The deadline has passed.',
  'assign.errAlreadySubmitted': 'This work has already been submitted.',
  'assign.errClosed': 'This assignment is not open.',
  'assign.errEmpty': 'Write an answer or attach a file before submitting.',
  'assign.errFileGone': 'A file on this work is no longer available. Remove it before submitting.',
  'assign.errTooLong': 'Your answer is too long. Shorten it and try again.',
  'assign.errRejected': 'That could not be done.',
  // The assignment list on the course page.
  'assign.heading': 'Assignments',
  'assign.noDeadline': 'No deadline',
  'assign.submittedLate': 'Submitted late',
  'assign.statusDraft': 'Draft, not submitted',
  'assign.statusSubmitted': 'Waiting for marking',
  'assign.notStarted': 'Not started',
  'assign.viewFeedback': 'View feedback',
  'assign.viewSubmission': 'View submission',
  'assign.open': 'Open',
  // The files on a hand-in. Several of these are said when it is not known
  // whether a file arrived or was removed; they say so, and say to check.
  'assign.files': 'Files',
  'assign.fileCountUnknown': 'File count unavailable',
  'assign.filesAttached': 'Attached: {count}',
  'assign.filesNotAttached': 'Not attached: {count}',
  'assign.fileListUnknown':
    'The file list could not be checked. Refresh before relying on it; do not assume there are no files.',
  'assign.fileUnnamed': 'Handed-in file',
  'assign.fileCheckAgain': 'Check upload again',
  'assign.fileResend': 'Resend same file',
  'assign.fileRemove': 'Remove',
  'assign.fileShowing':
    'Showing {shown} of {total}. The list can change between pages; refresh to check again.',
  'assign.fileShowMore': 'Show more files',
  'assign.fileHint': 'A photo of each page, a PDF, or a recording. Up to {size} each.',
  'assign.fileHintRemaining': 'Files you can still add: {count}. The server checks the limit.',
  'assign.filePendingExplain':
    'Pending files do not count as attached. Whoever uploaded a pending file can check whether it arrived. If it did not, they can choose the same file to send it again. Check first, and do not resend while the first transfer is still running.',
  'assign.fileResendLabel': 'Select the same file to resend',
  'assign.fileNone': 'No files were handed in with this work.',
  'assign.filePhaseReading': 'Reading the file…',
  'assign.filePhaseAsking': 'Asking where to put it…',
  'assign.filePhaseSending': 'Sending…',
  'assign.filePhaseChecking': 'Checking it arrived…',
  'assign.filePhaseDone': 'File attached',
  'assign.fileKindImage': 'image',
  'assign.fileKindAudio': 'audio',
  'assign.fileKindOther': 'file',
  'assign.fileStatusPending': 'upload pending; arrival not confirmed',
  'assign.fileStatusHeld': 'held for review',
  'assign.fileStatusUnavailable': 'not available',
  'assign.fileErrNoName': 'That file has no name.',
  'assign.fileErrEmpty': 'That file is empty, so there is nothing to hand in.',
  'assign.fileErrTooBig':
    'That file is {size} and the limit is {limit}. A photo of each page, or a scan, is usually smaller.',
  'assign.fileErrKind':
    'That kind of file cannot be handed in. A PDF, a photo (JPEG, PNG or WebP) or an audio recording works.',
  'assign.fileErrTooMany': 'An assignment takes {count} files, and this one already has that many.',
  'assign.fileErrDraft':
    'The draft could not be confirmed, so this file was not sent. Check the current work before trying again.',
  'assign.fileErrUnreadable':
    'The file could not be read. If it is on a removable drive, copy it first and try again.',
  'assign.fileErrUncertain':
    'The upload could not be confirmed. Refresh and check the file list before trying again; a file may have been registered or attached.',
  'assign.fileErrListAfterAttach':
    'The file was attached, but the list could not be checked. Refresh before relying on it.',
  'assign.fileErrListChanged':
    'The file list changed or could not be checked. Refresh it before relying on it.',
  'assign.fileMsgAttached': 'File attached ({size}). Access remains subject to permissions and review.',
  'assign.fileMsgConfirmed':
    'Storage reported the expected size and the file was attached. Its contents have not been scanned for malware.',
  'assign.fileMsgRemoved': 'Removed from this hand-in. The stored file is not deleted by this action.',
  'assign.fileErrRemove':
    'The removal could not be confirmed. Refresh and check the file list before trying again; it may already have been removed.',
  'assign.fileErrRemoveList':
    'The removal was acknowledged, but the file list could not be checked. Refresh before relying on it.',
  'assign.fileRevisionNote':
    'Files recorded with this version. Opening a file checks your current access; a file may no longer be available.',
  'assign.fileRevisionOpen': 'Try opening file {number}',
  'assign.fileRevisionInvalid': 'File reference {number} is invalid and needs individual review.',
  // Two reasons only the server knows. Both are known refusals: nothing was
  // registered, and sending the same thing again will be refused again.
  'assign.fileErrNotDraft':
    'A file can only be added while this work is a draft and the assignment is open. Refresh the page to see where it stands.',
  'assign.fileErrDifferent':
    'That is not the file that is waiting. Choose the same file again; a different one cannot be sent in its place.',

  // The page for an address with nothing at it (`app/not-found.tsx`). Two
  // people arrive there: one mistyped, one followed a link to a course that
  // has been retired and has made no mistake. `{learn}` is the name of the
  // learning page, a link, taken from the navigation.
  'missing.title': 'Not found',
  'missing.heading': 'That page is not here',
  'missing.lede':
    'Either the address is slightly wrong, or what used to be here has been retired. Courses are retired when a teacher stops teaching them, and a retired course stays readable to the people already enrolled in it through {learn}.',
  'missing.home': 'Home',
  'missing.help': 'Ask for help',
  'missing.fault':
    'If you followed a link from inside AyahSpring and landed here, that is a fault on our side, and we will fix the link.',
  // A link, on its own after the sentence above.
  'missing.tell': 'Tell us where the link was',

  // The page for a page that broke (`app/error.tsx`). Drawn in the browser,
  // so unlike the parts above these are in what every page carries. `{code}`
  // is the server's id for the failure and comes last. The buttons beside
  // "try again" are `nav.catalogue` and `broke.help`.
  'broke.eyebrow': 'Something broke',
  'broke.heading': 'This page stopped working',
  'broke.lede': 'That is a fault on our side, not a mistake you made. Trying again often works.',
  'broke.reference': 'If it keeps happening, quote this reference when you ask for help: {code}',
  'broke.retry': 'Try this page again',
  'broke.help': 'Ask for help',
  'broke.payHead': 'Check before you pay again.',
  'broke.pay':
    'An order that did not finish is listed on your orders page with its real status. That page is the record, not this one.',
  'broke.orders': 'Your orders',
  'broke.lesson':
    'If you were watching a lesson, it resumes from the place it last saved. Your place is saved about every ten seconds while a recording plays.',

  // The players on the lesson page, with every saved-place and recovery
  // message (`messages/player.ts`). Client components ask for these through
  // a provider the lesson page puts round its players, so no other page
  // carries them. `{at}`, `{from}` and `{to}` are places in a recording
  // ("12:34"); `{when}` is a date and time.
  'player.videoUnsupported': 'Your browser cannot play this video.',
  'player.audioUnsupported': 'Your browser cannot play this audio.',
  'player.openVideo': 'Open the video directly',
  'player.openAudio': 'Open the audio directly',
  'player.speed': 'Speed',
  'player.slower': 'Slower',
  'player.faster': 'Faster',
  'player.loopFrom': 'Repeat from here',
  'player.loopTo': 'to here',
  'player.loopStop': 'Stop repeating',
  'player.loopOpenEnd': 'Repeating from {from} — mark where it ends.',
  'player.loopOpenStart': 'Repeating up to {to} — mark where it starts.',
  'player.loopBackwards': 'That passage ends before it starts. Mark it again.',
  'player.loopBoth': 'Repeating {from} – {to}.',
  'player.resuming': 'Resuming at {at}.',
  'player.checking': 'Checking your saved place…',
  'player.legacyGroup': 'Earlier lesson-wide place',
  'player.legacyPlace':
    'An earlier lesson-wide place is {at}. It might belong to a different recording. You can review it here; it will not replace this recording’s saved place without your choice.',
  'player.limit': 'The player cannot go past 24 hours.',
  'player.legacyReview': 'Review earlier place',
  'player.notNow': 'Not now',
  'player.recoveryToggle': 'Keep a temporary recovery place on this browser',
  'player.recoveryNotice':
    'Optional. Anyone with access to this browser profile may see account, enrolment, lesson and recording identifiers, session identifiers, positions and timestamps, including for other accounts using it. Turning this off removes recovery places for all accounts on this browser. Your account must be confirmed online before a place can be stored. Records expire after seven days and are cleared on a later visit; storage may be unavailable or cleared sooner.',
  'player.earlierGroup': 'Earlier lesson-wide device places',
  'player.earlierIntro':
    'These older device places were saved for the whole lesson, not a specific recording. They may belong to another recording. Review one here or discard it; reviewing does not replace the account place without another choice.',
  'player.earlierReview': 'Review earlier device place',
  'player.earlierReviewLabel': 'Review earlier device place {at} from {when}',
  'player.earlierDiscard': 'Discard earlier place',
  'player.earlierDiscardLabel': 'Discard earlier device place {at} from {when}',
  'player.deviceGroup': 'Device recovery places',
  'player.deviceIntro':
    'A place from this browser may not have reached your account. Review or discard each place before automatic saving continues. Choosing one leaves other places for a later visit.',
  'player.deviceReview': 'Review this place',
  'player.deviceReviewLabel': 'Review device place {at} from {when}',
  'player.deviceDiscard': 'Discard',
  'player.deviceDiscardLabel': 'Discard device place {at} from {when}',
  'player.conflictGroup': 'Choose your saved place',
  'player.conflictIntro': 'The account’s saved place may differ from this player.',
  'player.conflictNone': 'No saved place.',
  'player.conflictSaved': 'Saved place: {at}.',
  'player.conflictLocal': 'This player: {at}. Which should be kept?',
  'player.useSaved': 'Use saved place',
  'player.keepLocal': 'Keep this player’s place',
  'player.storeClearFailed': 'Device storage could not be cleared. Check your browser storage settings.',
  'player.storeSaveFailed': 'Could not save a recovery place on this device.',
  'player.storeUnavailable': 'Recovery storage is unavailable in this browser.',
  'player.storeReadFailed': 'Could not read earlier device places. Check your browser storage settings.',
  'player.earlierClearFailed':
    'Could not clear the earlier device place. Check your browser storage settings.',
  'player.unconfirmed':
    'Could not confirm your saved place. Reload the lesson to check before continuing to save.',
  'player.loadFailed':
    'Could not load your saved place. You can play this lesson, but saving is unavailable until you reload.',
  'player.turnedOff': 'Recovery was turned off or cleared elsewhere in this browser.',
  'player.storeCheckFailed': 'Could not check recovery storage in this browser.',
  'player.legacyBusy': 'Finish the current save or recovery choice before reviewing the old place.',
  'player.legacyWait': 'Wait for the recording to load before reviewing the old place.',
  'player.legacyBeyond': 'The old place is beyond this recording. It may belong to another recording.',
  'player.legacySeekFailed': 'Could not seek to the old place. Try again when the recording is ready.',
  'player.earlierRemoveFailed': 'Could not remove the earlier device place.',
  'player.earlierBusy':
    'Finish the current save or recovery choice before reviewing an earlier device place.',
  'player.earlierWait': 'Wait for the recording to load before reviewing the earlier device place.',
  'player.earlierChanged': 'The earlier device place changed. Review the updated list.',
  'player.earlierBeyond':
    'The earlier device place is beyond this recording. It may belong to another recording.',
  'player.earlierSeekFailed': 'Could not seek to the earlier device place.',
  'player.earlierReadFailed': 'Could not read the earlier device place.',
  'player.needConfirmed':
    'Recovery cannot record a place until your account is confirmed. Reload when connected.',
  'player.storeChangeFailed':
    'Device storage could not be changed or cleared completely. Check your browser storage settings.',
  'player.deviceRemoveFailed': 'Could not remove this recovery place from the device.',
  'player.deviceChanged': 'The device place changed. Review the updated list.',
  'player.othersRemain':
    'Other device recovery places, if any, remain available when you reopen this lesson.',
  'player.deviceUseFailed': 'Could not use this device place. Try again after the media loads.',
  'player.quality': 'Quality',
  'player.qualityStandard': '480p — standard',
  'player.qualitySmall': '360p — small',
  'player.qualityAudio': 'Audio only',
  'player.saving': 'Saving…',
  'player.saveDevice': 'Save on this device',
  'player.onDevice': 'On this device',
  'player.seePlus': 'See what Plus includes',
  'player.plusNote': 'Saving a lesson on a device is part of the Plus plan.',
  'player.tryAgain': 'Try again',
  'player.preparing': 'Preparing the player…',
  'player.linksNote': 'Playback links are short-lived and are tied to your access to this lesson.',
  'player.savedNote':
    'A saved lesson stays inside the app, but currently needs a connection to check access each time you open it.',
  'player.playFailed': 'That lesson could not be played.',
  'player.saveRefused': 'This lesson cannot be saved on this plan.',
  'player.fetchFailed': 'That lesson could not be fetched to save.',
  'player.saveFailed': 'That lesson could not be saved.',
  'player.noCopy': 'This recording has no copy that can be played yet.',

  // The account page and its profile form. Written for the same twenty-seven
  // languages as the dashboard (`account.ts`); the page's title, "Signed in
  // as" and the learner-profile button are the dashboard's own keys.
  'account.lede': 'Manage how your account appears and how you sign in.',
  'account.emailChangeHeading': 'Change sign-in email',
  'account.emailChangeBody':
    'We send a confirmation link to your new address only after checking your current password. Your sign-in email stays the same until you confirm the new address.',
  'account.emailChangeProviderManaged':
    'Google or Apple manages the email address for this account. Change it with that provider.',
  'account.emailChangeUnavailable': 'Email changes are not available right now.',
  'account.emailChangeNoPassword':
    'This account has no email-and-password sign-in, so there is no current password to verify.',
  'account.emailChangeCurrentPassword': 'Current password',
  'account.emailChangeNewAddress': 'New sign-in email',
  'account.emailChangeSubmit': 'Verify password and send link',
  'account.emailChangeRequested':
    'Confirmation link sent. Your sign-in email stays the same until the new address is confirmed.',
  'account.emailChangeFailed':
    'Could not verify the password or request this address. Check the password and address, then try again.',
  'account.status': 'Account status: {status}',
  'account.statusActive': 'active',
  'account.statusSuspended': 'suspended',
  'account.statusClosed': 'closed',
  'account.owedHeading': 'Before you carry on',
  'account.owedOne': '{count} document is waiting for your agreement.',
  'account.owedOther': '{count} documents are waiting for your agreement.',
  'account.owedBody':
    'Read and agree, and the time you did is kept against your account. Nothing else on this page is held back meanwhile.',
  'account.owedVersion': '{title} — version {number}',
  'account.selfHeading': 'Learning as yourself',
  'account.selfLearnsAs':
    'This account learns as {name}. Courses you enrol in or buy belong to that learner, and nobody else’s progress is mixed into it.',
  'account.selfInFamily':
    'Your learning is inside a family account, so one family plan can cover you alongside its children. You manage that on the family page.',
  'account.selfOnOwn':
    'Your learning sits on its own. If you run a family account, you can move it in beside the children so one plan covers everybody — same profile, same progress.',
  'account.selfGo': 'Go to my learning',
  'account.selfJoinFamily': 'Learn inside my family',
  'account.selfWhoSees': 'Who can see my progress',
  'account.selfNone':
    'You do not have a learner profile yet. One is needed before you can enrol in a course, buy one, or share your progress — a course is always for a named learner, and this is how you become one.',
  'account.selfFamilyInstead':
    'If you run a family account, you can become a learner there instead, and be part of the family from the start.',
  'account.selfClaimNote':
    'This does not create a second account. It adds you as a learner to this one.',
  'account.formName': 'Display name',
  'account.formLanguage': 'Preferred language code',
  'account.formLanguageNote':
    'This is kept with your profile, and nothing reads it yet. The language of these pages is chosen on the Language page and is kept on this browser.',
  'account.formZone': 'Time zone',
  'account.formSave': 'Save profile',
  'account.formSaved': 'Your profile has been updated.',
  'account.formFailed': 'Your profile could not be saved. Try again.',
  'account.formNameMissing': 'Add the name you want people to see.',
  'account.formNameLong': 'Keep your display name to {count} characters or fewer.',
  'account.formLanguageBad': 'Use a language code such as en or en-GB.',
  'account.formZoneLong': 'Keep the time zone to {count} characters or fewer.',
  'account.formZoneBad': 'Use a valid IANA time zone, such as Africa/Kampala.',
  'account.formSignedOut': 'You are signed out. Sign in again, then save.',
  'account.formNotFound': 'Your profile could not be found. Sign out and back in, then try again.',
  'account.signInHeading': 'How you sign in',
  'account.signInBoth': 'You can sign in with a password or with Google.',
  'account.signInPassword': 'You sign in with your email address and a password.',
  'account.signInGoogle': 'You sign in with Google. There is no password on this account.',
  'account.signInPhone': 'You sign in with a code sent to your phone.',
  'account.signInOther': 'You sign in with: {methods}.',
  'account.signInNone': 'No sign-in method is recorded for this account.',
  'account.signInUnread': 'Your sign-in methods could not be read just now.',
  'account.resetBody':
    'Send a secure password reset link to your sign-in email. The link expires according to your authentication provider’s settings.',
  'account.resetLink': 'Send reset link',
  'account.noPasswordGoogle':
    'There is no password on this account, so there is nothing to reset — keep using Google to sign in.',
  'account.noPasswordPhone':
    'This account signs in with a phone code, so there is no password to reset.',
  'account.mergeHeading': 'Two accounts, one person',
  'account.mergeBody':
    'If you signed up twice, the accounts can be folded together. The one you keep survives; the other is closed, and both have to agree before anything moves.',
  'account.mergeWaiting': 'Someone is asking to merge an account into this one.',
  'account.mergeNone': 'Nothing is waiting on this account.',
  'account.mergeLink': 'Merging accounts',
  'account.mergeLinkWaiting': 'Merging accounts ({count} waiting)',
  'account.sponsorHeading': 'Sponsored seats',
  'account.sponsorBody':
    'A course can be paid for by somebody else. Ask for one if it is out of reach, or pay for a seat that is waiting — the two sides never learn who the other is.',
  'account.sponsorMine': 'What I have asked for and sponsored',
  'account.sponsorWaiting': 'Seats waiting',
  'account.teachHeading': 'Teaching here',
  'account.teachBody':
    'Teaching is by appointment — nobody becomes a teacher by signing up. If you would like to teach, you can send your qualifications and a link to a lesson you have given, and the owner reads it.',
  'account.teachLink': 'Apply to teach',
  'account.inviteHeading': 'Invite a friend',
  'account.inviteBody':
    'A friend who is new here gets a discount on their first course, and you get one on your next once their payment has stayed past the refund window. Both are discounts, not money, so there is nothing to pay out.',
  'account.inviteLink': 'Your invitation code',
  'account.shareHeading': 'Sharing my learning',
  'account.shareBody':
    'Your progress and certificates are private, including to your family. Invite somebody by email and they accept it themselves; you choose what they see and how long it lasts, and you can end it whenever you like.',
  'account.shareLink': 'Who can see my learning',
  'account.readHeading': 'How this reads',
  'account.readBody':
    'Text size, contrast and motion — applied the moment you choose one, for this browser. Nothing here needs saving, and nothing else changes about the page.',
  'account.readLink': 'Reading preferences',
  'account.termsBody': 'The terms, the privacy notice and the terms for teachers, each versioned.',
  'account.termsAgreed': 'The versions you have agreed to are listed with the time you agreed.',
  'account.termsNone': 'Nothing is waiting for your agreement.',
  'account.termsLink': 'Read them',
  'account.instHeading': 'My institution',
  'account.instBody':
    'A madrasah, school or organisation you belong to. If your email address is at a domain one of them has verified, you can join it; once you are in, it sees counts of its people and never your name or what you studied.',
  'account.instLink': 'Where I belong',
  'account.paidHeading': 'What I have paid',
  'account.paidBody':
    'Every payment that has moved on your billing account, and every refund that has come back, with a running total per currency. A refund you have asked for is listed separately until it actually moves, because asking is not receiving.',
  'account.paidLink': 'See what I have paid',
  'account.toldHeading': 'What I am told',
  'account.toldBody':
    'Messages from the platform appear in your notification centre, not in an inbox or a text message — no delivery provider is configured yet.',
  'account.toldUnreadOne': 'You have {count} unread message.',
  'account.toldUnreadOther': 'You have {count} unread messages.',
  'account.toldNone': 'Nothing is waiting for you.',
  'account.toldChoice':
    'You choose which kinds you want, except for notices that money owed to you did not arrive: those always come.',
  'account.toldLinkUnread': 'Notifications ({count} unread)',
  'account.toldPrefs': 'Choose what you are told',
  'account.dataHeading': 'My data',
  'account.dataBody':
    'Download a copy of what we hold about this account as one file: your profile, the learners you are responsible for, what they have studied and finished, your certificates, orders and receipts, your notes, and who you have shared your learning with.',
  'account.dataDownload': 'Download my data',
  'account.dataSheet': 'As a spreadsheet',
  'account.dataPrint': 'Read or print it',
  'account.dataMore':
    'It now carries more than it did: the discussion posts, reviews and marked work, the support cases, the messages sent to you, and — if you teach — your earnings and payouts.',
  'account.dataWhat': 'What is in it, and what is left out',
  'account.dataRestore':
    'Have a file already? Your profile, notes and bookmarks can be put back on the lessons you are enrolled in; enrolments, certificates and orders cannot, and that page says why.',
  'account.dataRestoreLink': 'Put it back',
  'account.closeHeading': 'Closing this account',
  'account.closeBody':
    'Closing changes your profile, removes some personal information and tries to sign you out. Orders, payments, enrolments and certificates are kept, because a refund or a certificate check still needs them, and some other records remain too. The page lists both sides before anything happens.',
  'account.closeLink': 'Close this account',

  // The family page, its forms, and one learner's page. Written for the same
  // twenty-seven languages as the dashboard (`family.ts`). The family link,
  // the learner-profile button, the progress line and "Cancel" are keys that
  // already existed.
  'family.noneTitle': 'No family yet',
  'family.noneLede':
    'A family lets one adult account hold several children. Each child learns under your account — they do not need an email address or a password.',
  'family.noneAlso':
    'A family holds children, and it can hold you as well — the adult who runs it can learn here too, beside them, so one plan covers everybody. Until you have a family you do not need one to learn: your own account is enough.',
  'family.title': 'Children and progress',
  'family.sameCatalogue':
    'The separate young-learner and adult experiences are not enabled yet, so children and adults currently see the same catalogue.',
  'family.handoverBody':
    'When a learner turns eighteen, their record can become their own account, or be deleted.',
  'family.handoverLink': 'A learner has turned eighteen',
  'family.adultsOne': '{count} adult',
  'family.adultsOther': '{count} adults',
  'family.childrenOne': '{count} child',
  'family.childrenOther': '{count} children',
  'family.alsoHere': 'Also learning here: {names}.',
  'family.noChildren': 'No children yet.',
  'family.ages': 'Ages {from}–{to}',
  'family.bandAdult': 'Adult',
  'family.archived': 'Archived',
  'family.notEnrolled': 'Not enrolled in anything yet.',
  'family.progressLabel': '{name}: {course} progress',
  'family.openLearning': 'Open {name}’s learning',
  'family.progressBadges': 'Progress and badges',
  'family.adultsLine': 'Adults: {list}',
  'family.roleOwner': 'Owner',
  'family.roleGuardian': 'Guardian',
  'family.roleBilling': 'Billing',
  'family.unnamed': 'Unnamed',
  'family.member': '{name} ({role})',
  'family.memberInvited': '{name} ({role}, invited)',
  'family.memberRevoked': '{name} ({role}, removed)',
  'family.createHeading': 'Create your family space',
  'family.createBody':
    'Add children under your adult account. They do not need an email address, password or separate sign-in.',
  'family.createName': 'Family name',
  'family.optional': '(optional)',
  'family.createPlaceholder': 'For example, our family',
  'family.creating': 'Creating…',
  'family.create': 'Create family',
  'family.createNameLong': 'Keep the family name to {count} characters or fewer.',
  'family.createRefused': 'Your family could not be created.',
  'family.createUnconfirmed':
    'We could not confirm that your family was created. Reload the page to check before trying again.',
  'family.addOpen': 'Add a child',
  'family.childName': 'Name',
  'family.childPlaceholder': 'What should we call them?',
  'family.bandLabel': 'Age band',
  'family.childNote':
    'No date of birth and no email address. A child learns under your account, not their own.',
  'family.adding': 'Adding…',
  'family.add': 'Add child',
  'family.childNameMissing': 'Add the child’s name.',
  'family.childBandBad': 'Choose an age band.',
  'family.childNotOwner': 'Only the family owner can add a child.',
  'family.childDeclaration': 'Declare that you are {age} or older before adding a child.',
  'family.childRefused': 'That child could not be added.',
  'family.childUnconfirmed':
    'We could not confirm that the child was added. Reload the page to check before adding them again.',
  'family.signedOut': 'You are signed out. Sign in again, then try once more.',
  'family.noFamily': 'That family does not exist.',
  'family.adultHeadIn': 'You learn here too',
  'family.adultHeadInNamed': 'You learn here too — {name}',
  'family.adultHeadAlone': 'Your learning is separate from this family',
  'family.adultHeadOther': 'Your learning is in another family',
  'family.adultHeadNone': 'You are not a learner yet',
  'family.adultWhyIn':
    'Your courses, progress and certificates sit beside the children’s, so one plan can cover everybody.',
  'family.adultWhyAlone':
    'Joining this family moves your existing learning into it — the same profile, the same courses, the same progress. Nothing is copied and nothing is lost.',
  'family.adultWhyOther':
    'A learner profile belongs to one family at a time. To learn here, take your learning out of the other family first; it keeps its progress either way.',
  'family.adultWhyNone':
    'Adding yourself makes this account a learner inside this family. You keep your own progress, and other adults in the family will be able to see it.',
  'family.joinMove': 'Move my learning into this family',
  'family.joinNew': 'Learn here as myself',
  'family.joining': 'Adding you…',
  'family.leave': 'Take my learning out of this family',
  'family.leaving': 'Taking your learning out…',
  'family.leaveNote':
    'Leaving keeps every course and all of your progress; it only takes your learning out of this family. If you hold a seat on the family plan, whoever manages the plan has to release that seat first.',
  'family.outMoved': 'Your learning moved into this family. Everything you had came with it.',
  'family.outCreated': 'This account is now a learner in this family.',
  'family.outAlready': 'This account already learns in this family.',
  'family.outLeft':
    'Your learning is out of this family. Every course and all of your progress is still there.',
  'family.notMember': 'You are not a member of that family.',
  'family.seatHeld':
    'This learning holds a seat on the family plan. Whoever manages the plan has to release that seat first.',
  'family.notHere': 'This account does not learn inside that family.',
  'family.adultRefused': 'That did not work. Nothing was changed.',
  'family.adultUnconfirmed':
    'We could not confirm that. Reload the page to see where your learning is.',
  'family.backFamily': 'Back to your family',
  'family.noBand': 'No age band',
  'family.goingNone': 'nothing in progress',
  'family.goingOne': '{count} course in progress',
  'family.goingOther': '{count} courses in progress',
  'family.finishedCount': '{count} finished',
  'family.stoppedCount': '{count} stopped',
  'family.nothing': 'Nothing here yet.',
  'family.guardianAdd':
    'A guardian can add a course from the catalogue, choosing this learner when it asks who is learning.',
  'family.stFinished': 'Finished',
  'family.stPaused': 'Paused by the teacher',
  'family.stExpired': 'No longer available',
  'family.noLessons': 'No lessons in this course yet',
  'family.actNever': 'Not started yet',
  'family.actToday': 'Active today',
  'family.actYesterday': 'Active yesterday',
  'family.actDays': 'Active {count} days ago',
  'family.actWeeksOne': 'Active {count} week ago',
  'family.actWeeksOther': 'Active {count} weeks ago',
  'family.actOn': 'Last active {date}',
  'family.cert': 'Certificate {number}',
  'family.certRevoked': 'Certificate {number} — revoked',
  'family.again': 'Look again',
  'family.loginLinked': '{name}’s learner profile is linked.',
  'family.loginUsernameIs': 'The username is {username}.',
  'family.loginRecovered':
    'This was recovered from an earlier attempt. The password set in that earlier attempt remains in effect; the password entered on this retry did not replace it.',
  'family.loginHandOver':
    'Give them the password you chose. They are asked to choose their own, which you will not see, the first time they sign in.',
  'family.loginNotMailbox':
    'The username is a sign-in identifier, not an email mailbox. Contact {email} if you need help with the password.',
  'family.loginDone': 'Done',
  'family.loginTitle': 'Their own login',
  'family.loginSignsIn': '{name} signs in with the username {username}.',
  'family.loginSignsInSince': '{name} signs in with the username {username} — made on {date}.',
  'family.loginCanReset':
    'A verified guardian can request a new password for a trusted child login. Existing sessions may remain active.',
  'family.loginNoReset': 'Password recovery is not available here right now.',
  'family.loginOwnYes': '{name} has chosen their own password. You cannot see it.',
  'family.loginOwnNo':
    '{name} is still using a password a guardian set. They are asked to choose their own when they next sign in.',
  'family.loginSetNew': 'Set a new password',
  'family.loginNewPassword': 'New password',
  'family.loginResetNote':
    'Use at least eight characters. Shared or older sign-ins may require review. Existing sessions may remain active.',
  'family.loginChecking': 'Checking…',
  'family.loginChange': 'Change password',
  'family.loginResetDone': 'The password change was recorded. Existing sessions may remain active.',
  'family.loginDetach': 'Detach this learner',
  'family.loginDetachMeans':
    'This detaches the learner profile but does not delete the sign-in or revoke provider sessions. A trusted identity may also be blocked on database paths that use the platform identity check; other access can remain. Contact {email} to arrange separate sign-in removal. Lessons, progress and certificates remain with the learner.',
  'family.loginWhy': 'Why (optional — kept for the record)',
  'family.loginDetaching': 'Detaching…',
  'family.loginDetachYes': 'Detach the learner',
  'family.loginKeep': 'Keep it',
  'family.loginUnderTwelve':
    '{name} learns through your sign-in. A child can have a login of their own from the age of twelve.',
  'family.loginNotOffered':
    'A new child login is not available for this profile. It may be switched off or an earlier login may need review. Contact {email} for help.',
  'family.loginGive': 'Give {name} their own login',
  'family.loginUsername': 'Username',
  'family.loginFirstPassword':
    'This first password is yours to hand to {name}. It is sent straight to the sign-in service and nobody — including us — can read it back afterwards. When they sign in they are asked to choose their own.',
  'family.loginConfirmTwelve':
    'I confirm that {name} is twelve or older. We do not ask for a date of birth; your answer is recorded.',
  'family.loginMaking': 'Making the login…',
  'family.loginMake': 'Make {name}’s login',
  'family.loginTickFirst': 'Confirm that this child is twelve or older first. Nothing was made.',
  'family.loginTooYoung':
    'A child under twelve does not have a login of their own. They learn through your sign-in. Nothing was made.',
  'family.loginUnconfirmedMake':
    'We could not confirm this login. Refresh the family page or contact {email} before retrying. If you retry, use the original password.',
  'family.loginUnconfirmedReset':
    'We could not confirm the password change. Try signing in with the new password before trying again. A request may still complete for a few minutes.',
  'family.loginUnconfirmedDetach':
    'We could not confirm detachment. Refresh the page or contact {email} before trying again.',
  'family.loginUsernameMissing': 'Choose a username for your child.',
  'family.loginUsernameShort': 'A username needs at least three characters.',
  'family.loginUsernameLong': 'A username can be at most thirty characters.',
  'family.loginUsernameStart': 'A username starts with a letter from a to z or a number.',
  'family.loginUsernameChars':
    'Use only the letters a to z, numbers, dots, dashes and underscores — no spaces.',
  'family.loginPasswordMissing': 'Set a password for your child.',
  'family.loginPasswordShort': 'A password needs at least eight characters.',
  'family.loginUnavailable':
    'Child logins cannot be created on this deployment yet: the server key that makes an account is not configured. Nothing was changed.',
  'family.loginNoChild': 'That child could not be identified.',
  'family.loginGuardianRequired':
    'A current verified guardian with permission to manage this child is needed. Contact {email} for help.',
  'family.loginNotYourChild': 'Only an adult in this child’s family can change their login.',
  'family.loginNoLogin': 'This child has no login to remove.',
  'family.loginMalformed': 'That request could not be read. Nothing was changed.',

  // The buy page and its form (`buy.ts`), for the same twenty-seven languages
  // as the dashboard. The 14-day withdrawal box is not here: its paragraph is
  // the database's, in the version the buyer's choice is recorded against.
  'buy.crumb': 'Buy',
  'buy.eyebrow': 'Checkout',
  'buy.nobodyLead': 'There is nobody to buy this for yet.',
  'buy.nobodyBody':
    'A course purchase covers one learner, so there has to be one to name: you on this account, or a child’s profile in your family.',
  'buy.claim': 'Buy it for myself',
  'buy.claimNote': 'This makes you a learner on this account. It is not a second account.',
  'buy.addChild': 'Add a child instead',
  'buy.backCourse': 'Back to the course',
  'buy.subLead': 'This course is sold as a subscription, not as a one-off purchase.',
  'buy.subBody':
    'Subscriptions are not on sale through this checkout yet. Nothing has been charged.',
  'buy.ambiguousLead': 'This course has more than one price for your country.',
  'buy.ambiguousBody':
    'We will not choose a currency on your behalf. Contact us and we will set the right one, then you can buy it.',
  'buy.noPriceLead': 'This course is not priced for {country} yet.',
  'buy.noPriceAny': 'This course is not priced for your country yet.',
  'buy.noPriceBody':
    'Nothing has been charged. Contact us and we will open your market, then you can buy it.',
  'buy.hasAlready': '{name} already has this course. This purchase is for another learner.',
  'buy.noProviderLead': 'No payment provider is connected yet.',
  'buy.noProviderBody':
    'You can place this order and it will be saved, but it cannot be paid until a provider is connected. Nothing is charged, and the course does not open until payment is confirmed.',
  'buy.noProviderHere':
    'No payment service connected to this platform collects the currency this course is priced in here: {currency}.',
  'buy.closedLead': 'Checkout is not open yet.',
  'buy.closedBody':
    'This platform is not taking payment for courses at the moment, so no order can be placed and nothing has been charged. Free courses can still be joined from the course page.',
  'buy.notOnSale': 'This course is not on sale to you at the moment, so there is nothing to pay.',
  'buy.payHeading': 'What you will pay',
  'buy.pricedFor': 'Priced for {country}.',
  'buy.standardPrice': 'The standard price.',
  'buy.oneOff': 'One-off purchase, not a subscription.',
  'buy.accessNote':
    'Access starts when payment is confirmed, not when you press the button. The order is listed on your orders page either way.',
  'buy.whoFor': 'Who is this for?',
  'buy.choose': 'Choose a learner',
  'buy.learnerChild': '{name} (child)',
  'buy.whoNote': 'One purchase covers one learner. To buy for two children, buy it twice.',
  'buy.forOne': 'This purchase is for {name}.',
  'buy.codeLabel': 'Discount code',
  'buy.checkPrice': 'Check the price',
  'buy.checking': 'Checking…',
  'buy.codeNote':
    'Have a code? Enter it here. If it does not apply to this course, you will be told before anything is charged.',
  'buy.quoteFailed': 'That price could not be worked out. Try again.',
  'buy.quoteSimple': 'You would pay {amount}.',
  'buy.quoteList': 'List price {amount}',
  'buy.quoteOffCode': '{code} takes off {amount}',
  'buy.quoteOff': 'discount {amount}',
  'buy.quoteTax': 'tax {amount}',
  'buy.quoteFee': 'fee {amount}',
  'buy.quotePay': 'you pay {amount}.',
  'buy.quoteTaxNote': 'Tax and fees are worked out from the price after any discount.',
  'buy.quoteHolds': 'Nothing is reserved until you place the order.',
  'buy.payWith': 'Pay with',
  'buy.phoneLabel': 'Mobile money number',
  'buy.phoneNote': 'The number that will be asked to approve the payment.',
  'buy.phoneCountry':
    'A number written without a country code is read as a number of this country: {country}. Its code: {dial}.',
  'buy.continue': 'Continue to payment',
  'buy.starting': 'Starting…',
  'buy.noProviderNote': 'This order will be recorded but cannot be paid yet.',
  'buy.approve':
    'Approve the payment on your phone. Your course unlocks once the payment is confirmed. This can take a moment.',
  'buy.orderSaved': 'Your order was saved.',
  'buy.signedOut': 'You are signed out. Sign in again, then try once more.',
  'buy.whyClosed': 'Checkout is not open yet, so no order was placed. Nothing has been charged.',
  'buy.whyNoCourse': 'This course cannot be bought at the moment.',
  'buy.whyNoPrice': 'This course is not on sale at the moment. Reload the page to check.',
  'buy.whyOwned': 'That learner already has this course, so buying it again would add nothing.',
  'buy.whyChoose': 'Choose who this course is for.',
  'buy.whyNotYours': 'That learner is not on your account. Reload the page and choose again.',
  'buy.codeUnknown': 'That code is not one we recognise. Check it and try again.',
  'buy.codeNotNow': 'That code is not running at the moment: it has ended, or has not started yet.',
  'buy.codeNotHere': 'That code is not available in your country.',
  'buy.codeNotCourse': 'That code is not for this course.',
  'buy.codeOwn':
    'That is your own invitation code, so it cannot be used on your own purchase. It is for the friend you send it to.',
  'buy.codeNewOnly': 'That code is only for people who have not bought anything before.',
  'buy.codeUsedUp': 'That code has been used up.',
  'buy.codeUsedYou': 'You have already used that code as often as it allows.',
  'buy.codeUsedFamily': 'Your family has already used that code as often as it allows.',
  'buy.codeFree':
    'That code would make the course entirely free, which this checkout cannot take. Contact us and we will enrol you directly.',
  'buy.codeCurrency':
    'That code is in a different currency from this course, so it cannot be used here.',
  'buy.codeNothing': 'That code takes nothing off this order.',
  'buy.whyFree': 'This course is free. Join it from the course page.',
  'buy.whyWithdrawal':
    'Your choice about the 14-day withdrawal right could not be recorded, so payment was not started. Nothing has been charged.',
  'buy.whyNoProvider': 'No payment provider is connected yet, so this order cannot be paid.',
  'buy.whyPhone': 'That phone number is not valid. Check it and try again.',
  'buy.whyProvider': 'The payment could not be started. Look at your orders before trying again.',
  'buy.refused': 'The order could not be placed. Nothing has been charged.',
  'buy.unconfirmed':
    'We could not confirm whether your order was placed. Look at your orders before trying again.',

  // Closing an account and its form (`close.ts`), for the same twenty-seven
  // languages as the dashboard. Every hedge here is deliberate: the page
  // must not promise a deletion that does not happen.
  'close.title': 'Close this account',
  'close.already': 'This account is already closed.',
  'close.alreadyNote':
    'The profile has been changed, but some records and files may remain. The sign-in is held by the sign-in provider; if it is still there, removing it is a separate step. Being on the list for removal is not proof that it has been removed.',
  'close.lede':
    'You are signed in as {who}. This closes the account, changes your profile and removes some personal information. Some records and stored files remain, as explained below.',
  'close.ledeUnnamed':
    'This closes the account you are signed in to, changes your profile and removes some personal information. Some records and stored files remain, as explained below.',
  'close.goesHeading': 'Removed or changed when the account closes',
  'close.goesProfile': 'Your name, photo, time zone and country',
  'close.goesNotes': 'Lesson notes and bookmarks',
  'close.goesSaved': 'Saved courses and the notes on them',
  'close.goesReviews':
    'Your course reviews are removed. Discussion posts stay as threads, with what you wrote replaced.',
  'close.goesAnswers':
    'The current answer text on your own learner profile is cleared. Earlier revision snapshots and attached files can remain under separate retention rules.',
  'close.goesSharing': 'Live sharing links, invitations and guardian access',
  'close.goesMessages':
    'Platform notifications and outgoing-message records about you. Email that has already been delivered cannot be recalled.',
  'close.goesAppointment':
    'If this account holds a safeguarding or refund-approval appointment, closing it needs individual review. Contact {contact}.',
  'close.goesChildren':
    'A child profile in a family with no other active member may be closed. If it has a separate login, or coursework under a safeguarding hold, closing the account yourself is paused for individual review: contact {contact}. Other eligible child learning records, including coursework, are scheduled for removal after thirty days. Stored files need a separate deletion step.',
  'close.staysHeading': 'Records that remain',
  'close.staysMoney': 'Orders, payments and refunds: the ledger a refund depends on',
  'close.staysProgress':
    'Your own enrolments and lesson progress. Eligible child records are scheduled for removal thirty days after closure.',
  'close.staysCertificates': 'Certificates, under the number they were issued with',
  'close.staysSupport':
    'Support cases. The text of cases you opened is replaced, and messages you wrote are removed, including messages in other people’s cases. If a case is under a safeguarding pause, its content is kept until the pause is released, and it may identify you. The platform tries to replace your display name in staff replies and resolution notes, but other names or identifiers may remain. A case is due for deletion three years after it closes.',
  'close.staysAudit': 'The audit record that the account was closed',
  'close.staysFingerprint':
    'A fingerprint of your sign-in address, not the address itself, so that support can answer “was my account erased?” once the sign-in is gone',
  'close.staysHolder':
    'On a certificate, the holder’s name is replaced with {label}; its number and the other details recorded on it remain. A child’s certificate also keeps its number after the learning record is removed.',
  'close.undoHeading': 'This cannot be undone',
  'close.undoSessions':
    'The app tries to sign you out, but other sessions and the provider sign-in may remain until they are separately revoked or removed. If you are a teacher with a course in review or published, the platform owner has to close the teaching account first; this page will say so if that applies to you.',
  'close.undoSignInLead': 'Closing the account does not delete the sign-in.',
  'close.undoSignIn':
    'It is held by the sign-in provider rather than by AyahSpring, so closing the account puts it on the platform owner’s list for a separate removal step if it is still there. Before removal is recorded, the database checks that the identity is absent from its authentication table; that is not proof about all provider copies.',
  'close.confirmLabel': 'Type {name} to confirm',
  'close.confirmNote':
    'The button becomes available when the name matches exactly. This cannot be undone, and there is no cooling-off period.',
  'close.nameless': 'This account has no name to type. Add one in account settings first.',
  'close.button': 'Close my account for good',
  'close.closing': 'Closing…',
  'close.keep': 'Keep my account',
  'close.signedOut': 'You are signed out. Sign in again to close this account.',
  'close.noAccount': 'There is no account here to close.',
  'close.nameMissing': 'Type your name to confirm.',
  'close.nameMismatch': 'The name does not match. Type it exactly as it appears above.',
  'close.teaching':
    'You still have a course in review or published. Ask the platform owner to close the teaching account first. Nothing was changed.',
  'close.board':
    'You sit on a scholarly board. Ask the platform owner to remove you from it first. Nothing was changed.',
  'close.held':
    'This account is linked to a separate child login, or to coursework that is being held, so closing it needs individual review. Nothing was changed. Contact {contact}.',
  'close.appointment':
    'This account holds a safeguarding or refund-approval appointment, so closing it needs individual review. Nothing was changed. Contact {contact}.',
  'close.refused':
    'This account could not be closed, and nothing was changed. If this keeps happening, contact {contact}.',
  'close.unconfirmed':
    'We could not confirm whether your account closed. Before trying again, reload this page to see, or contact {contact}.',

  // A copy of your data, the page that prints it and the words the download
  // link says (`export.ts`), for the same twenty-seven languages as the
  // dashboard. "A copy", never "everything": the export leaves things out
  // on purpose and the page lists them.
  'export.crumb': 'Export',
  'export.title': 'Get a copy of your data',
  'export.lede':
    'One copy of what this platform holds about you, with the exceptions listed below: your account, the courses you are enrolled in, what you have written, what you have been marked on, what you have bought, and the messages you have been sent.',
  'export.how':
    'Each copy is made when you ask for it, so it is current at that moment. You can make ten copies an hour; the limit protects the platform and is not meant to restrict you.',
  'export.cap':
    'A list longer than {count} rows is cut at that number, and the copy names every list that was cut.',
  'export.json': 'Download the copy (JSON)',
  'export.jsonNote':
    'The whole copy as one JSON file: every field, including the ones no screen shows. It opens in any text editor. For a developer, or for keeping a copy you can check later.',
  'export.sheet': 'Download the copy (spreadsheet)',
  'export.sheetNote':
    'A spreadsheet with one section for each part of your account and a blank line between sections. It opens in Excel, Numbers, LibreOffice or Google Sheets.',
  'export.read': 'Read it here, or save it as a PDF',
  'export.readNote':
    'A page you can read in the browser and print, or save as a PDF from your own print dialog. Your browser makes the PDF itself. Opening the page counts as one of your ten copies.',
  'export.english':
    'The names of the sections and fields inside the copy are in English, because those are the names the records are stored under.',
  'export.audit':
    'Every copy is recorded in the audit trail, with the date and how many rows each section held. That record is what makes an unexpected copy of somebody’s data traceable.',
  'export.preparing': 'Making your copy…',
  'export.done': 'Your copy was made and handed to your browser to save.',
  'export.limit':
    'Ten copies have been made in the last hour, which is the limit. Wait a little, then ask again.',
  'export.failed': 'The copy could not be made just now. Ask again in a moment.',
  'export.signedOut': 'You are signed out. Sign in again to get a copy.',
  'export.inHeading': 'What is in it',
  'export.inAccount': 'Your account',
  'export.inAccountNote':
    'Display name, language, time zone, country, status, and the roles you hold (teacher, reviewer, staff), if any.',
  'export.inLearners': 'Learner profiles',
  'export.inLearnersNote':
    'Your own, and those of learners for whom you are a currently verified guardian with permission to see progress. Their enrolments, progress, attempts and certificates come with them.',
  'export.inWrote': 'What you wrote',
  'export.inWroteNote':
    'Lesson notes, bookmarks, saved courses and the private note you put beside one, reviews, discussion posts, assignment submissions and quiz answers.',
  'export.inGuardians': 'Who you are responsible for, and who may see you',
  'export.inGuardiansNote':
    'Every child you are a guardian of, what you are allowed to see and manage, and when that was verified; and, the other way round, whoever the platform has verified as a guardian of you.',
  'export.inInvited': 'People you invited',
  'export.inInvitedNote':
    'The address you sent a share to, what you shared, and whether it was accepted. Not the link itself: the link is what lets its holder in.',
  'export.inMoney': 'Money',
  'export.inMoneyNote':
    'Orders on any account you belong to, what was bought, and, if you teach, your earnings and payouts. Amounts appear exactly as recorded, in their own currency.',
  'export.inSupport': 'Support and messages',
  'export.inSupportNote':
    'Cases you opened, the replies you can already see, every notification sent to you, and the email the platform has sent or queued on your behalf, with any invitation link blanked out.',
  'export.inActivity': 'Activity and devices',
  'export.inActivityNote':
    'The events recorded about your use of the product, and the devices registered for offline lessons. Reports for teachers and staff are counted from the same events.',
  'export.outHeading': 'What is not in it, and why',
  'export.outOthers': 'Other people’s words',
  'export.outOthersNote':
    'A reply under your post, a classmate’s message, a teacher’s note about a different learner: that is their data, not yours, even where it concerns you.',
  'export.outSignIn': 'Your sign-in address and password',
  'export.outSignInNote': 'Both are held by the sign-in provider, outside this database.',
  'export.outStaff': 'Internal staff notes',
  'export.outStaffNote':
    'How the team talks to itself about a support case or a review. Publishing those notes would make them useless, and they are not a record about you.',
  'export.outFiles': 'Uploaded files themselves',
  'export.outFilesNote':
    'Attachments are listed by reference. Copying every stored video into one document is a different feature, with its own size limits.',
  'export.outTokens': 'Credential tokens',
  'export.outTokensNote':
    'Certificate verification tokens and sharing links are what let other people in. Printing them in a copy is how they stop being secret.',
  'export.outBoards': 'Your posts in the students’ and the teachers’ discussion',
  'export.outBoardsNote':
    'There you write under a username, so that a post does not carry your name. A copy that sets those posts beside your name would undo that. They stay in the discussion, where you can read them and take one back. The questions and answers you wrote in a course are a different thing: they are in the copy.',
  'export.after':
    'Downloading is one direction and restoring is the other: part of a copy can be put back on this account or on a new one. Closing your account is separate and cannot be undone; what happens to each kind of record is written on that page.',
  'export.printCrumb': 'To print',
  'export.printTitle': 'A copy of your data',
  'export.printLede':
    'Print this page, or use your browser’s print dialog to save it as a PDF. Your browser makes the PDF itself.',
  'export.printCounts':
    'Opening this page made a copy: it counts as one of the ten an hour and is recorded like a download. Reloading the page makes another.',
  'export.printMade': 'Made: {when}',
  'export.printCut': 'These lists were longer than the limit and were cut: {lists}',
  'export.printSheet': 'Download as a spreadsheet',
  'export.printJson': 'Download as JSON',
  'export.printEmpty': 'There is nothing recorded against this account yet.',
  'export.printSame':
    'This is the same record the two downloads contain. What is left out on purpose, and why, is on the export page.',
  'export.printBack': 'Back to the export page',

  // The reading settings and the words their three controls say
  // (`reading.ts`), for the same twenty-seven languages as the dashboard.
  // What is built and what was tested, said apart: nothing here is a claim
  // nobody measured.
  'reading.title': 'How this reads',
  'reading.crumb': 'Reading',
  'reading.lede':
    'Four settings, applied the moment you choose them. They belong to this browser, not to your account: a phone and a laptop want different sizes, and a shared device should not inherit somebody else’s choice. You do not need to be signed in to use them.',
  'reading.now': 'These are the settings in this browser.',
  'reading.saved': 'Saved for this browser.',
  'reading.notKept':
    'This browser would not keep the setting. It applies to this page only and will be gone on the next one.',
  'reading.textLegend': 'Text size',
  'reading.textNormal': 'Normal',
  'reading.textNormalNote': 'The size the rest of the platform uses.',
  'reading.textLarge': 'Larger',
  'reading.textLargeNote': 'One step up, for headings and body text together.',
  'reading.textLargest': 'Largest',
  'reading.textLargestNote':
    'Two steps up. Rows that sit side by side stack, so words are not squeezed.',
  'reading.contrastLegend': 'Contrast',
  'reading.contrastNormal': 'Normal',
  'reading.contrastNormalNote': 'White and green, as the platform was designed.',
  'reading.contrastHigh': 'Stronger outlines',
  'reading.contrastHighNote':
    'Darker secondary text, darker borders, a plain white background and a thicker outline around whatever the keyboard is on. Useful in bright light and on a dim screen.',
  'reading.motionLegend': 'Motion',
  'reading.motionSystem': 'Follow my device',
  'reading.motionSystemNote':
    'If your device asks for less motion, the platform already listens to it.',
  'reading.motionReduce': 'Always reduce motion',
  'reading.motionReduceNote':
    'Turns off transitions and animated scrolling even when the device does not ask.',
  'reading.reset': 'Back to the defaults',
  'reading.trueHeading': 'What is already true without setting anything',
  'reading.keyboard': 'The keyboard works.',
  'reading.keyboardNote':
    'Whatever the keyboard is on has a visible outline, and the first stop on every page is a link that skips to the content. A control that can be reached only with a mouse or a finger is a fault, and we want to hear about it.',
  'reading.device': 'Your device’s own settings are honoured.',
  'reading.deviceNote':
    'If your device asks for less motion, the platform reduces it; the setting above is for a device that does not ask. The interface also opens in the language your device asks for, when that language is offered.',
  'reading.colours': 'Text colours are measured.',
  'reading.coloursNote':
    'The main text and background colours of the normal design are checked, by an automatic test every time the platform changes, against the contrast that international accessibility guidelines ask of ordinary text.',
  'reading.names': 'Forms carry names.',
  'reading.namesNote':
    'Inputs are built with a label a screen reader can announce, and a wide table scrolls inside its own frame rather than pushing the page sideways.',
  'reading.arabic': 'Arabic is set as Arabic.',
  'reading.arabicNote':
    'A course title, a lesson name, a teacher’s name and the name on a certificate are set in the script they were written in, with the reading direction the words themselves ask for. Screen readers are told which passages are Arabic, so they can change voice.',
  'reading.mixed': 'A mixed name is still one name.',
  'reading.mixedNote':
    'A title in two scripts is not forced into one direction: each part is set in its own script, and the browser joins them in the order a reader would say them.',
  'reading.langHeading': 'Language',
  'reading.offered': 'The interface is translated, and it says how completely.',
  'reading.offeredNote':
    'Languages offered besides English: {count}. The language page states for each one how much of it is actually translated. Where a screen has not been written in your language it is shown in English, whole, rather than as English sentences among translated ones. The teaching and staff screens and some account, family and payment pages have not been prepared for translation yet and are in English for everyone. Course titles, lessons and comments stay in the language their author wrote them in.',
  'reading.rtl': 'Right-to-left languages turn the whole page around.',
  'reading.rtlNote':
    'A right-to-left course shown inside a left-to-right interface keeps its own direction. Choosing one of these languages mirrors the top bar, the navigation, the notices and the footer: {languages}.',
  'reading.browser': 'The choice of language is kept on this browser, not on your account.',
  'reading.browserNote':
    'Language is read before anybody signs in, so the same person on another device gets that device’s language until they change it there too.',
  'reading.unreviewed': 'No translation has been read by a first-language speaker yet.',
  'reading.unreviewedNote':
    'They were written by the people who built the platform. If a word looks wrong to you, that is our mistake, and the language page says so for every language it offers.',
  'reading.missingHeading': 'What is not here yet',
  'reading.back': 'Back to my account',

  // Putting a copy of your data back, and the words its form says
  // (`restore.ts`), for the same twenty-seven languages as the dashboard.
  // "Put back", never "restore everything": a file brings back what the
  // reader wrote and nothing the platform wrote about them. The refusals
  // and reasons are this page's own sentences; none is the database's.
  'restore.title': 'Put your data back',
  'restore.crumb': 'Restore',
  'restore.lede':
    'If you downloaded a copy of your data and want it back, on this account after a break or on a new account, this page reads that file and puts back the part of it that you wrote.',
  'restore.canHeading': 'What can come back',
  'restore.canProfile': 'Your profile',
  'restore.canProfileNote':
    'Name, language, time zone and country. Only where the file differs from what is here now, and only values this platform can hold.',
  'restore.canNotes': 'Your notes and bookmarks',
  'restore.canNotesNote':
    'Put back on the lessons they were written on, but only in courses you are enrolled in now. A note belongs to an enrolment, so a course you have left has nowhere to put it.',
  'restore.cannotHeading': 'What cannot, and why',
  'restore.cannotEnrol': 'Enrolments',
  'restore.cannotEnrolNote':
    'An enrolment is an entitlement, and sometimes a paid one. A file that could grant one would be a file that gives courses away. Enrol again, then use the file a second time: your notes will find their lessons.',
  'restore.cannotCert': 'Certificates',
  'restore.cannotCertNote':
    'A certificate is issued by the platform. One written from a file would be a forgery that passes the check. The numbers in your file are still real, and the certificate check still confirms them.',
  'restore.cannotMoney': 'Orders, refunds and progress',
  'restore.cannotMoneyNote':
    'These are records of what happened here, kept by the platform. Putting one back from a file would be a claim, not a copy. Your receipts stay in the file for your own records.',
  'restore.cannotPublished': 'What you published, and what you were marked on',
  'restore.cannotPublishedNote':
    'Reviews, discussion posts and assignment submissions were each published here and, where it was needed, moderated. Posting them again from a file would publish words nobody has read again.',
  'restore.cannotPeople': 'Children, roles and permissions',
  'restore.cannotPeopleNote':
    'A child’s profile records who its guardian is, and a staff role is given by a person, not carried in a file. Both are added through the screens that record who did it.',
  'restore.cannotHistory': 'Your activity history',
  'restore.cannotHistoryNote':
    'It is a record of what happened here and can only be added to. A history brought in from a file would be an invented one.',
  'restore.cannotSignIn': 'Your sign-in address and password',
  'restore.cannotSignInNote':
    'Both are kept by the sign-in service, apart from this record. Sign in with the address you want to use; a file cannot set it.',
  'restore.foot':
    'Nothing is written until you have seen what would be written. Putting a file back is recorded in the audit trail, with what it put back.',
  'restore.fileLabel': 'The JSON file the export page downloaded',
  'restore.fileHint':
    'The spreadsheet and the printable copy are for reading; this page needs the JSON file. Its name begins with: {name}',
  'restore.check': 'Check this file',
  'restore.checking': 'Checking…',
  'restore.another': 'Choose another file',
  'restore.apply': 'Put back what can be put back',
  'restore.applying': 'Putting back…',
  'restore.different': 'Put back a different file',
  'restore.errLarge':
    'This file is larger than a copy of your data can be. Choose the JSON file that the export page downloaded.',
  'restore.errNotJson':
    'This file is empty or is not JSON. Choose the JSON file that the export page downloaded; the spreadsheet and the printable copy cannot be put back.',
  'restore.errNotExport':
    'This file holds JSON, but it is not a copy of your data made by this platform.',
  'restore.errNewer':
    'This copy was made by a newer version of the platform than this one reads, so it cannot be put back here.',
  'restore.errSignedOut':
    'You are signed out. Sign in again, then choose the file again. Nothing was changed.',
  'restore.errCheckFailed':
    'The file could not be checked, and nothing was changed. Check your connection and try again.',
  'restore.errRefused': 'The platform refused this file. Nothing was changed.',
  'restore.unconfirmed':
    'We could not confirm whether the file was put back. Check the file again: an entry that is already here is skipped, so nothing is written twice.',
  'restore.resultCheck': 'What this file would put back',
  'restore.resultApplied': 'What this file put back',
  'restore.resultNothing': 'Nothing in this file can be put back as things stand.',
  'restore.resultAllHere': 'What this file can put back is already here.',
  'restore.lineNotes': 'Notes: {count}',
  'restore.lineMarks': 'Bookmarks: {count}',
  'restore.lineProfile': 'Profile details: {fields}',
  'restore.lineHere': 'Already here and left as they are: {count}',
  'restore.skippedHeading': 'Left in the file, and why',
  'restore.nothingWritten': 'Nothing has been written yet. Checking a file changes nothing.',
  'restore.afterApplied':
    'Your file has not changed, so it can be used again: an entry that is already here is skipped, not written twice. What a file never puts back is listed further down this page.',
  'restore.fieldCountry': 'Country',
  'restore.whereEntry': 'A saved entry',
  'restore.whyNameBlank': 'The name in the file is blank, and a profile cannot have a blank name.',
  'restore.whyNameLong':
    'The name in the file is too long. The most characters a name may have: {count}',
  'restore.whyLanguage':
    'The language in the file is not written in a form the profile can hold. In the file: {value}',
  'restore.whyTimezone':
    'The time zone in the file is not one this platform knows. In the file: {value}',
  'restore.whyCountry':
    'The country in the file is not a two-letter country code. In the file: {value}',
  'restore.whyNotList': 'A part of this file is not a list, so it could not be read.',
  'restore.whyCapped':
    'This list is longer than is read at one time, so only its beginning is read. Entries read: {read}. Entries in the file: {held}',
  'restore.whyOff':
    'Notes and bookmarks are switched off on this platform, so there is nowhere to put them. They are still in your file.',
  'restore.whyNoteEmpty': 'This note has no text.',
  'restore.whyNoteLong': 'This note is too long. The most characters a note may have: {count}',
  'restore.whyNoLesson': 'This entry names no lesson, so there is nothing to attach it to.',
  'restore.whyNotEnrolled': 'You are not enrolled now in a course that has a lesson of this name.',
  'restore.whyAmbiguous':
    'More than one of your courses has a lesson of this name, and the file cannot say which.',
  'restore.whyDiffers':
    'You have since written a different note on this lesson, and it was not replaced.',
  'restore.whyNoAccess':
    'An active enrolment in this course, and access to this lesson, are needed.',
  'restore.whyOther': 'This entry could not be put back.',

  // The phone number card on the account page (`phone.ts`), for the same
  // twenty-seven languages as the dashboard. Each reason a number cannot be
  // kept is the card's own sentence; none is the database's. It says the
  // number is kept and who may read it, and that nothing is sent to it.
  'phone.heading': 'Your phone number',
  'phone.lede':
    'It is kept in one form, the country code and then the number, so that a call from any country reaches the same phone. You see it here, and platform staff are allowed to read it.',
  'phone.storedAs': 'Kept as: {number}',
  'phone.country': 'Country',
  'phone.number': 'Phone number',
  'phone.help':
    'Write it any way you like: with spaces, with brackets, with a zero in front or with a plus sign. It is read the same way.',
  'phone.willStore': 'It will be kept as: {number}',
  'phone.whyCountry': 'Choose the country this number belongs to.',
  'phone.whyEmpty': 'Type a phone number.',
  'phone.whyLetters': 'A phone number cannot have letters in it.',
  'phone.whyPunctuation': 'Type the digits of the number. So far there are only signs.',
  'phone.whyPlus': 'A number has one plus sign at most, and only at the beginning.',
  'phone.whyOtherCountry':
    'This number begins with {begins}, and a number from the country chosen begins with {dial}. Choose the country the number belongs to.',
  'phone.whyLength':
    'Digits a number from this country has after the country code: {digits}. Digits this number has: {count}',
  'phone.whyLengthRange':
    'In this country the number of digits after the country code has two limits. Fewest: {min}. Most: {max}. In this number: {count}',
  'phone.whyTrunk': 'The digit {digit} written in front of the number is not counted.',
  'phone.whyNoDial':
    'No code is on record here for that country, so a number from there cannot be kept yet.',
  'phone.save': 'Save my number',
  'phone.update': 'Change my number',
  'phone.saving': 'Saving…',
  'phone.remove': 'Remove my number',
  'phone.saved': 'Your phone number has been saved.',
  'phone.removed': 'Your phone number has been removed.',
  'phone.signedOut': 'You are signed out. Sign in again, then try once more. Nothing was changed.',
  'phone.off': 'Phone numbers are not being collected at the moment. Nothing was changed.',
  'phone.refused': 'The platform did not accept this number. Nothing was changed.',
  'phone.unconfirmed':
    'No answer came back, so it is not known whether your number changed. Reload this page to see what is kept.',
  'phone.paused':
    'Phone numbers are not being collected at the moment. Your number is kept until you remove it.',
  'phone.renewalPromptHeading': 'Renewal phone prompts',
  'phone.renewalPromptBody':
    'You may separately allow your saved number to be used for phone prompts about subscription renewals. This does not authorize a payment or automatic collection. No renewal phone messages are sent at present.',
  'phone.renewalPromptAllow': 'Allow phone prompts about renewals',
  'phone.renewalPromptWithdraw': 'Withdraw permission',
  'phone.renewalPromptWorking': 'Saving…',
  'phone.renewalPromptSaved': 'Your phone-prompt choice has been saved.',
  'phone.renewalPromptFailed':
    'The choice could not be confirmed. Reload this page to see what is saved.',
  'phone.foot':
    'Nothing is sent to this number: no messaging service is connected to this platform. No staff screen shows it yet.',

  // The merge screen (`merge.ts`), for the same twenty-seven languages as
  // the dashboard. Each reason a merge cannot run and each refusal is the
  // screen's own sentence; none is the database's. It lists what moves, what
  // is deleted and what stays, and never says that everything moves.
  'merge.title': 'Merging accounts',
  'merge.back': 'Account settings',
  'merge.heading': 'Merging accounts',
  'merge.lede':
    'If you signed up twice, one account can be moved into the other, so that your courses and certificates are in one place. Both accounts have to agree, and the account that is moved is closed afterwards.',
  'merge.unread': 'The merge requests could not be read just now. Nothing was changed.',
  'merge.off':
    'Merging accounts is switched off on this platform. Nothing on this page can be done until the owner switches it on.',
  'merge.foot': 'Each merge is written into the platform’s record of changes, with what was moved.',
  'merge.closeInstead':
    'To close a second account instead of merging it, sign in to that account and close it there.',
  'merge.closeLink': 'Closing an account',
  'merge.inHeading': 'Another account is asking to be merged into this one',
  'merge.inLede':
    'If this is you on a second account, agreeing moves that account’s learning, roles and details into this one and closes that account. It cannot be undone. If it is not you, decline. Nothing happens until you answer.',
  'merge.noName': 'An account with no name',
  'merge.inMerged': 'Merged. The other account is closed.',
  'merge.inExpired':
    'This request ran out before it was answered. Ask again from the other account.',
  'merge.whatMoves':
    'What moves: that account’s learning record with its progress and certificates, its roles, its notifications, its phone number and the courses it made. What stays: the record of what that account did, such as the orders it placed.',
  'merge.whatGoes':
    'What is deleted: where both accounts have a note or a bookmark on the same lesson, or the same notification, the one on this account is kept and the other is deleted. So is the other account’s phone number, if this account already has one.',
  'merge.confirmLabel': 'Type the name of this account to confirm: {name}',
  'merge.needName':
    'This account has no name yet. Add one in the account settings first: a merge is confirmed by typing it.',
  'merge.accept': 'Merge it into this account',
  'merge.accepting': 'Merging…',
  'merge.decline': 'Decline',
  'merge.cannotUndo':
    'This cannot be undone. The other account is closed and its name and details are removed. Its sign-in stays with the sign-in service until it is deleted there.',
  'merge.blockSame': 'Both sides of this request are the same account.',
  'merge.blockAbsorbedClosed': 'The account that would be moved is closed.',
  'merge.blockTargetClosed': 'The account it would be moved into is closed.',
  'merge.blockPayouts':
    'The account that would be moved has payouts on their way: {count}. Wait until they are finished.',
  'merge.blockBilling':
    'The account that would be moved shares billing accounts with other people: {count}. A merge cannot move another person’s payment arrangements.',
  'merge.blockReviewers':
    'Both accounts are on the reviewer register. The owner decides which entry stays.',
  'merge.blockHouseholds':
    'Each account is a learner in a different family. A merge cannot move one person’s learning into another family.',
  'merge.blockSameCourse':
    'Both accounts have started the same course: {title}. The platform cannot choose which progress is the real one. Finish the course on one account, or leave it, before merging.',
  'merge.blockOwner':
    'The account that would be moved holds an owner’s appointment on this platform. It has to be looked at individually before it can be merged.',
  'merge.blockOther':
    'This merge cannot run now, and this page has no sentence for the reason. Ask the platform’s staff before trying again.',
  'merge.noteJoin':
    'The two learning records become one. What the record on this account already has stays as it is.',
  'merge.noteMoves': 'The learning record moves across whole, with its progress and certificates.',
  'merge.outHeading': 'Move this account into another one',
  'merge.outLede':
    'If you have two accounts and this is the one you no longer want, type the email address of the account you want to keep. The request waits there until somebody signs in to that account and agrees. That is how the platform knows you control both.',
  'merge.emailLabel': 'Email address of the account to keep',
  'merge.emailHelp':
    'That account has to agree before anything moves. This account is closed afterwards, and closing it cannot be undone.',
  'merge.ask': 'Ask to be merged',
  'merge.asking': 'Asking…',
  'merge.listHeading': 'Requests made from this account',
  'merge.listInto': 'Into the account whose address you typed',
  'merge.waitingUntil': 'Waiting until {date}',
  'merge.nothingMoved': 'Nothing needed moving.',
  'merge.withdraw': 'Withdraw',
  'merge.stPending': 'Waiting',
  'merge.stCompleted': 'Merged',
  'merge.stDeclined': 'Declined',
  'merge.stCancelled': 'Withdrawn',
  'merge.stExpired': 'Ran out',
  'merge.movedHeading': 'What was moved',
  'merge.mvLearner': 'The learning record',
  'merge.mvEnrolments': 'Enrolments: {count}',
  'merge.mvCertificates': 'Certificates: {count}',
  'merge.mvGrants': 'Access grants: {count}',
  'merge.mvReviews': 'Reviews: {count}',
  'merge.mvAttempts': 'Assessment attempts: {count}',
  'merge.mvSubmissions': 'Assignments: {count}',
  'merge.mvCohorts': 'Dated classes: {count}',
  'merge.mvAttendance': 'Live classes attended: {count}',
  'merge.mvCases': 'Support cases: {count}',
  'merge.mvNotifications': 'Notifications: {count}',
  'merge.mvRoles': 'Roles: {count}',
  'merge.mvNotes': 'Lesson notes: {count}',
  'merge.mvBookmarks': 'Bookmarks: {count}',
  'merge.mvGuardianships': 'Guardian links: {count}',
  'merge.stayed':
    'Records that stayed with the closed account, because this account already held the same thing: {count}.',
  'merge.asked':
    'The request is recorded. If that address belongs to an account, the request is waiting there: sign in to that account to agree to it. You are not told whether the address has an account.',
  'merge.withdrawn': 'The request is withdrawn. Nothing was moved.',
  'merge.merged': 'The accounts are merged. The other account is closed.',
  'merge.declined': 'Declined. Both accounts are as they were.',
  'merge.errSignedOut':
    'You are signed out. Sign in again, then try once more. Nothing was changed.',
  'merge.errEmail': 'Type the email address of the account you want to keep.',
  'merge.errNoAccount': 'No account has that email address. Nothing was changed.',
  'merge.errSameAccount':
    'That is the address of this account. Type the address of the other one, the account you want to keep.',
  'merge.errPending':
    'A request from this account is already waiting. Withdraw it before you ask another account.',
  'merge.errTooMany':
    'This account has asked for a merge too many times in one day. Try again tomorrow. Nothing was changed.',
  'merge.errNoRequest': 'That request is no longer there. Nothing was changed.',
  'merge.errNotYours': 'This account cannot answer that request. Nothing was changed.',
  'merge.errName':
    'The name typed is not the name of this account, letter for letter. Nothing was changed.',
  'merge.errBlocked':
    'This merge cannot run now. Nothing was moved. Reload this page to see the reason beside the request.',
  'merge.errExpired':
    'This request ran out before it was answered. Nothing was moved. Ask again from the other account.',
  'merge.errAnswered':
    'This request had already been answered. Nothing was changed now. Reload this page to see what happened.',
  'merge.errRefused': 'The platform did not accept this. Nothing was changed.',
  'merge.unconfirmed':
    'No answer came back, so it is not known whether this was done. Reload this page to see how things stand before you try again.',

  // Sharing an adult's own learning and opening an invitation (`share.ts`),
  // for the same twenty-seven languages as the dashboard. Each refusal is the
  // screen's own sentence; none is the database's. Nothing here says whether
  // an address has an account.
  'share.lede':
    'Your learning is private, inside your family too. Nobody else sees any of it unless you invite them here, and anything you share can be ended here.',
  'share.noProfile':
    'You have no learning record yet, so there is nothing of your own to share. One is made when you enrol in your first course. What others share with you is listed below.',
  'share.unreadMine':
    'The list of who can see your learning could not be read just now. Nothing was changed.',
  'share.unreadTheirs':
    'What others share with you could not be read just now. Nothing was changed.',
  'share.off':
    'Sharing your learning is switched off at the moment, so nobody can be invited. A share made earlier can still be ended here.',
  'share.liveCount': 'Can see it now: {count}',
  'share.nobody': 'Nobody can see your learning.',
  'share.noName': 'Somebody with no name',
  'share.granted': 'Shared on {date}',
  'share.until': 'Until {date}',
  'share.noEnd': 'No end date',
  'share.ended': 'Ended on {date}',
  'share.stActive': 'Can see it',
  'share.stRevoked': 'Ended',
  'share.stExpired': 'Ran out',
  'share.end': 'End it',
  'share.ending': 'Ending…',
  'share.scopeProgress': 'Progress',
  'share.scopeCertificates': 'Certificates',
  'share.scopeBoth': 'Progress and certificates',
  'share.inviteHeading': 'Invite somebody',
  'share.inviteLede':
    'Type their email address and a link is sent to it. Nothing is shared until they open the link, sign in with that address and accept. Somebody who has no account yet can make one, and the same link works.',
  'share.emailLabel': 'Their email address',
  'share.scopeLabel': 'What they may see',
  'share.lengthLabel': 'For how long',
  'share.lenWeek': 'A week',
  'share.lenMonth': 'A month',
  'share.lenQuarter': 'Three months',
  'share.lengthHelp':
    'The link can be accepted until that day, and the share ends on that day too. To go on after it, invite them again.',
  'share.invite': 'Send the invitation',
  'share.inviting': 'Sending…',
  'share.emailOff':
    'Email is switched off at the moment. The invitation is kept and is sent once email is on.',
  'share.sameAnswer':
    'You are not told whether an address has an account here. Every address is answered the same way.',
  'share.invited': 'An invitation has been recorded for this address: {email}',
  'share.invitedUntil': 'It can be accepted until {date}.',
  'share.endedDone': 'That share is ended. They can no longer see it.',
  'share.errEmail': 'That is not an email address. Nothing was sent.',
  'share.errOwnAddress': 'That is your own address. Nothing was sent.',
  'share.errNoProfile':
    'This account has no learning record of its own to share. Nothing was sent.',
  'share.errNoShare': 'That share is no longer there. Nothing was changed.',
  'share.errNotYours': 'Only the person who shared it can end it. Nothing was changed.',
  'share.theirsHeading': 'Learning shared with me',
  'share.theirsNone':
    'Nobody has shared their learning with you. It cannot be asked for: a person invites you from their own sharing page, and you see it once you accept.',
  'share.theirsUntil': 'Shared with you until {date}',
  'share.theirsNoEnd': 'Shared with you with no end date',
  'share.theirsCanEnd': 'They can end this at any time, and you stop seeing it as soon as they do.',
  'share.courses': 'Courses',
  'share.lessonsDone': 'Lessons completed',
  'share.noCourses': 'No courses yet.',
  'share.lessonsOf': 'Lessons completed: {done} / {total}',
  'share.lastActive': 'Last active on {date}',
  'share.showing': 'Shown here: {shown} / {total}',
  'share.certNone': 'No certificates yet.',
  'share.certIssued': 'Issued on {date}',
  'share.acTitle': 'An invitation to see somebody’s learning',
  'share.acLede':
    'If you accept, you will see the progress or the certificates this person chose to share, until the share runs out or they end it. Only they can end it.',
  'share.acSignedIn': 'You are signed in with this address: {address}',
  'share.acAddressRule':
    'An invitation works only for the address it was sent to. If it was sent to another address, sign out and sign in with that one.',
  'share.acAccept': 'Accept the invitation',
  'share.acAccepting': 'Accepting…',
  'share.acBadLink':
    'This invitation link is not complete. Ask the person who sent it for a new one.',
  'share.acOff':
    'Sharing is switched off at the moment, so this invitation cannot be accepted yet. Nothing has been shared with you.',
  'share.acErrNone': 'There is no such invitation. Nothing was shared.',
  'share.acErrUsed': 'This invitation has already been accepted.',
  'share.acErrWithdrawn': 'This invitation was withdrawn. Nothing was shared.',
  'share.acErrExpired': 'This invitation has run out. Ask the person who sent it for a new one.',
  'share.acErrOther': 'This invitation was sent to a different address. Nothing was shared.',
  'share.acErrHaveIt': 'This person already shares that with you.',

  // Inviting a friend and the page a friend opens (`refer.ts`), for the same
  // twenty-seven languages as the dashboard. Both sides get a discount code:
  // no sentence says anything is paid.
  'refer.lede':
    'A friend who is new here gets a discount on their first course, and you get one on your next. Both are discounts on a course, not money, so there is nothing to withdraw and no bank details to give.',
  'refer.off':
    'Inviting a friend is switched off at the moment, so there is no code to give yet. When it is switched on, this page shows your code and what came of it.',
  'refer.unread':
    'The invitation details could not be read just now. Nothing was charged and no code was used. Reloading is safe.',
  'refer.terms':
    'Your friend gets {friend} off their first course. When their payment arrives you get a code for {you} off your next course, which starts to work once the refund window has passed.',
  'refer.copyLink': 'Copy the invitation link',
  'refer.linkCopied': 'Link copied',
  'refer.copyMessage': 'Copy a message',
  'refer.messageCopied': 'Message copied',
  'refer.copyRefused':
    'This browser did not allow copying. The link is written below and can be selected by hand.',
  'refer.noCode':
    'Your code is made the first time this page opens and stays the same for good. If it is still missing, reload the page once.',
  'refer.msgNamed': '{name} invited you to AyahSpring. {percent} off your first course: {link}',
  'refer.msgPlain': 'You are invited to AyahSpring. {percent} off your first course: {link}',
  'refer.rewardsHeading': 'Rewards you have earned',
  'refer.rewardCount': 'Rewards: {count}',
  'refer.noRewards':
    'Nothing yet. A reward appears here once somebody uses your code and their payment has arrived.',
  'refer.rewardWorth': '{percent} off a course',
  'refer.rwEarned': 'Earned',
  'refer.rwReversed': 'Withdrawn: the purchase it came from was refunded',
  'refer.rwOther': 'Recorded',
  'refer.rwFrom': 'Usable from {date}',
  'refer.rwBy': 'Use it by {date}',
  'refer.rwUse': 'Type it in the code box on the payment page of any course you are buying.',
  'refer.invitedHeading': 'Who you invited',
  'refer.invitedCount': 'People: {count}',
  'refer.nobodyInvited':
    'Nobody yet. People appear here once they have used your code on a purchase.',
  'refer.pnPending': 'Started a purchase',
  'refer.pnBought': 'Bought a course',
  'refer.pnRefunded': 'Their purchase was refunded',
  'refer.friend': 'A friend',
  'refer.onlyFirstName':
    'Only a first name is shown. What somebody else learns, and with whom, is not yours to see because you invited them.',
  'refer.howHeading': 'How it works',
  'refer.how1':
    'You send the link. They open it and see what the code is worth before they decide anything.',
  'refer.how2':
    'They type it while buying their first course, and the discount shows on the receipt they keep.',
  'refer.how3':
    'When their payment arrives, your reward code is made. It starts to work once the refund window has passed, and then works for this many days: {days}. If they are refunded, the reward is withdrawn.',
  'refer.how4':
    'Rewards you may earn in twelve months: {max}. Each one is an ordinary discount on an ordinary order, with an ordinary receipt.',
  'refer.honesty':
    'Both rewards are discounts on a course, not money. Nothing is paid out to anyone, which is why inviting a friend needs no bank details.',
  'refer.lnEyebrow': 'An invitation',
  'refer.lnBadTitle': 'This link does not work',
  'refer.lnBadBody':
    'The code in it is mistyped or was never real. Nothing was charged and nothing was signed up for. You are only a visitor on this page.',
  'refer.lnOffTitle': 'Invitations are not open at the moment',
  'refer.lnUnreadTitle': 'This invitation could not be read just now',
  'refer.lnStill': 'Nothing was charged, and the courses are still here.',
  'refer.lnBrowse': 'Browse the courses',
  'refer.lnTitleNamed': '{name} invited you',
  'refer.lnTitlePlain': 'You were invited',
  'refer.lnWorth': 'Their code takes {percent} off your first course here.',
  'refer.lnNotMoney': 'It is a discount on the course, not money, so there is nothing to withdraw.',
  'refer.lnCardHeading': 'Your invitation',
  'refer.lnKeep': 'Keep this code and browse',
  'refer.lnKept':
    'Use the button and this browser remembers the code and fills it in on the payment page. Days it is remembered: {days}. You can also type it there yourself.',
  'refer.lnAbout':
    'AyahSpring teaches the Islamic faith to children and adults, at a pace that fits around a life. Courses are reviewed before they are published, and every teacher is appointed by the platform.',

  // Sponsored seats, both sides on one page (`sponsor.ts`), for the same
  // twenty-seven languages as the dashboard. A pledge is not a payment, and
  // no sentence says this page takes one.
  'sponsor.lede':
    'Courses somebody else paid for, and courses you paid for somebody else to take. Neither side learns who the other is.',
  'sponsor.off':
    'Sponsoring a seat is switched off at the moment, so nothing new can be asked for or sponsored. What was asked for or sponsored earlier is still shown here.',
  'sponsor.askedHeading': 'What I have asked for',
  'sponsor.askedUnread':
    'Your requests could not be read just now. Nothing has changed: this page only reads.',
  'sponsor.askedNone': 'You have not asked for a sponsored seat.',
  'sponsor.askedHow':
    'If a course is out of reach, you can ask. It costs nothing and obliges nobody.',
  'sponsor.askLink': 'Ask for a sponsored seat',
  'sponsor.aCourse': 'A course',
  'sponsor.forWhom': 'For: {name}',
  'sponsor.apSubmitted': 'Waiting for somebody to read it',
  'sponsor.apApproved': 'Approved, and waiting for a sponsor',
  'sponsor.apFunded': 'Covered: somebody paid for this seat',
  'sponsor.apDeclined': 'Not approved',
  'sponsor.apWithdrawn': 'Taken back',
  'sponsor.seat': 'Seat: {code}',
  'sponsor.staffNote': 'What staff wrote, in their own words:',
  'sponsor.askedOn': 'Asked on {date}',
  'sponsor.decidedOn': 'Decided on {date}',
  'sponsor.coveredLead': 'A seat you asked for has been covered.',
  'sponsor.coveredBody':
    'The course is open for the learner now. Whoever paid is not named here, and that is on purpose: who gave is between the giver and Allah.',
  'sponsor.gaveHeading': 'What I have sponsored',
  'sponsor.gaveUnread':
    'Your sponsorships could not be read just now. Nothing has changed: this page only reads.',
  'sponsor.gaveNone': 'You have not sponsored a seat.',
  'sponsor.gaveHow': 'Each seat that is waiting is a course somebody asked for.',
  'sponsor.spPledged': 'Pledged: waiting for the payment to be recorded',
  'sponsor.spPaid': 'Paid, and the seat is open',
  'sponsor.spWithdrawn': 'Called off',
  'sponsor.amount': 'Amount: {amount}',
  'sponsor.reference': 'Reference: {reference}',
  'sponsor.nextPledged':
    'Nothing is taken automatically: this page collects no payment. Staff record the payment here when it reaches the platform, and the seat opens when they do.',
  'sponsor.nextPaid':
    'Recorded. The seat is open for the learner, and they have not been told who paid.',
  'sponsor.nextWithdrawn': 'This pledge was called off, so no money is expected for it.',
  'sponsor.pledgedOn': 'Pledged on {date}',
  'sponsor.recordedOn': 'Payment recorded on {date}',
  'sponsor.zakat':
    'Whether a sponsored seat counts as zakat, sadaqah or neither is a scholar’s ruling, and this platform does not make it. Ask somebody you trust before you give.',
  // Paying a pledge at checkout (2026-11-19). `nextPay` is said in place of
  // `nextPledged` where the pledge can be paid on the site; `payNot` answers
  // a pledge that is paid, called off or somebody else’s in one sentence, so
  // that asking does not say which.
  'sponsor.pay': 'Pay this pledge',
  'sponsor.payLede':
    'The seat opens for the learner as soon as the payment is confirmed. Neither side learns who the other is.',
  'sponsor.payApprove':
    'Approve the payment on your phone. The seat opens for the learner once the payment is confirmed. This can take a moment.',
  'sponsor.payNot':
    'This pledge cannot be paid here: it has been paid or called off, or it is not one of yours.',
  'sponsor.nextPay':
    'Nothing is taken until you pay. The seat opens when the payment is confirmed.',
  // The pool a sponsor chooses a seat from (`pl…`) and asking for a seat
  // (`rq…`), 2026-11-19. `tooLong` and `unconfirmed` serve both. Staff are
  // "staff", never a named role; nobody is given a gender.
  'sponsor.plEyebrow': 'Sponsoring',
  'sponsor.plTitle': 'Pay for somebody else’s course',
  'sponsor.plLede':
    'A learner who cannot afford a course asks for it, and staff decide. An approved request appears here as a seat with a code and the price of the course, and never a name. You choose a seat; the learner gets the course.',
  'sponsor.plSeeHeading': 'What you see, and what you do not',
  'sponsor.plSeeBody':
    'A seat code, the course, whether it is for a child or an adult, and the price where you are. Not the learner’s name, age or family, and not a word of what they wrote. That is read by the staff who decide, and by nobody else.',
  'sponsor.plPayHeading': 'What you pay, and when',
  'sponsor.plPayBody':
    'The price of the course where you are, worked out as it is for a purchase. Taking a seat is a pledge and takes no money. Your sponsored seats page says how the pledge is paid, and the seat opens for the learner when the payment is confirmed.',
  'sponsor.plListHeading': 'Seats waiting for a sponsor',
  'sponsor.plSignIn': 'The seats are shown to people who are signed in.',
  'sponsor.plUnread':
    'The seats could not be read. Nothing has been charged and no seat was taken.',
  'sponsor.plOff':
    'Sponsoring a seat is switched off at the moment, so no seat can be taken and none can be asked for.',
  'sponsor.plNone':
    'No seat is waiting for a sponsor right now. A request appears here once staff approve it.',
  'sponsor.plForChild': 'For a child',
  'sponsor.plForAdult': 'For an adult',
  'sponsor.plPriceNote':
    'The price of this course where you are. It is the seat that is sponsored, not a gift card.',
  'sponsor.plNoPrice':
    'This course has no price where you are, so this seat cannot be taken from here.',
  'sponsor.plPriceUnread':
    'The price of this seat could not be read, so it cannot be taken just now.',
  'sponsor.plNoteLabel': 'A note for staff, if you want one',
  'sponsor.plTake': 'Sponsor this seat',
  'sponsor.plTaken': 'This seat is yours to pay for: {amount}',
  'sponsor.plTakenNext': 'Nothing has been taken. Your sponsored seats page says how to pay.',
  'sponsor.plWhyGone': 'That seat has just been taken, or is no longer open. Choose another.',
  'sponsor.plWhyOwn': 'That is the seat you asked for. You cannot sponsor your own request.',
  'sponsor.tooLong': 'That is longer than this box holds.',
  'sponsor.plWhyFailed': 'That did not work. Nothing was charged and nothing changed.',
  'sponsor.unconfirmed':
    'We could not confirm whether that was recorded. Look at your sponsored seats before trying again.',
  'sponsor.plAskHeading': 'Asking for a seat',
  'sponsor.rqLede':
    'If a course is out of reach, write a few sentences about the situation. Staff read it and answer either way, with a reason. Asking costs nothing and obliges nobody.',
  'sponsor.rqCourse': 'Which course?',
  'sponsor.rqChoose': 'Choose a course',
  'sponsor.rqReason': 'What is the situation?',
  'sponsor.rqReasonNote':
    'Read by the staff who decide, and by nobody else. Not shown to whoever pays for the seat.',
  'sponsor.rqSubmit': 'Ask for this seat',
  'sponsor.rqDone':
    'Asked. Staff will read it, and the answer, with its reason, will be on your sponsored seats page.',
  'sponsor.rqNoLearner':
    'There is no learner on this account yet, so there is nobody to ask for.',
  'sponsor.rqNoCourse': 'No course is on sale at the moment, so there is nothing to ask for.',
  'sponsor.rqPrivacy':
    'If the request is approved, a sponsor sees a seat code, the course, whether it is for a child or an adult, and the price. Never your name, your family or what you wrote here.',
  'sponsor.rqWhyReason':
    'Write a sentence about the situation. It is what the person deciding reads.',
  'sponsor.rqWhyHas': 'That learner already has this course, so there is nothing to ask for.',
  'sponsor.rqWhyAsked': 'There is already an open request for this course.',

  // My orders (`orders.ts`), for the same twenty-seven languages as the
  // dashboard, 2026-11-23. States are `st…`, an order's own lines `ln…`,
  // asking for a refund `rf…`, a code on an unpaid order `pm…`. Nothing here
  // says money has been returned before it has.
  'orders.title': 'My orders',
  'orders.waitLead': 'Still waiting for confirmation.',
  'orders.waitBody':
    'You came back from the payment screen, and the payment has not been confirmed yet. Access opens as soon as it is. You can leave this page and come back.',
  'orders.paidLead': 'Payment confirmed.',
  'orders.paidBody': 'Access is open.',
  'orders.none': 'You have not placed any orders yet.',
  'orders.unread':
    'Your orders could not be read just now. Nothing has changed: this page only reads.',
  'orders.anOrder': 'Order',
  'orders.stDraft': 'Not started',
  'orders.stPending': 'Waiting for payment',
  'orders.stConfirming': 'Payment being confirmed',
  'orders.stPaid': 'Paid',
  'orders.stPartRefunded': 'Partly refunded',
  'orders.stRefunded': 'Refunded',
  'orders.stCancelled': 'Cancelled',
  'orders.stFailed': 'Failed',
  'orders.stExpired': 'Expired',
  'orders.notPaid': 'Not paid, so no access yet',
  'orders.learn': 'Start learning',
  'orders.receipt': 'Receipt',
  'orders.placedOn': 'Placed on: {date}',
  'orders.total': 'Total: {amount}',
  'orders.lnSubtotal': 'Subtotal: {amount}',
  'orders.lnDiscount': 'Discount: {amount}',
  'orders.lnTax': 'Tax: {amount}',
  'orders.lnFee': 'Fee: {amount}',
  'orders.adjOther': 'Adjustment: {amount}',
  'orders.adjWithdrawn': 'Withdrawn',
  'orders.footNote':
    'Access opens when a payment is confirmed. Coming back from a payment screen is not confirmation.',
  'orders.billing': 'What you have paid',
  'orders.billingNote':
    'Money that has moved and money that has not, across every order on your account.',
  'orders.rfAsk': 'Ask for a refund',
  'orders.rfUntil': 'A refund can be asked for until: {date}',
  'orders.rfClosed': 'The time for asking for a refund on this order ended on: {date}',
  'orders.rfRuleLaw': 'This is the 14 days the law gives for withdrawing from a purchase.',
  'orders.rfRuleWaived':
    'The 14 days the law gives do not apply to this order, because the course was opened at once at the buyer’s request.',
  'orders.rfNothingLeft': 'Everything paid on this order has already been returned.',
  'orders.rfUnread': 'Whether a refund can be asked for on this order could not be read just now.',
  'orders.rfWhy': 'Why are you asking for a refund?',
  'orders.rfAmount': 'Amount asked for: {amount}',
  'orders.rfSend': 'Send the request',
  'orders.rfSent': 'Sent. A person will review it. Nothing has been refunded yet.',
  'orders.rfNote':
    'A person reviews every request. Access stays open until a refund is actually paid back.',
  'orders.rfWhyReason': 'Say what the refund is for.',
  'orders.rfWhyNotYours': 'That order is not on your account.',
  'orders.rfWhyTooMuch': 'That is more than is left to refund on this order.',
  'orders.rfWhyClosed': 'The time for asking for a refund on this order has ended.',
  'orders.rfFailed': 'The request could not be sent. Nothing was changed.',
  'orders.unconfirmed':
    'We could not confirm whether that was recorded. Reload this page before trying again.',
  'orders.pmUse': 'Use this code',
  'orders.pmRemove': 'Take the code off',
  'orders.pmWhyPaid': 'This order is no longer waiting for payment, so its code cannot be changed.',
  'orders.pmWhyHas': 'This order already has a code. Take it off first.',
  'orders.pmFailed': 'That could not be changed. Nothing was charged.',

  // What you have paid (`billing.ts`), for the same twenty-seven languages
  // as the dashboard, 2026-11-23. A sum is `sum…`, a movement `mv…`, what is
  // waiting `wt…` with its state (`rq…` a request, `rf…` a refund being
  // sent, `dp…` a case with a bank). Only money that moved is called paid
  // or returned.
  'billing.lede':
    'Money that has moved, and money that has not yet. Only the first changes the net figure.',
  'billing.noAccount':
    'You are not on a billing account yet. One is created the first time you buy something, and everything you pay appears here afterwards.',
  'billing.unread':
    'What you have paid could not be read just now. That is not the same as having paid nothing.',
  'billing.billedIn': 'Billed in: {currency}',
  'billing.quiet': 'Nothing has been paid on this account yet.',
  'billing.sumPaid': 'Paid',
  'billing.sumReturned': 'Refunded',
  'billing.sumChargeback': 'Chargebacks',
  'billing.sumReturnedTotal': 'Total returned',
  'billing.sumNet': 'Net paid',
  'billing.noneMoved': 'Nothing has moved in this currency.',
  'billing.mvPayment': 'Payment',
  'billing.mvPaymentFor': 'Payment: {what}',
  'billing.mvRefund': 'Refund',
  'billing.mvRefundFor': 'Refund: {what}',
  'billing.mvChargeback': 'Chargeback',
  'billing.mvChargebackFor': 'Chargeback: {what}',
  'billing.mvPaid': 'Paid: {amount}',
  'billing.mvReturned': 'Returned: {amount}',
  'billing.mvChargebackAmount': 'Chargeback: {amount}',
  'billing.mvAfter': 'Net paid after this: {amount}',
  'billing.waitTitle': 'Not counted yet',
  'billing.waitBody':
    'None of this has moved money, so none of it changes the net paid figure above.',
  'billing.wtRequest': 'Refund asked for: {amount}',
  'billing.wtRefund': 'Refund: {amount}',
  'billing.wtDispute': 'Case with your bank: {amount}',
  'billing.wtOther': 'Not counted yet: {amount}',
  'billing.rqRequested': 'Asked for. Nobody has decided yet.',
  'billing.rqApproved': 'Approved, but not sent yet. Nothing has been returned.',
  'billing.rqRejected': 'Declined. Nothing was returned. You can ask why through the help page.',
  'billing.rqWithdrawn': 'The request was withdrawn.',
  'billing.rfPending': 'Sent to the payment service. Waiting for it to confirm.',
  'billing.rfFailed': 'The payment service refused it. Nothing was returned.',
  'billing.dpOpen': 'Your bank has a case open. Nothing has moved in this record.',
  'billing.dpWon': 'The case was decided in the platform’s favour, so nothing was returned.',
  'billing.dpLost':
    'The case was decided in your favour. No chargeback is recorded for this amount, so it is not in the totals above.',
  'billing.dpWithdrawn': 'The case was withdrawn.',
  'billing.youWrote': 'You wrote: {reason}',
  'billing.waiting': 'Still waiting on this account: {count}',
  'billing.askNote': 'Asking for a refund does not return money. A completed refund does.',
  'billing.recLead': 'This is the platform’s record, not your bank’s.',
  'billing.recBody':
    'A refund shown here as completed may take a few days to reach you, and a fee charged for receiving it is not this platform’s. Neither appears on this page. Amounts are shown in the currency you were charged. Nothing here is converted into another one.',

  // The receipt (`receipt.ts`), for the same twenty-seven languages as the
  // dashboard, 2026-11-23. An order that has not been paid is not a receipt
  // (`notLead`, `totalDue`). The rest of the sheet is borrowed from my
  // orders and from the statement.
  'receipt.notLead': 'This is not a receipt.',
  'receipt.notBody':
    'No payment has been confirmed for this order. What follows is the order as it stands.',
  'receipt.unread':
    'This order could not be read just now. That does not change what has been paid.',
  'receipt.print': 'Print or save as PDF',
  'receipt.number': 'Number: {number}',
  'receipt.billedTo': 'Billed to: {name}',
  'receipt.forLearner': 'For: {name}',
  'receipt.paidOn': 'Paid on: {date}',
  'receipt.noLines': 'No items are recorded on this order.',
  'receipt.anItem': 'Untitled item',
  'receipt.qty': 'Quantity: {count}',
  'receipt.unit': 'Price for one: {amount}',
  'receipt.totalPaid': 'Total paid: {amount}',
  'receipt.totalDue': 'Total to pay: {amount}',
  'receipt.through': 'Paid through: {provider}',
  'receipt.reference': 'Payment reference: {reference}',
  'receipt.rfDoneOn': 'Returned on: {date}',
  'receipt.record':
    'This document is made from the order record the platform holds. It is not a tax invoice.',

  // The notification centre (`notify.ts`), for the same twenty-seven
  // languages as the dashboard, 2026-11-23. The page's own words and the
  // eight kinds' names and descriptions. A stored message is not here: it
  // is English prose from the database, shown beneath its kind's name.
  'notify.lead':
    'Messages from the platform, shown inside the application. They are not sent to an inbox or a phone. This page is the only place they appear.',
  'notify.unread':
    'Your notifications could not be read just now. That is not the same as having none.',
  'notify.soon': 'Coming up',
  'notify.recent': 'Recent',
  'notify.unreadCount': 'Unread: {count}',
  'notify.unreadMark': 'Unread',
  'notify.none': 'No messages yet.',
  'notify.inEnglish':
    'Older messages are shown in English, as they were written. The line above each one says what it is about.',
  'notify.classAt': 'A class starts on: {date}',
  'notify.planNamed': 'Plan: {name}',
  'notify.renewsOn': 'The next period starts on: {date}',
  'notify.renewCancel': 'Cancel before then if you do not want it to continue.',
  'notify.markAll': 'Mark all as read',
  'notify.marked': 'Marked as read: {count}',
  'notify.markFailed': 'They could not be marked as read just now.',
  'notify.prefsTitle': 'What you are told',
  'notify.prefsBody': 'These switches decide what appears on this page.',
  'notify.prefsUnread': 'What you have chosen could not be read just now. Nothing was changed.',
  'notify.sumAllOn': 'Everything you can choose is on.',
  'notify.sumAllOff': 'You have switched off every optional message.',
  'notify.sumOff': 'Optional messages switched off: {count}',
  'notify.always': 'Always on',
  'notify.notInUse':
    'Not in use on this platform yet. Your choice is saved and applies if it is switched on.',
  'notify.prefLocked': 'Being told that money owed to you did not arrive cannot be switched off.',
  'notify.prefFailed': 'That change was not saved.',
  'notify.prefUnsure': 'No answer came back. Reload this page to see whether the change was saved.',
  'notify.kPayoutPaid': 'A payout was sent to you',
  'notify.kPayoutFailed': 'A payout did not go through',
  'notify.kPayoutCancelled': 'A payout request was cancelled',
  'notify.kMediaFailed': 'A recording of yours will not play',
  'notify.kClassStarting': 'A class is about to start',
  'notify.kPlanRenewing': 'A plan renews soon',
  'notify.kLiveCancelled': 'A class you were going to was cancelled',
  'notify.kRecordingReady': 'A recording of a class is ready',
  'notify.kTeachAnswered': 'Your application to teach was answered',
  'notify.dPayoutPaid': 'When money owed to you has been sent.',
  'notify.dPayoutFailed':
    'When a transfer did not go through. Always on: it is how you find out, and the fix is usually yours to make.',
  'notify.dPayoutCancelled':
    'When a payout is withdrawn before it is sent. Always on, for the same reason as a failure.',
  'notify.dMediaFailed':
    'When an upload could not be prepared for playback. Turning this off means finding out from a learner instead. It does not affect whether the file is fixed.',
  'notify.dClassStarting': 'A reminder for a live class in a course you or a child of yours is in.',
  'notify.dPlanRenewing':
    'Three days before a subscription renews, so cancelling is possible in time.',
  'notify.dLiveCancelled':
    'When a live class you or a child of yours was enrolled in is called off, with the reason. Turning this off means finding out by opening the room instead. The class still says it was cancelled, and why.',
  'notify.dRecordingReady':
    'When a recording is added for a class you or a child of yours was in. Turning this off means finding out by opening the class page instead. The recording is still there, and can still be watched while your enrolment lasts.',
  'notify.dTeachAnswered':
    'When an application to teach that you sent is approved or not approved. Turning this off means finding out by opening the application page instead. The answer is still there.',
  // A kept message said from what it is made of (2026-11-24). The amount and
  // the reference reuse the sponsor page's sentences.
  'notify.mReason': 'The reason given: {reason}',
  'notify.mStillOwed': 'The money is still owed to you. Nothing has been lost.',
  'notify.mCancelledBy':
    'The staff of this site cancelled this request. The money is still owed to you. Ask again when you are ready.',
  'notify.mLessonEmpty': 'A lesson of yours has nothing to play',
  'notify.mRecording': 'The recording: {name}',
  'notify.mNotPlayable':
    'It could not be prepared for playing. It will not play until it is tried again.',
  'notify.mEncoder': 'What the program that prepares it reported: {reason}',
  'notify.mClass': 'The class: {title}',
  'notify.mWasAt': 'It was to start on: {date}',
  'notify.mHeldAt': 'The class was on: {date}',
  // An answer to an application to teach (2026-11-24). The outcome reuses
  // `tapply.approved` and `tapply.declined`.
  'notify.mTeachNote': 'What was written to you with the answer is on the application page.',
  // The same thing on the notifications page: a section, not a kept message.
  'notify.policyHead': 'Documents that have changed',
  'notify.policyLead':
    'You agreed to an earlier version of each of these, and that agreement is kept. The new version is not agreed to until you say so on its page.',

  // The plans page and the page a plan is paid for on (`plans.ts`), for the
  // same twenty-seven languages as the dashboard, 2026-11-23. A price is
  // said with the period it pays for, never as "per month": nothing renews.
  'plans.title': 'Choose a learning plan',
  'plans.lede':
    'A plan opens courses for the learners it covers, for the period it is paid for. It starts when payment is confirmed, not when the order is placed.',
  'plans.shelves':
    '{basic} opens the lessons. {plus} is the VIP package: the same lessons, and more besides. Each plan lists what it opens.',
  'plans.noRenew':
    'Nothing is taken again automatically. When the period ends, the plan ends unless it is paid for again.',
  'plans.closedLead': 'Plans are not on sale yet.',
  'plans.closedBody':
    'When they are, each plan and its price will be listed here. Nothing can be bought before then.',
  'plans.unread':
    'The plans could not be read just now. This does not mean there are none. Try again in a moment.',
  'plans.none': 'No plan is on sale at the moment.',
  'plans.forWeek': 'For one week: {amount}',
  'plans.forMonth': 'For one month: {amount}',
  'plans.forQuarter': 'For three months: {amount}',
  'plans.forYear': 'For one year: {amount}',
  'plans.forOnce': 'One payment: {amount}',
  'plans.adults': 'Places for adults: {count}',
  'plans.children': 'Places for children: {count}',
  'plans.opens': 'What it opens',
  'plans.subject': 'Every course in this subject: {name}',
  'plans.offline': 'Saving lessons in the app, to watch with no connection',
  'plans.noPrice': 'This plan has no price for your account yet, so it cannot be bought here.',
  'plans.choose': 'Choose this plan',
  'plans.payLede':
    'Choose who this plan is for and how to pay. The plan starts once the payment is confirmed.',
  'plans.notHere': 'This plan is not on sale, or there is no such plan.',
  'plans.whichPrice': 'Which price?',
  'plans.whoFor': 'Who is this plan for?',
  'plans.forOne': 'This plan is for: {name}',
  'plans.nobodyLead': 'There is nobody on your account this plan can cover yet.',
  'plans.nobodyBody':
    'A place for an adult is for you, once you are a learner on this account. A place for a child is for a child in your family.',
  'plans.noService': 'So a plan cannot be bought yet. No order has been placed.',
  'plans.noServiceHere':
    'No payment service connected to this platform collects the currency this plan is priced in here: {currency}',
  'plans.approve':
    'Approve the payment on your phone. The plan starts once the payment is confirmed. This can take a moment.',
  'plans.waiting':
    'An order for this plan is waiting for payment. To start again, cancel it under your subscriptions first.',
  'plans.haveLive': 'This account already has this plan. It runs until: {date}',
  'plans.whyGone': 'This plan is not on sale any more. No order was placed.',
  'plans.whyPrice':
    'That price is not available to your account any more. No order was placed. Open the plans again to see the current price.',
  'plans.whySlot': 'This plan has no place for that learner. No order was placed.',
  'plans.whyAlready':
    'This account already has this plan, or an order for it that is still waiting. Look at your subscriptions.',
  'plans.whyAccount':
    'Your place on this billing account does not allow you to pay from it. No order was placed.',
  'plans.whyLearner': 'That learner cannot be chosen from this account. No order was placed.',
  'plans.whyClosed': 'Plans are not on sale yet, so no order was placed. Nothing has been charged.',
  'plans.whyChoose': 'Choose who this plan is for.',
  'plans.whyNoService': 'No payment service can take this payment at the moment.',
  'plans.whyFailed': 'The payment could not be started.',
  // Money back, said at the owner's word (2026-11-24): the fourteen days the
  // law gives a buyer in the EU, the rest of the EEA and the UK, where the
  // asking is done, and what a full refund does to the plan.
  'plans.refundLaw':
    'If you live in the European Union, Iceland, Liechtenstein, Norway or the United Kingdom, you can ask for your money back within 14 days of paying. You ask on your orders page. The plan ends when all of the money has been returned.',

  // The page an account's plans are kept on, and its two forms (`subs.ts`),
  // for the same twenty-seven languages as the dashboard, 2026-11-23. What
  // is said about a plan is worked out from its status and its date, and
  // what cancelling does is said as the database does it: nothing is taken
  // away, nothing is returned, and nothing was going to be taken again.
  'subs.title': 'Your plans',
  'subs.lede': 'Each plan on your account: what it opens, who is learning on it and when it ends.',
  'subs.unread':
    'Your plans could not be read just now. This does not mean you have none. Try again in a moment.',
  'subs.partUnread':
    'Part of this page could not be read just now, so some of it is missing. Try again in a moment.',
  'subs.none': 'There is no plan on this account.',
  'subs.unnamed': 'A plan that is no longer on sale',
  'subs.waiting': 'Waiting for payment. It has not started.',
  'subs.until': 'Runs until: {date}',
  'subs.grace': 'The paid period has ended. Access continues through the renewal grace until: {date}',
  'subs.cancelRenewingPlanNote': 'Cancelling stops future renewal attempts. It does not return money or end access before this paid-through date: {date}. After cancelling, nobody else can be added.',
  'subs.cancelGraceNote': 'The paid period ended on {date}. Cancelling stops any renewal attempts, ends access now, and does not return any money.',
  'subs.ended': 'Ended: {date}',
  'subs.stopped': 'Cancelled. Paid for until: {date}',
  'subs.withdrawn': 'Cancelled before it was paid for.',
  'subs.learners': 'Learning on this plan',
  'subs.noLearner': 'Nobody is learning on this plan yet.',
  'subs.remove': 'Remove {name} from this plan',
  'subs.removeNote': 'This ends only the access this plan gives {name} now. Their progress and access from other sources stay as they are. The plan and its paid-through date do not change.',
  'subs.removeDo': 'Remove from plan',
  'subs.removeNotRunning': 'This plan is no longer paid through, so this learner cannot be removed.',
  'subs.someone': 'A learner whose name is not shown to you',
  'subs.add': 'Add a learner',
  'subs.addDo': 'Add to this plan',
  'subs.full': 'Every place on this plan is taken.',
  'subs.cancelOrder': 'Cancel this order',
  'subs.cancelOrderNote':
    'This cancels the order before it is paid, so that you can start again. If a payment request is still waiting on a phone, do not approve it.',
  'subs.cancelPlan': 'Cancel this plan',
  'subs.cancelPlanNote':
    'Cancelling returns no money and does not end the plan early. Nothing is taken again whether you cancel or not. After cancelling, nobody else can be added to it. This plan is paid for until: {date}',
  'subs.reason': 'Why are you cancelling?',
  'subs.whyReason': 'Write why you are cancelling.',
  'subs.whyNotYours': 'This plan cannot be changed from your account.',
  'subs.whyNotRunning': 'This plan is not running, so nobody can be added to it.',
  'subs.whyLearner': 'That learner cannot be put on this plan from your account.',
  'subs.whySlot': 'That place has just been taken. Nobody was added.',
  'subs.failed': 'That could not be done. Nothing was changed.',
  'subs.unsure':
    'We could not confirm that this was done. Look at this page again before trying once more.',
  // Put back on 2026-11-23 at the owner's word: when the paid period began,
  // which kind of place each learner is in, and what the other shelf adds.
  // Somebody enrolling a grandchild should not have to work any of it out.
  'subs.started': 'Paid for from: {date}',
  'subs.inAdult': 'In a place for an adult: {name}',
  'subs.inChild': 'In a place for a child: {name}',
  'subs.plusAdds': 'Saving lessons in the app, to watch with no connection, comes with: {plus}',
  'subs.compare': 'Compare the plans',
  // A plan that ended because its payment went back in full (2026-11-24).
  'subs.refunded': 'Ended when its payment was returned: {date}',

  // The policy register, one document's page and the button that records an
  // agreement (`policy.ts`), for the same twenty-seven languages as the
  // dashboard, 2026-11-23. These are the words round a document. The
  // document itself is the owner's, in the language it was written in.
  'policy.lede':
    'What you agree to when you learn or teach here, what is done with your data, and what happens when something goes wrong.',
  'policy.kept':
    'Every version of a document is kept. A change is a new version that takes effect on a date, never an edit to an old one, and where it needs your agreement you are asked again.',
  'policy.unread':
    'The policies could not be read just now. This does not mean there are none. Try again in a moment.',
  'policy.none': 'No policy has been written yet.',
  'policy.noneLead': 'None of these is in force yet.',
  'policy.noneBody':
    'A document is published only when the owner of the platform has answered the questions in it that only they can answer, such as which law applies and who is responsible for your data. Until then it is not in force, and a draft is not shown.',
  'policy.inForceCount': 'Documents in force: {count}',
  'policy.othersDraft': 'The others are written and not yet approved.',
  'policy.forEveryone': 'For everyone',
  'policy.forChild': 'For children and their guardians',
  'policy.forTeacher': 'For teachers',
  'policy.forInstitution': 'For institutions',
  'policy.notYet': 'Not in force yet',
  'policy.versionNo': 'Version: {number}',
  'policy.inForceFrom': 'In force from: {date}',
  'policy.mustAgree': 'You will be asked to agree to it, and the time you agree is kept.',
  'policy.noSign': 'It is for reading. There is nothing to agree to.',
  'policy.concern':
    'A concern about how somebody behaved, or about a child’s safety, is not a question about a policy. It goes to a person.',
  'policy.draftBody':
    'This document is written, but no version of it has been approved, so there is nothing here to read or to agree to. A draft is not shown, because it can still change. Nothing here asks for your agreement until a version is approved.',
  'policy.changed': 'What changed in this version: {note}',
  'policy.asWritten': 'The document is shown in the language it was written in.',
  'policy.agreeTitle': 'Your agreement',
  'policy.agreeSignIn':
    'This document asks for your agreement, and the time you give it is kept with your account. Sign in first.',
  'policy.agreeSignInDo': 'Sign in to agree',
  'policy.agreeNote':
    'Agreeing records that you have read this version and accept it. The version and the time are kept with your account.',
  'policy.agreeDo': 'Agree to this version',
  'policy.agreed': 'You agreed to this version on: {date}',
  'policy.agreedWhere': 'What you have agreed to is listed on your account page.',
  'policy.agreedNewer':
    'A newer version was published while this page was open, and your agreement was recorded for that one. This page now shows it. Read it.',
  'policy.waitingCount': 'Documents waiting for your agreement: {count}',
  'policy.whyChanged':
    'This document changed after this page was opened, so nothing was recorded. Read it again before you agree.',
  'policy.agreeFailed': 'Your agreement could not be recorded. Nothing was changed.',
  'policy.agreeUnsure':
    'We could not confirm that your agreement was recorded. Open this page again to see.',
  // The pop-up after sign-in that a document the reader agreed to has changed
  // (2026-11-24). Hiding it is acknowledgement only, not agreement.
  'policy.noticeChanged': 'Documents that changed after you agreed to them: {count}',
  'policy.noticeOpen': 'Read what changed',
  'policy.noticeDismiss': 'Hide this notice',

  // The institution page a member opens, joining and leaving, and the counts
  // (`inst.ts`), for the same twenty-seven languages as the dashboard,
  // 2026-11-23. The fields an administrator fills in are not here: they are
  // in English for now and the page says so above them.
  'inst.title': 'Institutions',
  'inst.yours': 'Your institution',
  'inst.unread':
    'Your institution could not be read just now. This does not mean you are not in one. Try again in a moment.',
  'inst.notIn': 'You are not in an institution',
  'inst.canJoin':
    'Your email address is at a domain that an institution has shown is its own, so you may join it. Nothing happens by itself: you join by pressing the button.',
  'inst.joinMeans':
    'Joining adds you and the learners in your family to that institution’s numbers: how many of its people enrolled in each course and how many finished. Its members are shown those numbers. No name is shown. A small number can still point at somebody.',
  'inst.joinDo': 'Join this institution',
  'inst.joinClosed':
    'Joining an institution with an email address is not open at the moment. An institution’s administrators are named by the platform.',
  'inst.noMatch':
    'No institution has a checked email domain that matches your address. If your school or madrasah should be here, ask its administrator.',
  'inst.haveCode': 'Do you have a code from a school? It is used on another page.',
  'inst.useCode': 'Use a code',
  'inst.memberNote':
    'You are a member of this institution. Its administrators manage it. You can leave at any time.',
  'inst.joinedOn': 'You joined on: {date}',
  'inst.reportTitle': 'What its people studied',
  'inst.reportWhat':
    'These are numbers, not records. They count the accounts that joined, the learners in those accounts’ families, the courses those learners enrolled in between the two dates, the courses finished and the certificates issued. No name and no email address is shown. A learner with no account in this institution is not counted. A number as small as one can still point at somebody, so treat a small number as you would a name.',
  'inst.from': 'From',
  'inst.to': 'To',
  'inst.readDo': 'Show these dates',
  'inst.csvDo': 'Download as a file',
  'inst.statAccounts': 'Accounts that joined: {count}',
  'inst.statLearners': 'Learners in their families: {count}',
  'inst.statEnrolments': 'Enrolments between the two dates: {count}',
  'inst.statFinished': 'Courses finished between the two dates: {count}',
  'inst.statCertificates': 'Certificates issued between the two dates: {count}',
  'inst.byCourse': 'By course',
  'inst.colCourse': 'Course',
  'inst.colLearners': 'Learners',
  'inst.colEnrolments': 'Enrolments',
  'inst.colFinished': 'Finished',
  'inst.noneEnrolled': 'Nobody enrolled in anything between these dates.',
  'inst.reportUnread':
    'The numbers could not be read just now. This does not mean there are none. Try again in a moment.',
  'inst.badWindow': 'Choose a start date that is not after the end date.',
  'inst.windowTooLong': 'Choose two dates no more than two years apart.',
  'inst.leaveTitle': 'Leaving',
  'inst.leaveBody':
    'Leaving ends your membership, and you and your family are no longer counted in its numbers. It does not delete your account or anything you have learned.',
  'inst.leaveDo': 'Leave this institution',
  'inst.whyLastAdmin':
    'You are its only administrator. Somebody else has to be made an administrator before you can leave.',
  'inst.whyAlready': 'You already belong to an institution.',
  'inst.whyNoMatch': 'No checked email domain matches your address, so you were not joined.',
  'inst.whyNotMember': 'You are not a member of an institution.',
  'inst.failed': 'That could not be done. Nothing was changed.',
  'inst.unsure': 'We could not confirm that this was done. Open this page again to see.',
  'inst.adminEnglish':
    'The parts below are for this institution’s administrators and are in English for now.',
  'inst.csvNote': 'The headings inside the file are in English.',
  'inst.whySignedOut': 'You are signed out. Sign in and try again.',
  // The page a school's code is used on, and what a member reads on the page
  // the courses an institution bought are listed on (2026-11-24). What an
  // administrator works with on that second page stays English, marked.
  'inst.claimTitle': 'Use a code from a school',
  'inst.claimLede':
    'Type the code the school gave you. It works once. It adds a course for the learner you choose, and you pay nothing.',
  'inst.claimSchoolSees':
    'The school sees which of its codes have been used and when. It is not shown the learner’s name. If the school kept a note of who was given each code, it can tell that yours was used.',
  'inst.claimWithdraw':
    'The school can withdraw a code later. If it withdraws one that was used, the learner can no longer open the course. The work already done is kept.',
  'inst.claimCodeLabel': 'Your code',
  'inst.claimCodeHelp':
    'Ten letters and numbers, on the letter or card from the school. Small letters and the dash do not matter. A code never has the letters I, L or O, and never a zero or a one.',
  'inst.claimWho': 'Who is this course for?',
  'inst.claimWhoNote':
    'One code is for one learner. Once it is used for one learner, it cannot be used for another.',
  'inst.claimMe': 'Myself',
  'inst.claimForMe': 'This course will be added for you.',
  'inst.claimLearnersUnread':
    'The learners on your account could not be read just now, so the code cannot be used here yet. Nothing was used. Try again in a moment.',
  'inst.claimDo': 'Use this code',
  'inst.claimDone': 'The code was used. This course was added: {title}',
  'inst.claimDoneNoTitle': 'The code was used and the course was added.',
  'inst.claimDoneWhere': 'You will find it on the learning page.',
  'inst.claimAnother': 'Use another code',
  'inst.claimUnsure':
    'We could not confirm that the code was used. Look at the learning page before you try again.',
  'inst.whyBadCode':
    'That is not the shape of a code. Check each letter and number against what the school gave you.',
  'inst.whyCodeUnknown':
    'We have no code like that one. Check it against what the school gave you. Nothing was used.',
  'inst.whyCodeUsed':
    'This code has already been used, and a code works once. If you used it yourself, the course is on the learning page. If you did not, ask the school for another code.',
  'inst.whyCodeVoided': 'The school has withdrawn this code. Ask the school for another.',
  'inst.whyCourseGone':
    'The course this code is for cannot be joined at the moment. The code was not used, so you can try it again later.',
  'inst.whyNotYourLearner': 'You cannot use a code for that learner. The code was not used.',
  'inst.whyAlreadyEnrolled':
    'That learner is already on the course this code is for. The code was not used, so it can be used for another learner.',
  'inst.whySeatsClosed':
    'Codes from schools cannot be used at the moment. The code was not used. Try again later.',
  'inst.seatsTitle': 'Courses the institution bought',
  'inst.seatsUnread':
    'What your institution bought could not be read just now. This does not mean it bought nothing. Try again in a moment.',
  'inst.seatsOff':
    'Codes from schools are switched off at the moment. Until they are switched on again, nothing new can be bought, no code can be given out and no code can be used. Courses already added by a code are not taken away.',
  'inst.seatsMemberTitle': 'Only the institution’s administrators see this page',
  'inst.seatsMemberBody':
    'You are a member of this institution and not one of its administrators, so the courses it bought are not listed for you. If you were given a code, it is used on another page.',

  // The page that asks to teach, its form and taking an application back
  // (`tapply.ts`), for the same twenty-seven languages as the dashboard,
  // 2026-11-23. What the applicant types and the note the owner leaves are
  // not translated, and the page says so.
  'tapply.byAppointment':
    'Teaching here is by appointment. Sending this asks the owner to consider you. It does not make you a teacher, and it creates no course and no page. Nothing you write here is published. If you are approved, every course you write is still reviewed before a learner sees it.',
  'tapply.asWritten': 'The owner reads what you write as you wrote it. It is not translated.',
  'tapply.unread':
    'Your application could not be read. This page sent nothing and changed nothing.',
  'tapply.teachesAlready': 'You already teach here, so there is nothing to apply for.',
  'tapply.toCourses': 'Go to your courses',
  'tapply.approved': 'Your application was approved.',
  'tapply.noteLeft': 'The note left for you, as it was written:',
  'tapply.yours': 'Your application',
  'tapply.waiting': 'With the owner, waiting to be read',
  'tapply.sentOn': 'Sent on: {date}',
  'tapply.answerHere':
    'The answer will be shown on this page. No message is sent when it comes, so look here again.',
  // Said instead of `answerHere` when the database says this person will be told.
  'tapply.answerTold':
    'The answer will be shown on this page. A message is also put in your notifications when it comes.',
  'tapply.sampleLink': 'The sample lesson you sent',
  'tapply.withdrawDo': 'Take this application back',
  'tapply.withdrawNote':
    'You can take it back at any time before it is answered. You do not have to say why.',
  'tapply.declined': 'Not approved this time.',
  'tapply.again': 'You can send another application.',
  'tapply.withdrawn': 'You took your application back. You can send a new one.',
  'tapply.closed':
    'Applications are closed at the moment, so nothing can be sent from this page. If you would like to teach here, ask the owner.',
  'tapply.formTitle': 'What the owner reads',
  'tapply.fieldTeach': 'What would you teach, in one line?',
  'tapply.hintTeach': 'For example: tajweed and Quran recitation for children.',
  'tapply.fieldKnow': 'What you know, and who you learned it from',
  'tapply.hintKnow':
    'In your own words. A person checks a teacher’s qualifications here, so write what you would tell another teacher: for example an ijazah and who gave it, the years you have taught, and where.',
  'tapply.fieldSample': 'A link to a sample lesson',
  'tapply.hintSample':
    'A link to a lesson you have recorded or streamed. The owner has to be able to watch it. A file cannot be uploaded here.',
  'tapply.fieldElse': 'Anything else',
  'tapply.hintElse':
    'For example the hours you can teach, your time zone and the languages you teach in.',
  'tapply.sendDo': 'Send to the owner',
  'tapply.whyTeach': 'Say what you would teach, in a few words.',
  'tapply.whyKnow': 'Write a sentence or two about what you know and who you learned it from.',
  'tapply.whySample':
    'That is not a link the owner can open. Paste the whole address of the lesson, with no spaces in it.',
  'tapply.whyLong': 'One of the boxes holds more than it can take. Shorten it and send again.',
  'tapply.whyClosed': 'Applications to teach are closed at the moment. Nothing was sent.',
  'tapply.whyApplied': 'You already have an application with the owner. Wait for the answer.',
  'tapply.whyNothing':
    'There is no application waiting to be taken back. It may already have been answered.',

  // The two discussion boards (`board.ts`), for the same twenty-seven
  // languages as the dashboard, 2026-11-24. What people write on a board is
  // not translated, and the page says so.
  'board.title': 'Discussion',
  'board.lede':
    'A place to ask and to answer. Everybody here writes under a username, not under their own name.',
  'board.students': 'Students’ discussion',
  'board.studentsLead': 'For students with a paid class, and for teachers.',
  'board.teachers': 'Teachers’ discussion',
  'board.teachersLead': 'For teachers only. Students cannot open it.',
  'board.enter': 'Open the discussion',
  'board.closed': 'This discussion is not open yet.',
  'board.notStudent':
    'The students’ discussion is for students with a paid class. It opens when a class that was paid for is active on your account: one that was bought, one on a plan, a sponsored seat or a seat from a school. A free course does not open it. It closes again when that class or plan ends.',
  'board.notTeacher': 'The teachers’ discussion is for teachers appointed here.',
  'board.unread': 'The discussion could not be read. This page sent nothing and changed nothing.',
  'board.until': 'You can use this discussion until {date}. That is when your paid class ends.',
  'board.rulesTitle': 'Before you write',
  'board.ruleName':
    'Other people see your username and whether you are a student, a teacher or staff. They do not see your name.',
  'board.ruleStaff':
    'Staff can find out who wrote a post when it has been reported or when somebody may be in danger. Every time they look, it is recorded.',
  'board.ruleCare':
    'What you write can still show who you are. Do not put a name, a phone number or an address in a post, whether yours or anybody else’s.',
  'board.ruleShown':
    'A post is shown as soon as you send it. Nobody reads it first. If a post should not be here, report it.',
  'board.nameTitle': 'Your username',
  'board.nameLead':
    'Choose the name you will write under here. Do not use your real name. Use letters, digits and the underscore, with no spaces.',
  'board.nameField': 'Username',
  'board.nameSave': 'Use this name',
  'board.nameNow': 'You write here as {name}.',
  'board.nameFixed': 'A username cannot be changed once you have written under it.',
  'board.whyShape':
    'A username is three to twenty-four letters or digits, with no spaces and no marks other than the underscore.',
  'board.whyTaken': 'That username is taken or cannot be used. Choose another.',
  'board.whyBlocked': 'Staff have stopped this username from writing. You can still read.',
  'board.whyTooMany': 'You have written a lot today. Try again tomorrow.',
  'board.whyGone': 'That post is no longer here.',
  'board.whyOwn': 'That is your own post. You can take it back instead.',
  'board.whyReported': 'You have already reported this post. Staff will look at it.',
  'board.whyEmpty': 'Write a title of a few words and something to say, then send it.',
  'board.whyOut': 'This discussion is not open to you now. Your paid class may have ended.',
  'board.newTitle': 'Ask or say something',
  'board.fieldTitle': 'Title',
  'board.fieldBody': 'What you want to say',
  'board.send': 'Post it',
  'board.empty': 'Nothing has been written here yet.',
  'board.replies': 'Replies',
  'board.replyTitle': 'Write a reply',
  'board.kindStudent': 'Student',
  'board.kindTeacher': 'Teacher',
  'board.kindStaff': 'Staff',
  'board.yours': 'Yours',
  'board.report': 'Report this post',
  'board.reportField': 'Say in a few words what is wrong with this post.',
  'board.reportSend': 'Send the report',
  'board.reported': 'Reported. Staff will look at it.',
  'board.takeBack': 'Take this back',
  'board.takenBack': 'The writer took this back.',
  'board.removed': 'Staff took this down.',
  'board.older': 'Older posts',
  'board.asWritten': 'Posts are shown as they were written. They are not translated.',
  // Agreeing to the terms and the privacy notice before writing (2026-11-26).
  'board.agreeTitle': 'Agree before you write',
  'board.agreeLead':
    'You can read here without agreeing to anything. To choose a username and to write, you first agree to these documents. Read them. The time you agree is kept with your account.',
  'board.agreeBox': 'I have read these documents and I agree to them.',
  'board.agreeSend': 'Agree',
  'board.agreeTick': 'Tick the box first.',
  'board.whyAgree':
    'Before you write, agree to the two documents this discussion asks for. The box is on its first page.',

  // The Translate button, a child's first password and the staff page for
  // teachers (`translate.ts`), for the same twenty-seven languages as the
  // dashboard, 2026-11-24.
  'translate.button': 'Translate',
  'translate.hide': 'Hide the translation',
  'translate.by': 'A machine translated this. It can be wrong.',
  'translate.same': 'This is already in your language.',
  'translate.offered':
    'Posts are shown as they were written. Press the button under a post and a machine translates it for you.',
  'translate.writeYours':
    'Write in your own language. Whoever reads it can ask a machine to translate it.',
  'translate.closed': 'Translation is switched off.',
  'translate.tooLong': 'This is too long to translate.',
  'translate.tooMany':
    'You have reached the most one person can translate in a day. Try again tomorrow.',
  'translate.monthSpent': 'Translation has reached its limit for this month.',
  'translate.unsupported': 'The translation service does not have your language.',
  'translate.unavailable': 'The translation service did not answer. Try again in a moment.',
  'translate.failed': 'That could not be translated.',
  'kid.chooseTitle': 'Choose your own password',
  'kid.chooseLede':
    'Your parent or guardian set the password you signed in with. Choose a new one that only you know. If you forget it, they can set another for you.',
  'tq.admin': 'Admin',
  'tq.title': 'Teachers',
  'tq.eyebrow': 'Directory',
  'tq.lede':
    'Everyone who may teach here, and what each of them has published. Teaching is by appointment. Nobody becomes a teacher by signing up.',
  'tq.find': 'Find',
  'tq.findHint': 'A name or an email address',
  'tq.clear': 'Clear',
  'tq.queueUnread': 'The applications could not be read. Nothing was changed.',
  'tq.open': 'Applications to teach are open.',
  'tq.shut': 'Applications to teach are closed. Nobody can send one.',
  'tq.switch':
    'The switch is {flag}. Closing it stops new applications. It changes no decision and removes no teacher.',
  'tq.dashboard': 'Open the dashboard',
  'tq.appointed': 'Everyone appointed',
  'tq.none': 'No teachers match.',
  'tq.countOne': '{count} teacher.',
  'tq.countOther': '{count} teachers.',
  'tq.showing': 'Showing {shown} of {total} teachers. Narrow the search to see the rest.',
  'tq.counted':
    'A course counts as published once one of its versions is published, and it is counted once. Learners are counted as people across all the courses of a teacher. It is a number and never a list.',
  'tq.noMatch': 'No teacher matches {query}.',
  'tq.nobody':
    'Nobody holds the teacher role yet. Appoint one on the roles page, with a written reason, and they will appear here.',
  'tq.noHeadline': 'No headline on their public page',
  'tq.noEmail': 'No email address on file',
  'tq.appointedOn': 'Appointed: {date}',
  'tq.pageLive': 'Public page is live',
  'tq.pageDraft': 'Public page is a draft',
  'tq.pageNone': 'No public page',
  'tq.published': 'Courses published',
  'tq.publishedOf': '{done} of {all}',
  'tq.theirPage': 'Their public page',
  'tq.byHand':
    'A teacher can also be appointed or removed by hand, with a written reason, on the roles page. What a teacher has earned is on the payouts page, by currency, and never here.',
  'tq.roles': 'Roles',
  'tq.payouts': 'Payouts',
  'tq.needReason': 'Write a reason first. The applicant reads it.',
  'tq.approved':
    'Approved. They now hold the teacher role. Every course they write still goes through review.',
  'tq.declined': 'Declined. They can read your reason on their page and apply again.',
  'tq.waiting': 'Waiting to be read: {count}',
  'tq.nobodyWaiting': 'Nobody is waiting. An application arrives here when somebody sends one.',
  'tq.unnamed': 'Applicant with no name',
  'tq.sentOn': 'Sent: {date}',
  'tq.watch': 'Watch the sample lesson',
  'tq.noSample': 'No usable link to a sample lesson was kept with this application.',
  'tq.reason': 'Your reason (the applicant reads this)',
  'tq.reasonHint': 'What you watched and what convinced you, or exactly what would have to change.',
  'tq.approveMeans':
    'Approving makes them a teacher here. The decision is recorded with your reason. It publishes nothing: every course they write still goes through review.',
  'tq.approve': 'Approve as a teacher',
  'tq.decline': 'Decline, with the reason',
  'tq.decidedTitle': 'Recently decided',
  'tq.noDecisions': 'No decisions yet.',
  'tq.colApplicant': 'Applicant',
  'tq.colTeach': 'Would teach',
  'tq.colDecision': 'Decision',
  'tq.colReason': 'Reason',
  'tq.colWhen': 'When',
  'tq.wasApproved': 'Approved',
  'tq.wasDeclined': 'Declined',
  'prog.title': 'Progress and achievements',
  'prog.noLearner':
    'A progress record belongs to a learner, and this account is not one yet. Becoming a learner takes one button and does not create a second account.',
  'prog.become': 'Become a learner',
  'prog.offAll':
    'Streaks and badges are not switched on for this platform yet. Learning is still being recorded — this page only adds the streak, the calendar and the badges on top of it — so turning the feature on will show everything that has already been done.',
  'prog.offChildren':
    'Streaks and badges are switched on for this platform, but not for children. That is a separate decision, made by the people running the platform, and every child on the platform is treated the same way — it is not something you can turn on for one child. Their learning is still being recorded: the courses and the certificates are on their family page either way.',
  'prog.notYoursTitle': 'Not your record',
  'prog.notYours':
    'That learning belongs to somebody else. A record can be read by the learner themselves and by the adults in their family.',
  'prog.seeOwn': 'See my own progress',
  'prog.unread':
    'The record could not be read just now. Your learning is unaffected — this is a page that reads it.',
  'prog.yours': 'Your progress',
  'prog.theirs': '{name}’s progress',
  'prog.someone': 'A learner’s progress',
  'prog.thisLearner': 'this learner',
  'prog.ledeYou':
    'Where you have got to, and what is next. Everything here is worked out from the lessons you have finished — nothing is counted twice and nothing is stored separately.',
  'prog.ledeThem':
    'Where {name} has got to. Everything here is worked out from the lessons they have finished.',
  'prog.streak': 'Streak',
  'prog.thisWeek': 'This week',
  'prog.dayOne': '{count} day',
  'prog.dayOther': '{count} days',
  'prog.rowNone': 'No streak yet',
  'prog.rowOne': '{count} day in a row',
  'prog.rowOther': '{count} days in a row',
  'prog.noStreakBestYou': 'No streak at the moment. Your best is {best}.',
  'prog.noStreakBestThey': 'No streak at the moment. Their best is {best}.',
  'prog.noStreakYou': 'No streak yet. Finish a lesson to start one.',
  'prog.noStreakThey': 'No streak yet. One finished lesson starts one.',
  'prog.rowBestYou': '{row} — your best is {best}.',
  'prog.rowBestThey': '{row} — their best is {best}.',
  'prog.rowTopYou': '{row} — your best so far.',
  'prog.rowTopThey': '{row} — their best so far.',
  'prog.inTotal': 'In total',
  'prog.lessonsDoneOne': '{count} lesson finished',
  'prog.lessonsDoneOther': '{count} lessons finished',
  'prog.coursesDoneOne': '{count} course completed',
  'prog.coursesDoneOther': '{count} courses completed',
  'prog.certsOne': '{count} certificate',
  'prog.certsOther': '{count} certificates',
  'prog.studyDaysOne': '{count} day of study',
  'prog.studyDaysOther': '{count} days of study',
  'prog.lastActive': 'Last finished a lesson on {date} · days counted in {zone}',
  'prog.weeks': 'The last twelve weeks',
  'prog.squareYou': 'A filled square is a day you finished at least one lesson.',
  'prog.squareThey': 'A filled square is a day {name} finished at least one lesson.',
  'prog.calendarLabel': '{days} study days recorded; {row} in a row at present',
  'prog.badges': 'Badges',
  'prog.badgesLede':
    '{earned} of {total} earned. A badge is a milestone, not a purchase — it appears the moment the learning behind it exists, and nothing is taken away.',
  'prog.earned': 'Earned',
  'prog.notYet': 'Not yet',
  'prog.earnedOn': 'Earned {date}',
  'prog.barLabel': '{name}: progress',
  'prog.moreLessonOne': '{count} more lesson',
  'prog.moreLessonOther': '{count} more lessons',
  'prog.moreCourseOne': '{count} more course',
  'prog.moreCourseOther': '{count} more courses',
  'prog.moreCertOne': '{count} more certificate',
  'prog.moreCertOther': '{count} more certificates',
  'prog.moreDayOne': '{count} more day',
  'prog.moreDayOther': '{count} more days',
  'prog.bFirstLesson': 'First step',
  'prog.bFirstLessonWhy': 'Finished a first lesson.',
  'prog.bTenLessons': 'Ten lessons',
  'prog.bTenLessonsWhy': 'Finished ten lessons.',
  'prog.bFiftyLessons': 'Fifty lessons',
  'prog.bFiftyLessonsWhy': 'Finished fifty lessons.',
  'prog.bFirstCourse': 'Course complete',
  'prog.bFirstCourseWhy': 'Completed a whole course.',
  'prog.bThreeCourses': 'Three courses',
  'prog.bThreeCoursesWhy': 'Completed three whole courses.',
  'prog.bFirstCert': 'Certified',
  'prog.bFirstCertWhy': 'Was issued a certificate.',
  'prog.bWeek': 'A whole week',
  'prog.bWeekWhy': 'Studied seven days in a row.',
  'prog.bMonth': 'A month of days',
  'prog.bMonthWhy': 'Studied thirty days in a row.',
  'prog.nothingOn': 'Nothing on the go. The catalogue is where a course starts.',
  'prog.inProgressOne': '{count} course in progress',
  'prog.inProgressOther': '{count} courses in progress',
  'prog.finishedOne': '{count} finished',
  'prog.finishedCount': '{count} finished',
  'prog.certIssued': '{number} · issued {date}',
  'prog.revoked': 'Revoked',
  'prog.findNew': 'Find something new',
  'prog.bestYou': 'your best is {count}',
  'prog.bestThey': 'their best is {count}',
  'prog.startYou': 'finish one lesson today to start',
  'prog.startThey': 'a lesson today would start one',
  'prog.keepYou': 'come back tomorrow to keep it going',
  'prog.keepThey': 'one lesson tomorrow keeps it going',
  'prog.wholeRecord': 'Your whole record',
  'cert.lede':
    'Each certificate records the course, its version, and what was required of you at the time. Renaming a course afterwards does not change what you were awarded.',
  'cert.none':
    'No certificates yet. They are issued for completed courses whose author has enabled them.',
  'cert.issued': 'Issued',
  'cert.revoked': 'Revoked',
  'cert.issuedOn': 'Issued {date}',
  'cert.notIssued': 'Not yet issued',
  'cert.view': 'View and print certificate',
  'cert.verify': 'Verify this certificate',
  'cert.revokedWhy': 'Revoked:',
  'cert.revokedPlain': 'Revoked.',
  'cert.mine': 'My certificates',
  'cert.print': 'Print or save as PDF',
  'cert.invalid': 'This certificate has been revoked and must not be presented as valid.',
  'cert.reason': 'Reason:',
  'cert.sheetNote':
    'The certificate itself is written in English, the same for everyone who reads it.',
  'handover.crumb': 'Turning eighteen',
  'handover.eyebrow': 'A record of your own',
  'handover.title': 'A record that becomes theirs',
  'handover.explainer':
    'The platform never stores a date of birth, so it cannot notice an eighteenth birthday. This is where somebody says so — the learner on their own login, or the adult who has been holding the record.',
  'handover.decidesLead': 'What this decides.',
  'handover.decides':
    'Whether a learner’s record becomes their own account, or is not kept. Keeping it moves nothing: their progress, hand-ins and certificates were always theirs, and the account simply stops being something a guardian manages. Not keeping it deletes the record thirty days from today.',
  'handover.none':
    'There is no child profile on this account, so there is nothing to hand over. A learner already holding their own adult record has nothing to do here.',
  'handover.hasLogin':
    'This learner has a login of their own. Handing the record over makes that account theirs.',
  'handover.noLogin':
    'This learner is reached through the family account and has no login of their own.',
  'handover.keep': 'Keep it, as their own account',
  'handover.keepMeans':
    'The record becomes theirs: their progress, hand-ins and certificates stay exactly where they are, their account stops being something a guardian manages, and it leaves the family. This needs an account of their own; if they have none, make them a login first.',
  'handover.drop': 'Do not keep it',
  'handover.dropMeans':
    'The learning record is deleted thirty days from today — the same clock the children’s policy already describes. A certificate already issued keeps its number and can still be verified, because a certificate somebody may have shown an employer has to keep meaning something.',
  'handover.keepRefused':
    'This learner has no login yet, so this option will be refused until they have one. Make them a login on the family page first.',
  'handover.declNote':
    'The statement you tick is kept in English: it has one wording, for legal reasons.',
  'handover.confirmKeep':
    '{name} becomes an adult learner on this platform. This cannot be undone by the platform; the guardian’s access ends.',
  'handover.confirmDrop':
    '{name}’s learning record will be deleted thirty days from today. A certificate already issued still verifies.',
  'handover.working': 'Working…',
  'handover.doKeep': 'Make the record theirs',
  'handover.doDrop': 'Decide not to keep it',
  'handover.doneKeepLeft':
    'The record is theirs. It has left the family account, and the account it lives in is their own.',
  'handover.doneKeep': 'The record is theirs. The account it lives in is their own.',
  'handover.doneDropOn':
    'The record will be deleted on {date}. Until then nothing changes, and the decision is on file.',
  'handover.doneDrop':
    'The record will be deleted thirty days from today. Until then nothing changes.',
  'handover.errDeclaration':
    'The statement is the whole record: tick the box confirming this learner is 18 or older.',
  'handover.errNeedsAccount':
    'This record can only become their own account once they have one. Make them a login first, then hand it over.',
  'handover.errNotChild':
    'That learner already holds their own record; there is nothing to hand over.',
  'handover.errNotAllowed':
    'Only the learner, or an adult in their family, can hand a record over.',
  'handover.errNotActive': 'That record is already on its way out.',
  'handover.errAlready': 'There is already a request on this record that has not been acted on.',
  'handover.errRefused':
    'That did not go through. Reload the page and try again — nothing was changed.',
  'handover.errUnconfirmed':
    'We could not confirm whether that went through. Reload the page to see what the record says before trying again.',
  'handover.policy': 'The children’s policy',
  'handover.family': 'Family and children',
  'guard.title': 'Guardian consent',
  'guard.lede':
    'Ask to be verified as a child’s parent or guardian. A person reads every request — it is not instant, and it is not a formality. A verification lasts a stated number of months and then runs out, because a relationship can change within a year.',
  'guard.enforcementOff':
    'Verification enforcement is off. Consents are recorded, lapse and can be withdrawn, but a lapse does not yet remove access to a learning record.',
  'guard.policyYes':
    'Each consent records the version of the children’s policy in force when it was verified.',
  'guard.policyNo':
    'No children’s policy is in force. Consents therefore record no agreed version, and this page says so rather than implying agreement to a document that does not exist.',
  'guard.noneYet': 'You have no guardian consent on record yet.',
  'guard.yours': 'Your consents',
  'guard.policyChanged':
    'The children’s policy has changed since this consent was given. Renewing it records the version in force now.',
  'guard.reviewerSaid': 'The reviewer said:',
  'guard.withdrawalReason': 'Reason for withdrawing:',
  'guard.askAgain': 'Ask again or renew',
  'guard.ask': 'Ask for consent',
  'guard.noChild': 'There is no child profile in your family to ask about yet.',
  'guard.addChild': 'Add a child first',
  'guard.foot':
    'Being verified does not give you the child’s account. It gives you a view of their progress, it can be narrowed by the reviewer, and it can be withdrawn — by you, at any time, with a reason that is kept.',
  'guard.stVerified': 'Verified',
  'guard.stLapsed': 'Lapsed',
  'guard.stWaiting': 'Waiting for review',
  'guard.stNotGranted': 'Not granted',
  'guard.stWithdrawn': 'Withdrawn',
  'guard.relParent': 'Parent',
  'guard.relOther': 'Other adult',
  'guard.sNotGranted':
    'A reviewer did not grant this. Nothing was removed from the child’s account.',
  'guard.sWithdrew': 'You withdrew this consent. The child’s account is unchanged.',
  'guard.sWaiting': 'Submitted; waiting for a reviewer.',
  'guard.sMoreInfo': 'The reviewer has asked for more information.',
  'guard.methodLine': 'How it is confirmed: {method}',
  'guard.sLapsed': 'This verification has run out. Nothing was deleted — ask again to renew it.',
  'guard.sRanOutOn': 'It ran out on {date}.',
  'guard.sVerifiedOn': 'Verified on {date}.',
  'guard.sVerified': 'Verified.',
  'guard.sLapsesInOne': 'It lapses on {date}, in {count} day.',
  'guard.sLapsesInOther': 'It lapses on {date}, in {count} days.',
  'guard.sLapsesOn': 'It lapses on {date}.',
  'guard.sNoExpiry':
    'No expiry is recorded: it was approved before verifications had a lifetime. Renew it to give it one.',
  'guard.wNoExpiry':
    'This verification has no expiry. It is counted as verified until it is renewed.',
  'guard.wToday': 'This verification lapses today. Renew it to keep access.',
  'guard.wDaysOne': 'This verification lapses in {count} day.',
  'guard.wDaysOther': 'This verification lapses in {count} days.',
  'guard.pNone': 'No permissions: the consent is not in force.',
  'guard.pProgress': 'You may see the child’s progress.',
  'guard.pLearning': 'You may change what the child is learning.',
  'guard.pProfile': 'You may change the child’s profile.',
  'guard.fChild': 'Child',
  'guard.fYouAre': 'What you are to this child',
  'guard.fHow': 'How the reviewer can confirm it',
  'guard.mVideo': 'A video call',
  'guard.mVideoHint': 'You and the reviewer spoke, and they saw you.',
  'guard.mDocument': 'An identity document',
  'guard.mDocumentHint': 'A document showing your name, matched to the child’s record.',
  'guard.mPerson': 'In person',
  'guard.mPersonHint': 'You were seen at a class, an office or an event.',
  'guard.mSigned': 'A signed declaration',
  'guard.mSignedHint': 'A written statement you signed, kept outside the database.',
  'guard.fStatement': 'In your own words (required)',
  'guard.fStatementPlaceholder': 'Who this child is to you, and what you are consenting to.',
  'guard.fStatementHelp':
    'At least 20 characters. The reviewer reads this — it is what the decision rests on, alongside whatever they check outside the platform.',
  'guard.fEvidence': 'Where the evidence is kept (optional)',
  'guard.fEvidencePlaceholder': 'A pointer, not the document itself',
  'guard.fEvidenceHelp':
    'A reference the reviewer can find, in storage that is access-controlled outside this platform. It is written once and then unreadable — not to you, not to the reviewer, not to an administrator.',
  'guard.fSending': 'Sending…',
  'guard.fRecorded':
    'Recorded. A person will read your statement and decide — you will see the outcome here.',
  'guard.fFoot':
    'This asks. It does not grant — a reviewer decides, and can narrow what you are given. A verification has a lifetime and runs out on its own.',
  'guard.eChoose': 'Choose a child first.',
  'guard.eStatement': 'Write who this child is to you, in your own words — at least 20 characters.',
  'guard.eSignedOut': 'Your session has ended. Sign in again.',
  'guard.eNotInFamily': 'Only an adult in this child’s family can ask to be their guardian.',
  'guard.eNotChild': 'That profile is an adult. Consent is for a child.',
  'guard.eChildGone': 'That child profile no longer exists.',
  'guard.eMethod': 'Choose how the relationship can be confirmed.',
  'guard.eRelationship': 'Choose what you are to this child.',
  'guard.eAlreadyVerified':
    'This child is already verified to you. There is nothing to renew until it lapses.',
  'guard.eAlreadyWaiting': 'A request is already with the reviewer.',
  'guard.eRefused': 'That was not recorded. Nothing was changed.',
  'guard.eUnconfirmed':
    'We could not confirm whether that was recorded. Reload the page to see what is on record before trying again.',
  'guard.wOpen': 'Withdraw this consent',
  'guard.wEffect':
    'Withdrawing clears every permission and records your reason. It does not delete the child’s account, their work or their progress, and another guardian can be verified in your place.',
  'guard.wWhy': 'Why (required)',
  'guard.wPlaceholder': 'What changed.',
  'guard.wWithdrawing': 'Withdrawing…',
  'guard.wDo': 'Withdraw',
  'guard.wDone': 'Withdrawn. The reason is kept with the record.',
  'guard.eReason': 'Say why you are withdrawing — at least 10 characters.',
  'guard.eAlreadyRevoked': 'This consent is already withdrawn.',
  'guard.eGone': 'That consent no longer exists.',
  'guard.eNotYours': 'Only the guardian who gave this consent can withdraw it.',
  'verify.description':
    'Check an AyahSpring certificate number. No account needed — the number is the only thing required.',
  'verify.lede':
    'Every AyahSpring certificate carries a number. Checking one tells you whether it was issued here, to whom, for which course, and whether it has since been revoked.',
  'verify.numberLabel': 'Certificate number',
  'verify.check': 'Check',
  'verify.where': 'Where to find it',
  'verify.whereBody':
    'The number is printed on the certificate itself, usually in a corner as {number}: the letters AS, the year, then eight digits. If you were sent a link, the number is at the end of it — either arrives at the same answer.',
  'verify.forgiving':
    'Case and spacing do not matter here, and neither do the dashes: a number copied out of a PDF still works.',
  'verify.notTold': 'What checking does not tell you',
  'verify.notToldBody':
    'It confirms what the platform issued and whether it still stands. It does not vouch for the holder outside the course, and it shows nothing about a learner beyond the name on the certificate — there is no account here to log into, and no list of anybody’s certificates to browse.',
  'verify.home': 'AyahSpring home',
  'verify.notANumber':
    'That does not look like a certificate number. They look like {number} — the letters AS, the year, then eight digits.',
  'verify.heading': 'Verify a certificate',
  'verify.none': 'No certificate matches that number.',
  // A check that could not be made is not an answer about the certificate.
  'verify.unchecked': 'This certificate could not be checked just now.',
  'verify.uncheckedBody':
    'That is a fault on our side. It does not mean the certificate is not valid. Try again in a moment.',
  'verify.noneBody': 'Check for a transcription error. Certificate numbers look like {number}.',
  'verify.valid': 'This certificate is valid.',
  'verify.validBody': 'It was issued by AyahSpring and has not been revoked.',
  'verify.invalid': 'This certificate is not valid.',
  'verify.notIssued': 'Its status is not “issued”.',
  'verify.holder': 'Holder',
  'verify.number': 'Number',
  'verify.frozen':
    'The course title and version shown here are what they were when the certificate was issued. They are recorded on the certificate itself and cannot be changed afterwards.',
  'cpage.taughtIn': 'Taught in {language}.',
  'cpage.writtenFor': 'Written for {ages}.',
  'cpage.sections': 'Sections',
  'cpage.lessons': 'Lessons',
  'cpage.currentVersion': 'Current version',
  'cpage.whoTeaches': 'Who teaches this',
  'cpage.outline': 'Course outline',
  'cpage.noOutline': 'The outline is not published yet.',
  'cpage.teacherAll': 'Everything {name} teaches',
  'cpage.teacherUnnamed': 'Written and taught by a teacher',
  'cpage.teacherUnnamedWhy':
    'This course was written by a teacher appointed by the platform, and approved by a reviewer before it could be published — an author cannot approve their own course. This teacher has not published a public page, so they are not named here.',
  'cpage.createToEnrol': 'Create an account to enrol',
  'cpage.haveAccount': 'I already have an account',
  'cpage.notSoldHere':
    'This course is on sale, but not on terms we can offer you yet. Nothing has been charged.',
  'cpage.contact': 'Contact us and we will open your market.',
  'cpage.buy': 'Buy — {price}',
  'cpage.who': 'Who is learning?',
  'cpage.me': '{name} (me)',
  'cpage.forChild': 'Enrolling for a child puts the course on their record, not yours.',
  'cpage.outside': 'Written for {ages} — {band} is outside that.',
  'cpage.outsideNote': 'You can still enrol — this is a note, not a refusal.',
  'cpage.enrolling': 'Enrolling…',
  'cpage.continue': 'Continue enrolment',
  'cpage.enrolFree': 'Enrol — free',
  'cpage.openGuardian': 'Open guardian access to request review.',
  'cpage.errNoProfile':
    'Your account has no learner profile yet. Finish setting up your profile, then try again.',
  'cpage.errNotSoldHere':
    'This course is on sale, but not for your country yet. Contact us and we will let you know when it opens.',
  'cpage.errPaid':
    'This course is paid, so it cannot be started for free. Reload the page to see the price.',
  'cpage.errNotOpen': 'This course is not open for enrolment yet.',
  'cpage.errAlready': 'This learner is already enrolled in this course.',
  'cpage.errGuardian':
    'A verified parent or guardian must complete the consent review before this child can enrol.',
  'cpage.errNotAvailable': 'This course is not available for enrolment right now.',
  'cpage.errSignedOut': 'Your session has ended. Sign in again.',
  'cpage.errUnconfirmed':
    'We could not confirm that the enrolment was made. Look at your learning before trying again.',
  'live.heading': 'Live classes',
  'live.attended': 'you were there',
  'live.cancelledWhy': 'cancelled: {reason}',
  'live.rNotOpenYet': 'The room opens shortly before the class starts.',
  'live.rFinished': 'This class has finished.',
  'live.rCancelled': 'This class was cancelled.',
  'live.rNotEnrolled': 'You are not enrolled in this course.',
  'live.rNoHost': 'Live rooms are not connected yet, so the room cannot open.',
  'live.rGone': 'This class no longer exists.',
  'live.rShut': 'This room is not open.',
  'live.yourTime': '{time} your time',
  'live.recTitle': 'The recording',
  'live.recBody':
    'This class was recorded. Only the teacher was captured — nobody in the class appears in it. It stays watchable while your place in the course does.',
  'live.recWatch': 'Watch the recording',
  'live.whoCame': 'Who came',
  'live.arrived': 'arrived {time}',
  'live.stillIn': 'still in the room',
  'live.room': 'The room',
  'live.noSeat': 'You are not enrolled in this course, so there is no seat in this room.',
  'live.roomRule':
    'The room opens 15 minutes before the start. Nobody but enrolled learners can enter, and learners are never recorded.',
  'live.backToCourse': 'Back to the course',
  'live.enter': 'Enter the room',
  'live.opening': 'Opening…',
  'live.joinFailed': 'The room could not be opened just now. Try again.',
  'live.markLeft': 'Mark left',
  'live.left': 'Left',
  'live.markLeftTitle': 'Mark {name} as gone',
  'live.markFailed': 'That could not be saved. Try again.',
  'hifz.title': 'Memorisation',
  'hifz.cardBody':
    'The passages you are learning by heart, and the date each one comes back to you. It is a list of dates, not an assessment.',
  'hifz.cardLink': 'Open your memorisation list',
  'hifz.noLearner':
    'A memorisation list belongs to a learner, and this account is not one yet. Becoming a learner takes one button and does not create a second account.',
  'hifz.notYours': 'Not your list',
  'hifz.notYoursBody':
    'That list belongs to somebody else. A memorisation record can be read by the learner themselves and by the adults in their family.',
  'hifz.seeOwn': 'See my own memorisation',
  'hifz.unreadable':
    'The list could not be read just now. Nothing has been lost — this page only displays it.',
  'hifz.off':
    'Memorisation tracking is not switched on for this platform yet. When it is, this page will hold the passages you are memorising and the date each one comes back. Nothing you have done on the platform changes in the meantime.',
  'hifz.sumEmpty': 'Nothing is on your list yet. Add the first passage you are memorising.',
  'hifz.sumPassagesOne': '{count} passage.',
  'hifz.sumPassagesOther': '{count} passages.',
  'hifz.sumMemorised': '{count} of them memorised.',
  'hifz.sumDueNone': 'Nothing is due today.',
  'hifz.sumDueOne': 'One is due today.',
  'hifz.sumDueOther': '{count} are due today.',
  'hifz.dueToday': 'Due today',
  'hifz.dueTomorrow': 'Due tomorrow',
  'hifz.dueIn': 'Due in {days}',
  'hifz.overdue': '{days} overdue',
  'hifz.badge': 'Memorised',
  'hifz.vSolid': 'Solid',
  'hifz.vSolidNote': 'I recalled it without trouble — wait longer next time.',
  'hifz.vShaky': 'Shaky',
  'hifz.vShakyNote': 'I needed help — bring it back tomorrow.',
  'hifz.stillLearning': 'Still learning it',
  'hifz.memorisedIt': 'I have memorised it',
  'hifz.takeOff': 'Take it off the list',
  'hifz.keep': 'Keep it',
  'hifz.notReviewed': 'Not reviewed yet.',
  'hifz.reviewedOne': 'Reviewed {count} time.',
  'hifz.reviewedOther': 'Reviewed {count} times.',
  'hifz.nextIn': 'Next in {days}.',
  'hifz.lapsedOne': 'Once it needed bringing back to the start.',
  'hifz.lapsedOther': '{count} times it needed bringing back to the start.',
  'hifz.forFamily':
    'You are reading a learner in your family. Anything you mark here is recorded against their list, with your account as the person who did it.',
  'hifz.nothingDue': 'Nothing is due today. Whatever is scheduled is under “coming up”.',
  'hifz.comingUp': 'Coming up',
  'hifz.addTitle': 'Add a passage',
  'hifz.addLabel': 'What are you memorising?',
  'hifz.addIt': 'Add it',
  'hifz.addHelp':
    'Your own words are enough — a surah and a range, a du‘a, a passage of a matn. The platform does not hold the text and does not check it; this is a date to come back to, not an assessment.',
  'hifz.howTitle': 'How the schedule works',
  'hifz.ladder':
    'Every passage starts at {first}. A review you call solid moves it one step along ({steps}); a shaky one puts it back to {first}. The steps stop at {last}.',
  'hifz.ladderNone':
    'Each solid review moves a passage further away; each shaky one brings it back tomorrow.',
  'hifz.addedNote': 'Added. It comes back tomorrow unless you review it first.',
  'hifz.movedOn': '“{label}”: moved one step further along the schedule.',
  'hifz.backTomorrow': '“{label}”: back to tomorrow.',
  'hifz.archived': '“{label}” is off the list. Its reviews are kept.',
  'hifz.eNotEnabled': 'Memorisation tracking is not switched on for this platform yet.',
  'hifz.eNotAllowed': 'You can only keep a list for yourself or for a learner in your family.',
  'hifz.eLabelRequired': 'Write what the passage is — “{example}” is enough.',
  'hifz.eLabelTooLong': 'That name is too long. Keep it under 200 characters.',
  'hifz.eExists': 'That is already on the list.',
  'hifz.eBadStatus': 'That is not a state a passage can be in.',
  'hifz.eBadOutcome': 'Say whether the review was solid or shaky.',
  'hifz.eGone': 'That passage is no longer on the list.',
  'hifz.eUnconfirmed':
    'We could not confirm that this was saved. Reload the page to see the list before trying again.',
  'cparts.classesTitle': 'Dated classes',
  'cparts.classesBody':
    'These classes are optional. Each one follows one exact version of the course. Joining a class does not enrol anyone in the course: the learner has to be enrolled first.',
  'cparts.classesNone': 'No classes are open for joining right now.',
  'cparts.classNoEnd': 'No end date',
  'cparts.classTaken': '{taken} of {capacity} places taken',
  'cparts.classLimit': 'Place limit: {count}',
  'cparts.classNoLimit': 'No place limit',
  'cparts.regClosed': 'Registration has closed',
  'cparts.regAtStart': 'Registration closes when the class starts',
  'cparts.regCloses': 'Registration closes {date}',
  'cparts.badgeFull': 'Full',
  'cparts.badgeOpen': 'Open to joiners',
  'cparts.whoJoining': 'Who is joining?',
  'cparts.needProfile': 'Add a learner profile before joining a class.',
  'cparts.joinedSelf': 'You have joined',
  'cparts.joinedFor': 'Joined for {name}',
  'cparts.classFull':
    'This class is full: its place limit is {count}. If somebody leaves, a place opens here.',
  'cparts.joining': 'Joining…',
  'cparts.joinSelf': 'Join this class',
  'cparts.joinFor': 'Join for {name}',
  'cparts.stopped': 'This class has stopped accepting joiners.',
  'cparts.stoppedRunning': 'This class has stopped accepting joiners, but it is still running.',
  'cparts.needEnrolSelf':
    'You need to be enrolled in version {number} of the course first. Enrolment is shown above.',
  'cparts.needEnrolFor':
    '{name} needs to be enrolled in version {number} of the course first. Enrolment is shown above.',
  'cparts.joinedDone': 'Joined the class.',
  'cparts.leftDone': 'Left the class.',
  'cparts.classUnconfirmed':
    'That change could not be confirmed. Reload the page to see where things stand.',
  'cparts.errClassFull': 'This class is full.',
  'cparts.errClassEnrol': 'This learner has to be enrolled in this version of the course first.',
  'cparts.errClassAlready': 'This learner is already in the class.',
  'cparts.classesFoot':
    'You only see classes for this course. A learner cannot see who else is in a class.',
  'cparts.classesLearning': 'Your current enrolments are under {learning}.',
  'cparts.saveSignIn': 'Sign in to save this course for later.',
  'cparts.save': 'Save for later',
  'cparts.savedRemove': 'Saved — remove',
  'cparts.noteEdit': 'Edit note',
  'cparts.noteAdd': 'Add a note',
  'cparts.noteLabel': 'Why — only you can read this',
  'cparts.notePlaceholder': 'For example, who it is for or when to start',
  'cparts.noteSave': 'Save note',
  'cparts.yourNote': 'Your note: {note}',
  'cparts.noNote': 'Saved with no note.',
  'cparts.savedMax': 'You can save up to {count} courses.',
  'cparts.savedDone': 'Saved. Find it under {saved} in {learning}.',
  'cparts.removedDone': 'Removed from your saved courses.',
  'cparts.noteSaved': 'Note saved.',
  'cparts.saveUnconfirmed':
    'That could not be confirmed. Reload the page to see whether the course is saved.',
  'cparts.errSaveLimit': 'You have already saved {count} courses. Remove one first.',
  'cparts.errSaveGone': 'This course is no longer offered.',
  'cparts.revTitle': 'What learners say',
  'cparts.revBody':
    'Ratings come from people enrolled in this course. They say whether it worked for them. They are not a scholarly review: course content is checked separately before it is published.',
  'cparts.revNone': 'No ratings yet.',
  'cparts.revOutOf': 'out of {max}',
  'cparts.revCountOne': '{count} rating',
  'cparts.revCountOther': '{count} ratings',
  'cparts.star1': 'Poor',
  'cparts.star2': 'Disappointing',
  'cparts.star3': 'Fine',
  'cparts.star4': 'Good',
  'cparts.star5': 'Excellent',
  'cparts.revWrite': 'Review this course',
  'cparts.revUpdate': 'Update your review',
  'cparts.revYourRating': 'Your rating',
  'cparts.revSayMore': 'Say more (optional)',
  'cparts.revPlaceholder':
    'What worked and what did not. A person reads your words before they appear.',
  'cparts.revSubmit': 'Submit rating',
  'cparts.revRemove': 'Remove my review',
  'cparts.revRule':
    'A rating alone is published straight away. If you add words, they wait for a person to read them first.',
  'cparts.revNeedEnrol': 'You can review this course once you are enrolled in it.',
  'cparts.revSignIn': 'Sign in and enrol to rate this course.',
  'cparts.revAnon': 'A learner',
  'cparts.revMine': 'Your review',
  'cparts.revHeld':
    'Your rating is counted. What you wrote is waiting for a person to read it, and will appear after that.',
  'cparts.revWithdrawn': 'Your review was withdrawn. You can write another one.',
  'cparts.revWithdrawnWhy': 'Reason given: {reason}',
  'cparts.revChoose': 'Choose a star rating first.',
  'cparts.revThanks': 'Thank you. Your rating is on the course page.',
  'cparts.revRemoved': 'Your review was removed.',
  'cparts.revUnconfirmed':
    'That could not be confirmed. Reload the page to see whether your review is there.',
  'cparts.errRevEnrol': 'You can only review a course you are enrolled in.',
  'cparts.errRevOwn': 'You cannot review a course you wrote.',
  'cparts.errRevLong': 'Keep a review under {max} characters.',
  'cparts.prevFree': 'Free preview',
  'cparts.prevSample': 'A sample from version {number}.',
  'cparts.prevContent': 'Preview content',
  'cparts.prevEmpty':
    'This lesson is marked as a preview, but no sample content has been added to it yet.',

  // The about page (`about.ts`), in the same twenty-seven languages as the
  // dashboard since 2026-11-27. It reads no database and no switch, so every
  // sentence is a rule that holds for everybody or is written in the
  // conditional. `{ayah}` and `{spring}` are the two halves of the name, in
  // Latin letters. The counts are counted by the page, never spelled here.
  'about.title': 'Why AyahSpring',
  'about.description':
    'What AyahSpring teaches, how a course reaches a learner, why a child is a learner and not an account, and who is allowed to teach here.',
  'about.lede':
    '{ayah} is a verse of the Qur’an and, in the older sense of the word, a sign. {spring} is renewal: the growth that follows water. The name is the thing this is trying to be: the verse, and the person learning to carry it.',
  'about.bar':
    'Everything below describes something the platform does, not something it intends to. This page is written to stay true as features are switched on and off, so it tells you the rule rather than today’s setting, and it would rather say less than say something that is only true this week.',
  'about.catTitle': 'One catalogue, two kinds of learner',
  'about.catAudience':
    'Children and adults are different readers, so a course declares who it is for: children, adults, or both. The catalogue can be narrowed to one audience, the front page offers a door for each of the two, and a course only appears under an audience it claimed.',
  'about.catAges':
    'A course can also say which ages it was written for, inside the young learners’ audience, so a six-year-old and a fifteen-year-old do not arrive at the same shelf. A course that states no ages is open to every age: silence is not a restriction, and it is never read as one.',
  'about.howTitle': 'How a course gets here',
  'about.how1Lead': 'A teacher writes it.',
  'about.how1':
    'A draft version, with sections, lessons, sources and, if the course is examined, a quiz. Sources are cited for each lesson, because a lesson about the religion should be able to say where it came from.',
  'about.how2Lead': 'Someone authorised checks it.',
  'about.how2':
    'A reviewer can only be given a course in a subject they hold a current authorisation for, and the database refuses the assignment otherwise. A declared conflict of interest blocks it too. The author cannot give their own course the scholarly approval that lets it be published, even if they hold that authorisation.',
  'about.how3Lead': 'It is published, and then it is fixed.',
  'about.how3':
    'The platform owner publishes. From that moment the version is frozen: lessons, quizzes and files cannot change. A correction is a new version, and a learner already enrolled stays on the version they started, so a certificate is never for a course that quietly changed underneath it.',
  'about.childTitle': 'Children are learners, not accounts',
  'about.childNotice':
    'A child does not sign up here. A parent or guardian holds the account, adds the child as a learner with a name and an age band, and sees their progress. A child under twelve never has an email address, a password or a sign-in of their own.',
  'about.childLogin':
    'Where the platform allows it, a verified guardian may give a child of twelve or older a sign-in of their own. The guardian chooses the first password, and can reset it or take the sign-in away. That is the guardian’s act: a child never makes an account alone.',
  'about.childBand':
    'There is no date of birth anywhere in the system. An age band (five to seven, eight to ten, and so on) is enough to know what a child should be shown, and is far less to lose if something goes wrong.',
  'about.childConsent':
    'Where the law requires verifiable parental consent before a child uses an online service, the gate is a guardian relationship, a verification step and a record of who consented. The platform can hold all three. Turning that requirement on for a country is the owner’s decision, taken with legal advice. Until it is on, a child is added by the adult who holds the account, never by themselves.',
  'about.langTitle': 'The interface, and who has read it',
  'about.langOffered': 'Languages the interface is offered in: {count}',
  'about.langWritten':
    'Every one of them but English was written by the people who built this platform, and not one has been read by somebody who speaks it. The language page says so beside each language rather than in a footnote, because “translated” and “read by a person who speaks it” are two different claims, and only the first one is true.',
  'about.langHeld':
    'Where we could not write a language well enough to trust what we had written, we show English instead until a speaker has read it.',
  'about.langWhole': 'Written but not offered at all: {languages}',
  'about.langPartly':
    'Languages whose prayer-times, Hijri-date and counter screens are shown in English: {count}. The language page lists each of them with the share a reader is actually shown.',
  'about.langFix':
    'If a word looks wrong to you in your own language, the correction sheet is where to say so. It asks for no account, it shows you the English sentence and the current translation side by side, and you change only the lines that are wrong. Your name is printed beside the language if what you sent is accepted. Your email address is never published and never becomes a sign-in.',
  'about.langSheet': 'Open the correction sheet',
  'about.teachTitle': 'Who teaches here',
  'about.teachAppoint':
    'Teaching is by appointment. Nobody becomes a teacher by signing up: the owner or the governance staff grant it, with a written reason, and the same is true of removing it. Every course still passes review, whoever wrote it.',
  'about.teachAsk':
    'You may ask. Applying to teach sends your qualifications and a link to a lesson you have taught, and the owner reads both. Applying grants nothing: it is a request for an appointment, and the answer is a written decision you can read.',
  'about.teachPage':
    'A teacher may publish a page about themselves. When they have, the course page names them and links to it. When they have not, the course page says the course was written by an appointed teacher and approved by a reviewer, and leaves the name out. A missing name is a privacy choice, not a lesser course.',
  'about.keptTitle': 'What is kept, and what is never rewritten',
  'about.keptProgress':
    'Your progress belongs to you, and a course you have paid for stays in your account. A certificate carries a number that anyone can look up, with no account needed, and it can still be checked even if the course is later retired.',
  'about.keptPayment':
    'A payment record is never rewritten: a correction is a new entry beside the old one, not an edit to it. A learner’s review of a course is either published as they wrote it or withdrawn with a reason they can see. Staff cannot rewrite it into something else.',
  'about.cost':
    'Looking costs nothing. A course is bought for one named learner: one purchase covers one learner, never a household.',
  // The saved-courses list (`saved.ts`), in the same twenty-seven languages as
  // the dashboard since 2026-11-27. Its title is `learn.saved`, and the words
  // for a note are the course page's (`cparts.note*`). `{date}` is a day
  // already written in the reader's calendar; `{name}` is a learner's name.
  'saved.crumb': 'Saved',
  'saved.eyebrow': 'Private to you',
  'saved.lede':
    'Courses you kept to come back to. Nobody else can see this list, and a note is only for you: who a course is for, or what you were waiting on.',
  'saved.paused':
    'Saving new courses is switched off on this platform right now. What you already saved is still here and you can still remove it. A note cannot be changed until saving is switched on again.',
  'saved.empty': 'Nothing saved yet.',
  'saved.foot':
    'Saving a course does not reserve a seat or hold a price. Prices and availability are on the course page.',
  'saved.remove': 'Remove',
  'saved.on': 'Saved {date}',
  'saved.noNote': 'No note.',
  'saved.enrolledYou': 'You are enrolled',
  'saved.enrolledFor': 'Enrolled for {name}',
  'saved.enrolledFamily': 'Someone in your family is enrolled',
  'saved.retired': 'No longer offered',
  'saved.unpublished': 'Not published yet',
  'saved.available': 'Available now',
  'saved.gone': 'A course that is no longer here',
  'saved.unsure': 'That could not be confirmed. Reload the page to see what your list holds.',
  'saved.notePaused': 'A note cannot be changed while saving is switched off.',
  // The two learning-path pages (`paths.ts`), in the same twenty-seven
  // languages as the dashboard since 2026-11-27. `{done}`, `{total}` and
  // `{number}` are numbers already in the reader's digits and each follows a
  // colon or stands alone; `{percent}` is a percentage as the language writes
  // it. "Completed", "Not started" and "Sign in" are the lesson page's words.
  'paths.title': 'Learning paths',
  'paths.eyebrow': 'Guided learning',
  'paths.unconnected': 'The catalogue is not connected yet.',
  'paths.off': 'Guided paths are being prepared. Until they are open, every course is in the catalogue.',
  'paths.lede':
    'Follow a chosen sequence of courses at your own pace. Each course keeps its own enrolment and its own rules for who may open it.',
  'paths.none': 'No learning paths are published yet.',
  'paths.forBoth': 'Children and adults',
  'paths.forChildren': 'For children',
  'paths.forAdults': 'For adults',
  'paths.courseGone': 'A course that is not offered now',
  'paths.optional': 'Optional',
  'paths.required': 'Required',
  'paths.view': 'View the path and your progress',
  'paths.signIn': 'Sign in to follow your progress through this path.',
  'paths.noLearner': 'Your learner profile is not ready yet. You can still open any course below.',
  'paths.progressLabel': 'Your progress through this path',
  'paths.done': 'Required courses completed: {done} of {total}',
  'paths.percent': 'Completed: {percent}',
  'paths.noRequired': 'This path has no required courses to follow.',
  'paths.empty': 'There are no published courses in this path yet.',
  'paths.position': 'Course {number}',
  'paths.actReview': 'Look over the course',
  'paths.actContinue': 'Continue the course',
  'paths.actStart': 'Start the course',
  'paths.actView': 'See the course',
  // The lessons kept on this device (`downloads.ts`), in the same
  // twenty-seven languages as the dashboard since 2026-11-27. Most of these
  // are said by the browser, from words the page hands it. `{count}` and
  // `{days}` are numbers already in the reader's digits and each follows a
  // colon; `{size}` is a number with KB, MB or GB after it; `{day}` is a date.
  'downloads.title': 'On this device',
  'downloads.lede':
    'Lessons you saved to use offline. They are kept inside this app, not in your device’s file manager. For now a connection is needed to open this page and to check access before each playback; the recording itself is stored here.',
  'downloads.paused':
    'New saves are not open right now. A lesson already saved can still be opened while its course, the Plus plan and the date on the saved copy all still hold.',
  'downloads.plusNote':
    'Saving needs a Plus plan. A saved lesson is not a copy you own: it lasts as long as the plan, and then asks to be refreshed.',
  'downloads.back': 'Back to my learning',
  'downloads.storageRefused': 'This browser would not open its app storage.',
  'downloads.looking': 'Looking at what is on this device…',
  'downloads.empty':
    'Nothing is saved on this device. A lesson you save appears here and nowhere else: it is not in your phone’s downloads folder.',
  'downloads.count': 'Lessons on this device: {count}',
  'downloads.space': 'Space used: {size}',
  'downloads.closePlayer': 'Close the player',
  'downloads.badgeLapsed': 'Needs a refresh',
  'downloads.badgeSaved': 'Saved on this device',
  'downloads.lapsed': 'This saved copy has lapsed. Open the lesson while online to save it again.',
  'downloads.daysLeft': 'Days left: {days}',
  'downloads.play': 'Play',
  'downloads.opening': 'Opening…',
  'downloads.remove': 'Remove',
  'downloads.removing': 'Removing…',
  'downloads.removeLocal': 'Remove only the copy on this device',
  'downloads.gone': 'That lesson is no longer on this device.',
  'downloads.openFailed': 'That saved lesson could not be opened.',
  'downloads.needConnection': 'Connect to the internet to open this saved lesson and check access.',
  'downloads.notAllowed': 'This saved lesson is no longer available to this account or plan.',
  'downloads.removedCopy': 'This saved copy was removed and can no longer be opened.',
  'downloads.signIn': 'Sign in to open a saved lesson.',
  'downloads.removeUnconfirmed':
    'The removal could not be confirmed with the server. Reconnect and try again; the copy on this device is still here.',
  'downloads.removeLocalFailed':
    'The server recorded the removal, but this browser could not remove its own copy. Try again, or remove only the copy on this device.',
  'downloads.confirmLocal':
    'Remove only the copy on this device? The server’s record stays, and no device place is freed.',
  'downloads.localRemoved':
    'The copy on this device was removed. The server’s record and the device place may remain.',
  'downloads.localFailed': 'This browser could not remove the copy on this device.',
  'downloads.devTitle': 'Devices that hold saved lessons',
  'downloads.devLede':
    'Remove a device to free its place and end its saves on the server. This cannot delete, from here, copies or keys already kept on that device.',
  'downloads.devLoading': 'Loading the devices…',
  'downloads.devUnread': 'The list of devices could not be loaded. Do not take it to be empty.',
  'downloads.devRefresh': 'Refresh',
  'downloads.devNone': 'No devices are listed now.',
  'downloads.devUnnamed': 'A device with no name',
  'downloads.devSaved': 'Saved lessons: {count}',
  'downloads.devSeen': 'Last seen: {day}',
  'downloads.devRemove': 'Remove the device',
  'downloads.devConfirm':
    'Remove this device? Its saved lessons will stop opening through the app. This cannot erase copies on the device or take back keys it already holds.',
  'downloads.devUnconfirmed':
    'The removal of the device could not be confirmed. Refresh the list and try again; a reply that was lost may still have removed it.',
  'downloads.devRemoved':
    'The server recorded the removal of the device. Copies and keys kept on that device were not erased from here.',
  'downloads.devRemovedUnrefreshed':
    'The server recorded the removal, but the list of devices could not be refreshed.',
  // The second half of the reading settings (`ease.ts`), 2026-11-27: the
  // shape of the letters, and a lesson read aloud by the device's own voice.
  // The first six and the next four are said on the reading page; the last
  // four by the button on a lesson. "OpenDyslexic" is the font's name.
  'ease.lettersLegend': 'Letters',
  'ease.lettersNormal': 'As on your device',
  'ease.lettersNormalNote': 'The letters the rest of the platform uses.',
  'ease.lettersDyslexic': 'A font made for dyslexia',
  'ease.lettersDyslexicNote':
    'OpenDyslexic: each letter is heavier at the bottom, so it is harder to mistake for another. It changes Latin and Cyrillic letters only; Arabic and every other script stay as they are. Some readers find it easier; studies have not shown that it helps everyone.',
  // Shown under the choice only on a page whose language the font has no
  // letters for (Arabic, Urdu, Bengali, Chinese and the like).
  'ease.lettersElsewhere':
    'The font has no letters for the language of this page. Here it changes only text in a language written in Latin or Cyrillic letters, such as a course taught in English.',
  'ease.speech': 'A lesson can be read aloud.',
  'ease.speechNote':
    'A lesson’s description and its transcript each have a button that reads them in your device’s own voice, where the device has a voice for the lesson’s language. The words are sent nowhere. A sentence that holds a verse written with its vowel marks is left out: a verse is not for a machine’s voice.',
  'ease.untested': 'Not tested with a screen reader.',
  'ease.untestedNote':
    'The platform is built to work with a screen reader, but nobody who relies on one has tested it yet. Reading aloud has not been heard on every device either.',
  'ease.read': 'Read aloud',
  'ease.stop': 'Stop reading',
  'ease.readNote':
    'Read by your device’s own voice. A sentence that holds a verse written with its vowel marks is left out.',
  'ease.noVoice': 'Your device has no voice for this lesson’s language.',
  // Asking for help (`support.ts`), 2026-11-27: the page a request is sent
  // from, the list of a person's requests, and one request with its
  // conversation, as the person who asked sees them. What staff alone are
  // shown on the same page (priority, history, triage) is not here and
  // stays in English. `{max}` is a number already in the reader's digits
  // and follows a colon. "AyahSpring" is the platform's name.
  'support.eyebrow': 'Support',
  'support.heading': 'Ask for help',
  'support.lede': 'Tell us what is not working. A person reads every request. There is no bot in front of this queue.',
  'support.findHeading': 'Find platform help',
  'support.findNote':
    'Search the instructions for using AyahSpring. Nothing here writes an answer for you, and nothing here is a religious ruling.',
  'support.findLabel': 'Search help',
  'support.findExample': 'For example: courses',
  'support.findNone': 'No help article matches. Try other words, or send a request when support is open.',
  'support.helpUnread': 'The help articles could not be read just now.',
  'support.pausedHeading': 'Support is not open right now',
  'support.pausedNote':
    'No new requests are being taken at the moment. A request you already sent is still being worked on. If a lesson looks wrong, the form for reporting a problem on that lesson still reaches the people who review it.',
  'support.mine': 'My requests',
  'support.mineNoneOpen': 'Nothing yet. If you need us, the form above is the way.',
  'support.mineNone': 'No requests on this account.',
  'support.privacy':
    'Nothing you write here is published. What staff note for each other on a request is never shown to you, and your messages are seen only by the people answering.',
  'support.catAccount': 'My account',
  'support.catPayment': 'Payment or refund',
  'support.catAccess': 'Cannot open a course or lesson',
  'support.catContent': 'Something wrong with a lesson',
  'support.catCertificate': 'Certificate',
  'support.catFamily': 'Family and child profiles',
  'support.catOther': 'Something else',
  'support.stOpen': 'Waiting for us',
  'support.stAssigned': 'Someone is on it',
  'support.stWaiting': 'Waiting for you',
  'support.stResolved': 'Resolved',
  'support.stClosed': 'Closed',
  'support.formHeading': 'What do you need help with?',
  'support.topic': 'Topic',
  'support.subject': 'Subject',
  'support.subjectExample': 'For example: charged twice for one course',
  'support.what': 'What happened?',
  'support.whatExample': 'Tell us what you did, what you saw, and what you expected to happen.',
  'support.limit': 'The most characters it can hold: {max}',
  'support.send': 'Send request',
  'support.sent': 'Sent. Our reply will appear on this page.',
  'support.needSubject': 'Add a short subject, so the team knows what this is about.',
  'support.needWhat': 'Describe the problem: what happened, and what you expected.',
  'support.tooLong': 'That is too long to send. Shorten it and send it again.',
  'support.notTaking': 'Support is not taking requests right now, so this was not sent.',
  'support.tooMany':
    'You already have five requests open. Wait for a reply, or withdraw one, before sending another.',
  'support.notSent': 'That was refused, and nothing was sent.',
  'support.signedOut': 'You are signed out, so this was not sent. Sign in and send it again.',
  'support.unsureSent': 'Nobody can say whether that was sent. Look at your requests below before sending it again.',
  'support.caseTitle': 'Support request',
  'support.opened': 'Opened:',
  'support.resolvedHeading': 'How this was resolved',
  'support.resolvedNote': 'If this did not fix it, reply below and the request is opened again.',
  'support.conversation': 'Conversation',
  'support.you': 'You',
  'support.staff': 'AyahSpring support',
  'support.internal': 'A note among staff. The person who asked cannot see it.',
  'support.closedHeading': 'This request is closed',
  'support.closedNote':
    'A closed request cannot be replied to. If you still need help, send a new request. It starts afresh, with a new number.',
  'support.addHeading': 'Add to your request',
  'support.reply': 'Reply',
  'support.replyExample': 'Anything else we should know.',
  'support.replyReopens': 'A reply to a resolved request opens it again.',
  'support.sendReply': 'Send reply',
  'support.replySent': 'Reply sent.',
  'support.replyReopened': 'Reply sent. The request is open again.',
  'support.needReply': 'Write a reply first.',
  'support.withdrawHeading': 'Withdraw my request',
  'support.reason': 'Reason (it must be given)',
  'support.reasonExample': 'For example: I found the answer myself.',
  'support.withdraw': 'Withdraw request',
  'support.withdrawn': 'Withdrawn. The request is now closed.',
  'support.needReason': 'Write the reason first.',
  'support.final': 'Closing is final: neither side can reply afterwards.',
  'support.gone': 'This request can no longer be found.',
  'support.refused':
    'That cannot be done to this request as it stands. Load the page again to see where it stands.',
  'support.unsureSaved':
    'Nobody can say whether that was saved. Load the page again and look at the conversation before trying again.',
  // Asking about a lesson (`/learn/ask`), 2026-11-27. The page and its box
  // said everything in English, the database's sentences included; the page
  // now says what the database's answer means in its own words. `{number}`
  // is a request's number and `{max}` a count in the reader's digits.
  'ask.title': 'Ask about a lesson',
  'ask.crumbLearn': 'My learning',
  'ask.crumb': 'Ask',
  'ask.eyebrow': 'Study help',
  'ask.ruleHead': 'It points, it does not rule.',
  'ask.rule': 'An answer here is a lesson from your courses: its title, where it sits, and a line of text you can already read. Nothing on this page writes an answer of its own. A question that asks for a religious ruling goes to a teacher.',
  'ask.offHead': 'The study assistant is not switched on yet.',
  'ask.off': 'Ask your teacher in the lesson, or ask for help.',
  'ask.help': 'Ask for help',
  'ask.back': 'Back to my learning',
  'ask.label': 'What would you like to understand?',
  'ask.example': 'For example: how is the letter ha pronounced?',
  'ask.look': 'Look it up',
  'ask.looking': 'Looking…',
  'ask.found': 'Found in your courses',
  'ask.forTeacher': 'A question for a teacher',
  'ask.nothing': 'Nothing in your courses yet',
  'ask.closed': 'Not switched on',
  'ask.foundSays': 'This is what your courses cover on that. It points to a lesson; it is not an answer written for you.',
  'ask.teacherCase': 'That is a question for a teacher, and this assistant does not answer those. A request for help has been opened so that a person can answer it.',
  'ask.teacherNoCase': 'That is a question for a teacher, and this assistant does not answer those. Ask your teacher in the lesson.',
  'ask.nothingSays': 'Nothing in your courses covers this yet. A teacher can answer it: ask in the lesson, or ask for help.',
  'ask.openCase': 'Open request {number}',
  'ask.rules': 'A lesson you can open, or no answer. Questions that ask for a ruling go to a teacher.',
  'ask.tooShort': 'Write a little more so that the question means something.',
  'ask.tooLong': 'That is too long. The most characters a question can hold: {max}',
  'ask.signedOut': 'Sign in to ask a question.',
  'ask.notSent': 'The question could not be sent. Nothing was recorded.',
  'ask.unsure': 'The answer could not be read. Your question may have been recorded; look at your requests for help before asking it again.',
  // A teacher's public page (`/teachers/<slug>`), 2026-11-27. `{name}` is
  // the teacher's name as they wrote it.
  'tpub.eyebrow': 'AyahSpring teacher',
  'tpub.links': 'This teacher elsewhere',
  'tpub.website': 'Website',
  'tpub.coursesBy': 'Courses by {name}',
  'tpub.none': 'No published courses yet.',
  'tpub.view': 'View course',
  'tpub.unread': 'This teacher’s courses could not be read just now. Try again in a moment.',
  // A panel member's own page (`/panel`) and the vote, 2026-11-27. `{count}`,
  // `{cast}`, `{quorum}`, `{approve}`, `{reject}` and `{abstain}` are counts in
  // the reader's digits; `{number}` is a version's number; `{vote}` is one of
  // the three votes, already in the reader's language. Counts follow a colon
  // or stand alone, so that no word has to agree with them.
  'panel.title': 'Scholarly panel',
  'panel.crumb': 'My learning',
  'panel.notMemberHead': 'You do not sit on a scholarly panel.',
  'panel.notMember': 'Panels decide questions about a course that one reviewer should not settle alone: how a ruling is presented, what a course claims, whether something is taught at all.',
  'panel.howIn': 'Two things have to be true before a seat means anything: the owner appoints you to the panel, and the platform checks your qualifications. Applying to review is the way in.',
  'panel.register': 'The reviewer register',
  'panel.back': 'Back to my learning',
  'panel.lede': 'The cases waiting for a decision from a panel you sit on. One vote each, and a vote is not changed afterwards. How the other members voted is shown once you have voted, so that nobody is led by the first name in the list.',
  'panel.yours': 'Your panels',
  'panel.chair': 'Chair',
  'panel.member': 'Member',
  'panel.convened': 'Convened',
  'panel.notConvened': 'Not convened',
  'panel.dissolved': 'Dissolved',
  'panel.quorum': 'Quorum: {count}',
  'panel.notSitting': 'This panel is not convened, so nothing can be decided here until the owner convenes it. That is the rule, not a fault.',
  'panel.waiting': 'Waiting for you',
  'panel.nothing': 'Nothing is waiting. A case appears here when a panel you sit on opens one.',
  'panel.version': 'Version {number}',
  'panel.quorumMet': 'Quorum met. Votes cast: {cast}. Needed: {quorum}',
  'panel.quorumWaiting': 'Waiting on quorum. Votes cast: {cast}. Needed: {quorum}',
  'panel.youVoted': 'Your vote: {vote}',
  'panel.tally': 'The votes so far. Approve: {approve}. Reject: {reject}. Abstain: {abstain}',
  'panel.recorded': 'The chair, the governance team or the owner records the decision once the panel has finished.',
  'panel.decided': 'Decided, and how you voted',
  'panel.approve': 'Approve',
  'panel.reject': 'Reject',
  'panel.abstain': 'Abstain',
  'panel.notVoted': 'Not voted',
  'panel.outcomeApproved': 'Approved',
  'panel.outcomeRejected': 'Rejected',
  'panel.outcomeWithdrawn': 'Withdrawn',
  'panel.reviews': 'Reviews assigned to you',
  'panel.cannotUndo': 'A vote cannot be undone.',
  'panel.yourVote': 'Your vote',
  'panel.why': 'Why, in a sentence (optional, kept with the case)',
  'panel.cast': 'Cast my vote',
  'panel.recording': 'Recording…',
  'panel.already': 'You have already voted on this case. One vote each, and a vote is not changed afterwards.',
  'panel.alreadyDecided': 'That case has already been decided.',
  'panel.notMemberVote': 'Only a seated member of the panel hearing the case may vote on it.',
  'panel.signedOut': 'Sign in again to vote.',
  'panel.refused': 'The vote was not recorded. Load the page again to see where the case stands.',
  'panel.unsure': 'Nobody can say whether the vote was recorded. Load the page again and look at the case before voting again.',
  'panel.unread': 'Your panels could not be read just now. Try again in a moment.',
  // The review queue and a reviewer's own place on the register (`/review`),
  // 2026-11-27. Counts and dates follow a colon; a person's own words are
  // shown as written.
  'review.title': 'Review queue',
  'review.eyebrow': 'Reviewing',
  'review.lede':
    'Assignments come from platform staff. You cannot assign yourself, and you cannot approve a course you wrote.',
  'review.panelNote':
    'If you sit on a scholarly panel, the cases waiting for your vote are on {link}.',
  'review.panelLink': 'your panel page',
  'review.none':
    'Nothing has been assigned to you. If you expected a review here, a platform admin needs to assign it.',
  'review.awaiting': 'Awaiting you',
  'review.closed': 'Closed',
  'review.scopeTechnical': 'Technical',
  'review.scopeScholarly': 'Scholarly',
  'review.stOffered': 'Offered',
  'review.stAccepted': 'Accepted',
  'review.stDeclined': 'Declined',
  'review.stInProgress': 'In progress',
  'review.stCompleted': 'Completed',
  'review.stCancelled': 'Cancelled',
  'review.assigned': 'Assigned: {date}',
  'review.due': 'Due: {date}',
  'review.yourDecision': 'Your decision: {decision}',
  'review.decApproved': 'Approved',
  'review.decRevision': 'Revisions requested',
  'review.decRejected': 'Rejected',
  'review.viewOffer': 'View offer',
  'review.open': 'Open review',
  'review.back': 'Back to my learning',
  'review.unread': 'Your reviews could not be read just now. Try again in a moment.',
  'review.applyHead': 'Put yourself forward as a reviewer',
  'review.notOn': 'Not on the register',
  'review.applyWhy':
    'You are not on the reviewer register, so nothing can be assigned to you. Applying does not make you a reviewer: a governance admin has to check who you are before a course can be put in front of you, and only they may say which subjects you can judge.',
  'review.bioLabel': 'A short biography, shown to whoever checks your application',
  'review.apply': 'Apply to review',
  'review.working': 'Sending…',
  'review.placeHead': 'Your place on the register',
  'review.rsApplicant': 'Applicant',
  'review.waitingCheck': 'Waiting to be checked',
  'review.rsActive': 'Verified reviewer',
  'review.rsSuspended': 'Suspended',
  'review.rsInactive': 'No longer reviewing',
  'review.applied': 'Applied',
  'review.checked': 'Checked',
  'review.checkedBy': 'Checked by',
  'review.notChecked':
    'Not yet. You cannot be assigned anything until a governance admin checks you.',
  'review.notActive':
    'Until you are a verified reviewer, no course can be assigned to you, and no approval you give would let anything be published.',
  'review.suspended':
    'You are suspended as a reviewer. The reviews you had open were cancelled, the courses assigned to you are closed to you, and the approvals you gave do not count until another reviewer has reviewed those courses again.',
  'review.qualHead': 'What you are qualified for',
  'review.qualNone': 'Nothing recorded yet.',
  'review.qtCertificate': 'Certificate',
  'review.qtDegree': 'Degree',
  'review.qtIjazah': 'Ijazah',
  'review.qtExperience': 'Experience',
  'review.qtAffiliation': 'Institutional affiliation',
  'review.untitled': 'Untitled',
  'review.qsRejected': 'Not accepted',
  'review.qsExpired': 'Expired',
  'review.qualRule':
    'A qualification you record is pending until it is checked, by the platform owner or by the scholarly board while the owner has it convened. It must name a subject, because a credential is what authorises you in that subject. Recording one does not authorise you either: granting the subject is a separate decision by governance staff.',
  'review.qualRecord': 'Record a qualification',
  'review.qualKind': 'Kind of qualification',
  'review.qualSubject': 'Subject this covers',
  'review.noSubjects': 'No subjects exist yet',
  'review.qualTitle': 'Qualification title',
  'review.qualTitleHint': 'What it is called, for example: an ijazah in the recitation of Hafs',
  'review.qualBy': 'Issuing institution',
  'review.qualByHint': 'Who granted it (optional)',
  'review.qualSave': 'Record it as pending',
  'review.standHead': 'What you must stand aside from',
  'review.standNone':
    'No declarations. Declare one the moment something you are asked to review is not impartial work: a course you wrote, a relative, a school you are paid by.',
  'review.ctAuthorship': 'I wrote it',
  'review.ctFinancial': 'I could profit from it',
  'review.ctFamily': 'Family',
  'review.ctTeacher': 'I taught them, or they taught me',
  'review.ctInstitution': 'Same institution',
  'review.ctPersonal': 'Personal',
  'review.ctOther': 'Something else',
  'review.csDeclared': 'Declared, waiting to be assessed',
  'review.csAssessing': 'Being assessed',
  'review.csAccepted': 'Heard, and not a barrier',
  'review.csBars': 'Bars the assignment',
  'review.csResolved': 'Resolved',
  'review.assessedBy': 'Assessed by: {name}',
  'review.declare': 'Declare a conflict',
  'review.declareWhy':
    'Declaring one bars you from an assignment immediately, before anybody has read it, and stays barring until a governance admin hears it. That is the point: a conflict heard later is worth more than a review published sooner.',
  'review.conflictKind': 'Kind of conflict',
  'review.describe': 'Describe the conflict',
  'review.describeHint': 'What the conflict is, in your own words',
  'review.declareIt': 'Declare it',
  'review.eSignedOut': 'Sign in again first.',
  'review.eLong': 'That is too long. The most characters allowed: {max}',
  'review.eClosed': 'Your reviewer registration was closed. Ask platform staff to reopen it.',
  'review.eNotRegistered':
    'You are not on the reviewer register, so there is nothing to record this against.',
  'review.eNotYours': 'That is not yours to record.',
  'review.eKind': 'Choose what kind it is.',
  'review.eTitle': 'Give the qualification a title.',
  'review.eSubject': 'Choose the subject it is in. Without one it can never authorise anything.',
  'review.eSubjectGone':
    'That subject is no longer in the list. Load the page again and choose another.',
  'review.eDescribe':
    'Describe the conflict, so that the person assessing it does not have to guess.',
  'review.eRefused': 'It was not recorded. Load the page again to see what the register holds.',
  'review.eUnsure':
    'Nobody can say whether that was recorded. Load the page again and look before sending it again.',
  // One assignment (`/review/[assignmentId]`): what a learner gets, the outline,
  // the decision and standing aside. 2026-11-28.
  'ra.decisions': 'Decisions',
  'ra.gistHead': 'What a learner gets',
  'ra.allOpen': 'Every lesson gives a learner something to open. Lessons: {n}',
  'ra.someOpen': 'Lessons that give a learner something to open: {some} of {all}',
  'ra.nothing': 'Lessons that give a learner nothing at all: {n}',
  'ra.trouble': 'Lessons with something worth knowing before they reach a learner: {n}',
  'ra.nextEmpty':
    'Worth opening first: {lesson}. It has nothing in it at all, so a learner gets a title and an empty page.',
  'ra.nextSilent':
    'Looks finished, and is not: {lesson}. Something is attached to it, and a learner can open none of it.',
  'ra.nextNoted':
    'Worth a look: {lesson}. A learner can use it, and there is something about it worth knowing first.',
  'ra.nextAlso': 'Other lessons at the same stage: {n}',
  'ra.asLearner': 'See it as a learner',
  'ra.deliveryUnknown':
    'The encoding state of uploaded files could not be read just now, so a file shown without a player may be one nobody asked about rather than one that failed.',
  'ra.notVerdict':
    'This says what a learner would meet, not what to decide. The decision is yours, and nothing here is a reason to accept or decline on its own: a scholarly review is about what is taught, and this is about what arrives.',
  'ra.outline': 'Outline',
  'ra.noSections':
    'This version has no sections. There is nothing to review, and it cannot be published.',
  'ra.noLessons': 'No lessons.',
  'ra.bEmpty': 'Nothing in it',
  'ra.bSilent': 'Nothing to play',
  'ra.bNoted': 'Worth a look',
  'ra.bReady': 'Ready',
  'ra.noCopy':
    '{name}: no delivery copy has been encoded yet, so there is nothing to watch, and a learner would get a sentence where the player should be.',
  'ra.watchable':
    'You can watch the delivery copies of these lessons while this review is open. You cannot save them, and the file a teacher uploaded is not served to you: what is under review is what a learner will see.',
  'ra.notWatchable':
    'The lessons can be played from the moment a review is accepted until it is closed, so they cannot be played here now.',
  'ra.needsHead': 'What this version needs, and what has been checked',
  'ra.decisionHead': 'Your decision',
  'ra.backQueue': 'Back to the queue',
  'ra.unread': 'This review could not be read just now. Try again in a moment.',
  'ra.outlineUnread':
    'The outline of this course could not be read just now, so it is not shown. Load the page again before you decide.',
  'ra.partUnread':
    'Some of this page could not be read just now, so it is incomplete. Load it again before you decide.',
  'ra.offerHead': 'This review is offered to you',
  'ra.offerNote': 'Nothing is expected until you accept it.',
  'ra.accept': 'Accept this review',
  // Turning an offer down is not rejecting a course, and many languages have two words.
  'ra.decline': 'Decline',
  'ra.recordHead': 'Record your decision',
  'ra.reason': 'Reason',
  'ra.reasonHint':
    'What did you check, and what did you find? This is the record a teacher would appeal against.',
  // A reviewer's own verbs: `panel.approve` and `panel.reject` are a vote ("for", "against").
  'ra.approve': 'Approve',
  'ra.revise': 'Request revisions',
  'ra.reject': 'Reject',
  'ra.approveNote':
    'Approving moves the version to approved, where platform staff can publish it. You cannot publish it yourself, and you cannot approve a course you wrote.',
  'ra.decided': 'You have already recorded a decision on this review.',
  'ra.closedNote': 'This review is closed, so no decision can be recorded on it.',
  'ra.notMoved':
    'Your decision was recorded. The course itself could not be moved on from here; platform staff can see your decision and move it. You do not need to decide again.',
  'ra.eNotYours': 'That review is not yours.',
  'ra.eNotOpen':
    'This review is not open for that any more. Load the page again to see where it stands.',
  'ra.eConflict': 'A conflict you declared bars you from deciding this review.',
  'ra.eNotActive':
    'You are not a verified reviewer at the moment, so no decision can be recorded on this review.',
  'ra.eReason': 'Give a reason for the decision.',
  'ra.eRefused': 'It was not recorded. Load the page again to see where the review stands.',
  'ra.standHead': 'Cannot review this impartially?',
  'ra.declared': 'Declared',
  'ra.declareOpen': 'Declare a conflict about this course',
  'ra.declareNote':
    'Declaring bars you from deciding this review at once, and keeps barring you until platform staff have heard it. It does not close the review: if it is still an offer, decline it as well; otherwise staff close it.',

  // The staff console (`/admin`): what is waiting, the queues, what a new
  // platform still needs, and the names of the staff screens. Written on
  // 2026-11-28. A count follows a colon so that no word has to agree with
  // it. The sentence beside each link and the owner's switchboard are not
  // here yet; the page says them in English, marked as English.
  // The words of a queue are chosen here by its code; `staff_attention()`
  // still sends its own English, which is shown for a code this list lacks.
  'staff.eyebrow': 'Administration',
  'staff.title': 'What is waiting',
  'staff.unread': 'The staff queues could not be read. Do not take them to be empty.',
  'staff.zero': 'Every staff queue listed here is empty.',
  'staff.waiting': 'Waiting: {count}. Queues with something in them: {queues}.',
  'staff.zeroSetup':
    'The staff queues listed here are empty. Things still needed before anybody can study: {count}.',
  'staff.safeguarding':
    'Safeguarding concerns are not in these counts. The safeguarding owner must look at the private queue on the page named here. Email alerts need a provider and a scheduler to be set up, and do not prove that anybody received them.',
  'staff.handedIn': 'Handed-in files',
  'staff.setupHead': 'Before anyone can study here',
  'staff.subjectsSome': 'Subject areas a course can be filed under: {count}.',
  'staff.subjectsNone': 'There are no subject areas yet, so no course can be filed under one.',
  'staff.stepSubjects': 'A subject to file courses under',
  'staff.stepSubjectsWhy':
    'The usual ones come with the database. This one has none, so no course can be filed under a subject yet.',
  'staff.stepReviewers': 'A reviewer who is verified',
  'staff.stepReviewersWhy':
    'Nothing can be published until at least one reviewer has been recorded and verified for the subject it will judge.',
  'staff.stepCourses': 'A course to review',
  'staff.stepCoursesWhy':
    'A course is written by an appointed teacher, not by the platform. This is where you see what they have sent.',
  'staff.stepPublished': 'Something a visitor can find',
  'staff.stepPublishedWhy':
    'The catalogue is empty until a version is published. Until then a visitor finds nothing to study.',
  'staff.paused': 'Paused',
  'staff.pausedWhy':
    'Its feature is switched off, so nothing new is arriving. What is already here still needs a person.',
  'staff.allEmpty': 'No queue has anything in it. Nothing on this page is asking for you today.',
  'staff.alsoEmpty': 'Also looked at, and empty:',
  'staff.dormantHead': 'Queues paused by a feature switch: {count}',
  'staff.dormantBody':
    'Switching a feature off stops new work arriving. It does not empty what is already there, so anything in one of these still needs a person.',
  'staff.notOwner':
    'The feature switches and the revenue share belong to the platform admin. The queues above and the links below are yours, and nothing on this page waits for a decision you cannot make.',
  'staff.moneyLede':
    'What was charged, what goes back, what is owed to a teacher, and the rates every converted figure rests on. Every change here needs a written reason.',
  'staff.publication': 'Publication',
  'staff.everyone': 'Everyone’s work',
  'staff.everyoneLede':
    'Any member of staff may work these. They are listed for every role because none of them is one role’s private queue.',
  'staff.qReconciliation': 'Reconciliation runs',
  'staff.qSupport': 'Support cases',
  'staff.qAppeals': 'Governance appeals',
  'staff.qCredentials': 'Qualifications to check',
  'staff.qGuardians': 'Guardian verifications',
  'staff.qBoardStudents': 'Reported posts, students’ board',
  'staff.qBoardTeachers': 'Reported posts, teachers’ board',
  'staff.qReports': 'Reported content',
  'staff.qReviews': 'Reviews awaiting moderation',
  'staff.qMedia': 'Media needing a look',
  'staff.dRefunds': 'Money waiting to go back to a customer.',
  'staff.dDisputes': 'A chargeback has a deadline; the provider decides what happens if it passes.',
  'staff.dReconciliation':
    'An open run has rows that do not yet agree with the provider statement.',
  'staff.dPayouts': 'A teacher has asked to be paid. Recording one is not sending one.',
  'staff.dSupport': 'Open or assigned, and not yet resolved.',
  'staff.dAppeals': 'Somebody is contesting a decision, and silence is itself a decision.',
  'staff.dCredentials':
    'A reviewer cannot be authorised in a subject until their credential is checked.',
  'staff.dGuardians': 'An adult asking to be recognised as a child’s parent.',
  'staff.dBoards':
    'A post is shown at once and stays up until somebody takes it down. Only the owner is told.',
  'staff.dReports': 'A reader flagged something. Closing one needs a written note.',
  'staff.dReviews': 'Words are held until somebody reads them; a rating alone is already counted.',
  'staff.dMedia': 'An upload that has not been confirmed, or one held back for review.',
  'staff.lOrders': 'Orders awaiting payment',
  'staff.lRefunds': 'Refund requests',
  'staff.lAdjustments': 'Financial adjustments',
  'staff.lReconciliation': 'Payment reconciliation',
  'staff.lDisputes': 'Payment disputes',
  'staff.lTax': 'Tax and transfer fees',
  'staff.lRates': 'Exchange rates',
  'staff.lRevenue': 'Revenue analytics',
  'staff.lMoneyReport': 'Money report',
  'staff.lRenewals': 'Renewals',
  'staff.lPayouts': 'Teacher payouts',
  'staff.lAssign': 'Assign reviews',
  'staff.lSubjects': 'Subject areas',
  'staff.lReviewers': 'Reviewer register',
  'staff.lScreenings': 'Teacher screening',
  'staff.lIjazah': 'Ijazahs',
  'staff.lTranslations': 'Translations',
  'staff.lInvitations': 'Invitations',
  'staff.lSupport': 'Support queue',
  'staff.lUsers': 'Users',
  'staff.lControls': 'Controls',
  'staff.lReports': 'Content reports',
  'staff.lMedia': 'Uploaded media',
  'staff.lCourseReviews': 'Course review queue',
  'staff.lDiscussion': 'Discussion queue',
  'staff.lBoards': 'Discussion board reports',
  'staff.lAssistant': 'Study assistant',
  'staff.lConnections': 'Connections',
  'staff.lMessages': 'Messages',
  'staff.lPlans': 'Subscription plans',
  'staff.lPanels': 'Scholarly panels',
  'staff.lTakedowns': 'Copyright and takedowns',
  'staff.lIncidents': 'Incidents',
  'staff.lPolicies': 'Policies and terms',
  'staff.lAnalytics': 'Analytics',
  'staff.lGuardians': 'Guardian verification',
  'staff.lAppeals': 'Appeals',
  // The staff console, second part (2026-11-28): the word for it in the main
  // navigation, and the sentence beside each of its 43 links. A sentence
  // follows the screen's name and a dash, so it begins small and ends
  // without a full stop. A flag's key is written as the register writes it.
  'console.nav': 'Admin',
  'console.nOrders':
    'the only orders whose total can still change: record a discount, tax, fee or rounding against one, or withdraw one',
  'console.nRefunds':
    'money going back out. Approving is an agreement, not a transfer',
  'console.nAdjustments':
    'append-only accounting corrections and earnings clawbacks',
  'console.nReconciliation':
    'signed statement rows against the internal ledger',
  'console.nDisputes':
    'a chargeback has a deadline; the provider decides what happens if it passes',
  'console.nTax':
    'what a buyer is charged on top of the price, by the country they buy from',
  'console.nRates':
    'what one currency was worth in another, when, and who said so',
  'console.nRevenue':
    'what sold in a period by currency, course, plan and teacher, with refunds beside the sale and never netted out of sight',
  'console.nMoneyReport':
    'what moved in a period, in the one currency the platform is read in, with the rate beside every figure',
  'console.nRenewals':
    'every live subscription expanded forward at the price it was sold at. Committed, not arrived — nothing charges a renewal yet',
  'console.nPayouts':
    'what teachers have asked to be paid, and the refund hold that keeps a sale from leaving before it can be reversed',
  'console.nCourses':
    'every course, which door it stands behind and how many learners it holds. Changing an audience is recorded against your name, with both sides of the change',
  'console.nTeachers':
    'the people asking to teach, and everyone who may teach here with what each has published and how many learners their courses hold. Approving an application is the appointment: it grants the role, with your reason against the applicant',
  'console.nAssign':
    'courses waiting for a reviewer',
  'console.nSubjects':
    'the vocabulary of the catalogue: what a learner can filter by, and what a badge on a course card may say. A subject in use by a live course cannot be retired',
  'console.nReviewers':
    'who applied to review, who has been checked, and what each may judge. Nothing publishes until somebody here is verified',
  'console.nScreenings':
    'every appointed teacher and whether a check is on file: what kind, when, when it lapses, who recorded it. The reference to the document is stored and never shown again, and a record cannot be edited — a new check supersedes it. While platform.safeguarding is on, a course a child may be shown cannot be published unless its author holds a passed, unexpired check and has acknowledged the conduct policy',
  'console.nIjazah':
    'who authorised whom, for what, and what you were shown. Yours alone to record: a chain of transmission is not something this platform has the standing to check, so the register says “recorded”, never “verified”, and nothing here is visible to a learner',
  'console.nTranslations':
    'corrections sent by people who speak the language, each shown against the line it replaces and against the catalogue that is actually built. Yours alone to decide: accepting a line does not change the site — the paste block does that — and a language is only described as read when every part of it has a published read — or when one person has published a whole-catalogue read — with every correction decided',
  'console.nInstitutions':
    'madrasahs, schools and organisations with their own page: open one, check the DNS record behind a domain claim, and change who administers it. An institution sees counts of its own members and never a learner’s name, and it cannot buy seats — invoicing needs terms and a provider nobody has',
  'console.nSponsorships':
    'learners asking for a course, and donors paying for one. Deciding needs a written reason and recording a payment needs a reference; a sponsored seat is not an order, so it carries no tax and no teacher earning',
  'console.nInvitations':
    'who invited whom, what it earned and what the yearly cap or a refund stopped. Both rewards are discounts on a course — nothing is paid out, so there is no balance here',
  'console.nSupport':
    'requests people opened from Help. Turning the feature off stops new ones; it does not close what is in flight',
  'console.nUsers':
    'every account on the platform, searchable by name or email — accounts, not children',
  'console.nControls':
    'the numbers behind features that are already on. Only the ones your role owns are shown, and each change needs a reason',
  'console.nReports':
    'problems readers flagged in a lesson or an answer. Closing one needs a written note',
  'console.nMedia':
    'every master anybody has uploaded. Quarantine and withdrawal both need a written reason',
  'console.nCourseReviews':
    'learner ratings that include words, held until someone reads them',
  'console.nDiscussion':
    'learner questions and peer answers held for review',
  'console.nBoards':
    'posts on the students’ and the teachers’ boards that somebody reported. A post there is shown at once, so this is where one is taken down. Seeing who is behind a username needs a reason and is recorded',
  'console.nAssistant':
    'what it was asked and what the boundary did: answers that cited a lesson, questions sent to a teacher, and the phrases doing the refusing',
  'console.nConnections':
    'the outside accounts this site uses (database, email, scheduler, storage, payments) and which are still to be connected. The owner only; names of missing settings, never a value',
  'console.nMessages':
    'what the platform would send, rendered and recorded. Nothing leaves the building until a provider is configured',
  'console.nPlans':
    'versioned terms, entitlements and recurring prices',
  'console.nPanels':
    'the owner convenes a panel and sets its quorum; staff open a case against an unpublished version; seated members vote and the chair records the decision. A case cannot close below quorum, and with governance.panel_required off nothing waits on it',
  'console.nTakedowns':
    'a notice holds the version it names out of distribution the moment it is entered — nothing is deleted, so the decision still has its evidence. The teacher answers on their own page, somebody other than the person who took the notice decides it, and a hold changes no money',
  'console.nIncidents':
    'what happened, who has to be told and by when, and the timeline as it happens. Counts, never a list of names; every deadline is typed by a person because the rule differs by market. Nothing here detects a breach and nothing sends a notification',
  'console.nPolicies':
    'every document with the versions that have been in force and the draft waiting now. Publishing needs a date and a written reason, and is refused while a question only you can answer is still marked in the text',
  'console.nCertificates':
    'issue completion certificates and record revocations with a reason',
  'console.nAnalytics':
    'what people do, kept forever, by event and by day. Aggregates only',
  'console.nGuardians':
    'adults asking to be recognised as a child’s parent',
  'console.nAppeals':
    'teachers contesting a rejection. You cannot decide an appeal against your own decision',
  'console.nRoles':
    'who may do what. Every check in the database reads these',
  // The owner's switchboard on the staff console (`/admin`): the flag
  // register, the revenue share, the translation line, the four counts and
  // the retention clock. Only the platform admin is shown it. A count follows
  // a colon. A setting's name (`GOOGLE_TRANSLATE_API_KEY`, `platform.translate`)
  // is written as it is typed. What a flag still needs is a row of the
  // database and is not here: the page shows it in English, marked.
  'switch.title': 'Feature flags',
  'switch.lede': 'Everything is built and shipped off. Turn features on here as their preconditions are met.',
  'switch.statOn': 'Enabled',
  'switch.statOff': 'Off',
  'switch.statSetup': 'Off, outside setup first',
  'switch.statDeploy': 'Need a deploy',
  'switch.retention': 'Retention clock',
  'switch.retentionNote':
    'the two things the privacy notice promises to delete on a date: a support case three years after it closes, and a record that a teacher was checked seven years after the later of the check and their eighteenth birthday. The page says what is due, what has no clock because nobody closed it, and takes the deletion in a bounded batch',
  'switch.deployNote':
    'A flag marked “Needs a deploy” cannot be switched on here, and the refusal is enforced in the database rather than by hiding the control. Each one carries the precondition that has to be true first. A flag with no written precondition is a bug waiting to be enabled.',
  'switch.empty': 'The flag register is empty.',
  'switch.groupOn': 'On: {on} of {total}',
  'switch.gLearner': 'Learner features',
  'switch.gTeaching': 'Teaching',
  'switch.gMoney': 'Money',
  'switch.gFamilies': 'Children and families',
  'switch.gPlatform': 'Platform',
  'switch.gDelivery': 'Delivery',
  'switch.gGovernance': 'Governance',
  'switch.gOther': 'Other',
  'switch.trHead': 'Translation.',
  'switch.trOn':
    'Translation is on. A signed-in reader can press “Translate” under what somebody wrote, and that text is sent to Google.',
  'switch.trOnNoKey':
    'The translation switch is on, but this server has no GOOGLE_TRANSLATE_API_KEY, so no button is drawn and nothing is sent.',
  'switch.trOffKey': 'Translation is off. This server has a key; the platform.translate switch below turns the button on.',
  'switch.trOffNoKey': 'Translation is off, and this server has no GOOGLE_TRANSLATE_API_KEY. It needs both.',
  'switch.trUsed':
    'Characters this month: {characters} of {monthly} ({share}%). Requests: {requests}. People: {people}. The most one person may send in a day: {daily}. Members stop at four fifths of the month; the rest is kept for staff.',
  // One row of the register: the badge beside a switch, and what it is told.
  'switch.gateRuntime': 'Runtime toggle',
  'switch.gateSetupFirst': 'Outside setup first',
  'switch.gateSetupOn': 'On, uses outside setup',
  'switch.gateDeploy': 'Needs a deploy',
  'switch.on': 'On',
  'switch.off': 'Off',
  'switch.eNotOwner': 'Only the platform admin can change a feature switch. This one is as it was.',
  'switch.eDeploy':
    'That flag needs a deploy before it can run, so it cannot be switched on here. What has to be true first is written under its name.',
  'switch.eUnknown': 'There is no switch by that name any more. Load the page again.',
  'switch.eRefused': 'The database refused that change, and the switch is as it was. What it said:',
  'switch.eUnsure':
    'Nobody can say whether that switch changed. Load the page again and look at it before pressing again.',
  'switch.eSignedOut': 'You are signed out. Sign in again, then try once more.',
  // The revenue share.
  'switch.rsTitle': 'Teacher revenue share',
  'switch.rsBadge': 'To teachers: {percent}%',
  'switch.rsBody':
    'The teacher’s percentage of what a course sale brings in. Changing it applies only to orders confirmed afterwards: every earnings entry keeps the share it was earned under, so money already booked cannot move. Processing fees, how tax is treated, and whether the share is the same for every teacher still need a policy decision; the percentage does not stand in for deciding those terms, and it does not switch payouts on.',
  'switch.rsZero': 'It is 0% now: teachers earn no share and the platform keeps what a sale brings in.',
  'switch.rsField': 'Teacher share, whole percent',
  'switch.rsReason': 'Reason for this change (kept in the audit log)',
  'switch.rsExample': 'For example: approved policy on paying teachers, reviewed on…',
  'switch.rsSave': 'Save revenue share',
  'switch.rsSaving': 'Saving…',
  'switch.rsSaved': 'Saved.',
  'switch.rsEPercent': 'Enter a whole percentage from 0 to 100.',
  'switch.rsEReason': 'Give a written reason. It will be kept in the audit log.',
  'switch.rsELong': 'Keep the reason under 500 characters.',
  'switch.rsENotAllowed': 'Only a finance admin or the platform admin can change the revenue share. It is as it was.',
  'switch.rsERefused': 'The database refused that change, and the share is as it was. What it said:',
  'switch.rsEUnsure':
    'Nobody can say whether the share was saved. Load the page again and read the figure before saving again.',
  // The teacher's dashboard (`/teach`): what somebody who has not been
  // appointed is told, the list of the teacher's courses, the record of
  // their screening, the links to the other teaching screens and the form
  // that creates a course. The sentence beside a link follows a dash, so it
  // starts small and has no full stop. Not here, and shown in English,
  // marked: a takedown notice and its answer, the conduct card, the
  // authorisations on record and the agreement about the teacher's work.
  'teach.eyebrow': 'Teaching',
  'teach.notYetTitle': 'This is the teaching area',
  'teach.byAppointment': 'Teaching here is by appointment.',
  'teach.byAppointmentBody':
    'The owner appoints a teacher. Until then your account is a learner’s, and a learner’s account cannot open a course.',
  'teach.ask':
    'You may ask: send your qualifications and a sample lesson, and the owner reads them. Applying is not being appointed. Nothing is granted until somebody decides, in writing.',
  'teach.apply': 'Apply to teach',
  'teach.goLearning': 'Go to my learning',
  'teach.title': 'My courses',
  'teach.lede':
    'You keep the copyright on everything here. Nothing you have already sold is taken back: learners who enrolled keep their access even if you retire the course later.',
  'teach.tdDecided': 'A notice about one of your versions was decided.',
  'teach.tdHeldOne': 'One of your courses is held while a claim against it is looked at.',
  'teach.tdHeldMany': 'Courses of yours held while claims against them are looked at: {count}.',
  'teach.tdBelow': 'The claim is below, in the words it was sent, and you can answer it there.',
  'teach.lPromotions': 'Promotions',
  'teach.nPromotions':
    'run an offer on your own courses, in the countries you choose, with a limit on how many times a family may use it',
  'teach.scTitle': 'Screening',
  'teach.scStNone': 'No check on file',
  'teach.scStChecked': 'Checked',
  'teach.scStLapsed': 'Lapsed',
  'teach.scStFailed': 'Did not pass',
  'teach.scNone':
    'No check is on file for you yet. Whoever appoints teachers records one: the kind of check, the date, and whether it lapses.',
  'teach.scFailedOn':
    'A check recorded on {date} did not pass. Whoever recorded it can tell you what happens next.',
  'teach.scFailed':
    'A check recorded against your account did not pass. Whoever recorded it can tell you what happens next.',
  'teach.scLapsedOn': 'Your last check lapsed on {date}.',
  'teach.scLapsed': 'Your last check has lapsed.',
  'teach.scHoldsFrom': 'A check was recorded on {date} and holds until {until}.',
  'teach.scHolds': 'A check was recorded and holds until {until}.',
  'teach.scNoExpiryFrom': 'A check was recorded on {date}, with no expiry stated.',
  'teach.scNoExpiry': 'A check was recorded, with no expiry stated.',
  'teach.scKind': 'The kind of check, as it was written down:',
  'teach.scBlocks': 'Until a current check is recorded, a course you write for children cannot be published.',
  'teach.scNotAsked':
    'The platform is not asking for a check today, so nothing here stops a course of yours being published. If that changes, this page says so first.',
  'teach.scKept': 'This record is kept until {date} and then deleted.',
  'teach.empty': 'You have not created a course yet.',
  'teach.stDraft': 'Draft',
  'teach.stActive': 'Active',
  'teach.stRetired': 'Retired',
  'teach.published': 'Published',
  'teach.open': 'Open curriculum',
  'teach.lPaths': 'Learning paths',
  'teach.nPaths': 'curate a sequence of active courses',
  'teach.lProfile': 'Public teacher profile',
  'teach.nProfile': 'introduce yourself and link your social channels',
  'teach.lMedia': 'Media library',
  'teach.nMedia': 'upload lesson recordings and see which ones are ready to use',
  'teach.lBoard': 'Teachers’ discussion',
  'teach.nBoard': 'the board for teachers only; you write there under a username, not your name',
  'teach.lEarnings': 'Earnings',
  'teach.nEarnings':
    'what your courses have earned, in each currency, and the sales behind it; nothing is paid out yet, so this is the record and not a balance',
  'teach.lPayouts': 'Getting paid',
  'teach.nPayouts':
    'ask for the money your courses have earned once it is out of its refund hold, and see what happened to every earlier request',
  'teach.create': 'Create',
  'teach.ncTitle': 'New course',
  'teach.ncField': 'Course title',
  'teach.ncExample': 'Introduction to Tajweed',
  'teach.ncCreate': 'Create course',
  'teach.ncCreating': 'Creating…',
  'teach.ncETitle': 'Give the course a title.',
  'teach.ncEDuplicate': 'A course with that name already exists. Change the title a little and try again.',
  'teach.ncERefused': 'The course was not created. What the database said:',
  'teach.ncEUnsure':
    'Nobody can say whether the course was created. Load the page again and look at your courses before creating it again.',
  'teach.ncESignedOut': 'You are signed out. Sign in again, then try once more.',
  'teach.back': 'Back to my learning',
  // What an institution's administrators fill in on `/institution`: the
  // link to the courses it bought, how its page looks, the domain its
  // people's addresses are at, and the keys its own systems read the counts
  // with. Drawn for an administrator only. The sentence beside the link
  // follows a dash. Technical names (a scheme, an address, a header) are
  // dropped into `{scheme}`, `{endpoint}`, `{header}` and `{example}` by the
  // page, so no translation has to carry them.
  'iadm.lSeats': 'Courses the institution bought',
  'iadm.nSeats':
    'the codes to hand out and which have been used; one code is one learner for one course, and the institution sees when a code was used, never who used it',
  'iadm.bTitle': 'How it looks',
  'iadm.bBody':
    'Your name, a line about you, a tone and a logo. The tone is one of five, because this platform is white and green on purpose: there is no colour picker. There is no upload either: the logo is the address of a file you already host.',
  'iadm.bLogoAlt': 'The institution’s logo',
  'iadm.bName': 'Display name',
  'iadm.bTagline': 'One line about the institution',
  'iadm.bTaglineExample': 'Quran and Arabic, every evening',
  'iadm.bTone': 'Tone',
  'iadm.toneGreen': 'Green, the platform’s own',
  'iadm.toneTeal': 'Teal',
  'iadm.toneOlive': 'Olive',
  'iadm.tonePlum': 'Plum',
  'iadm.toneSlate': 'Slate',
  'iadm.bLogo': 'Address of the logo',
  'iadm.bLogoHelp': 'It begins with {scheme} and has no spaces. Leave it empty for no logo.',
  'iadm.save': 'Save',
  'iadm.saving': 'Saving…',
  'iadm.saved': 'Saved.',
  'iadm.dTitle': 'Your domain',
  'iadm.dBody':
    'Prove that you control a domain, and an account whose email address is at that domain may ask to join. That is all there is. Single sign-on is not connected: it needs an identity provider this platform does not have, so there is no “sign in with your school account” button anywhere.',
  'iadm.dLabel': 'Domain',
  'iadm.dClaim': 'Claim this domain',
  'iadm.dClaiming': 'Claiming…',
  'iadm.dClaimed':
    'Claimed. Publish the record below, and a member of staff will check it. Until they do, nobody can join by this domain.',
  'iadm.dNone': 'No domain has been claimed.',
  'iadm.dStClaimed': 'Waiting for staff to check the record',
  'iadm.dStVerified': 'Checked: accounts at this domain may join',
  'iadm.dStRejected': 'Refused: the record was not found',
  'iadm.dStReleased': 'Released',
  'iadm.dRecord': 'Add this as a TXT record at your domain, then ask the platform’s staff to check it:',
  'iadm.dNote': 'Note from staff:',
  'iadm.kTitle': 'Keys for your own systems',
  'iadm.kBody':
    'One address answers: {endpoint}, asked with {header}. It returns exactly the numbers on this page. A key is shown once: only a fingerprint of it is kept, so it cannot be shown again. It stops working the moment you revoke it. Nothing here can call your systems.',
  'iadm.kName': 'Name of the key',
  'iadm.kNameExample': 'Nightly export',
  'iadm.kCreate': 'Create a key',
  'iadm.kCreating': 'Creating…',
  'iadm.kCreated': 'Key created. Copy it now: it will not be shown again.',
  'iadm.kOnce': 'This is the only time the key is shown.',
  'iadm.kNone': 'No keys yet.',
  'iadm.kActive': 'Active',
  'iadm.kRevoked': 'Revoked',
  'iadm.kLastUsed': 'Last used: {when}',
  'iadm.kNeverUsed': 'Never used',
  'iadm.kRevokedWhy': 'Why it was revoked:',
  'iadm.kNoReason': 'No reason was recorded.',
  'iadm.kWhy': 'Why is this key being revoked?',
  'iadm.kWhyExample': 'Laptop lost',
  'iadm.kRevoke': 'Revoke this key',
  'iadm.kRevokedDone': 'Revoked. It stops working now.',
  'iadm.eNotAdmin': 'Only an administrator of this institution can do that. Nothing was changed.',
  'iadm.eClosed': 'This part is switched off at the moment. Nothing was changed.',
  'iadm.eName':
    'A display name has between {min} and {max} characters. Leave it empty to use the institution’s own name.',
  'iadm.eLogo': 'That is not an address a logo can be read from. It begins with {scheme} and has no spaces.',
  'iadm.eDomain': 'That is not a domain. Type what follows the @ of an email address, for example {example}.',
  'iadm.eDomainTaken': 'That domain is already claimed, by this institution or by another. Nothing was changed.',
  'iadm.eKeyName': 'Give the key a name of between {min} and {max} characters that you will recognise later.',
  'iadm.eReason': 'Write why. The reason is kept with the key.',
  'iadm.eKeyGone': 'That key could not be found. Open this page again.',
  'iadm.eAlreadyRevoked': 'That key was already revoked.',
  'iadm.eRefused': 'That could not be done. Nothing was changed.',
  'iadm.eUnsure': 'We could not confirm that this was done. Open this page again to see.',
  'iadm.eSignedOut': 'You are signed out. Sign in and try again.',
  // The desk an institution's administrators make and withdraw codes at, on
  // `/institution/seats` (2026-11-28). It was the last English block on the
  // institution pages. A school buys a number of codes: nothing here is
  // called a seat, because a code is the thing an administrator holds.
  'seat.what':
    'A code is one learner on one version of one course. The school buys a number of codes, makes them on this page and gives one to each learner, and whoever uses a code gets the course. The school sees which of its codes were used and when. It is never shown the learner or a name. A school that kept a note of who was given each code can tell whose was used.',
  'seat.empty':
    'Your institution has not bought any codes yet. When it does, the order is listed here and you make the codes on this page.',
  'seat.tBought': 'Codes bought: {count}',
  'seat.tUsed': 'Codes in use: {count}',
  'seat.tLeft': 'Codes still to make: {count}',
  'seat.oVersion': 'Version {number}',
  'seat.oInvoice': 'Invoice: {reference}',
  'seat.oRecorded': 'Bought on: {day}',
  'seat.oMade': 'Codes made: {count}',
  'seat.oUsed': 'Codes used: {count}',
  'seat.oWithdrawn': 'Codes withdrawn: {count}',
  'seat.iLabel': 'How many codes to make now?',
  'seat.iHelp':
    'You can make them a few at a time: one class now, the rest later. No more than {max} at once. The codes are shown once, as soon as they are made.',
  'seat.iDo': 'Make the codes',
  'seat.iDoing': 'Making the codes…',
  'seat.iAll': 'Every code on this order has been made.',
  'seat.nTitle': 'The new codes',
  'seat.nOnce': 'This is the only time these codes are shown.',
  'seat.nBody':
    'Only a fingerprint of each code is kept, so nobody can read one back, the people who run this site included. Print them, copy them or write them down before you leave this page.',
  'seat.nLost':
    'A code that is lost cannot be shown again and cannot be made again. Withdraw it in the list below so that nobody who finds it can use it, and write to us.',
  'seat.nLocked':
    'Until these codes are hidden nothing else on this page can be done, and the numbers and the list below do not count them yet.',
  'seat.nCopy': 'Copy all',
  'seat.nCopied': 'Copied',
  'seat.nCopyFailed': 'The codes could not be copied. Select them and copy them by hand.',
  'seat.nPrint': 'Print this page',
  'seat.nHide': 'I have kept them. Hide them.',
  'seat.nTail':
    'Each code works once. Its last four characters stay on this page, so when somebody asks about the code ending {tail}, you can find it in the list below.',
  'seat.cTitle': 'Codes made so far',
  'seat.cUnused': 'Not used yet',
  'seat.cUsed': 'Used',
  'seat.cWithdrawn': 'Withdrawn',
  'seat.cWithdrawnUsed': 'Withdrawn after it was used',
  'seat.cMade': 'Made: {when}',
  'seat.cUsedOn': 'Used: {when}',
  'seat.cWhy': 'Why it was withdrawn:',
  'seat.wOpen': 'Withdraw this code',
  'seat.wLabel': 'Why is this code being withdrawn?',
  'seat.wUnused': 'The code will stop working. Nothing else changes.',
  'seat.wUsed':
    'This code has been used. Withdrawing it takes the course away from the learner who used it. The work they have already done is kept.',
  'seat.wKept':
    'The reason is kept and shown on this page. A withdrawn code is not replaced: no new code is made in its place.',
  'seat.wDo': 'Withdraw',
  'seat.wCancel': 'Cancel',
  'seat.wDone': 'The code was withdrawn.',
  'seat.wDoneUsed': 'The code was withdrawn, and the learner who used it can no longer open the course.',
  'seat.wAlready': 'This code had already been withdrawn. Nothing was changed.',
  'seat.bTitle': 'How a school buys codes',
  'seat.bBody':
    'No payment is taken on this site. A school pays by bank transfer or against an invoice, and a member of our staff records the order here with the invoice’s reference. Nothing on this page charges anybody, and nothing on it can give money back.',
  'seat.bHow':
    'To buy codes, write to {address} and say which course, how many learners and how the school will pay. When the order has been recorded, it is listed on this page.',
  'seat.eSignedOut': 'You are signed out. Sign in and try again.',
  'seat.eNotAdmin': 'Only an administrator of this institution can do that. Nothing was changed.',
  'seat.eClosed': 'Codes from schools are switched off at the moment. Nothing was changed.',
  'seat.eOrderGone': 'That order could not be found. No code was made.',
  'seat.eCodeGone': 'That code could not be found. Nothing was changed.',
  'seat.eNotEnough':
    'This order does not have that many codes left to make. No code was made. Look at the number above and try again.',
  'seat.eCount': 'Type a whole number from {min} to {max}.',
  'seat.eReason': 'Write why. The reason is kept with the code.',
  'seat.eRefused': 'That could not be done. Nothing was changed.',
  'seat.eUnsureIssue':
    'We do not know whether the codes were made. Look at the list on this page before you try again. If it holds codes you were never shown, they were made and cannot be shown: withdraw them and write to us.',
  'seat.eUnsureVoid':
    'We could not confirm that the code was withdrawn. Look at the list on this page before you try again.',
  // The desk staff open, seat, convene and dissolve a scholarly panel at, and
  // open and decide its cases, on `/admin/panels` (2026-11-29). "The owner"
  // is who `panel.` says it is; a panel that is not sitting is "adjourned" by
  // a button and "not convened" as a state, the word the members' page uses.
  'pcon.eyebrow': 'Administration',
  'pcon.title': 'Scholarly panels',
  'pcon.lede':
    'A panel of scholars decides a question that one reviewer should not settle alone. The owner opens a panel and sets its quorum; staff open a case about a version of a course that is not published; the members vote; the chair, governance staff or the owner records the decision.',
  'pcon.cPanels': 'Panels: {count}',
  'pcon.cConvened': 'Convened: {count}',
  'pcon.cWaiting': 'Cases waiting: {count}',
  'pcon.required': "Publication waits for a panel's decision.",
  'pcon.notRequired': "Publication does not wait for a panel's decision yet.",
  'pcon.readOnly':
    'You can read this page, open a case and record a decision. Only the owner opens a panel, seats its members, convenes it and dissolves it.',
  'pcon.foot':
    'A case is approved only when the panel has reached its quorum and more members voted to approve than to reject. While publication does not wait for a panel, none of this holds a publication up: a panel can be used before it is required. Whether publication waits is set on the controls page, with a written reason.',
  'pcon.controls': 'Controls',
  'pcon.unread': 'The panels could not be read just now. Nothing was changed. Try again in a moment.',
  'pcon.none': 'No panel has been opened.',
  'pcon.oTitle': 'Open a panel',
  'pcon.oBody':
    'A panel covers one subject area, or every subject if none is chosen. The quorum is the number of members who must vote before a decision can be recorded. It is yours to set; no number is suggested.',
  'pcon.oName': 'Name of the panel',
  'pcon.oWhat': 'What it decides, in a sentence (optional)',
  'pcon.oSubject': 'Subject area',
  'pcon.oEvery': 'Every subject',
  'pcon.oQuorum': 'Quorum: how many members must vote',
  'pcon.oDo': 'Open the panel',
  'pcon.working': 'Working…',
  'pcon.oDone': 'The panel is opened and is not convened yet. Seat its members, then convene it.',
  'pcon.sConvened': 'Convened',
  'pcon.sNotConvened': 'Not convened',
  'pcon.sDissolved': 'Dissolved',
  'pcon.quorum': 'Quorum: {count}',
  'pcon.seated': 'Members seated: {count}',
  'pcon.rChair': 'Chair',
  'pcon.rMember': 'Member',
  'pcon.mSteppedDown': 'Stepped down',
  'pcon.mRemoved': 'Removed',
  'pcon.rmOpen': 'Remove from the panel',
  'pcon.rmHow': 'How the record says they left',
  'pcon.why': 'Reason, kept with the record',
  'pcon.cancel': 'Cancel',
  'pcon.rmDone': 'That member is no longer seated.',
  'pcon.seatLabel': 'Seat a member',
  'pcon.seatChoose': 'Choose a reviewer…',
  'pcon.seatAs': 'Seat them as',
  'pcon.seatDo': 'Seat',
  'pcon.seatDone': 'Seated. Convene the panel once enough members are seated.',
  'pcon.seatNobody':
    'Nobody can be seated now: no reviewer who is checked and appointed to the board is left to seat.',
  'pcon.seatRule':
    'Only a reviewer who has been checked, and whom the owner has appointed to the board, can be seated. The owner makes the appointment on the roles page; governance staff check a reviewer on the reviewer register.',
  'pcon.roles': 'Roles and appointments',
  'pcon.register': 'Reviewer register',
  'pcon.convene': 'Convene the panel',
  'pcon.conveneDone': 'The panel is convened. Cases can be opened and votes cast.',
  'pcon.adjourn': 'Adjourn the panel',
  'pcon.adjournDone':
    'The panel is no longer sitting. Nothing can be voted on or decided until it is convened again.',
  'pcon.dissolve': 'Dissolve the panel',
  'pcon.dissolveWarn':
    'A dissolved panel cannot be convened again, and nobody can be seated on it. Its cases stay on the record.',
  'pcon.dissolveDone': 'The panel is dissolved. Its cases stay on the record.',
  'pcon.cTitle': 'Cases',
  'pcon.cNone': 'No case has been opened for this panel.',
  'pcon.version': 'Version {number}',
  'pcon.vDraft': 'Draft',
  'pcon.vSubmitted': 'Submitted for review',
  'pcon.vApproved': 'Approved, not published',
  'pcon.vPublished': 'Published',
  'pcon.vRetired': 'Retired',
  'pcon.vRejected': 'Rejected',
  'pcon.csOpen': 'Waiting for a decision',
  'pcon.csApproved': 'Approved',
  'pcon.csRejected': 'Rejected',
  'pcon.csWithdrawn': 'Withdrawn',
  'pcon.qMet': 'Quorum met. Votes cast: {cast}. Needed: {quorum}',
  'pcon.qWaiting': 'Waiting on quorum. Votes cast: {cast}. Needed: {quorum}',
  'pcon.tally': 'The votes so far. Approve: {approve}. Reject: {reject}. Abstain: {abstain}',
  'pcon.dOpen': 'Record the decision',
  'pcon.dLabel': "The panel's decision",
  'pcon.dSummary': 'What was decided, in a sentence',
  'pcon.dDone': 'The decision is recorded.',
  'pcon.ocLabel': 'Open a case about a version',
  'pcon.ocChoose': 'Choose a version of a course…',
  'pcon.ocDo': 'Open the case',
  'pcon.ocDone': 'The case is open. Seated members can vote on it now.',
  'pcon.ocNone': 'No unpublished version is waiting for a case.',
  'pcon.eNotAllowed':
    'Only the owner opens a panel, seats or removes a member, and convenes, adjourns or dissolves it. Governance staff may open a case and record a decision. Nothing was changed.',
  'pcon.eSignedOut': 'You are signed out. Sign in and try again.',
  'pcon.eName': 'Give the panel a name of at least {min} characters.',
  'pcon.eQuorum': 'A quorum is a whole number of members, from {min} to {max}.',
  'pcon.eGone':
    'That is no longer there: the panel, the person, the version or the case. Nothing was changed.',
  'pcon.eDissolved': 'This panel has been dissolved. Nothing was changed.',
  'pcon.eAlreadySeated': 'That person is already seated on this panel.',
  'pcon.eReason': 'Write the reason, in at least {min} characters. It is kept with the record.',
  'pcon.eNotSeated': 'That person is no longer seated on this panel.',
  'pcon.eBelowQuorum':
    'Removing this member would leave a convened panel with fewer members than its quorum, unable to decide anything. Adjourn the panel first, then remove the member.',
  'pcon.eNotEnough':
    'Fewer members are seated than the quorum. Seat at least as many as the quorum, then convene the panel.',
  'pcon.eOpenCases': 'This panel still has cases waiting. Record a decision on each before dissolving it.',
  'pcon.eNotConvened':
    'This panel is not convened. A case is opened, voted on and decided only while it is, and only the owner convenes it.',
  'pcon.ePublished':
    'That version is already published or retired. A panel decides before publication, not after.',
  'pcon.eCaseOpen': 'That version already has a case waiting for a panel.',
  'pcon.eDecided': 'That case has already been decided.',
  'pcon.eSummary':
    'Write what the panel decided, in at least {min} characters. A decision nobody can read is not a record.',
  'pcon.eQuorumNotMet':
    'The panel has not reached its quorum. A decision cannot be recorded until enough members have voted.',
  'pcon.eContradicts': 'That decision contradicts the votes. Read the count on the case before deciding.',
  'pcon.eRefused': 'That could not be done. Nothing was changed.',
  'pcon.eUnsure': 'We could not confirm that this was done. Open this page again to see.',
  'rreg.eyebrow': 'Administration',
  'rreg.title': 'Reviewer register',
  'rreg.lede':
    'Who may review, what each person is qualified for, and what each has to stand aside from. Verifying a person here is what lets a review be assigned to them, and a reviewer\'s approval is what lets a course be published.',
  'rreg.nWaiting': 'Waiting to be checked: {count}',
  'rreg.nVerified': 'Verified reviewers: {count}',
  'rreg.nBarred': 'Barred by a declaration: {count}',
  'rreg.nSubjects': 'Subjects: {count}',
  'rreg.noneVerified':
    'Nobody is a verified reviewer yet, so no review can be assigned and no course can be published. A person applies for themselves, on their own review page; staff cannot make somebody else a reviewer. The application is then checked here.',
  'rreg.whoChecks':
    'Qualifications are checked by the owner, or by the scholarly board while the owner has it convened.',
  'rreg.whoElse': 'You can still verify the person and grant the subjects they may review.',
  'rreg.boardOnly':
    'As a member of the convened scholarly board, you may check a qualification. This page cannot show you the qualifications that are waiting: only the owner and the governance team can read them.',
  'rreg.unread':
    'The register could not be read just now. Nothing was changed. Try again in a moment.',
  'rreg.none':
    'Nobody has applied to review yet. A person applies for themselves, on their own review page; staff cannot make somebody else a reviewer.',
  'rreg.showAll': 'Everybody',
  'rreg.showVerified': 'Verified',
  'rreg.showClosed': 'Suspended or no longer reviewing',
  'rreg.showNone': 'Nobody in this group.',
  'rreg.choose': 'Choose one',
  'rreg.unnamed': 'Unnamed reviewer',
  'rreg.rsApplicant': 'Applicant',
  'rreg.waiting': 'Waiting to be checked',
  'rreg.rsActive': 'Verified reviewer',
  'rreg.rsSuspended': 'Suspended',
  'rreg.rsInactive': 'No longer reviewing',
  'rreg.applied': 'Applied',
  'rreg.checked': 'Checked',
  'rreg.checkedBy': 'Checked by',
  'rreg.notYet': 'Not yet',
  'rreg.mayReview': 'May review',
  'rreg.noSubject': 'A subject that is no longer listed',
  'rreg.barred':
    'A declaration below bars this reviewer from being assigned, to every course or to one, until it is heard. Declarations that bar: {count}',
  'rreg.stHead': 'Decide their status',
  'rreg.stWhy': 'Why. Required to suspend them or to end their reviewing.',
  'rreg.record': 'Record it',
  'rreg.working': 'Working…',
  'rreg.stRule':
    'Recording somebody as a verified reviewer is what checking them means. The first time, it records that you checked them and when; reinstating them later does not change that. Suspending them or ending their reviewing needs a reason in writing. Nobody can be set back to applicant.',
  'rreg.stSuspends':
    'Suspending somebody cancels the reviews they have open, closes the courses they were assigned, and sets aside every approval they gave: those courses need a fresh review by another reviewer before they can be published. A course already published stays published. Reinstating them later does not bring any of this back.',
  'rreg.qHead': 'Qualifications: {count}',
  'rreg.qNone': 'Nothing recorded yet.',
  'rreg.qtCertificate': 'Certificate',
  'rreg.qtDegree': 'Degree',
  'rreg.qtIjazah': 'Ijazah',
  'rreg.qtExperience': 'Experience',
  'rreg.qtAffiliation': 'Institutional affiliation',
  'rreg.untitled': 'Untitled',
  'rreg.qsRejected': 'Not accepted',
  'rreg.qsExpired': 'Expired',
  'rreg.decidedBy': 'Decided by: {name}',
  'rreg.validUntil': 'Valid until: {date}',
  'rreg.lastDay': 'Last day it is valid (optional)',
  'rreg.qAccept': 'Record it as checked',
  'rreg.qReject': 'Record it as not accepted',
  'rreg.qRule':
    'The document behind a qualification is not shown on any screen. Checking one is a judgement made from a document held outside this site, recorded with who made it and when.',
  'rreg.gHead': 'What they may review. In force: {count}',
  'rreg.gNone':
    'No subject has been granted. Until one is, this reviewer can be assigned only to a course version that names no subject to review.',
  'rreg.gsPending': 'Not yet granted',
  'rreg.gsActive': 'Granted',
  'rreg.gsRevoked': 'Revoked',
  'rreg.inForce': 'In force',
  'rreg.notInForce': 'Granted, not in force',
  'rreg.whyStatus': 'Not in force: this person is not a verified reviewer now.',
  'rreg.whyQualification':
    'Not in force: they have no checked qualification in this subject that is still valid.',
  'rreg.whyEnded': 'Not in force: its last day has passed.',
  'rreg.grantedBy': 'Granted by: {name}',
  'rreg.gSubject': 'Subject',
  'rreg.gScope': 'Kind of review',
  'rreg.scopeTechnical': 'Technical',
  'rreg.scopeScholarly': 'Scholarly',
  'rreg.becomes': 'What becomes of it',
  'rreg.gRule':
    'A subject can be granted only to a verified reviewer who has a checked qualification in it. A grant that is pending or granted is changed in place. One that was suspended or revoked is kept as it is, and granting again writes a new one beside it.',
  'rreg.cHead': 'Declarations: {count}',
  'rreg.cNone': 'Nothing declared.',
  'rreg.ctWrote': 'Wrote it',
  'rreg.ctProfit': 'Could profit from it',
  'rreg.ctFamily': 'Family',
  'rreg.ctTaught': 'Taught them, or was taught by them',
  'rreg.ctInstitution': 'Same institution',
  'rreg.ctPersonal': 'Personal',
  'rreg.ctOther': 'Something else',
  'rreg.cStanding': 'About every course',
  'rreg.cOne': 'About one course version',
  'rreg.csDeclared': 'Declared, waiting to be assessed',
  'rreg.csAssessing': 'Being assessed',
  'rreg.csAccepted': 'Heard, and not a barrier',
  'rreg.csBars': 'Bars the assignment',
  'rreg.csResolved': 'Resolved',
  'rreg.assessedBy': 'Assessed by: {name}',
  'rreg.cReason': 'Reason recorded: {text}',
  'rreg.cWhy': 'Why. Required to say it is not a barrier, or that it bars them.',
  'rreg.cRule':
    'Two answers let this reviewer be assigned again: that the declaration was heard and is not a barrier, and that it is resolved. Either one ends a bar that was protecting a course. The first needs its reason in writing.',
  'rreg.eSignedOut': 'Sign in again first.',
  'rreg.eNotYours': 'That is not yours to decide.',
  'rreg.eChoose': 'Choose one first.',
  'rreg.eReason': 'Say why, in writing.',
  'rreg.eLong': 'That is too long. The most characters allowed: {max}',
  'rreg.eDate': 'That is not a date.',
  'rreg.ePast': 'That day has already passed. Choose a later one, or leave it empty.',
  'rreg.eGone': 'That is no longer on the register. Load the page again.',
  'rreg.eSubjectGone':
    'That subject is no longer in the list. Load the page again and choose another.',
  'rreg.eNotVerified':
    'This person is not a verified reviewer. Verify them first, then grant the subject.',
  'rreg.eNoQualification':
    'They have no checked qualification in that subject that is still valid, so it cannot be granted.',
  'rreg.eRefused': 'It was not recorded. Load the page again to see what the register holds.',
  'rreg.eUnsure':
    'Nobody can say whether that was recorded. Load the page again and look before sending it again.',
  'rreg.done': 'Recorded.',
  'rreg.same': 'Nothing was changed: the register already said that.',
  'rreg.toReviews': 'Assign reviews',
  'crq.eyebrow': 'Administration',
  'crq.title': 'Learner reviews waiting to be read',
  'crq.lede':
    'What enrolled learners wrote about a course, held until a member of staff has read it. A rating with no words is not held and is not here. This is what learners thought of a course. It is not a scholarly review.',
  'crq.rule':
    'The rating of a review that waits here is counted already; only its words wait. A review you publish is shown on the course page and its rating is counted. A review you withdraw is not shown and not counted, and the learner is shown your reason. Nobody can change what a learner wrote.',
  'crq.flagOff':
    'The switch {flag} is off, so nobody can write a new review. What is already waiting can still be decided.',
  'crq.unread': 'The reviews could not be read just now. Nothing was changed. Try again in a moment.',
  'crq.none': 'Nothing is waiting to be read.',
  'crq.waiting': 'Waiting to be read: {count}',
  'crq.order': 'The oldest is first.',
  'crq.more':
    'More are waiting than this page shows. Shown here, the oldest: {count}. Load the page again for the rest once these are decided.',
  'crq.stars': 'Stars, out of {max}: {count}',
  'crq.course': 'Course: {title}',
  'crq.noCourse': 'The course could not be read',
  'crq.by': 'Written by: {name}',
  'crq.anon': 'A learner',
  'crq.when': 'Sent: {date}',
  'crq.words': 'What the learner wrote',
  'crq.reasonLabel': 'Reason (needed to withdraw; the learner reads it)',
  'crq.reasonHint': 'For example: it names another learner, or it advertises another service',
  'crq.publish': 'Publish',
  'crq.withdraw': 'Withdraw',
  'crq.working': 'Working…',
  'crq.published': 'Published. It is on the course page and its rating is counted.',
  'crq.withdrawn': 'Withdrawn. It is not shown and not counted, and the learner can read the reason.',
  'crq.foot':
    'A learner’s review never decides whether a course is published, and nothing on this page approves a course.',
  'crq.footLink': 'Scholarly reviews',
  'crq.eSignedOut': 'Sign in again, then decide.',
  'crq.eNotYours': 'Only staff decide what is published here. Nothing was changed.',
  'crq.eReason': 'Write the reason first. A review is not withdrawn without one.',
  'crq.eLong': 'That reason is too long. Longest allowed, in characters: {max}',
  'crq.eGone': 'That review is no longer there. The learner may have removed it. Nothing was changed.',
  'crq.eDecided': 'Somebody else has already decided this review. Nothing was changed. Load the page again.',
  'crq.eEdited':
    'The learner changed this review after this page was loaded. Nothing was published or withdrawn. Load the page again and read what it says now.',
  'crq.eRefused': 'It was not recorded. Load the page again to see what is waiting.',
  'crq.eUnsure':
    'Nobody can say whether that was recorded. Load the page again and look before deciding it again.',
  // The staff desk for institutions, `/admin/institutions` (2026-11-29): opening
  // one, checking a domain, changing an administrator and writing down what a
  // school bought. "The owner" is whoever holds `platform_admin`. An "order"
  // and a "code" are the words the school's own desk uses (`seat.`). A name, a
  // domain, an invoice's reference and a short name stay as they were typed.
  'idir.eyebrow': 'Administration',
  'idir.title': 'Institutions',
  'idir.lede':
    'A madrasah, a school, a mosque or an organisation with a page of its own. Its administrators set how it looks, claim its domain and read counts of its own people. They cannot do anything a staff role does.',
  'idir.notTitle': 'What an institution is not',
  'idir.notBody':
    'It is not a way to see learners: what an institution reads is counts, with no name and no learner’s number. It is not a checkout: a school pays outside this site, and what it bought is written down on this page.',
  'idir.sso':
    'An institution proves that it controls a domain, and an account whose address is at that domain may then ask to join. Signing in with a school’s own account is not connected, and no page offers it.',
  'idir.unread':
    'The list of institutions could not be read. Nothing was changed. Open this page again.',
  'idir.ownerOnly':
    'Opening an institution, changing its administrators and recording an order are the owner’s work. Checking a domain is yours too.',
  'idir.openTitle': 'Open an institution',
  'idir.openBody':
    'The first administrator can set how the institution looks, claim its domain and make keys for its own systems. No administrator of an institution can publish a course, appoint a teacher or see a learner’s name.',
  'idir.code': 'Short name',
  'idir.codeHint':
    'Small Latin letters, figures and hyphens, {min} to {max} of them. It is how the institution is told apart in lists, and this page cannot change it afterwards.',
  'idir.name': 'Name',
  'idir.kind': 'Kind',
  'idir.kMadrasah': 'Madrasah',
  'idir.kSchool': 'School',
  'idir.kMosque': 'Mosque',
  'idir.kOrganisation': 'Organisation',
  'idir.adminEmail': 'Email address of the first administrator',
  'idir.adminEmailHint':
    'The account must exist already. The institution is there for them the next time they open this site.',
  'idir.openWhy': 'Why is it being opened?',
  'idir.whyHint': 'Kept in the record of what staff decided.',
  'idir.open': 'Open it',
  'idir.opened': 'Opened. Its administrator can set it up now.',
  'idir.domTitle': 'Domains waiting to be checked',
  'idir.domBody':
    'An administrator says the institution controls a domain and has been given a record to publish there. Look the record up yourself, then write what you found. Nobody joins by a domain until somebody here has checked it.',
  'idir.domNone': 'No domain is waiting.',
  'idir.domOf': 'Claimed by: {institution}',
  'idir.domSince': 'Claimed: {date}',
  'idir.domLook': 'The TXT record to look for at the domain:',
  'idir.finding': 'What did you find?',
  'idir.findingHint': 'Kept on the claim, and shown to the institution’s administrators.',
  'idir.verify': 'It is there. Let them join.',
  'idir.reject': 'It is not there. Refuse the claim.',
  'idir.verified': 'Recorded as checked. Accounts at that domain may ask to join now.',
  'idir.rejected': 'The claim was refused, and what you wrote is kept on it.',
  'idir.listTitle': 'Every institution',
  'idir.listNone': 'No institution has been opened yet.',
  'idir.members': 'Members: {count}',
  'idir.admins': 'Administrators: {count}',
  'idir.domains': 'Domains checked: {count}',
  'idir.waiting': 'Domains waiting: {count}',
  'idir.suspended': 'Suspended',
  'idir.archived': 'Archived',
  'idir.chTitle': 'Change an administrator',
  'idir.chBody': 'The account must already be a member of this institution.',
  'idir.chEmail': 'The member’s email address',
  'idir.chWhy': 'Why?',
  'idir.chUp': 'Make them an administrator',
  'idir.chDown': 'Make them a member only',
  'idir.chUpDone': 'That account is an administrator of this institution now.',
  'idir.chDownDone': 'That account is a member only now.',
  'idir.seatTitle': 'What schools have bought',
  'idir.seatBody':
    'No payment is taken on this site. A school pays by bank transfer or against an invoice, and the owner writes the order down here with the invoice’s reference. Then the school’s administrators make one code for each learner. Nothing on this page charges anybody, and nothing on it can give money back.',
  'idir.seatOff':
    'Recording an order is switched off: {flag} is off, and an order would be refused. The owner switches it on from the staff console.',
  'idir.seatUnread':
    'What has been bought could not be read, so no order can be recorded from this page now. Open this page again.',
  'idir.seatNoInst': 'Open an institution first. An order belongs to one.',
  'idir.seatNoCourse': 'No course is active, so there is nothing to buy yet.',
  'idir.seatCoursesUnread':
    'The courses could not be read, so no order can be recorded now. Open this page again.',
  'idir.seatFormTitle': 'Record an order',
  'idir.seatInstitution': 'Institution',
  'idir.seatCourse': 'Course',
  'idir.seatCourseHint':
    'The newest published version is what is bought. A course with nothing published is refused.',
  'idir.seatCount': 'How many learners?',
  'idir.seatCountHint': 'From {min} to {max} in one order.',
  'idir.seatInvoice': 'Invoice or transfer reference',
  'idir.seatInvoiceHint': 'Shown to the school’s administrators.',
  'idir.seatPrice': 'Price for one learner (optional)',
  'idir.seatCurrency': 'Currency, as three letters',
  'idir.seatPriceHint':
    'Leave both empty for a bursary or a trial. A zero would say that a price of nothing was agreed.',
  'idir.seatNote': 'Note for the school (optional)',
  'idir.seatWhy': 'Why?',
  'idir.seatWhyHint': 'Kept in the record of what staff decided, and not shown to the school.',
  'idir.seatRecord': 'Record the order',
  'idir.seatRecorded': 'Recorded. Codes the school can make now: {count}',
  'idir.seatListTitle': 'Orders so far',
  'idir.seatListNone': 'Nothing has been bought yet.',
  'idir.sOrders': 'Orders: {count}',
  'idir.sBought': 'Codes bought: {count}',
  'idir.sUsed': 'Codes in use: {count}',
  'idir.working': 'Working…',
  'idir.foot': 'An institution’s administrators manage their own page here: {address}',
  'idir.eSignedOut': 'You are signed out. Sign in and try again.',
  'idir.eNotAllowed': 'Your account may not do that. Nothing was changed.',
  'idir.eAccount': 'No account has that email address. Nothing was changed.',
  'idir.eInstitution': 'That institution could not be found. Nothing was changed.',
  'idir.eDomain': 'That claim could not be found. Nothing was changed.',
  'idir.eClosed': 'Recording an order is switched off at the moment. Nothing was recorded.',
  'idir.eDecided':
    'Somebody has already decided that claim. Nothing was changed. Open this page again.',
  'idir.eNotMember': 'That account is not a member of this institution. Nothing was changed.',
  'idir.eLastAdmin':
    'That is the institution’s only administrator. Make somebody else an administrator first.',
  'idir.eCodeTaken': 'Another institution already has that short name. Nothing was opened.',
  'idir.eNotPublished':
    'That course has no published version, so there is nothing to buy. Nothing was recorded.',
  'idir.eChanged':
    'An order has been recorded for this institution since this page was read. Nothing was recorded now. Look at the list below, and record this one if it is another order.',
  'idir.eCode':
    'Write the short name in small Latin letters, figures and hyphens, {min} to {max} of them.',
  'idir.eName': 'Write the name, {min} to {max} characters.',
  'idir.eKind': 'Choose what kind of institution it is.',
  'idir.eEmail': 'Write an email address.',
  'idir.eReason': 'Write why, in no more than {max} characters.',
  'idir.eFinding': 'Write what you found, in no more than {max} characters.',
  'idir.eSeats': 'Type a whole number from {min} to {max}.',
  'idir.eInvoice': 'Write the invoice or transfer reference, {min} to {max} characters.',
  'idir.ePrice':
    'Write the price in figures, with a point before the smaller part, like this: {example}. A currency with no smaller part takes a whole number.',
  'idir.eCurrency':
    'Write the currency as its three letters, like this: {example}. A price needs a currency, and a currency needs a price.',
  'idir.eNote': 'Write the note in no more than {max} characters.',
  'idir.eRefused': 'That could not be done. Nothing was changed.',
  'idir.eUnsure': 'We could not confirm that this was done. Open this page again to see.',
  'idir.eUnsureOrder':
    'We do not know whether the order was recorded. Look at the list below before you record it again: if it is there, it was recorded.',

  // Giving a course to a reviewer (`/admin/reviews`), in the reader's
  // language since 2026-11-29. A count follows a colon, so that no word has
  // to agree with it. What the database says in its own words is not here: a
  // refusal reaches the reader as one of the `rasg.e…` sentences.
  'rasg.eyebrow': 'Administration',
  'rasg.title': 'Assign reviews',
  'rasg.lede':
    'Courses waiting for a reviewer. Assigning one is a decision for staff: a reviewer cannot take a course for themselves, and a teacher cannot choose who reviews theirs.',
  'rasg.nSubmitted': 'Submitted for review: {count}',
  'rasg.nVerified': 'Verified reviewers: {count}',
  'rasg.noneVerified':
    'Nobody is a verified reviewer yet, so nothing below can be assigned. A person applies for themselves, on their own review page, and is checked on the reviewer register; staff cannot make somebody else a reviewer.',
  'rasg.unread':
    'The courses submitted for review could not be read just now. Nothing was changed. Try again in a moment.',
  'rasg.registerUnread':
    'The register could not be read just now. Nothing was changed. Try again in a moment.',
  'rasg.asideUnread':
    'Whether any course is waiting for a fresh review could not be read. Load the page again before taking the list below for all there is.',
  'rasg.asideHead': 'Waiting for a fresh review: {count}',
  'rasg.asideWhy':
    'A reviewer who approved these was suspended afterwards, so that approval was set aside and no longer counts. Each needs a review by another verified reviewer. A course already published stays published meanwhile; taking it down is your decision, and no review does it.',
  'rasg.asideBelow': 'Of these, submitted versions marked in the list below: {count}',
  'rasg.noTitle': 'A course whose title could not be read',
  'rasg.version': 'Version {number}',
  'rasg.stPublished': 'Published, and still published',
  'rasg.stApproved': 'Approved, not published',
  'rasg.fSetAside': 'Approvals set aside because the reviewer was suspended: {count}',
  'rasg.fStanding': 'Approvals that still stand: {standing}. Needed: {needed}',
  'rasg.fOpenReq':
    'Review requirements open again, each needing a reviewer who may review its subject: {count}',
  'rasg.fAgainst': 'Reviewers who have returned or rejected this version: {count}',
  'rasg.fStillPublished': 'It is still published: nothing takes it down but you.',
  'rasg.fNotMoved': 'It has not been moved.',
  'rasg.open': 'Reviews assigned and still open: {count}',
  'rasg.noneOpen': 'Nobody has a review of this version open.',
  'rasg.openUnread': 'Who has a review of this version open could not be read just now.',
  'rasg.subHead': 'Submitted for review',
  'rasg.none': 'Nothing has been submitted for review.',
  'rasg.reqOpen': 'Review requirements still open: {count}',
  'rasg.needsUnread':
    'The review requirements of this version could not be read just now. Load the page again.',
  'rasg.needs': 'What this version needs, and what has been checked',
  'rasg.checks': 'Checks passed: {passed} of {all}',
  'rasg.regLink': 'Reviewer register',
  'rasg.assign': 'Assign a reviewer',
  'rasg.reviewer': 'Reviewer',
  'rasg.unnamed': 'Unnamed reviewer',
  'rasg.scope': 'Kind of review',
  'rasg.scopeTechnical': 'Technical',
  'rasg.scopeScholarly': 'Scholarly',
  'rasg.submit': 'Assign',
  'rasg.working': 'Working…',
  'rasg.done':
    'Assigned. The reviewer finds it on their review page, and may accept it or decline it.',
  'rasg.eSignedOut': 'Sign in again first.',
  'rasg.eNotYours': 'Only staff assign a review. Nothing was changed.',
  'rasg.eChoose': 'Choose a reviewer first.',
  'rasg.eAuthor':
    'That reviewer wrote this version, and nobody is the scholarly reviewer of their own course. Choose another reviewer.',
  'rasg.eNotActive':
    'That person is not a verified reviewer any more. Nothing was assigned. Load the page again.',
  'rasg.eNotAuthorised':
    'That reviewer may not review a subject this version requires, for this kind of review. Choose another reviewer, or grant the subject on the reviewer register first.',
  'rasg.eConflict':
    'A declaration on the reviewer register bars that reviewer from this version. Choose another reviewer.',
  'rasg.eAlready':
    'That reviewer already has this version open for this kind of review. Nothing was assigned a second time.',
  'rasg.eGone': 'That version or that reviewer is no longer there. Load the page again.',
  'rasg.eRefused': 'It was not assigned. Load the page again to see what is waiting.',
  'rasg.eUnsure':
    'Nobody can say whether that was assigned. Load the page again and look at who has this version open before assigning it again.',
  'vpan.needTitle': 'What this version needs before it can publish',
  'vpan.needOpen': 'Open: {count}',
  'vpan.needNoneOpen': 'Nothing open',
  'vpan.needLede':
    'Publishing needs a scholarly approval in any case; that is the setting {setting}. A requirement here is stricter and specific: this version teaches a subject, so the approval has to come from somebody authorised for that subject, and a reviewer who is not cannot even be assigned to it.',
  'vpan.needRecountFailed':
    'The approvals could not be recounted just now, so what is shown below may be a moment out of date.',
  'vpan.needBlocked': 'Review requirements still open: {count}.',
  'vpan.needUnstaffed':
    'Of those, with no reviewer authorised for the subject: {count}. Nobody can close such a requirement: either it is waived in writing, or somebody is granted the subject.',
  'vpan.needSetAside':
    'Approvals of this version set aside because the reviewer who gave them was suspended: {count}. What was set aside is not counted towards publishing, and stays set aside if the reviewer is reinstated: the version needs a fresh review by another reviewer.',
  'vpan.needNothing':
    'Nothing is required of this version beyond the approval every version needs.',
  'vpan.needNothingAuthor': 'Writing a requirement down is what makes the subject matter.',
  'vpan.needASubject': 'A subject',
  'vpan.scopeTechnical': 'Technical',
  'vpan.scopeScholarly': 'Scholarly',
  'vpan.needNotCounted': 'Approvals not counted',
  'vpan.needApprovals': 'Approvals: {have} of {need}',
  'vpan.needNoReviewer': 'No reviewer is authorised for this',
  'vpan.needCouldClose': 'Reviewers who could close it: {count}',
  'vpan.needWaivedBy': 'Waived by {name}',
  'vpan.needWaivedByStaff': 'Waived by governance staff',
  'vpan.stOpen': 'Waiting for approvals',
  'vpan.stMet': 'Met',
  'vpan.stWaived': 'Waived',
  'vpan.waive': 'Waive',
  'vpan.waiveLede':
    'Waiving lets this version publish without the review that was asked for. The reason is stored with your name on it.',
  'vpan.waivePlaceholder': 'Why this review is not needed',
  'vpan.waiveLabel': 'Reason for the waiver',
  'vpan.waiveSubmit': 'Waive it in writing',
  'vpan.cancel': 'Cancel',
  'vpan.working': 'Working…',
  'vpan.recount': 'Recount the approvals',
  'vpan.recountLede':
    'An approval closes its own requirement as it is recorded. Recounting is for the other order: a requirement written after the approvals arrived, or a reviewer granted the subject afterwards.',
  'vpan.requireSummary': 'Require a review of a subject',
  'vpan.requireSubject': 'Subject that needs reviewing',
  'vpan.requireScope': 'Kind of review',
  'vpan.requireCount': 'Approvals needed',
  'vpan.requireSubmit': 'Write it down',
  'vpan.requireLede':
    'Raising the number of approvals reopens a requirement that was already met, because the state follows from the approvals and the number. Lowering it does not reopen anything.',
  'vpan.nRequired': 'Written down. It is open until enough approvals are recorded.',
  'vpan.nRequiredMet': 'Written down. The approvals it needed are already recorded, so it is met.',
  'vpan.nReopened':
    'Written down. This requirement was met or waived, and is open again until there are enough approvals.',
  'vpan.nWaived': 'Waived, with your reason and your name.',
  'vpan.nWaivedAlready': 'This requirement was already waived. Nothing was changed.',
  'vpan.nRecounted': 'Recounted. Met by this recount: {met}. Still open: {open}.',
  'vpan.nRecorded': 'Recorded.',
  'vpan.eSignedOut': 'Sign in again first.',
  'vpan.eNotYours': 'That is not yours to decide. Nothing was changed.',
  'vpan.eWaivedByStaff':
    'This requirement was waived, and only governance staff may open it again. Nothing was changed.',
  'vpan.eSubject': 'Choose which subject needs reviewing.',
  'vpan.eCount': 'Ask for a whole number of approvals, from {min} to {max}.',
  'vpan.eNoSubject': 'That subject is no longer in use. Load the page again and choose another.',
  'vpan.eGone': 'That version or requirement is no longer there. Load the page again.',
  'vpan.eReason': 'Write the reason, in no more than {max} characters.',
  'vpan.eEvidence': 'Write the evidence in no more than {max} characters.',
  'vpan.eRationale': 'Write what changed, in no more than {max} characters.',
  'vpan.eRefused': 'That was not recorded. Nothing was changed.',
  'vpan.eUnsure':
    'Nobody can say whether that was recorded. Load the page again and look before doing it a second time.',
  'vpan.chkTitle': 'Checks on this version',
  'vpan.chkPassed': 'Checks passed: {passed} of {all}',
  'vpan.chkNone': 'Nothing checked yet.',
  'vpan.chkMediaPlays': 'The media plays',
  'vpan.chkCaptions': 'Captions are there',
  'vpan.chkLinks': 'The links resolve',
  'vpan.chkMetadata': 'The metadata is complete',
  'vpan.chkQuiz': 'Quiz answers are graded',
  'vpan.chkAccess': 'It is usable without sight or sound',
  'vpan.chkOther': 'Something else',
  'vpan.passed': 'Passed',
  'vpan.failed': 'Failed',
  'vpan.chkLede':
    'A failed check does not stop this version publishing and is not a review. It is what a reviewer reads before deciding, and the record that somebody looked.',
  'vpan.chkSummary': 'Record a check',
  'vpan.chkWhich': 'Which check',
  'vpan.chkDidPass': 'Did it pass',
  'vpan.chkEvidencePlaceholder': 'What you looked at, and what you saw (optional)',
  'vpan.chkEvidenceLabel': 'Evidence for the check',
  'vpan.chkSubmit': 'Record the check',
  'vpan.chkAll': 'All checks, including the ones a later check replaced: {count}',
  'vpan.chgTitle': 'What changed in this version',
  'vpan.chgNone': 'No classification yet.',
  'vpan.chgNoneAuthor':
    'Say what changed and whether it needs a fresh review: it is what the next reviewer reads first.',
  'vpan.chgTypo': 'Spelling and typos',
  'vpan.chgMedia': 'Media replaced',
  'vpan.chgStructure': 'Structure changed',
  'vpan.chgMinor': 'Minor content change',
  'vpan.chgDoctrinal': 'Doctrinal change',
  'vpan.chgSources': 'Sources changed',
  'vpan.riskLow': 'Low risk',
  'vpan.riskMedium': 'Medium risk',
  'vpan.riskHigh': 'High risk',
  'vpan.riskCritical': 'Critical risk',
  'vpan.chgNeedsReview': 'Needs a fresh review',
  'vpan.chgNoReview': 'Does not need a fresh review',
  'vpan.chgSummary': 'Classify what changed',
  'vpan.chgKind': 'What kind of change',
  'vpan.chgRisk': 'How risky',
  'vpan.chgFrom': 'The version this came from',
  'vpan.chgFromNone': 'Not copied from another version',
  'vpan.chgVersion': 'Version {number}',
  'vpan.chgMaterial':
    'A doctrinal change or a change of sources is never low risk and always needs a fresh review, so those two are set and locked.',
  'vpan.chgRationalePlaceholder': 'What changed, in your own words',
  'vpan.chgRationaleLabel': 'Why it is classified this way',
  'vpan.chgSubmit': 'Record the classification',
  'tmon.eyebrow': 'Teaching',
  'tmon.back': 'Back to teaching',
  'tmon.apply': 'Apply to teach',
  'tmon.notTeacher':
    'Nothing has been recorded as earned by you, and you do not teach here. Somebody who wants to teach applies first.',
  'tmon.amountUnread': 'an amount that could not be read',
  'tmon.latest': 'Only the latest are listed here: {count}',
  'tmon.paid': 'Paid',
  'tmon.stOther': 'A state this page has no word for',
  'tmon.ask': 'Ask to be paid',
  'tmon.earnTitle': 'What you have earned',
  'tmon.earnLede':
    'Every paid sale of a course of yours records your share at the rate in force that day. The rate is written on each entry, so a later change cannot re-price a past sale.',
  'tmon.earnRate': 'The rate today: {percent}',
  'tmon.earnUnread':
    'What you have earned could not be read just now, so no figure is shown. Nothing was changed. Load the page again.',
  'tmon.earnOffLead': 'Nothing has been paid out yet, and this page cannot pay you.',
  'tmon.earnOffBody':
    'These are the amounts the platform has recorded as earned. Sending money needs a payout provider, somewhere to send it and a tax treatment, and none of them exists yet, so there is no balance to withdraw.',
  'tmon.earnNone': 'No sale has been recorded yet.',
  'tmon.earnOwed': 'Earned and not reversed: {amount}',
  'tmon.earnSales': 'Sales counted: {count}',
  'tmon.earnGross': 'The course sales it came from: {amount}',
  'tmon.earnReversed': 'Reversed by refunds: {amount}',
  'tmon.earnPaid': 'Paid to you: {amount}',
  'tmon.earnNoSum':
    'Currencies are never added together. Two markets pay in two currencies, and a combined figure would be an exchange rate nobody recorded.',
  'tmon.earnBehind': 'The sales behind it',
  'tmon.earnASale': 'A course sale',
  'tmon.earnSale': 'Sale: {amount}',
  'tmon.earnShare': 'Your share: {percent}',
  'tmon.earnYours': 'To you: {amount}',
  'tmon.esAccrued': 'Earned',
  'tmon.esPayable': 'Ready to pay',
  'tmon.esReversed': 'Reversed by a refund',
  'tmon.earnToPayouts': 'What is out of its refund hold, and where every earlier request stands.',
  'tmon.payTitle': 'Getting paid',
  'tmon.payLede':
    'Ask for the money your courses have earned, and see what happened to every earlier request. An earning waits before it can be requested, so that a refund can land first. What is paid is whatever the ledger owes on the day it is sent, not the estimate on the request.',
  'tmon.payHold': 'Days an earning waits: {count}',
  'tmon.payOffLead': 'No money has ever been sent from this platform, and this page cannot send any.',
  'tmon.payOffBody':
    'The request, the queue and the hold work. The payout provider, the details of where each teacher is paid and a tax treatment for each country do not exist yet. When they do, the owner switches payouts on and the form here opens.',
  'tmon.payOptionsUnread':
    'What can be requested could not be read just now, so no figure is shown and nothing can be asked for. Nothing was changed. Load the page again.',
  'tmon.payNone': 'No earning has been recorded yet.',
  'tmon.payToEarnings': 'The earnings statement',
  'tmon.payToEarningsWhat': 'The sales behind these figures.',
  'tmon.payable': 'What is payable',
  'tmon.payNow': 'Can be requested now: {amount}',
  'tmon.payNowCount': 'Earnings out of the refund hold: {count}',
  'tmon.payHeld': 'Still inside the refund hold: {amount}',
  'tmon.payHeldCount': 'Earnings still held: {count}',
  'tmon.payNext': 'The next one leaves the hold on: {day}',
  'tmon.payOpen': 'Already requested, and waiting: {amount}',
  'tmon.payAsked': 'Asked on: {day}',
  'tmon.formOff': 'Requesting a payout is switched off.',
  'tmon.formOffBody': 'Until payouts are switched on, a form here would only collect promises, so there is none.',
  'tmon.formNothing': 'Nothing can be requested right now.',
  'tmon.formCurrency': 'Currency',
  'tmon.formEstimate':
    'The amount is an estimate. An earning that is reversed while the request waits drops out, so what is paid is whatever the ledger owes on the day finance sends it.',
  'tmon.formWhere': 'Where should the money go?',
  'tmon.formWhereHint':
    'A mobile money number, a bank account, or whatever a person would need to send it. Finance staff read this.',
  'tmon.formTax':
    'I understand that declaring this income is my own responsibility in the country where I live, and that the platform is not withholding tax for me.',
  'tmon.formSubmit': 'Request a payout',
  'tmon.working': 'Working…',
  'tmon.cancel': 'Cancel the request',
  'tmon.nRequested':
    'Requested. No money has moved. Finance sees the request in the queue, and the amount is whatever the ledger owes when it is paid.',
  'tmon.nCancelled': 'Cancelled. No money had moved, so nothing is reversed, and the earnings are still owed.',
  'tmon.eSignedOut': 'Sign in again first.',
  'tmon.eOff': 'Payouts are not switched on yet. Nothing was requested.',
  'tmon.eCurrency': 'Choose the currency to be paid in.',
  'tmon.eDestination': 'Write where the money should go, in at least {min} and no more than {max} characters.',
  'tmon.eAcknowledge': 'Confirm first that declaring this income is your own responsibility.',
  'tmon.eNothing':
    'Nothing is payable in that currency yet. An earning inside the refund hold, or one already paid, does not count.',
  'tmon.eWaiting': 'A request in that currency is already waiting. Cancel it before asking again.',
  'tmon.eGone': 'That request is no longer there. Load the page again.',
  'tmon.eNotYours': 'That request is not yours. Nothing was changed.',
  'tmon.eTooLate':
    'That request is no longer waiting, so it cannot be cancelled here. Load the page again to see where it stands.',
  'tmon.eRefused': 'That was not recorded. Nothing was changed.',
  'tmon.eUnsure':
    'Nobody can say whether that was recorded. Load the page again and look at your requests before doing it a second time.',
  'tmon.reqTitle': 'Your requests',
  'tmon.reqUnread': 'Your requests could not be read just now, so none is listed. Load the page again.',
  'tmon.reqNone': 'No payout has been requested yet.',
  'tmon.reqTo': 'To be sent to: {destination}',
  'tmon.reqCount': 'Earnings in it: {count}',
  'tmon.reqReference': 'Sent under the reference: {reference}',
  'tmon.reqPaidOn': 'Paid on: {day}',
  'tmon.reqCancelledOn': 'Cancelled on: {day}',
  'tmon.reqWhy': 'What finance wrote: {reason}',
  'tmon.psScheduled': 'Waiting for finance',
  'tmon.psProcessing': 'Being sent',
  'tmon.psFailed': 'Did not go through',
  'tmon.psCancelled': 'Cancelled',
  'tmon.payFoot': 'The figures here are recorded earnings. Finance staff work the queue of requests.',
  'apay.eyebrow': 'Administration',
  'apay.back': 'Back to administration',
  'apay.title': 'Teacher payouts',
  'apay.lede':
    'What teachers have asked to be paid, and what the ledger owes them today. Recording a payout marks the earnings paid and keeps the reference it was sent under. Nothing on this page sends money, and no payment provider is connected.',
  'apay.offLead': 'Payouts are switched off, so no teacher can ask for one.',
  'apay.offBody':
    'This desk still works. When a payment provider, somewhere to send the money and a tax treatment exist, the owner switches payouts on and requests arrive here.',
  'apay.queueUnread':
    'The requests could not be read just now, so none is listed and nothing can be recorded. Nothing was changed. Load the page again.',
  'apay.waiting': 'Requests waiting: {count}',
  'apay.hold': 'Days an earning waits: {count}',
  'apay.amountUnread': 'an amount that could not be read',
  'apay.stOther': 'A state this page has no word for',
  'apay.latest': 'Only the latest are listed here: {count}',
  'apay.working': 'Working…',
  'apay.owedTitle': 'Owed to teachers today',
  'apay.owedLede':
    'What has been earned and neither reversed nor paid, and how much of it is still inside the refund hold. A request is shown beside it because it is the same money seen from the other side: asking does not change what is owed.',
  'apay.owedUnread':
    'What is owed could not be read just now, so no figure is shown. Load the page again.',
  'apay.owedNone': 'Nothing is owed to any teacher.',
  'apay.owed': 'Owed: {amount}',
  'apay.owedNow': 'Out of the refund hold: {amount}',
  'apay.owedHeld': 'Still inside the refund hold: {amount}',
  'apay.owedTeachers': 'Teachers owed: {count}',
  'apay.owedAsked': 'Requested, and not yet sent: {amount}',
  'apay.owedPaid': 'Paid so far: {amount}',
  'apay.owedReversed': 'Reversed by refunds: {amount}',
  'apay.total': 'All of it, converted: {amount}',
  'apay.totalAsOf': 'At the rates recorded on: {day}',
  'apay.totalNone':
    'No total is shown. A currency here has no recorded exchange rate, and adding the others without it would be a total that leaves money out.',
  'apay.totalMissing': 'No rate is recorded for: {codes}',
  'apay.totalRate': 'Exchange rates',
  'apay.waitTitle': 'Waiting',
  'apay.waitNone': 'No request is waiting.',
  'apay.noName': 'A teacher with no name recorded',
  'apay.asked': 'Asked for: {amount}',
  'apay.askedOn': 'Asked on: {day}',
  'apay.owesToday': 'The ledger owes today: {amount}',
  'apay.sendTo': 'To be sent to: {destination}',
  'apay.noDestination': 'No destination was written.',
  'apay.less':
    'The ledger owes less than was asked for: a refund or a reversal has landed since. Recording this as paid records today\'s figure, not the request\'s.',
  'apay.more':
    'The ledger owes more than was asked for: more earnings have left the refund hold since. Recording this as paid records all of today\'s figure.',
  'apay.zero':
    'Nothing is payable on this request any more, so it cannot be recorded as paid. Cancel it, or record that it did not go through, and the teacher can ask again.',
  'apay.pay': 'Record as paid',
  'apay.fail': 'It did not go through',
  'apay.cancel': 'Cancel the request',
  'apay.who': 'Who sent it',
  'apay.whoHint': 'A mobile money service, a bank, or whoever moved the money.',
  'apay.reference': 'The reference it was sent under',
  'apay.referenceHint': 'The sender\'s own reference, so that the payment can be checked later.',
  'apay.payWarn':
    'This marks the earnings paid and sends the teacher a notice that the money was sent. It cannot be undone on this page, so record it only after the money has left.',
  'apay.payConfirm': 'Confirm it was sent: {amount}',
  'apay.what': 'What happened?',
  'apay.whatHint': 'The teacher reads this.',
  'apay.failNote': 'The earnings stay owed, and the teacher can ask again.',
  'apay.failConfirm': 'Record that it did not go through',
  'apay.cancelNote':
    'The teacher is sent a notice that the platform cancelled the request. The earnings stay owed, and the teacher can ask again.',
  'apay.cancelConfirm': 'Cancel it',
  'apay.psScheduled': 'Waiting to be sent',
  'apay.psProcessing': 'Being sent',
  'apay.psCompleted': 'Paid',
  'apay.psFailed': 'Did not go through',
  'apay.psCancelled': 'Cancelled',
  'apay.closedTitle': 'Finished',
  'apay.closedNone': 'No request has finished yet.',
  'apay.sentBy': 'Sent by: {provider}',
  'apay.underReference': 'Sent under the reference: {reference}',
  'apay.paidOn': 'Paid on: {day}',
  'apay.cancelledOn': 'Cancelled on: {day}',
  'apay.why': 'What finance wrote: {reason}',
  'apay.holdTitle': 'The refund hold',
  'apay.holdBody':
    'How long an earning waits before a teacher may ask to be paid for it. It is there so that a refund lands before the money leaves: without it, the platform can pay a teacher for a sale it later has to give back.',
  'apay.days': 'Days',
  'apay.daysHint':
    'A whole number from {min} to {max}. It applies to every earning not yet paid, from the moment it is saved.',
  'apay.reasonLabel': 'Why is it changing?',
  'apay.reasonHint': 'Kept in the audit trail.',
  'apay.holdSave': 'Save the hold',
  'apay.nPaid':
    'Recorded as paid. The earnings in it are marked paid, and a notice has been sent to the teacher.',
  'apay.nPaidAmount': 'The amount recorded: {amount}',
  'apay.nPaidCount': 'Earnings in it: {count}',
  'apay.nFailed':
    'Recorded that it did not go through. The earnings are still owed, and a notice saying why has been sent to the teacher.',
  'apay.nCancelled':
    'Cancelled. No money had moved, the earnings are still owed, and a notice has been sent to the teacher.',
  'apay.nPolicy': 'Saved. Days an earning waits from now on: {count}',
  'apay.eSignedOut': 'Sign in again first.',
  'apay.eNotStaff':
    'Only finance staff or a platform administrator can do that. Nothing was changed.',
  'apay.eProvider':
    'Write who sent it and the reference it was sent under, each in at least {min} and no more than {max} characters. Without them the payment cannot be checked later.',
  'apay.eReason':
    'Write what happened, in at least {min} and no more than {max} characters. The teacher reads it.',
  'apay.eDays': 'The hold is a whole number of days, from {min} to {max}.',
  'apay.eWhy':
    'Write why the hold is changing, in no more than {max} characters. It is kept in the audit trail.',
  'apay.eGone': 'That request is no longer there. Load the page again.',
  'apay.eNotWaiting':
    'That request is no longer waiting, so nothing was recorded. Load the page again to see where it stands.',
  'apay.eNothing':
    'Nothing is payable on that request any more, so nothing was recorded. Cancel it, or record that it did not go through, and the teacher can ask again.',
  'apay.eRefused': 'That was not recorded. Nothing was changed.',
  'apay.eUnsure':
    'Nobody can say whether that was recorded. Load the page again and look at what it shows before doing it a second time.',
  'apay.toReport': 'Money report',
  'apay.toRefunds': 'Refund requests',
  'tcrs.eyebrow': 'Teaching',
  'tcrs.versions': 'Versions: {count}',
  'tcrs.unread': 'This course could not be read just now. Nothing was changed. Load the page again.',
  'tcrs.versionsUnread':
    'The versions of this course could not be read just now, so nothing of it is shown. Nothing was changed. Load the page again.',
  'tcrs.noVersion': 'This course has no version yet, so it has nowhere to hold content.',
  'tcrs.noDraft': 'There is no draft version. Creating one is how you make changes without touching what learners are already studying.',
  'tcrs.rehearse': 'Rehearse the whole version',
  'tcrs.rehearseNote':
    'Every lesson, the way a learner meets it: what is empty, and what has nothing to play. These are notes and not a gate; submitting is still done on this page.',
  'tcrs.english': 'The import, the quiz drafts and the assessments below are still written in English only.',
  'tcrs.editorUnread':
    'The curriculum and the assessments could not be read just now, so they are not shown. Nothing was changed. Load the page again.',
  'tcrs.beforeTitle': 'Before this can publish',
  'tcrs.beforeUnread': 'What this version needs before it can publish could not be read just now. Load the page again.',
  'tcrs.version': 'Version: {number}',
  'tcrs.saving': 'Saving…',
  'tcrs.audTitle': 'Who this is for',
  'tcrs.audLede':
    'Which shelf the course stands on, and the ages inside it. Every change is recorded against your name, so the answer to “who decided this?” is always a person.',
  'tcrs.audChild': 'Young learners',
  'tcrs.audChildHint': 'Under {max}. Appears behind the young learners’ door.',
  'tcrs.audAdult': 'Adults',
  'tcrs.audAdultHint': '{min} and over. Appears behind the adults’ door.',
  'tcrs.audBoth': 'Both',
  'tcrs.audBothHint': 'Written to be taught to either. Appears behind both doors.',
  'tcrs.audAges': 'Ages',
  'tcrs.audAllAges':
    'Nothing ticked means every age this audience allows, which is what every course meant before this question was asked.',
  'tcrs.audSave': 'Save who it is for',
  'tcrs.lngTitle': 'What language it is taught in',
  'tcrs.lngLede':
    'One language for the whole course. It appears on the course page and in the catalogue filter. It does not translate anything: the course stays in the language you teach it in.',
  'tcrs.lngField': 'Language',
  'tcrs.lngRtl':
    'This script reads right to left. Titles and descriptions are laid out to follow the text itself, so they display the right way round without you changing anything.',
  'tcrs.lngSave': 'Save the language',
  'tcrs.lngUnread': 'The list of languages could not be read just now, so the language cannot be changed here. Load the page again.',
  'tcrs.subTitle': 'Subjects',
  'tcrs.subLede': 'This is how learners find the course. Pick at least one: a course with no subject never appears under any.',
  'tcrs.subGroup': 'Subdivisions',
  'tcrs.subSave': 'Save the subjects',
  'tcrs.subFixed': 'These are fixed, because this version is no longer a draft. Subjects it is filed under: {count}',
  'tcrs.subFixedNone':
    'This version has no subjects and is no longer a draft, so it cannot be filed under any. A new version is how that is put right.',
  'tcrs.subUnread': 'The subjects could not be read just now. Load the page again.',
  'tcrs.certTitle': 'What finishing this means',
  'tcrs.certLede':
    'A certificate is a record that a named learner finished this version of this course. It is issued by staff once, cannot be edited afterwards, and anyone holding its number can check it without signing in.',
  'tcrs.certBox': 'Learners who finish this version earn a certificate',
  'tcrs.certDesign': 'Design it is printed on',
  'tcrs.certDesignHint':
    'A name, kept with the certificate. It says which design was used, so a change of design later does not rewrite certificates already given.',
  'tcrs.certPublished': 'This version is published and frozen. A new version is how you change what a course promises.',
  'tcrs.certInReview': 'This version has been sent for review. What it promises is part of what is being reviewed.',
  'tcrs.certRetired': 'This version is retired. It cannot change what it promises.',
  'tcrs.certSave': 'Save what it promises',
  'tcrs.certUnread': 'What this version promises could not be read just now. Load the page again.',
  'tcrs.rejTitle': 'Rejected versions',
  'tcrs.rejLede':
    'A rejection is not final. If the review missed something, appeal it: someone other than the reviewer who rejected it will decide.',
  'tcrs.rejUnread': 'Whether a version was rejected could not be read just now. Load the page again.',
  'tcrs.rejNoNumber': 'A version with no number recorded',
  'tcrs.rejScope': 'Kind of review: {scope}',
  'tcrs.scopeTechnical': 'Technical',
  'tcrs.scopeScholarly': 'Scholarly',
  'tcrs.rejOn': 'Decided on: {day}',
  'tcrs.rejWhy': 'What the reviewer wrote: {reason}',
  'tcrs.rejAppealed': 'An appeal has been filed and is waiting for a decision.',
  'tcrs.apOpen': 'Appeal this rejection',
  'tcrs.apTitle': 'Appeal the rejection',
  'tcrs.apLede':
    'Say what the review missed. Someone other than the reviewer who rejected it will decide: nobody rules on their own decision.',
  'tcrs.apField': 'What are you appealing?',
  'tcrs.apExample': 'The citation is in the second footnote; the wording matches the Madinah edition',
  'tcrs.apFile': 'File the appeal',
  'tcrs.apCancel': 'Cancel',
  'tcrs.nAudience': 'Saved. This is what learners see when they land on the course.',
  'tcrs.nLanguage': 'Saved. This is what a learner reads before they open the course.',
  'tcrs.nSubjects': 'Saved. Subjects it is filed under: {count}',
  'tcrs.nCertOn': 'Saved. Learners who finish this version can be given a certificate.',
  'tcrs.nCertOff': 'Saved. This version no longer promises a certificate.',
  'tcrs.nSame': 'Nothing changed: it already said this.',
  'tcrs.nAppeal': 'The appeal is filed. Someone other than the reviewer who rejected it will decide.',
  'tcrs.eSignedOut': 'Sign in again first.',
  'tcrs.eNotYours': 'Only the author of this course can do that. Nothing was changed.',
  'tcrs.eGone': 'That is no longer there. Load the page again.',
  'tcrs.eLocked':
    'That version can no longer be changed here, because it is not a draft any more. Nothing was changed. Load the page again to see where it stands.',
  'tcrs.eAudience': 'Choose young learners, adults, or both.',
  'tcrs.eBand': 'One of the ages ticked is not one that audience can have. Untick it, or change who the course is for.',
  'tcrs.eLanguage': 'Choose a language from the list. If the one you chose has gone from it, load the page again.',
  'tcrs.eSubjects': 'Choose at least one subject, or the course can never be found.',
  'tcrs.eNoSubject': 'One of those subjects is no longer in the register. Load the page again and choose from what is there.',
  'tcrs.eDesign': 'Name the design the certificate is printed on, in no more than {max} characters.',
  'tcrs.eHeld': 'Somebody already holds a certificate from this version, so it cannot stop promising one. Nothing was changed.',
  'tcrs.eReason': 'Say what you are appealing, in no more than {max} characters.',
  'tcrs.eNotRejected': 'That decision is not a rejection, so there is nothing to appeal. Load the page again.',
  'tcrs.eAppealed': 'An appeal on this decision is already open.',
  'tcrs.eRefused': 'That was not recorded. Nothing was changed.',
  'tcrs.eUnsure': 'Nobody can say whether that was saved. Load the page again and look at what it shows before you do it a second time.',
  'tcrs.toPublic': 'View the public page',
  'tcrs.toAssignments': 'Assignments',
  'tcrs.toCohorts': 'Cohorts',
  'tcrs.toLive': 'Live classes',
  'tcrs.toReports': 'Reports',
  'tcrs.back': 'Back to my courses',
  // The curriculum on a teacher's course page (`/teach/[courseId]`): the
  // sections, the lessons in them and what a lesson holds, the order of all
  // three, a lesson's transcript and its sources, and the three things that
  // move a version (send it for review, return a rejected one to draft, start
  // a new draft). A refusal is one of the `tcur.e…` sentences and never the
  // database's own. A section's title, a lesson's, a content's name, a
  // transcript and everything about a source are the teacher's words and are
  // not translated. A sentence that ends in a title, a count or a number ends
  // with it in every language; the scheme a link has to begin with
  // (`{scheme}`) is the code's and is in no sentence. What already has a name
  // is not named again here: the kinds of content and of source and the word
  // for a transcript are the lesson page's (`lesson.type…`, `lesson.source…`,
  // `lesson.transcript`), a version's six states are `pcon.v…`, and the media-
  // library label and retry action are `teach.lMedia` and `player.tryAgain`.
  // They are asked for from their own parts, so that one thing is read under
  // one word. The three parts below
  // the curriculum are still English, and `tcrs.english` says so above them.
  'tcur.title': 'Curriculum',
  'tcur.version': 'Version: {number}',
  'tcur.saving': 'Saving…',
  'tcur.newDraft': 'Start a new draft from this version',
  'tcur.newDraftNote':
    'Everything in this version is copied into a new draft, and its prices come with it. Learners already studying stay on the version they are on.',
  'tcur.submit': 'Send for review',
  'tcur.reopen': 'Return to draft',
  'tcur.lockedSubmitted':
    'This version has been sent for review and cannot be changed while it is there. If it is rejected, it can be returned to draft here.',
  'tcur.lockedApproved': 'This version is approved and waiting to be published. It cannot be changed.',
  'tcur.lockedPublished':
    'This version is published and frozen, because changing it would change what learners already have. Changes go into a new draft.',
  'tcur.lockedRetired': 'This version is retired and cannot be changed.',
  'tcur.lockedRejected': 'This version was rejected. Return it to draft to change it and send it again.',
  'tcur.previewsOff':
    'Free previews are switched off on this site just now. A lesson can still be marked as one; nobody is shown it until they are switched on.',
  'tcur.noSections': 'No sections yet.',
  'tcur.noLessons': 'No lessons in this section yet.',
  'tcur.moveUp': 'Move up: {title}',
  'tcur.moveDown': 'Move down: {title}',
  'tcur.freePreview': 'Free preview',
  'tcur.contents': 'Contents: {count}',
  'tcur.noContent': 'No content yet',
  'tcur.see': 'See it as a learner',
  'tcur.edit': 'Edit',
  'tcur.openToAll': 'Open to everyone',
  'tcur.addContent': 'Add content',
  'tcur.cKind': 'Kind of content',
  'tcur.cName': 'Name learners see',
  'tcur.cLink': 'Link to it',
  'tcur.cLinkHint': 'Files cannot be uploaded here yet, so this takes a link. It has to begin with {scheme}.',
  'tcur.cSource': 'Content source',
  'tcur.cExternal': 'External link',
  'tcur.cMediaFile': 'Choose a media file',
  'tcur.cNoMedia': 'No matching playable files are available in your media library.',
  'tcur.cLibraryUnread': 'The media library could not be read. Try again.',
  'tcur.cLibraryLoading': 'Loading the media library…',
  'tcur.cWho': 'Who can open it',

  'tcur.cEnrolled': 'Enrolled learners only',
  'tcur.cPublic': 'Everyone, while free previews are switched on',
  'tcur.cancel': 'Cancel',
  'tcur.lField': 'Title of a new lesson',
  'tcur.lAdd': 'Add the lesson',
  'tcur.sField': 'Title of a new section',
  'tcur.sAdd': 'Add the section',
  'tcur.trAdd': 'Add a transcript',
  'tcur.trHint':
    'Paste text you have checked and have the right to use. Saving it empty removes it. Learners with access to the lesson can read it; somebody looking at a free preview cannot.',
  'tcur.trSave': 'Save the transcript',
  'tcur.srcCount': 'Sources: {count}',
  'tcur.srcLede':
    'Name the edition and the exact place, so that a learner can check it. Once a version is no longer a draft its sources are fixed, and a correction goes into a new draft.',
  'tcur.srcKind': 'Kind of source',
  'tcur.srcName': 'Title of the source',
  'tcur.srcAuthor': 'Author or compiler',
  'tcur.srcEdition': 'Edition or version',
  'tcur.srcPlace': 'Exact place: surah and ayah, hadith number, or page',
  'tcur.srcUsed': 'Where the lesson uses it: paragraph or minute',
  'tcur.srcLink': 'Link to the source, if there is one',
  'tcur.srcNotes': 'Notes on context or translation, if any',
  'tcur.srcAdd': 'Add the source',
  'tcur.srcRemove': 'Remove',
  'tcur.srcSure': 'Remove this draft item?',
  'tcur.removeHint':
    'Only an empty section can be removed. Before removing a lesson, clear its resources, transcript, sources and assessments; learner records also block removal. A resource with citations or saved positions cannot be removed. Its media-library master is kept; nothing else is deleted.',
  'tcur.nSection': 'The section is added.',
  'tcur.nLesson': 'The lesson is added.',
  'tcur.nPreviewOn': 'This lesson is now a free preview.',
  'tcur.nPreviewOff':
    'This lesson is no longer a free preview. Anything in it that was open to everyone is now for enrolled learners only.',
  'tcur.nSame': 'Nothing changed: it already said this.',
  'tcur.nContent': 'The content is added.',
  'tcur.nMoved': 'Moved.',
  'tcur.nSubmitted': 'Sent for review. The version cannot be changed while it is there.',
  'tcur.nReopened': 'The version is a draft again and can be changed.',
  'tcur.nNewDraft': 'A new draft is started. Its number: {number}',
  'tcur.nTranscript': 'The transcript is saved.',
  'tcur.nTranscriptGone': 'The transcript is removed.',
  'tcur.nSource': 'The source is added.',
  'tcur.nSourceGone': 'The source is removed.',
  'tcur.nUpdated': 'Changes saved.',
  'tcur.nRemoved': 'The draft item is removed.',
  'tcur.eSignedOut': 'Sign in again first.',
  'tcur.eNotYours': 'Only the author of this course can do that. Nothing was changed.',
  'tcur.eGone': 'That is no longer there. Load the page again.',
  'tcur.eLocked':
    'This version is not a draft any more, so it cannot be changed. Nothing was changed. Load the page again to see where it stands.',
  'tcur.eMoved': 'This version is no longer where this page shows it. Nothing was changed. Load the page again.',
  'tcur.eTitle': 'Give it a title, in no more than {max} characters.',
  'tcur.eName': 'Give it the name learners will see, in no more than {max} characters.',
  'tcur.eLink': 'Give the link to it. A link has to begin with {scheme}.',
  'tcur.eAsset': 'That media file cannot be attached to this lesson. Nothing was changed.',
  'tcur.eSourceTitle': 'Give the source its title, in no more than {max} characters.',
  'tcur.eSourceLink': 'A link to a source has to begin with {scheme}. Leave it empty if there is none.',
  'tcur.eTranscript': 'A transcript holds no more than {max} characters. Nothing was saved.',
  'tcur.eEdge': 'It is already first or last where it is. Load the page again.',
  'tcur.eEmpty': 'A version needs at least one lesson before it can be sent for review.',
  'tcur.eDraftOpen': 'This course already has a draft or a version in review. Load the page again to see it.',
  'tcur.eRetired': 'This course is retired and cannot be given a new version.',
  'tcur.eDependent': 'Clear this item’s attached content, citations, transcript, assessments or learner records first. Nothing was deleted.',
  'tcur.eRefused': 'That was not recorded. Nothing was changed.',
  'tcur.eUnsure':
    'Nobody can say whether that was saved. Load the page again and look at what it shows before you do it a second time.',
  // A teacher's dated classes for one course (`/teach/[courseId]/cohorts`):
  // making one, opening it, closing it, cancelling it, its places and the
  // day joining closes. The states of a class, its dates, its limit and the
  // words for when joining closes are the learner's own (`course.cohort…`,
  // `cparts.…`), and what the teacher's course page already says is asked
  // for there (`tcrs.…`): this part has no copy of either.
  'tcls.lede':
    'A dated class studies one published version of this course together, from a day you choose. This page shows how many people are in each class and not who they are.',
  'tcls.unread': 'The classes of this course could not be read just now. Nothing was changed. Load the page again.',
  'tcls.countUnread': 'How many people are in it could not be read just now.',
  'tcls.off':
    'Dated classes are switched off on this site now. A class cannot be made or opened for joining, and nobody can join one. A class can still be closed or cancelled, and people already in one can still see it and leave it.',
  'tcls.newTitle': 'Make a class',
  'tcls.newLede': 'A learner, or a guardian for a child, chooses to join a class. You cannot put anybody into one.',
  'tcls.fVersion': 'Published version',
  'tcls.noPublished': 'A class needs a published version, and this course has none yet.',
  'tcls.fName': 'Name of the class',
  'tcls.fAbout': 'A few words about it (optional)',
  'tcls.fStarts': 'Starts',
  'tcls.fEnds': 'Ends',
  'tcls.fEndsHint': 'Left empty, the class has no end date.',
  'tcls.fPlaces': 'Places',
  'tcls.fPlacesHint': 'Left empty, there is no limit.',
  'tcls.fJoinBy': 'Joining closes',
  'tcls.fJoinByHint':
    'Left empty, joining closes when the class starts. It can be moved later, until the class is closed or cancelled.',
  'tcls.clock': 'The times you type here are on the clock of this device.',
  'tcls.create': 'Make the class',
  'tcls.none': 'No classes yet.',
  'tcls.members': 'In the class now: {count}',
  'tcls.left': 'Have left: {count}',
  'tcls.toRoster': 'How the class is getting on',
  'tcls.open': 'Open for joining',
  'tcls.close': 'Close to new joiners',
  'tcls.closeSure':
    'Close this class to new joiners? It goes on for the people in it, and it cannot be opened for joining again.',
  'tcls.cancel': 'Cancel the class',
  'tcls.cancelSure': 'Cancel this class? A cancelled class cannot be opened again.',
  'tcls.keep': 'No, leave it as it is',
  'tcls.sizeSave': 'Change the places',
  'tcls.sizeHint':
    'The places cannot go below the number of people already in the class: nobody is taken out to make a number true. Learners are shown how many places are taken, and a class with none left is shown as full.',
  'tcls.windowSave': 'Move the date',
  'tcls.windowHint':
    'Moving it later lets in somebody who came too late. It cannot be later than the end of the class.',
  'tcls.nMade': 'The class is made and is not open yet. Open it when people may join.',
  'tcls.nOpened': 'The class is open for joining.',
  'tcls.nClosed': 'The class is closed to new joiners.',
  'tcls.nCancelled': 'The class is cancelled.',
  'tcls.nSize': 'The places are changed.',
  'tcls.nWindow': 'The day joining closes is moved.',
  'tcls.eOff':
    'Dated classes are switched off on this site now, so a class cannot be made or opened. Nothing was changed.',
  'tcls.eVersion':
    'A class needs a course that is active and a version of it that is published. Nothing was changed.',
  'tcls.eName': 'Give the class a name, in no more than {max} characters.',
  'tcls.eAbout': 'Keep the words about it to no more than {max} characters.',
  'tcls.eStarts': 'Choose when the class starts, later than now.',
  'tcls.eEnds': 'The class has to end after it starts.',
  'tcls.ePlaces': 'Places are a whole number, one or more. Leave it empty for no limit.',
  'tcls.eTooSmall':
    'There are already more people in this class than that, and the places cannot go below them. Nothing was changed.',
  'tcls.eJoinBy': 'Joining has to close later than now, and no later than the class ends.',
  'tcls.eMoved': 'This class is no longer as this page showed it. Nothing was changed. Load the page again.',
  'tcls.eLate': 'This class was due to start before now, so it cannot be opened. Make a new one.',

  // The page of one class, for the teacher who made it
  // (`/teach/[courseId]/cohorts/[cohortId]`): who is in it and how far each
  // has got. `{date}` is a moment on the reader's clock and `{count}` a
  // number in the reader's digits, each at the end of its sentence;
  // `{status}` is a state of an enrolment in the reader's words
  // (`learn.status…`). The class's own facts, an age band and the line
  // "{done} of {total} lessons" are asked for where they already are
  // (`course.cohort…`, `cparts.class…`, `tcrs.version`, `family.…`,
  // `learn.…`).
  'tros.lede': 'Who is in this class, and how far each of them has got in the version the class studies.',
  'tros.off':
    'This list is switched off on this site now, so nobody in this class is shown here. The dates and the state above belong to the class and do not depend on it.',
  'tros.unread': 'The people in this class could not be read just now. Nothing was changed. Load the page again.',
  'tros.notYours': 'Only the teacher who made this class is shown who is in it.',
  'tros.none':
    'Nobody is in this class yet. A learner joins it themselves, or a guardian joins a child. You cannot put anybody into it.',
  'tros.fewer': 'People in this class who are not shown here: {count}',
  'tros.sIn': 'In the class',
  'tros.sNudge': 'May need a reminder',
  'tros.sAverage': 'Completed on average',
  'tros.pFinished': 'Has finished',
  'tros.pWorking': 'Working through it',
  'tros.pNotStarted': 'Has not started',
  'tros.sheet': 'Download this list as a spreadsheet',
  'tros.sheetNote': 'The same rows as on this page and nothing more. The file is in English.',
  'tros.joined': 'Joined: {date}',
  'tros.pNotEnrolled': 'Not enrolled yet',
  'tros.pStalled': 'Days with no activity: {count}',
  'tros.notInVersion': 'Not enrolled in the version this class studies',
  'tros.noLessons': 'This version has no lessons',
  'tros.open': 'Lessons begun and not finished: {count}',
  'tros.seen': 'Last opened a lesson: {date}',
  'tros.neverSeen': 'No lesson opened yet',
  'tros.enrolment': 'Enrolment: {status}',
  'tros.what':
    'This page shows the names and the lesson progress of the people in this class, in the version the class studies, while they are in it. It does not show the family, the account or the contact details of a learner. Somebody who leaves the class leaves this page with it, and a learner who took the course without a class is not here at all.',
  'tros.copy':
    'A copy that has left the site stays where you put it, so treat the file as you would a paper register. Every copy is recorded against your account, with the date and how many learners it held.',
  'tros.back': 'Back to the classes',

  // A teacher's assignments for one course (`/teach/[courseId]/assignments`):
  // making one, opening it, closing it, cancelling it, whether marked work
  // may be revised, and marking what was handed in. `{count}`, `{date}`,
  // `{points}` and `{code}` each stand at the end of their
  // sentence, a number in the reader's digits and a moment on the reader's
  // clock; `{max}` is a limit of the database's. What a learner's page
  // already says of an assignment (its deadline, its files, a state of the
  // work) is asked for there (`assign.…`), and five refusals and two words
  // from the teacher's course page (`tcrs.…`, `tcls.…`).
  'tasg.lede':
    'Work that a learner hands in and you mark, apart from the quizzes. Each assignment belongs to one published version of this course.',
  'tasg.unread': 'The assignments of this course could not be read just now. Nothing was changed. Load the page again.',
  'tasg.workUnread':
    'The work handed in could not be read just now, so none of it is shown. That does not mean nothing was handed in. Load the page again.',
  'tasg.earlierUnread': 'The earlier versions of this work could not be read just now.',
  'tasg.off':
    'Assignments are switched off on this site now. An assignment cannot be made or opened. One that is open can still be closed or cancelled, and work that was handed in can still be marked.',
  'tasg.newTitle': 'Make an assignment',
  'tasg.editTitle': 'Change this draft',
  'tasg.newLede':
    'It is made as a draft that no learner sees. Open it when it is ready: once it is open, its words, its deadline and its points can no longer be changed.',
  'tasg.noPublished': 'An assignment needs a published version, and this course has none yet.',
  'tasg.fFor': 'Who it is for',
  'tasg.forAll': 'Everyone studying this version at their own pace',
  'tasg.fDueAt': 'Deadline for the whole class (optional)',
  'tasg.fDueDays': 'Days a learner has from the day they enrol (optional)',
  'tasg.fDueHint': 'Left empty, there is no deadline.',
  'tasg.fTitle': 'Title of the assignment',
  'tasg.fInstructions': 'What the learner is asked to do',
  'tasg.fPoints': 'Points it is marked out of (optional)',
  'tasg.fPointsHint': 'Left empty, the work gets written feedback and no score.',
  'tasg.fLate': 'Take work that is handed in after the deadline, and mark it',
  'tasg.fLateHint': 'Unticked, work that comes after the deadline is refused.',
  'tasg.create': 'Make the draft',
  'tasg.saveDraft': 'Save the draft',
  'tasg.stopEditing': 'Stop changing it',
  'tasg.filesNote':
    'A learner can hand in writing and, where file storage is set up, files. Files are not currently scanned for malware.',
  'tasg.none': 'No assignments yet.',
  'tasg.stDraft': 'Draft, not open yet',
  'tasg.stOpen': 'Open to learners',
  'tasg.stClosed': 'Closed to new work',
  'tasg.stCancelled': 'Assignment cancelled',
  'tasg.dueDays': 'Days from enrolling to the deadline: {count}',
  'tasg.lateRefused': 'Late work refused',
  'tasg.revOnce': 'Marked once, with no revising',
  'tasg.revNoLimit': 'Revising allowed, with no limit',
  'tasg.revLimit': 'Versions a learner may hand in: {count}',
  'tasg.edit': 'Change the draft',
  'tasg.editShut':
    'This draft is for a class that is not open, or dated classes are switched off, so it cannot be changed or opened. It can be cancelled.',
  'tasg.open': 'Open it to learners',
  'tasg.close': 'Stop taking work',
  'tasg.closeSure':
    'Stop taking work for this assignment? Nothing more can be handed in, and it cannot be opened again. Work already handed in can still be marked.',
  'tasg.cancel': 'Cancel the assignment',
  'tasg.cancelSure': 'Cancel this assignment? A cancelled assignment cannot be opened again.',
  'tasg.revTitle': 'Revising after a mark',
  'tasg.revAllow': 'Let a learner revise the work after you mark it',
  'tasg.revCount': 'Versions allowed, counting the first',
  'tasg.revCountHint': 'Left empty, a learner may revise as often as they like.',
  'tasg.revSave': 'Save the rule for revising',
  'tasg.revHint':
    'Revising reopens the work as a draft and keeps the version you marked. After the deadline a learner can revise only if late work is taken.',
  'tasg.workTitle': 'Work from learners',
  'tasg.workNone': 'No learner has begun this work yet.',
  'tasg.work': 'Piece of work: {code}',
  'tasg.handedIn': 'Handed in: {date}',
  'tasg.unscanned': 'These files have not been scanned for malware. Take care when you open one.',
  'tasg.fileClear': 'A review of this file is recorded',
  'tasg.fileClearOn': 'A review of this file was recorded: {date}',
  'tasg.fileConcern': 'A concern about this file was noted',
  'tasg.fileConcernOn': 'A concern about this file was noted: {date}',
  'tasg.fileNoReview': 'No review of this file is recorded',
  'tasg.fScore': 'Score, out of {points}',
  'tasg.fFeedback': 'Feedback, for this learner and not for the class',
  'tasg.mark': 'Mark it and send it back',
  'tasg.markHint':
    'Once it is sent back you cannot change the mark. If revising is allowed, the learner can hand in a new version for you to mark.',
  'tasg.drafting': 'The learner has not handed this in yet.',
  'tasg.nMade': 'The draft is made. No learner sees it until you open it.',
  'tasg.nEdited': 'The draft is saved.',
  'tasg.nOpened': 'The assignment is open to learners.',
  'tasg.nClosed': 'The assignment takes no more work.',
  'tasg.nCancelled': 'The assignment is cancelled.',
  'tasg.nPolicy': 'The rule for revising is saved.',
  'tasg.nMarked': 'The mark is recorded and the work is back with the learner.',
  'tasg.eOff':
    'Assignments are switched off on this site now, so one cannot be made or opened. Nothing was changed.',
  'tasg.eClassesOff':
    'Dated classes are switched off on this site now, so an assignment for a class cannot be made, changed or opened. Nothing was changed.',
  'tasg.eVersion':
    'An assignment needs a course that is active and a version of it that is published. Nothing was changed.',
  'tasg.eClassShut': 'That class is not open, and an assignment for a class needs an open one. Nothing was changed.',
  'tasg.eTitle': 'Give the assignment a title, in no more than {max} characters.',
  'tasg.eInstructions': 'Keep what the learner is asked to do to no more than {max} characters.',
  'tasg.eDays': 'Days are a whole number, one or more. Leave it empty for no deadline.',
  'tasg.eDueRange': 'The deadline has to fall between the start of the class and its end. Nothing was changed.',
  'tasg.ePastDue':
    'The deadline of this assignment has passed and late work is refused, so it cannot be opened. Nothing was changed.',
  'tasg.ePoints': 'Points are a number greater than zero. Leave it empty for feedback with no score.',
  'tasg.eMoved': 'This assignment is no longer as this page showed it. Nothing was changed. Load the page again.',
  'tasg.eLimit': 'Versions allowed are a whole number, one or more. Leave it empty for no limit.',
  'tasg.eNotWaiting': 'This work is not waiting for a mark any more. Nothing was changed. Load the page again.',
  'tasg.eScore': 'The score is a number from zero up to the points the work is marked out of.',
  'tasg.eEmptyMark': 'Give a score or write feedback before you send it back.',
  'tasg.eFeedback': 'Keep the feedback to no more than {max} characters.',
  'tasg.eInactive': 'Your account is not active, so you cannot mark work. Nothing was changed.',

  // The teacher's live classes for one course (`/teach/[courseId]/live`):
  // scheduling in a named zone, checking who a cancellation will tell, and
  // adding or withdrawing a teacher-only recording. Keep each count beside
  // the thing it counts. `{scheme}` is inserted as an isolated address prefix,
  // never typed into a sentence in Latin letters.
  'tliv.lede': 'Schedule a live class for learners enrolled in this course. A room host must be configured before learners can enter. Learners are never recorded. After class, you may add a recording of yourself.',
  'tliv.unread': 'The live classes for this course could not be read just now. Nothing was changed. Load the page again.',
  'tliv.recordingsUnread': 'Which classes have a recording could not be read just now. Recording actions are hidden. Load the page again to check.',
  'tliv.settingsUnread': 'Room setup could not be checked just now. Scheduling is still available; learners may not be able to enter until the settings are checked.',
  'tliv.setupNote': 'Learners cannot enter until live classes are switched on and a room host is configured.',
  'tliv.scheduleTitle': 'Schedule a live class',
  'tliv.fDate': 'Date',
  'tliv.fTime': 'Starts at',
  'tliv.fLength': 'How long, in minutes',
  'tliv.fZone': 'Time zone for the time above',
  'tliv.fDescription': 'What will be covered? Optional; learners can read this.',
  'tliv.clock': 'Enter the date and time as they read on this zone clock. A time skipped or repeated when daylight-saving clocks change cannot be scheduled.',
  'tliv.roomNote': 'The room opens 15 minutes before the start and closes 30 minutes after the end. Only people entitled to the course can enter. Learners are never recorded.',
  'tliv.scheduleButton': 'Schedule this class',
  'tliv.scheduling': 'Scheduling…',
  'tliv.nScheduled': 'The class is scheduled.',
  'tliv.zoneUnread': 'Your saved time zone could not be read or recognised. UTC is filled in; check it before scheduling.',
  'tliv.noneUpcoming': 'Nothing scheduled.',
  'tliv.statusScheduled': 'Scheduled',
  'tliv.statusLive': 'In progress now',
  'tliv.statusEnded': 'This class has ended',
  'tliv.statusCancelled': 'Cancelled class',
  'tliv.cancelWarn': 'Cancelling cannot be undone. First check how many people would be messaged, then give the reason learners will read.',
  'tliv.audienceLoading': 'Checking who would be told…',
  'tliv.audienceUnread': 'Who would be told could not be read. Nothing was changed. Close this form and try again later.',
  'tliv.audienceStats': 'Enrolled learners: {learners}. Separate people who would be messaged: {people}.',
  'tliv.audienceLimit': 'The message limit is {cap} people. {willTell} of {people} people will be messaged; the rest will not.',
  'tliv.cancelReason': 'Why is the class cancelled? People expecting it will see this.',
  'tliv.cancelling': 'Cancelling…',
  'tliv.cannotCancel': 'This class has ended or has already been cancelled, so it cannot be cancelled now.',
  'tliv.cancelReceipt': 'Messages sent: {notified}; people expected: {people}.',
  'tliv.cancelLimit': 'The {cap}-person message limit was reached. People beyond it were not messaged.',
  'tliv.addRecording': 'Add a recording',
  'tliv.replaceRecording': 'Replace the recording',
  'tliv.removeRecording': 'Remove the recording',
  'tliv.recordingWhere': 'Recording address',
  'tliv.recordingHelp': 'Use a {scheme} address. The platform controls who receives this link, but the recording host may let anyone with a copied address watch it.',
  'tliv.recordingAnnounce': 'Tell the class the recording is ready. This notice is sent at most once per class.',
  'tliv.attachRecording': 'Attach this recording',
  'tliv.removeWarning': 'Taking down the link stops watching through the class page. The class remains, and the record that a recording existed is kept.',
  'tliv.removeReason': 'Why is this recording being removed? The reason stays with the class record.',
  'tliv.removeIt': 'Remove the recording',
  'tliv.recordingRemoved': 'Recording removed. The class remains, and the record that one existed is kept.',
  'tliv.recordingAttached': 'Recording attached.',
  'tliv.recordingReplaced': 'Recording replaced.',
  'tliv.recordingQuiet': 'No message was sent. People entitled to the course can find the recording on the class page.',
  'tliv.eClock': 'Enter a real date and time in the selected time zone.',
  'tliv.eLength': 'Choose a class length from one to {max} minutes.',
  'tliv.eZone': 'That time zone is not recognised. Check its spelling or enter another zone name.',
  'tliv.eReason': 'Give a reason between {min} and {max} characters.',
  'tliv.eCancelled': 'A cancelled class cannot have a recording attached.',
  'tliv.eNotFinished': 'A recording can be attached only after the class has ended.',
  'tliv.eUrl': 'Enter an address that starts with {scheme} and is no longer than {max} characters.',
  'tliv.eNoRecording': 'There is no recording on that class to remove.',
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
