import type React from "react";
import { useState, useRef, useEffect } from "react";
import ImageStudio from "./ImageStudio";
import { get, set } from "idb-keyval";
import {
  Play,
  Square,
  Loader2,
  Volume2,
  Download,
  Globe,
  FastForward,
  Activity,
  Users,
  Wand2,
  Scissors,
  Info,
  Image as ImageIcon,
  History,
  Clock,
  RefreshCw,
  Link2,
  Check,
  Upload,
  Mic,
  Filter,
  AlertCircle,
  Trash2,
  RotateCcw,
  Sparkles,
} from "lucide-react";

type Voice = "Kore" | "Aoede" | "Puck" | "Charon" | "Fenrir" | "Leto";
type LanguageId =
  | "english"
  | "urdu"
  | "arabic"
  | "saraiki"
  | "pashto"
  | "punjabi"
  | "sindhi"
  | "balochi"
  | "hindi"
  | "turkish"
  | "indonesian"
  | "chinese"
  | "spanish"
  | "french"
  | "german"
  | "japanese"
  | "korean"
  | "russian"
  | "portuguese"
  | "italian";
type VisualizerStyle = "bars" | "wave" | "circle";
type AppLanguage = "en" | "ar" | "ur";
type WorkbenchTab = "trim" | "echo" | "noise" | "vocal";

const VOICES: Voice[] = ["Kore", "Aoede", "Puck", "Charon", "Fenrir", "Leto"];

const TRANSLATIONS: Record<string, Record<string, string>> = {
  ar: {
    "AuraVoice Studio": "أورا فويس ستوديو",
    "Audio Studio": "استوديو الصوت",
    "Image Studio": "استوديو الصور",
    "Create or edit images with AI": "أنشئ الصور أو عدّلها بالذكاء الاصطناعي",
    "Create New": "إنشاء جديد",
    "Edit Existing": "تعديل صورة",
    "Aspect Ratio": "نسبة العرض إلى الارتفاع",
    "Upload an image to start editing": "ارفع صورة لبدء التعديل",
    "Choose Image": "اختر صورة",
    "Clear Image": "مسح الصورة",
    "Describe the image you want to create...": "صف الصورة التي تريد إنشاءها...",
    "Describe how you want to edit this image...": "صف كيف تريد تعديل هذه الصورة...",
    "Generate Image": "إنشاء صورة",
    "Edit Image": "تعديل الصورة",
    "Generating...": "جاري الإنشاء...",
    "Editing...": "جاري التعديل...",
    "Generated Image": "الصورة المُنشأة",
    "Download": "تنزيل",
    "Undo": "تراجع",
    "Redo": "إعادة",
    "AI-powered podcast & speech generation": "إنتاج بودكاست وكلام بالذكاء الاصطناعي",
    "Speaker Configuration": "إعدادات المتحدث",
    "Select and configure your AI voices": "اختر وقم بإعداد أصوات الذكاء الاصطناعي",
    "Mode": "الوضع",
    "Monologue": "مونولوج",
    "Conversation": "محادثة",
    "Primary Voice": "الصوت الأساسي",
    "Speaker 1": "المتحدث الأول",
    "Speaker 2": "المتحدث الثاني",
    "Language": "اللغة",
    "Effects": "المؤثرات",
    "Apply post-processing effects": "تطبيق مؤثرات ما بعد المعالجة",
    "None": "بلا",
    "Radio": "راديو",
    "Cave Echo": "صدى الكهف",
    "Alien": "فضائي",
    "Monster": "وحش",
    "Robot": "روبوت",
    "Chipmunk": "سنجاب",
    "Little Girl": "فتاة صغيرة",
    "Little Boy": "فتى صغير",
    "Young Male": "شاب",
    "Young Female": "شابة",
    "Old Man": "رجل عجوز",
    "Teenager Boy": "مراهق",
    "Teenager Girl": "مراهقة",
    "Script Generation": "تأليف النص بالذكاء الاصطناعي",
    "Let AI write your script": "دع الذكاء الاصطناعي يكتب النص لك",
    "Enter a topic for the script...": "أدخل موضوع النص...",
    "Generate Script": "تأليف النص",
    "Generating Script...": "جاري تأليف النص...",
    "Load a preset...": "تحميل قالب...",
    "Podcast Intro": "مقدمة بودكاست",
    "Interview": "مقابلة",
    "Storytelling": "سرد قصصي",
    "Clear Text": "مسح النص",
    "Convert your text to speech": "حوّل النص إلى كلام",
    "Enter text to convert to speech...": "أدخل النص لتحويله إلى كلام...",
    "Generate Audio": "إنشاء الصوت",
    "Generating Audio...": "جاري إنشاء الصوت...",
    "Trim Audio": "قص الصوت",
    "Total Duration: ": "المدة الإجمالية: ",
    "Start: ": "البداية: ",
    "End: ": "النهاية: ",
    "Selected: ": "المحدد: ",
    "Duration": "المدة",
    "Sample Rate": "معدل العينة",
    "Channels": "القنوات",
    "Mono": "أحادي (Mono)",
    "Export Format": "صيغة التصدير",
    "Export Audio": "تصدير الصوت",
    "Converting...": "جاري التحويل...",
    "Recent Generation": "الإنشاءات الحديثة",
    "Your recent generations will appear here.": "ستظهر إنشاءاتك الحديثة هنا.",
    "Custom Text": "نص مخصص",
    "Uploaded Audio": "ملف صوتي مرفوع",
    "Recorded Audio": "تسجيل صوتي",
    "App Language": "لغة التطبيق",
    "English": "الإنجليزية",
    "Arabic": "العربية",
    "Urdu": "الأردية",
    "Voice Type": "نوع الصوت",
    "Speed": "السرعة",
    "Volume": "مستوى الصوت",
    "Preview": "معاينة",
    "Stop": "إيقاف",
    "Audio Metadata": "معلومات الصوت",
    "Visual Style": "النمط البصري",
    "Bars": "أعمدة",
    "Wave": "موجة",
    "Circular Pulse": "نبض دائري",
    "Child": "طفل",
    "Note: Format your text with speaker names preceding their dialogue": "ملاحظة: قم بتنسيق النص بحيث يسبق اسم المتحدث الحوار الخاص به",
    "Hello!": "مرحباً!",
    "Hi there!": "أهلاً!",
    "Name (e.g. Interviewer)": "الاسم (مثل: المحاور)",
    "Name (e.g. Guest)": "الاسم (مثل: الضيف)",
    "What should they talk about? (e.g. The future of AI)": "عمّ يجب أن يتحدثوا؟",
    "Copy Shareable Link": "نسخ رابط المشاركة",
    "Link Copied!": "تم نسخ الرابط!",
    "Restore Settings": "استعادة الإعدادات",
    "Play Audio": "تشغيل الصوت",
    "Download Audio": "تنزيل الصوت",
    "Delete": "حذف",
    "Clear All": "مسح الكل",
    "Upload Audio": "رفع ملف صوتي",
    "WAV, MP3, AAC, M4A, OGG up to 50MB": "WAV, MP3, AAC, M4A, OGG حتى 50 ميجابايت",
    "Choose Audio File": "اختر ملفاً صوتياً",
    "Record Audio": "تسجيل صوتي",
    "Recording...": "جاري التسجيل...",
    "Use your microphone to record a custom voice clip": "استخدم الميكروفون لتسجيل مقطع صوتي مخصص",
    "Stop Recording": "إيقاف التسجيل",
    "Echo Delay": "تأخير الصدى",
    "Echo Feedback": "تكرار الصدى",
    "Apply Custom Echo": "تطبيق الصدى المخصص",
    "Custom Echo Studio": "استوديو الصدى",
    "Noise Removal Studio": "إزالة الضوضاء",
    "Noise Reduction Preset": "إعداد تقليل الضوضاء",
    "Light (Low Noise)": "خفيف (ضوضاء منخفضة)",
    "Moderate": "متوسط",
    "Aggressive (Heavy Noise)": "قوي (ضوضاء شديدة)",
    "Noise Threshold": "عتبة الضوضاء",
    "Apply Noise Removal": "تطبيق إزالة الضوضاء",
    "Removing Noise...": "جاري إزالة الضوضاء...",
    "Input Mode": "مصدر الصوت",
    "Upload": "رفع ملف",
    "Record": "تسجيل",
    "Text to Speech": "النص إلى كلام",
    "Volume Booster Studio": "تعزيز الصوت",
    "Gain Multiplier": "مضاعف الصوت",
    "Apply Volume Boost": "تطبيق تعزيز الصوت",
    "Boosting Volume...": "جاري تعزيز الصوت...",
    "Vocal Processing Studio": "معالجة الصوت",
    "Vocal Mode": "وضع الصوت",
    "Keep Vocals": "الاحتفاظ بالصوت",
    "Remove Vocals": "إزالة الصوت",
    "Apply Vocal Effect": "تطبيق المعالجة",
    "Processing Vocals...": "جاري المعالجة...",
    "Retry": "إعادة المحاولة",
    "Reset Original": "استعادة الأصل",
    "Trim": "قص",
    "Echo": "صدى",
    "Noise": "ضوضاء",
    "Vocal & Gain": "الصوت والجهارة",
    "Post-Processing Workbench": "أدوات تعديل الصوت",
    "characters": "حرف",
    "Applying effect...": "جاري تطبيق التأثير...",
    "Microphone access denied or unavailable.": "تم رفض الوصول إلى الميكروفون أو أنه غير متوفر.",
    "Failed to decode audio file.": "تعذر فك تشفير الملف الصوتي.",
    "Recorded audio was empty. Please speak longer and try again.": "التسجيل فارغ. يرجى التحدث لفترة أطول والمحاولة مرة أخرى.",
  },
  ur: {
    "AuraVoice Studio": "آورا وائس اسٹوڈیو",
    "Audio Studio": "آڈیو اسٹوڈیو",
    "Image Studio": "امیج اسٹوڈیو",
    "Create or edit images with AI": "AI کے ساتھ تصاویر بنائیں یا ایڈٹ کریں",
    "Create New": "نئی تصویر",
    "Edit Existing": "موجودہ ایڈٹ کریں",
    "Aspect Ratio": "تناسب (Aspect Ratio)",
    "Upload an image to start editing": "ایڈیٹنگ شروع کرنے کے لیے تصویر اپ لوڈ کریں",
    "Choose Image": "تصویر منتخب کریں",
    "Clear Image": "تصویر صاف کریں",
    "Describe the image you want to create...": "جو تصویر آپ بنانا چاہتے ہیں اس کی تفصیل لکھیں...",
    "Describe how you want to edit this image...": "بتائیں کہ آپ اس تصویر میں کیا تبدیلی چاہتے ہیں...",
    "Generate Image": "تصویر بنائیں",
    "Edit Image": "تصویر ایڈٹ کریں",
    "Generating...": "تیار ہو رہی ہے...",
    "Editing...": "تبدیلی ہو رہی ہے...",
    "Generated Image": "تیار کردہ تصویر",
    "Download": "ڈاؤن لوڈ",
    "Undo": "انڈو",
    "Redo": "ریڈو",
    "AI-powered podcast & speech generation": "AI سے چلنے والا پوڈ کاسٹ اور اسپیچ جنریشن",
    "Speaker Configuration": "مقرر کی ترتیبات",
    "Select and configure your AI voices": "اپنی AI آوازیں منتخب اور سیٹ کریں",
    "Mode": "موڈ",
    "Monologue": "اکیلے بات چیت",
    "Conversation": "گفتگو",
    "Primary Voice": "بنیادی آواز",
    "Speaker 1": "پہلا مقرر",
    "Speaker 2": "دوسرا مقرر",
    "Language": "زبان",
    "Effects": "اثرات",
    "Apply post-processing effects": "آواز پر اثرات لاگو کریں",
    "None": "کوئی نہیں",
    "Radio": "ریڈیو",
    "Cave Echo": "غار کی گونج",
    "Alien": "خلائی مخلوق",
    "Monster": "عفریت",
    "Robot": "روبوٹ",
    "Chipmunk": "چپمنک",
    "Little Girl": "چھوٹی بچی",
    "Little Boy": "چھوٹا لڑکا",
    "Young Male": "نوجوان آدمی",
    "Young Female": "نوجوان عورت",
    "Old Man": "بوڑھا آدمی",
    "Teenager Boy": "نوعمر لڑکا",
    "Teenager Girl": "نوعمر لڑکی",
    "Script Generation": "AI اسکرپٹ رائٹر",
    "Let AI write your script": "AI سے اپنا اسکرپٹ لکھوائیں",
    "Enter a topic for the script...": "اسکرپٹ کا موضوع درج کریں...",
    "Generate Script": "اسکرپٹ بنائیں",
    "Generating Script...": "اسکرپٹ بن رہا ہے...",
    "Load a preset...": "پری سیٹ لوڈ کریں...",
    "Podcast Intro": "پاڈکاسٹ کا تعارف",
    "Interview": "انٹرویو",
    "Storytelling": "کہانی سنانا",
    "Clear Text": "متن صاف کریں",
    "Convert your text to speech": "اپنے متن کو آواز میں تبدیل کریں",
    "Enter text to convert to speech...": "آواز میں تبدیل کرنے کے لیے متن درج کریں...",
    "Generate Audio": "آڈیو بنائیں",
    "Generating Audio...": "آڈیو بن رہی ہے...",
    "Trim Audio": "آڈیو کاٹیں",
    "Total Duration: ": "کل دورانیہ: ",
    "Start: ": "آغاز: ",
    "End: ": "اختتام: ",
    "Selected: ": "منتخب حصہ: ",
    "Duration": "دورانیہ",
    "Sample Rate": "سیمپل ریٹ",
    "Channels": "چینلز",
    "Mono": "مونو (1 چینل)",
    "Export Format": "ایکسپورٹ فارمیٹ",
    "Export Audio": "آڈیو ڈاؤن لوڈ کریں",
    "Converting...": "تبدیل ہو رہا ہے...",
    "Recent Generation": "حالیہ جنریشن",
    "Your recent generations will appear here.": "آپ کی حالیہ آڈیو یہاں ظاہر ہوگی۔",
    "Custom Text": "حسب ضرورت متن",
    "Uploaded Audio": "اپ لوڈ کردہ آڈیو",
    "Recorded Audio": "ریکارڈ شدہ آڈیو",
    "App Language": "ایپ کی زبان",
    "English": "انگریزی",
    "Arabic": "عربی",
    "Urdu": "اردو",
    "Voice Type": "آواز کی قسم",
    "Speed": "رفتار",
    "Volume": "والیوم",
    "Preview": "سنیں",
    "Stop": "روکیں",
    "Audio Metadata": "آڈیو کی تفصیلات",
    "Visual Style": "بصری انداز",
    "Bars": "بارز",
    "Wave": "لہر",
    "Circular Pulse": "دائرہ",
    "Child": "بچہ",
    "Note: Format your text with speaker names preceding their dialogue": "نوٹ: متن کو اس طرح فارمیٹ کریں کہ ہر مکالمے سے پہلے مقرر کا نام ہو",
    "Hello!": "ہیلو!",
    "Hi there!": "ہیلو وہاں!",
    "Name (e.g. Interviewer)": "نام (جیسے انٹرویو لینے والا)",
    "Name (e.g. Guest)": "نام (جیسے مہمان)",
    "What should they talk about? (e.g. The future of AI)": "انہیں کس بارے میں بات کرنی چاہیے؟",
    "Copy Shareable Link": "شیئر لنک کاپی کریں",
    "Link Copied!": "لنک کاپی ہو گیا!",
    "Restore Settings": "ترتیبات بحال کریں",
    "Play Audio": "آڈیو چلائیں",
    "Download Audio": "آڈیو ڈاؤن لوڈ کریں",
    "Delete": "حذف کریں",
    "Clear All": "سب صاف کریں",
    "Upload Audio": "آڈیو اپ لوڈ کریں",
    "WAV, MP3, AAC, M4A, OGG up to 50MB": "WAV, MP3, AAC, M4A, OGG (50MB تک)",
    "Choose Audio File": "آڈیو فائل منتخب کریں",
    "Record Audio": "آڈیو ریکارڈ کریں",
    "Recording...": "ریکارڈنگ ہو رہی ہے...",
    "Use your microphone to record a custom voice clip": "اپنے مائیکروفون سے آواز ریکارڈ کریں",
    "Stop Recording": "ریکارڈنگ روکیں",
    "Echo Delay": "ایکو تاخیر",
    "Echo Feedback": "ایکو فیڈ بیک",
    "Apply Custom Echo": "ایکو لاگو کریں",
    "Custom Echo Studio": "ایکو اسٹوڈیو",
    "Noise Removal Studio": "شور ہٹانے کا اسٹوڈیو",
    "Noise Reduction Preset": "شور کم کرنے کا پیش سیٹ",
    "Light (Low Noise)": "ہلکا (کم شور)",
    "Moderate": "درمیانہ",
    "Aggressive (Heavy Noise)": "جارحانہ (زیادہ شور)",
    "Noise Threshold": "شور کی حد",
    "Apply Noise Removal": "شور ہٹائیں",
    "Removing Noise...": "شور ہٹایا جا رہا ہے...",
    "Input Mode": "ان پٹ موڈ",
    "Upload": "اپ لوڈ",
    "Record": "ریکارڈ",
    "Text to Speech": "ٹیکسٹ سے آڈیو",
    "Volume Booster Studio": "والیوم بوسٹر",
    "Gain Multiplier": "والیوم ملٹیپلائر",
    "Apply Volume Boost": "آواز بڑھائیں",
    "Boosting Volume...": "آواز بڑھائی جا رہی ہے...",
    "Vocal Processing Studio": "آواز کی پروسیسنگ",
    "Vocal Mode": "آواز کا موڈ",
    "Keep Vocals": "آواز رکھیں",
    "Remove Vocals": "آواز ہٹائیں",
    "Apply Vocal Effect": "اثر لاگو کریں",
    "Processing Vocals...": "پروسیسنگ ہو رہی ہے...",
    "Retry": "دوبارہ کوشش کریں",
    "Reset Original": "اصل بحال کریں",
    "Trim": "کاٹیں",
    "Echo": "ایکو",
    "Noise": "شور ہٹائیں",
    "Vocal & Gain": "آواز اور والیوم",
    "Post-Processing Workbench": "آڈیو ایڈیٹنگ ورک بینچ",
    "characters": "حروف",
    "Applying effect...": "اثر لاگو ہو رہا ہے...",
    "Microphone access denied or unavailable.": "مائیکروفون تک رسائی مسترد کر دی گئی یا دستیاب نہیں ہے۔",
    "Failed to decode audio file.": "آڈیو فائل کو ڈی کوڈ کرنے میں ناکامی۔",
    "Recorded audio was empty. Please speak longer and try again.": "ریکارڈنگ خالی تھی۔ براہ کرم تھوڑی دیر زیادہ بول کر دوبارہ کوشش کریں۔",
  },
};

type HistoryItem = {
  id: string;
  timestamp: number;
  text: string;
  topic?: string;
  voice: Voice | string;
  isMultiSpeaker: boolean;
  speaker1Voice?: Voice | string;
  speaker2Voice?: Voice | string;
  speaker1Name?: string;
  speaker2Name?: string;
  language?: LanguageId;
  audioData: string;
  originalAudioData: string;
  duration: number;
};

const LANGUAGES: Array<{
  id: LanguageId;
  name: string;
  nativeName?: string;
  sampleText: string;
  multiSampleText: string;
}> = [
  {
    id: "english",
    name: "English",
    sampleText:
      "Do you smile at work, smash your goals, but feel completely empty inside? This is called High-Functioning Depression, and it quietly breaks a person from within. Sign 1: Constant brain fatigue even after 8 hours of full sleep. Sign 2: Intense irritability and anger instead of sadness over minor things. Sign 3: Feeling zero joy in activities you used to love. If you resonate with these, remember you are not alone. Seeking help is a strength, not a weakness.",
    multiSampleText:
      "Interviewer: Welcome to the show! How are you doing today?\nGuest: Thank you! I'm doing great. It's nice to be here.\nInterviewer: That's wonderful to hear.",
  },
  {
    id: "urdu",
    name: "Urdu",
    nativeName: "اردو",
    sampleText:
      "کیا آپ کام پر مسکراتے ہیں، اپنے اہداف حاصل کرتے ہیں، لیکن اندر سے بالکل خالی محسوس کرتے ہیں؟ اسے ہائی فنکشننگ ڈپریشن کہا جاتا ہے، اور یہ خاموشی سے انسان کو اندر سے توڑ دیتا ہے۔ پہلی علامت: آٹھ گھنٹے کی نیند کے بعد بھی مسلسل ذہنی تھکاوٹ۔ دوسری علامت: چھوٹی باتوں پر اداسی کے بجائے شدید چڑچڑاپن اور غصہ۔",
    multiSampleText:
      "Interviewer: شو میں خوش آمدید! آپ آج کیسے ہیں؟\nGuest: آپ کا شکریہ! میں بہت اچھا ہوں۔ یہاں آکر اچھا لگا۔\nInterviewer: یہ سن کر بہت خوشی ہوئی۔",
  },
  {
    id: "arabic",
    name: "Arabic",
    nativeName: "العربية",
    sampleText:
      "هل تبتسم في العمل، وتحقق أهدافك، ولكنك تشعر بفراغ تام من الداخل؟ يسمى هذا بالاكتئاب عالي الأداء، وهو يحطم الشخص بهدوء من الداخل. العلامة الأولى: الإرهاق الذهني المستمر حتى بعد 8 ساعات من النوم. العلامة الثانية: التهيج الشديد والغضب بدلًا من الحزن على أشياء بسيطة.",
    multiSampleText:
      "Interviewer: أهلاً بك في البرنامج! كيف حالك اليوم؟\nGuest: شكراً لك! أنا بخير. من الجميل أن أكون هنا.\nInterviewer: هذا رائع لسماعه.",
  },
  {
    id: "saraiki",
    name: "Saraiki",
    nativeName: "سرائیکی",
    sampleText:
      "کیا تساں کم تے کھلدے او، اپݨے ٹارگٹ پورے کریندے او، پر اندروں بالکل خالی محسوس کریندے او؟ اینکوں ہائی فنکشننگ ڈپریشن آکھیا ویندے، تے اے خاموشی نال بندے کوں اندروں تروڑ ݙیندے۔ پہلی نشانی: اٹھ گھنٹے دی نندر دے بعد وی ہر ویلے دی دماغی تھکاوٹ۔ ݙوجھی نشانی: نکی نکی ڳالھ تے اداسی دی بجائے سخت کاوڑ تے چڑچڑا پن۔",
    multiSampleText:
      "Interviewer: شو وچ خوش آمدید! تساں اج کیویں او؟\nGuest: تہاݙا شکریہ! میں بہوں چنگا آں۔ اتھاں آ تے چنگا لگا۔\nInterviewer: اے سݨ تے بہوں خوشی تھئی۔",
  },
  {
    id: "pashto",
    name: "Pashto",
    nativeName: "پښتو",
    sampleText:
      "ایا تاسو په کار کې مسکا کوئ، خپل اهداف ترلاسه کوئ، مګر د دننه څخه په بشپړ ډول خالي احساس کوئ؟ دا د لوړ فعالیت خپګان بلل کیږي، او دا په خاموشۍ سره یو سړی له دننه څخه ماتوي.",
    multiSampleText:
      "Interviewer: خپرونې ته ښه راغلاست! نن څنګه یاست؟\nGuest: مننه! زه ډیر ښه یم. دلته په راتلو خوښ یم.\nInterviewer: دا په اوریدو ډیر خوښ شوم.",
  },
  {
    id: "punjabi",
    name: "Punjabi",
    nativeName: "پنجابی / ਪੰਜਾਬੀ",
    sampleText:
      "کیہ تسیں کم تے مسکراندے او، اپنے ٹیچے پورے کردے او، پر اندروں بالکل خالی محسوس کردے او؟ ایس نوں ہائی فنکشننگ ڈپریشن آکھیا جاندا اے، تے اے خاموشی نال بندے نوں اندروں توڑ دیندا اے۔",
    multiSampleText:
      "Interviewer: شو وچ جی آیاں نوں! تسیں اج کویں او؟\nGuest: تہاڈا شکریہ! میں بہت ودھیا آں۔ ایتھے آ کے چنگا لگا۔\nInterviewer: اے سن کے بہت خوشی ہوئی۔",
  },
  {
    id: "sindhi",
    name: "Sindhi",
    nativeName: "سنڌي",
    sampleText:
      "ڇا توهان ڪم تي مسڪرائيندا آهيو، پنهنجا حدف پورا ڪندا آهيو، پر اندران بلڪل خالي محسوس ڪندا آهيو؟ ان کي هاءِ فنڪشننگ ڊپريشن چئبو آهي، ۽ اهو خاموشيءَ سان انسان کي اندران ٽوڙي ڇڏيندو آهي.",
    multiSampleText:
      "Interviewer: شو ۾ ڀليڪار! توهان اڄ ڪيئن آهيو؟\nGuest: توهان جي مهرباني! مان تمام سٺو آهيان. هتي اچي سٺو لڳو.\nInterviewer: اهو ٻڌي تمام گهڻي خوشي ٿي.",
  },
  {
    id: "balochi",
    name: "Balochi",
    nativeName: "بلوچی",
    sampleText:
      "پرچا تو کارے سرا کندگءَ ئے، وتی منزل ءَ رسگءَ ئے، بلے وتی تہا هچ محسوس نہ کنگءَ ئے؟ ایشی را ہائی فنکشننگ ڈپریشن گشنت، و اے خاموشی ءَ انساں را تہا چہ پروشیت۔",
    multiSampleText:
      "Interviewer: شو ءَ وش آتکے! تو مرچی چتور ئے؟\nGuest: منتوار! من باز جوڑ آں. ادا آتکگ و خوش آں.\nInterviewer: اے اش کنگ ءَ باز خوشی بوت.",
  },
  {
    id: "hindi",
    name: "Hindi",
    nativeName: "हिन्दी",
    sampleText:
      "क्या आप काम पर मुस्कुराते हैं, अपने लक्ष्य हासिल करते हैं, लेकिन अंदर से बिल्कुल खाली महसूस करते हैं? इसे हाई-फंक्शनिंग डिप्रेशन कहा जाता है, और यह चुपचाप किसी व्यक्ति को अंदर से तोड़ देता है।",
    multiSampleText:
      "Interviewer: शो में आपका स्वागत है! आप आज कैसे हैं?\nGuest: धन्यवाद! मैं बहुत अच्छा हूँ। यहाँ आकर अच्छा लगा।\nInterviewer: यह सुनकर बहुत खुशी हुई।",
  },
  {
    id: "turkish",
    name: "Turkish",
    nativeName: "Türkçe",
    sampleText:
      "İşte gülümsüyor, hedeflerinize ulaşıyor ama içinizde tamamen boşluk mu hissediyorsunuz? Buna yüksek işlevli depresyon denir ve insanı içten içe sessizce parçalar.",
    multiSampleText:
      "Interviewer: Programa hoş geldiniz! Bugün nasılsınız?\nGuest: Teşekkür ederim! Çok iyiyim. Burada olmak güzel.\nInterviewer: Bunu duymak harika.",
  },
  {
    id: "indonesian",
    name: "Indonesian",
    nativeName: "Bahasa Indonesia",
    sampleText:
      "Apakah Anda tersenyum di tempat kerja, mencapai tujuan Anda, tetapi merasa benar-benar kosong di dalam? Ini disebut Depresi Berfungsi Tinggi, dan secara diam-diam menghancurkan seseorang dari dalam.",
    multiSampleText:
      "Interviewer: Selamat datang di acara ini! Bagaimana kabarmu hari ini?\nGuest: Terima kasih! Saya baik-baik saja. Senang berada di sini.\nInterviewer: Senang mendengarnya.",
  },
  {
    id: "chinese",
    name: "Chinese",
    nativeName: "中文",
    sampleText:
      "你在工作中面带微笑，实现了你的目标，但内心却感到完全空虚吗？这被称为高功能抑郁症，它在不知不觉中从内部摧毁一个人。",
    multiSampleText:
      "Interviewer: 欢迎来到我们的节目！你今天好吗？\nGuest: 谢谢！我很好。很高兴来到这里。\nInterviewer: 听到这个消息真是太好了。",
  },
  {
    id: "spanish",
    name: "Spanish",
    nativeName: "Español",
    sampleText:
      "¿Sonríes en el trabajo, alcanzas tus metas, pero te sientes completamente vacío por dentro? A esto se le llama depresión de alto funcionamiento, y rompe silenciosamente a una persona desde adentro.",
    multiSampleText:
      "Interviewer: ¡Bienvenido al programa! ¿Cómo estás hoy?\nGuest: ¡Gracias! Estoy muy bien. Es bueno estar aquí.\nInterviewer: Qué maravilloso escuchar eso.",
  },
  {
    id: "french",
    name: "French",
    nativeName: "Français",
    sampleText:
      "Vous souriez au travail, vous atteignez vos objectifs, mais vous vous sentez complètement vide à l'intérieur ? C'est ce qu'on appelle la dépression à haut fonctionnement.",
    multiSampleText:
      "Interviewer: Bienvenue dans l'émission ! Comment allez-vous aujourd'hui ?\nGuest: Merci ! Je vais très bien. C'est un plaisir d'être ici.\nInterviewer: C'est merveilleux à entendre.",
  },
  {
    id: "german",
    name: "German",
    nativeName: "Deutsch",
    sampleText:
      "Lächelst du bei der Arbeit, erreichst deine Ziele, fühlst dich aber innerlich völlig leer? Das nennt man hochfunktionale Depression, und sie zerbricht einen Menschen stillschweigend von innen.",
    multiSampleText:
      "Interviewer: Willkommen in der Show! Wie geht es Ihnen heute?\nGuest: Danke! Mir geht es großartig. Es ist schön, hier zu sein.\nInterviewer: Das freut mich zu hören.",
  },
  {
    id: "japanese",
    name: "Japanese",
    nativeName: "日本語",
    sampleText:
      "職場で笑顔を見せ、目標を達成しているのに、心の中は完全に空っぽだと感じていませんか？これは「高機能うつ病」と呼ばれ、気づかないうちに人を内側から壊していきます。",
    multiSampleText:
      "Interviewer: 番組へようこそ！今日の調子はどうですか？\nGuest: ありがとうございます！とても元気です。ここに来られて嬉しいです。\nInterviewer: それを聞いて素晴らしいですね。",
  },
  {
    id: "korean",
    name: "Korean",
    nativeName: "한국어",
    sampleText:
      "직장에서 미소를 지으며 목표를 달성하지만, 속으로는 완전히 공허함을 느끼시나요? 이것을 '고기능 우울증'이라고 하며, 자신도 모르게 사람을 안에서부터 무너뜨립니다.",
    multiSampleText:
      "Interviewer: 쇼에 오신 것을 환영합니다! 오늘 기분이 어떠신가요?\nGuest: 감사합니다! 아주 좋습니다. 여기에 오게 되어 기쁩니다.\nInterviewer: 그 말을 들으니 좋네요.",
  },
  {
    id: "russian",
    name: "Russian",
    nativeName: "Русский",
    sampleText:
      "Вы улыбаетесь на работе, достигаете своих целей, но чувствуете полную пустоту внутри? Это называется высокофункциональной депрессией, и она тихо ломает человека изнутри.",
    multiSampleText:
      "Interviewer: Добро пожаловать на шоу! Как вы сегодня?\nGuest: Спасибо! Я в порядке. Приятно быть здесь.\nInterviewer: Приятно это слышать.",
  },
  {
    id: "portuguese",
    name: "Portuguese",
    nativeName: "Português",
    sampleText:
      "Você sorri no trabalho, alcança seus objetivos, mas se sente completamente vazio por dentro? Isso é chamado de depressão de alto funcionamento e quebra silenciosamente uma pessoa por dentro.",
    multiSampleText:
      "Interviewer: Bem-vindo ao show! Como você está hoje?\nGuest: Obrigado! Estou muito bem. É bom estar aqui.\nInterviewer: Que maravilha ouvir isso.",
  },
  {
    id: "italian",
    name: "Italian",
    nativeName: "Italiano",
    sampleText:
      "Sorridi al lavoro, raggiungi i tuoi obiettivi, ma ti senti completamente vuoto dentro? Questa si chiama depressione ad alto funzionamento e spezza silenziosamente una persona dall'interno.",
    multiSampleText:
      "Interviewer: Benvenuto allo show! Come stai oggi?\nGuest: Grazie! Sto benissimo. È bello essere qui.\nInterviewer: È meraviglioso sentirlo.",
  },
];

// Safely decode base64 PCM into even-length byte array (16-bit s16le)
function decodeBase64ToPCMBytes(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const alignedLen = binaryString.length - (binaryString.length % 2);
  const bytes = new Uint8Array(alignedLen);
  for (let i = 0; i < alignedLen; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Safely encode Uint8Array to base64 in chunks (avoids call stack overflow)
function encodeUint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return window.btoa(binary);
}

// Resample any browser-decoded AudioBuffer into 24kHz mono s16le PCM base64
async function resampleBufferTo24kMonoBase64(arrayBuffer: ArrayBuffer): Promise<{ b64: string; duration: number }> {
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
  const decodeCtx = new AudioCtx();
  try {
    const decoded = await decodeCtx.decodeAudioData(arrayBuffer);
    const targetLength = Math.max(1, Math.ceil(decoded.duration * 24000));
    const offlineCtx = new OfflineCtx(1, targetLength, 24000);
    const source = offlineCtx.createBufferSource();
    source.buffer = decoded;
    source.connect(offlineCtx.destination);
    source.start(0);
    const rendered = await offlineCtx.startRendering();
    const channelData = rendered.getChannelData(0);

    const int16Array = new Int16Array(channelData.length);
    for (let i = 0; i < channelData.length; i++) {
      int16Array[i] = Math.max(-1, Math.min(1, channelData[i])) * 32767;
    }

    const outBytes = new Uint8Array(int16Array.buffer);
    return {
      b64: encodeUint8ToBase64(outBytes),
      duration: rendered.duration,
    };
  } finally {
    await decodeCtx.close().catch(() => {});
  }
}

// Build RIFF WAV bytes from 24kHz mono s16le PCM base64 with optional trim bounds
function buildWavFromPCMBase64(pcmBase64: string, startSec?: number, endSec?: number): Uint8Array {
  const bytes = decodeBase64ToPCMBytes(pcmBase64);
  const fullInt16 = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
  const sampleRate = 24000;

  let startSample = startSec !== undefined ? Math.floor(startSec * sampleRate) : 0;
  let endSample = endSec !== undefined ? Math.floor(endSec * sampleRate) : fullInt16.length;

  startSample = Math.max(0, Math.min(startSample, fullInt16.length));
  if (endSample <= startSample || endSample > fullInt16.length) {
    endSample = fullInt16.length;
  }

  const trimmed = fullInt16.slice(startSample, endSample);
  const trimmedBytes = new Uint8Array(trimmed.buffer);

  const wavHeader = new ArrayBuffer(44);
  const view = new DataView(wavHeader);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + trimmedBytes.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, trimmedBytes.length, true);

  const wavBytes = new Uint8Array(44 + trimmedBytes.length);
  wavBytes.set(new Uint8Array(wavHeader), 0);
  wavBytes.set(trimmedBytes, 44);
  return wavBytes;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function App() {
  const [appLang, setAppLang] = useState<AppLanguage>("en");
  const t = (key: string) => (appLang === "en" ? key : TRANSLATIONS[appLang]?.[key] || key);
  const isAppRtl = appLang === "ar" || appLang === "ur";

  const [selectedLang, setSelectedLang] = useState<LanguageId>("english");
  const [text, setText] = useState(LANGUAGES[0].sampleText);
  const [voice, setVoice] = useState<Voice>("Kore");
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState("");
  const [audioData, setAudioData] = useState<string | null>(null);
  const [originalAudioData, setOriginalAudioData] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [visualizerStyle, setVisualizerStyle] = useState<VisualizerStyle>("bars");
  const [inputMode, setInputMode] = useState<"tts" | "upload" | "record">("tts");
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTab>("trim");

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [echoDelay, setEchoDelay] = useState(0.3);
  const [echoFeedback, setEchoFeedback] = useState(0.4);
  const [noiseThreshold, setNoiseThreshold] = useState(0.04);
  const [noiseRemovalProgress, setNoiseRemovalProgress] = useState<number | null>(null);
  const [vocalMode, setVocalMode] = useState<"keep" | "remove">("keep");
  const [vocalProcessingProgress, setVocalProcessingProgress] = useState<number | null>(null);
  const [gainMultiplier, setGainMultiplier] = useState(2.0);
  const [gainBoostProgress, setGainBoostProgress] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordingTimerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [isMultiSpeaker, setIsMultiSpeaker] = useState(false);
  const [speaker1Name, setSpeaker1Name] = useState("Interviewer");
  const [speaker1Voice, setSpeaker1Voice] = useState<Voice>("Aoede");
  const [speaker2Name, setSpeaker2Name] = useState("Guest");
  const [speaker2Voice, setSpeaker2Voice] = useState<Voice>("Kore");
  const [topic, setTopic] = useState("");
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  const [audioDuration, setAudioDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [exportFormat, setExportFormat] = useState<"wav" | "mp3" | "aac">("wav");
  const [isConverting, setIsConverting] = useState(false);
  const [volume, setVolume] = useState(1);
  const [voiceEffect, setVoiceEffect] = useState("none");
  const [isApplyingEffect, setIsApplyingEffect] = useState(false);
  const [appMode, setAppMode] = useState<"audio" | "image">("audio");

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const visualizerStyleRef = useRef<VisualizerStyle>("bars");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    get("audio_history")
      .then((saved) => {
        if (saved && Array.isArray(saved)) {
          setHistory(saved);
        }
      })
      .catch((e) => console.error("Failed to load history from idb:", e));
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#session=")) {
      try {
        const b64 = hash.replace("#session=", "");
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) {
          bytes[i] = bin.charCodeAt(i);
        }
        const str = new TextDecoder().decode(bytes);
        const item = JSON.parse(str) as HistoryItem;

        if (item && item.audioData) {
          setAudioData(item.audioData);
          setOriginalAudioData(item.originalAudioData || item.audioData);
          setAudioDuration(item.duration);
          setText(item.text || "");
          if (VOICES.includes(item.voice as Voice)) setVoice(item.voice as Voice);
          if (item.language) setSelectedLang(item.language as LanguageId);
          setIsMultiSpeaker(Boolean(item.isMultiSpeaker));
          if (item.speaker1Name) setSpeaker1Name(item.speaker1Name);
          if (item.speaker1Voice && VOICES.includes(item.speaker1Voice as Voice)) {
            setSpeaker1Voice(item.speaker1Voice as Voice);
          }
          if (item.speaker2Name) setSpeaker2Name(item.speaker2Name);
          if (item.speaker2Voice && VOICES.includes(item.speaker2Voice as Voice)) {
            setSpeaker2Voice(item.speaker2Voice as Voice);
          }
          setTrimStart(0);
          setTrimEnd(item.duration);

          setHistory((prev) => {
            if (!prev.find((i) => i.id === item.id)) {
              const newHistory = [item, ...prev].slice(0, 5);
              set("audio_history", newHistory).catch(console.error);
              return newHistory;
            }
            return prev;
          });

          window.history.replaceState(null, "", window.location.pathname);
        }
      } catch (e) {
        console.error("Failed to restore session from URL", e);
      }
    }
  }, []);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const style = visualizerStyleRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;

    if (style === "bars") {
      const bufferLength = 64;
      const barWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, canvas.height - 8, barWidth - 4, 8, [4, 4, 0, 0]);
        } else {
          ctx.fillRect(x, canvas.height - 8, barWidth - 4, 8);
        }
        ctx.fill();
        x += barWidth;
      }
    } else if (style === "wave") {
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    } else if (style === "circle") {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
      ctx.stroke();
    }
  };

  useEffect(() => {
    visualizerStyleRef.current = visualizerStyle;
    if (!isPlaying) {
      clearCanvas();
    }
  }, [visualizerStyle, isPlaying]);

  useEffect(() => {
    clearCanvas();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      if (sourceNodeRef.current) {
        sourceNodeRef.current.onended = null;
        try {
          sourceNodeRef.current.stop();
        } catch {}
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.playbackRate.value = playbackRate;
    }
  }, [playbackRate]);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      // Clear onended BEFORE stopping so async onended never clobbers a newly started clip
      sourceNodeRef.current.onended = null;
      try {
        sourceNodeRef.current.stop();
      } catch {}
      try {
        sourceNodeRef.current.disconnect();
      } catch {}
      sourceNodeRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    setIsPlaying(false);
    clearCanvas();
    if (meterRef.current) {
      meterRef.current.style.height = "0%";
    }
  };

  const drawVisualizer = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const analyser = analyserRef.current;
    const floatData = new Float32Array(analyser.fftSize);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      const style = visualizerStyleRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      analyser.getFloatTimeDomainData(floatData);
      let peak = 0;
      for (let i = 0; i < floatData.length; i++) {
        const abs = Math.abs(floatData[i]);
        if (abs > peak) peak = abs;
      }

      let db = 20 * Math.log10(peak);
      if (!isFinite(db) || db < -60) db = -60;
      const meterPercent = Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
      if (meterRef.current) {
        meterRef.current.style.height = `${meterPercent}%`;
      }

      if (style === "bars") {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);
        const barWidth = canvas.width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const normalized = dataArray[i] / 255;
          const barHeight = normalized * normalized * canvas.height;
          const actualBarHeight = Math.max(barHeight, 8);
          ctx.fillStyle = dataArray[i] < 5 ? "#e2e8f0" : "#2563eb";
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(x, canvas.height - actualBarHeight, barWidth - 4, actualBarHeight, [4, 4, 0, 0]);
          } else {
            ctx.fillRect(x, canvas.height - actualBarHeight, barWidth - 4, actualBarHeight);
          }
          ctx.fill();
          x += barWidth;
        }
      } else if (style === "wave") {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteTimeDomainData(dataArray);

        ctx.lineWidth = 3;
        ctx.strokeStyle = "#2563eb";
        ctx.beginPath();

        const sliceWidth = canvas.width / bufferLength;
        let x = 0;
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * canvas.height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
      } else if (style === "circle") {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = 30;

        let sum = 0;
        for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
        const average = sum / bufferLength;
        const pulse = average * 0.5;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + pulse, 0, 2 * Math.PI);
        ctx.fillStyle = `rgba(37, 99, 235, ${Math.max(0.1, average / 255)})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = "#2563eb";
        ctx.fill();

        const bars = bufferLength / 2;
        const angleStep = (Math.PI * 2) / bars;
        for (let i = 0; i < bars; i++) {
          const val = dataArray[i] / 255;
          const barHeight = val * 50;
          const angle = i * angleStep;

          const x1 = centerX + Math.cos(angle) * radius;
          const y1 = centerY + Math.sin(angle) * radius;
          const x2 = centerX + Math.cos(angle) * (radius + barHeight);
          const y2 = centerY + Math.sin(angle) * (radius + barHeight);

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#60a5fa";
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }
    };

    draw();
  };

  const playPCMBase64 = async (base64: string, overrideStart?: number, overrideEnd?: number) => {
    try {
      const bytes = decodeBase64ToPCMBytes(base64);
      if (bytes.length < 2) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
        analyserRef.current = null;
        gainNodeRef.current = null;
      }

      const audioCtx = audioCtxRef.current;
      if (audioCtx.state === "suspended") {
        await audioCtx.resume().catch(console.error);
      }

      const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
      const audioBuffer = audioCtx.createBuffer(1, int16Array.length, 24000);
      const channelData = audioBuffer.getChannelData(0);

      for (let i = 0; i < int16Array.length; i++) {
        channelData[i] = int16Array[i] / 32768.0;
      }

      stopAudio();

      if (!analyserRef.current) {
        analyserRef.current = audioCtx.createAnalyser();
        analyserRef.current.fftSize = 128;
      }
      if (!gainNodeRef.current) {
        gainNodeRef.current = audioCtx.createGain();
      }
      gainNodeRef.current.gain.value = volume;

      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = playbackRate;

      source.connect(analyserRef.current);
      analyserRef.current.disconnect();
      analyserRef.current.connect(gainNodeRef.current);
      gainNodeRef.current.disconnect();
      gainNodeRef.current.connect(audioCtx.destination);

      source.onended = () => {
        if (sourceNodeRef.current === source) {
          sourceNodeRef.current = null;
          setIsPlaying(false);
          if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
          }
          clearCanvas();
          if (meterRef.current) {
            meterRef.current.style.height = "0%";
          }
        }
      };

      const s = Math.max(0, Math.min(overrideStart !== undefined ? overrideStart : trimStart, audioBuffer.duration));
      const e = Math.max(s, Math.min(overrideEnd !== undefined ? overrideEnd : trimEnd, audioBuffer.duration));
      const durationToPlay = e - s;

      if (durationToPlay > 0.05) {
        source.start(0, s, durationToPlay);
      } else {
        source.start(0, 0);
      }

      sourceNodeRef.current = source;
      setIsPlaying(true);
      drawVisualizer();
    } catch (err: any) {
      console.error("Playback error:", err);
      setError(err?.message || "Failed to play audio");
      setIsPlaying(false);
    }
  };

  const handleDownload = async () => {
    if (!audioData) return;
    setIsConverting(true);
    setError("");

    try {
      const wavBytes = buildWavFromPCMBase64(audioData, trimStart, trimEnd);
      const fileSlug = isMultiSpeaker ? "conversation" : voice.toLowerCase();

      if (exportFormat === "wav") {
        const blob = new Blob([wavBytes], { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `voice-${fileSlug}-${Date.now()}.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      }

      const wavBase64 = encodeUint8ToBase64(wavBytes);
      const response = await fetch("/api/convert-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioData: wavBase64, format: exportFormat }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to convert audio");
      }

      const byteCharacters = window.atob(data.audio);
      const byteArray = new Uint8Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteArray[i] = byteCharacters.charCodeAt(i);
      }

      const typeMapping: Record<string, string> = { mp3: "audio/mpeg", aac: "audio/aac" };
      const blob = new Blob([byteArray], { type: typeMapping[exportFormat] || "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `voice-${fileSlug}-${Date.now()}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || "An error occurred during conversion");
    } finally {
      setIsConverting(false);
    }
  };

  const handleCopyLink = async (item: HistoryItem) => {
    try {
      const str = JSON.stringify(item);
      const bytes = new TextEncoder().encode(str);
      const b64 = encodeUint8ToBase64(bytes);
      const url = `${window.location.origin}${window.location.pathname}#session=${b64}`;

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedLinkId(item.id);
      setTimeout(() => setCopiedLinkId(null), 2000);
    } catch (err) {
      console.error("Failed to copy link", err);
    }
  };

  const resetToOriginalAudio = () => {
    if (!originalAudioData) return;
    stopAudio();
    const bytes = decodeBase64ToPCMBytes(originalAudioData);
    const duration = bytes.length / 2 / 24000;
    setAudioData(originalAudioData);
    setAudioDuration(duration);
    setTrimStart(0);
    setTrimEnd(duration);
    setVoiceEffect("none");
    setError("");
  };

  const handleEffectChange = async (effect: string) => {
    setVoiceEffect(effect);
    if (!originalAudioData) return;

    if (effect === "none") {
      resetToOriginalAudio();
      return;
    }

    setIsApplyingEffect(true);
    setError("");
    stopAudio();
    try {
      const response = await fetch("/api/voice-effect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioData: originalAudioData, effect }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to apply effect");

      const bytes = decodeBase64ToPCMBytes(data.audio);
      const duration = bytes.length / 2 / 24000;
      setAudioData(data.audio);
      setAudioDuration(duration);
      setTrimStart(0);
      setTrimEnd(duration);
    } catch (err: any) {
      setError(err.message || "Failed to apply effect");
    } finally {
      setIsApplyingEffect(false);
    }
  };

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError("");
    stopAudio();

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const arrayBuffer = ev.target?.result as ArrayBuffer;
        const { b64, duration } = await resampleBufferTo24kMonoBase64(arrayBuffer);

        setOriginalAudioData(b64);
        setAudioData(b64);
        setAudioDuration(duration);
        setTrimStart(0);
        setTrimEnd(duration);
        setVoiceEffect("none");

        const item: HistoryItem = {
          id: crypto.randomUUID(),
          text: file.name || t("Uploaded Audio"),
          topic: file.name || t("Uploaded Audio"),
          voice: "Upload",
          language: selectedLang,
          isMultiSpeaker: false,
          timestamp: Date.now(),
          duration,
          audioData: b64,
          originalAudioData: b64,
        };
        setHistory((prev) => {
          const newHistory = [item, ...prev].slice(0, 5);
          set("audio_history", newHistory).catch(console.error);
          return newHistory;
        });
      } catch (err) {
        console.error(err);
        setError(t("Failed to decode audio file."));
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const startRecording = async () => {
    setError("");
    stopAudio();

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(t("Microphone access denied or unavailable."));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const supportedMime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((m) =>
        MediaRecorder.isTypeSupported(m)
      );
      const mediaRecorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      setRecordingSeconds(0);

      if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      mediaRecorder.onstop = async () => {
        if (recordingTimerRef.current) {
          window.clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        stream.getTracks().forEach((tr) => tr.stop());
        mediaStreamRef.current = null;

        if (chunksRef.current.length === 0) {
          setError(t("Recorded audio was empty. Please speak longer and try again."));
          return;
        }

        setIsLoading(true);
        try {
          const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType || "audio/webm" });
          const arrayBuffer = await blob.arrayBuffer();
          const { b64, duration } = await resampleBufferTo24kMonoBase64(arrayBuffer);

          if (duration < 0.05) {
            throw new Error(t("Recorded audio was empty. Please speak longer and try again."));
          }

          setOriginalAudioData(b64);
          setAudioData(b64);
          setAudioDuration(duration);
          setTrimStart(0);
          setTrimEnd(duration);
          setVoiceEffect("none");

          const item: HistoryItem = {
            id: crypto.randomUUID(),
            text: t("Recorded Audio"),
            topic: t("Recorded Audio"),
            voice: "Microphone",
            language: selectedLang,
            isMultiSpeaker: false,
            timestamp: Date.now(),
            duration,
            audioData: b64,
            originalAudioData: b64,
          };
          setHistory((prev) => {
            const newHistory = [item, ...prev].slice(0, 5);
            set("audio_history", newHistory).catch(console.error);
            return newHistory;
          });
        } catch (e: any) {
          console.error(e);
          setError(e?.message || t("Failed to decode audio file."));
        } finally {
          setIsLoading(false);
        }
      };

      mediaRecorder.start(250);
      setIsRecording(true);
    } catch (e) {
      console.error("Failed to start recording", e);
      setError(t("Microphone access denied or unavailable."));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
      setIsRecording(false);
    }
  };

  const applyCustomEcho = async () => {
    if (!originalAudioData) return;
    setIsApplyingEffect(true);
    setError("");
    stopAudio();

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
    const audioCtx = new AudioCtx({ sampleRate: 24000 });

    try {
      const bytes = decodeBase64ToPCMBytes(originalAudioData);
      const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const buffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      buffer.getChannelData(0).set(float32Array);

      const duration = buffer.duration + echoDelay * 5;
      const offlineCtx = new OfflineCtx(1, Math.ceil(duration * 24000), 24000);

      const source = offlineCtx.createBufferSource();
      source.buffer = buffer;

      const delayNode = offlineCtx.createDelay();
      delayNode.delayTime.value = echoDelay;

      const feedbackNode = offlineCtx.createGain();
      feedbackNode.gain.value = echoFeedback;

      source.connect(offlineCtx.destination);
      source.connect(delayNode);
      delayNode.connect(offlineCtx.destination);
      delayNode.connect(feedbackNode);
      feedbackNode.connect(delayNode);

      source.start(0);

      const renderedBuffer = await offlineCtx.startRendering();
      const renderedData = renderedBuffer.getChannelData(0);

      const outInt16 = new Int16Array(renderedData.length);
      for (let i = 0; i < renderedData.length; i++) {
        outInt16[i] = Math.max(-1, Math.min(1, renderedData[i])) * 32767;
      }

      const b64 = encodeUint8ToBase64(new Uint8Array(outInt16.buffer));
      setAudioData(b64);
      setAudioDuration(renderedBuffer.duration);
      setTrimStart(0);
      setTrimEnd(renderedBuffer.duration);
      setVoiceEffect("custom_echo");
    } catch (e) {
      console.error(e);
      setError("Failed to apply echo.");
    } finally {
      await audioCtx.close().catch(() => {});
      setIsApplyingEffect(false);
    }
  };

  const applyNoiseRemoval = async () => {
    if (!originalAudioData) return;
    setIsApplyingEffect(true);
    setError("");
    setNoiseRemovalProgress(0);
    stopAudio();

    try {
      const bytes = decodeBase64ToPCMBytes(originalAudioData);
      const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      let envelope = 0;
      let currentGain = 1.0;

      const envAttackCoef = Math.exp(-1.0 / (24000 * 0.002));
      const envReleaseCoef = Math.exp(-1.0 / (24000 * 0.1));
      const gateAttackCoef = Math.exp(-1.0 / (24000 * 0.01));
      const gateReleaseCoef = Math.exp(-1.0 / (24000 * 0.05));

      const chunkSize = 48000;
      for (let offset = 0; offset < float32Array.length; offset += chunkSize) {
        const end = Math.min(offset + chunkSize, float32Array.length);
        for (let i = offset; i < end; i++) {
          const absInput = Math.abs(float32Array[i]);
          if (absInput > envelope) {
            envelope = envAttackCoef * envelope + (1 - envAttackCoef) * absInput;
          } else {
            envelope = envReleaseCoef * envelope + (1 - envReleaseCoef) * absInput;
          }

          let targetGain = 1.0;
          if (envelope < noiseThreshold) {
            targetGain = Math.pow(envelope / noiseThreshold, 1.5);
          }

          if (targetGain < currentGain) {
            currentGain = gateAttackCoef * currentGain + (1 - gateAttackCoef) * targetGain;
          } else {
            currentGain = gateReleaseCoef * currentGain + (1 - gateReleaseCoef) * targetGain;
          }

          float32Array[i] = float32Array[i] * currentGain;
        }
        setNoiseRemovalProgress(Math.round((end / float32Array.length) * 100));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      const outInt16 = new Int16Array(float32Array.length);
      for (let i = 0; i < float32Array.length; i++) {
        outInt16[i] = Math.max(-1, Math.min(1, float32Array[i])) * 32767;
      }

      const b64 = encodeUint8ToBase64(new Uint8Array(outInt16.buffer));
      const duration = float32Array.length / 24000;
      setAudioData(b64);
      setAudioDuration(duration);
      setTrimStart(0);
      setTrimEnd(duration);
      setVoiceEffect("noise_removal");
    } catch (e) {
      console.error(e);
      setError("Failed to apply noise removal.");
    } finally {
      setIsApplyingEffect(false);
      setNoiseRemovalProgress(null);
    }
  };

  const applyVocalProcessing = async () => {
    if (!originalAudioData) return;
    setIsApplyingEffect(true);
    setError("");
    setVocalProcessingProgress(0);
    stopAudio();

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
    const audioCtx = new AudioCtx({ sampleRate: 24000 });

    try {
      const bytes = decodeBase64ToPCMBytes(originalAudioData);
      const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const buffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      buffer.getChannelData(0).set(float32Array);

      const offlineCtx = new OfflineCtx(1, buffer.length, 24000);
      const source = offlineCtx.createBufferSource();
      source.buffer = buffer;

      if (vocalMode === "keep") {
        const highpass = offlineCtx.createBiquadFilter();
        highpass.type = "highpass";
        highpass.frequency.value = 150;

        const lowpass = offlineCtx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.value = 4000;

        source.connect(highpass);
        highpass.connect(lowpass);
        lowpass.connect(offlineCtx.destination);
      } else {
        const peaking = offlineCtx.createBiquadFilter();
        peaking.type = "peaking";
        peaking.frequency.value = 1000;
        peaking.Q.value = 0.5;
        peaking.gain.value = -25;

        source.connect(peaking);
        peaking.connect(offlineCtx.destination);
      }

      source.start(0);
      const renderedBuffer = await offlineCtx.startRendering();
      const renderedData = renderedBuffer.getChannelData(0);

      let maxPeak = 0;
      for (let i = 0; i < renderedData.length; i++) {
        const abs = Math.abs(renderedData[i]);
        if (abs > maxPeak) maxPeak = abs;
      }
      const normalizationFactor = maxPeak > 0 ? Math.min(0.9 / maxPeak, 6.0) : 1.0;

      const outInt16 = new Int16Array(renderedData.length);
      for (let i = 0; i < renderedData.length; i++) {
        const normalizedSample = renderedData[i] * normalizationFactor;
        outInt16[i] = Math.max(-1, Math.min(1, normalizedSample)) * 32767;
      }

      const b64 = encodeUint8ToBase64(new Uint8Array(outInt16.buffer));
      setAudioData(b64);
      setAudioDuration(renderedBuffer.duration);
      setTrimStart(0);
      setTrimEnd(renderedBuffer.duration);
      setVoiceEffect(vocalMode === "keep" ? "isolate_voice" : "remove_voice");
    } catch (e) {
      console.error(e);
      setError("Failed to apply vocal processing.");
    } finally {
      await audioCtx.close().catch(() => {});
      setIsApplyingEffect(false);
      setVocalProcessingProgress(null);
    }
  };

  const applyGainBoost = async () => {
    if (!originalAudioData) return;
    setIsApplyingEffect(true);
    setError("");
    setGainBoostProgress(0);
    stopAudio();

    try {
      const bytes = decodeBase64ToPCMBytes(originalAudioData);
      const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const chunkSize = 48000;
      for (let offset = 0; offset < float32Array.length; offset += chunkSize) {
        const end = Math.min(offset + chunkSize, float32Array.length);
        for (let i = offset; i < end; i++) {
          float32Array[i] = float32Array[i] * gainMultiplier;
        }
        setGainBoostProgress(Math.round((end / float32Array.length) * 100));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      const outInt16 = new Int16Array(float32Array.length);
      for (let i = 0; i < float32Array.length; i++) {
        outInt16[i] = Math.max(-1, Math.min(1, float32Array[i])) * 32767;
      }

      const b64 = encodeUint8ToBase64(new Uint8Array(outInt16.buffer));
      const duration = float32Array.length / 24000;
      setAudioData(b64);
      setAudioDuration(duration);
      setTrimStart(0);
      setTrimEnd(duration);
      setVoiceEffect("volume_boost");
    } catch (e) {
      console.error(e);
      setError("Failed to apply volume boost.");
    } finally {
      setIsApplyingEffect(false);
      setGainBoostProgress(null);
    }
  };

  const handleGenerateScript = async () => {
    if (!topic.trim()) return;
    setIsGeneratingScript(true);
    setError("");
    try {
      const currentLangName = LANGUAGES.find((l) => l.id === selectedLang)?.name || "English";
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          speaker1: speaker1Name,
          speaker2: speaker2Name,
          language: currentLangName,
          isMultiSpeaker,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate script");
      }

      setText(data.script);
    } catch (err: any) {
      setError(err.message || "An error occurred generating the script");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;

    setIsLoading(true);
    setError("");
    setAudioData(null);
    stopAudio();

    try {
      const payload = {
        text,
        voice,
        isMultiSpeaker,
        speakers: isMultiSpeaker
          ? [
              { name: speaker1Name, voice: speaker1Voice },
              { name: speaker2Name, voice: speaker2Voice },
            ]
          : undefined,
      };

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate audio");
      }

      const finalAudio = data.audio;
      const pcmBytes = decodeBase64ToPCMBytes(finalAudio);
      const duration = pcmBytes.length / 2 / 24000;

      setOriginalAudioData(finalAudio);
      setAudioData(finalAudio);
      setVoiceEffect("none");
      setAudioDuration(duration);
      setTrimStart(0);
      setTrimEnd(duration);

      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        text,
        topic: topic.trim() || undefined,
        voice,
        language: selectedLang,
        isMultiSpeaker,
        speaker1Name: isMultiSpeaker ? speaker1Name : undefined,
        speaker2Name: isMultiSpeaker ? speaker2Name : undefined,
        speaker1Voice: isMultiSpeaker ? speaker1Voice : undefined,
        speaker2Voice: isMultiSpeaker ? speaker2Voice : undefined,
        audioData: finalAudio,
        originalAudioData: finalAudio,
        duration,
      };

      setHistory((prev) => {
        const newHistory = [newHistoryItem, ...prev].slice(0, 5);
        set("audio_history", newHistory).catch(console.error);
        return newHistory;
      });

      await playPCMBase64(finalAudio, 0, duration);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteHistoryItem = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      set("audio_history", updated).catch(console.error);
      return updated;
    });
  };

  const clearAllHistory = () => {
    setHistory([]);
    set("audio_history", []).catch(console.error);
  };

  const downloadHistoryItem = (item: HistoryItem) => {
    try {
      const wavBytes = buildWavFromPCMBase64(item.audioData);
      const blob = new Blob([wavBytes], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `history-${item.id.slice(0, 5)}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to download history", e);
    }
  };

  const restoreHistoryItem = (item: HistoryItem) => {
    stopAudio();
    setInputMode("tts");
    setText(item.text);
    setIsMultiSpeaker(item.isMultiSpeaker);
    if (item.language) setSelectedLang(item.language);
    if (item.topic) setTopic(item.topic);
    if (item.isMultiSpeaker) {
      if (item.speaker1Name) setSpeaker1Name(item.speaker1Name);
      if (item.speaker2Name) setSpeaker2Name(item.speaker2Name);
      if (item.speaker1Voice && VOICES.includes(item.speaker1Voice as Voice)) {
        setSpeaker1Voice(item.speaker1Voice as Voice);
      }
      if (item.speaker2Voice && VOICES.includes(item.speaker2Voice as Voice)) {
        setSpeaker2Voice(item.speaker2Voice as Voice);
      }
    } else if (VOICES.includes(item.voice as Voice)) {
      setVoice(item.voice as Voice);
    }
    setAudioData(item.audioData);
    setOriginalAudioData(item.originalAudioData || item.audioData);
    setAudioDuration(item.duration);
    setTrimStart(0);
    setTrimEnd(item.duration);
    setVoiceEffect("none");
    setError("");
  };

  const safeDuration = audioDuration > 0 ? audioDuration : 1;
  const isModifiedFromOriginal = Boolean(
    audioData && originalAudioData && (audioData !== originalAudioData || voiceEffect !== "none")
  );
  const textDir = ["urdu", "arabic", "saraiki", "pashto", "sindhi", "balochi"].includes(selectedLang)
    ? "rtl"
    : "ltr";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col" dir={isAppRtl ? "rtl" : "ltr"}>
      {/* 3-Zone Top Bar Contract */}
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <Volume2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              {t("AuraVoice Studio")}
            </span>
          </div>

          {/* Zone 2: Primary workspace switcher */}
          <nav className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
            <button
              onClick={() => setAppMode("audio")}
              className={`inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appMode === "audio"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>{t("Audio Studio")}</span>
            </button>
            <button
              onClick={() => setAppMode("image")}
              className={`inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appMode === "image"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>{t("Image Studio")}</span>
            </button>
          </nav>

          {/* Zone 3: Language selector */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 shrink-0">
            <Globe className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              aria-label={t("App Language")}
              className="bg-transparent text-xs sm:text-sm font-medium text-slate-700 outline-none cursor-pointer"
              value={appLang}
              onChange={(e) => setAppLang(e.target.value as AppLanguage)}
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="ur">اردو</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {appMode === "audio" ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
            {/* Primary Audio Studio Workspace */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 sm:p-8 space-y-6">
                {/* Input Source & Conversation Mode Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-slate-500">{t("Input Mode")}</span>
                    <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                      <button
                        onClick={() => setInputMode("tts")}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          inputMode === "tts"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Wand2 className="w-4 h-4 shrink-0" />
                        <span>{t("Text to Speech")}</span>
                      </button>
                      <button
                        onClick={() => setInputMode("upload")}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          inputMode === "upload"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>{t("Upload")}</span>
                      </button>
                      <button
                        onClick={() => setInputMode("record")}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          inputMode === "record"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Mic className="w-4 h-4 shrink-0" />
                        <span>{t("Record")}</span>
                      </button>
                    </div>
                  </div>

                  {inputMode === "tts" && (
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-medium text-slate-500">{t("Mode")}</span>
                      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                        <button
                          onClick={() => {
                            setIsMultiSpeaker(false);
                            const langObj = LANGUAGES.find((l) => l.id === selectedLang);
                            if (langObj && text === langObj.multiSampleText) {
                              setText(langObj.sampleText);
                            }
                          }}
                          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !isMultiSpeaker
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {t("Monologue")}
                        </button>
                        <button
                          onClick={() => {
                            setIsMultiSpeaker(true);
                            const langObj = LANGUAGES.find((l) => l.id === selectedLang);
                            if (langObj && text === langObj.sampleText) {
                              setText(langObj.multiSampleText);
                            }
                          }}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isMultiSpeaker
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <Users className="w-4 h-4 shrink-0" />
                          <span>{t("Conversation")}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Global Audio & Voice Controls Grid (accessible in all modes) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {inputMode === "tts" && (
                    <div>
                      <label
                        htmlFor="language"
                        className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1.5"
                      >
                        <Globe className="w-3.5 h-3.5 text-slate-400" />
                        <span>{t("Language")}</span>
                      </label>
                      <select
                        id="language"
                        className="w-full h-11 px-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-slate-800 outline-none cursor-pointer"
                        value={selectedLang}
                        onChange={(e) => {
                          const newLangId = e.target.value as LanguageId;
                          const oldLangObj = LANGUAGES.find((l) => l.id === selectedLang);
                          const newLangObj = LANGUAGES.find((l) => l.id === newLangId);
                          if (text === oldLangObj?.sampleText && newLangObj) {
                            setText(newLangObj.sampleText);
                          } else if (text === oldLangObj?.multiSampleText && newLangObj) {
                            setText(newLangObj.multiSampleText);
                          }
                          setSelectedLang(newLangId);
                        }}
                      >
                        {LANGUAGES.map((lang) => (
                          <option key={lang.id} value={lang.id}>
                            {lang.name} {lang.nativeName ? `(${lang.nativeName})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {inputMode === "tts" && !isMultiSpeaker && (
                    <div>
                      <label htmlFor="voice" className="block text-xs font-medium text-slate-600 mb-1.5">
                        {t("Voice Type")}
                      </label>
                      <select
                        id="voice"
                        className="w-full h-11 px-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-slate-800 outline-none cursor-pointer"
                        value={voice}
                        onChange={(e) => setVoice(e.target.value as Voice)}
                      >
                        {VOICES.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="effect"
                      className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1.5"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t("Effects")}</span>
                    </label>
                    <select
                      id="effect"
                      className="w-full h-11 px-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-slate-800 outline-none disabled:opacity-50 cursor-pointer"
                      value={voiceEffect}
                      onChange={(e) => handleEffectChange(e.target.value)}
                      disabled={isApplyingEffect || (!originalAudioData && audioData === null)}
                    >
                      <option value="none">{t("None")}</option>
                      <option value="little_girl">{t("Little Girl")}</option>
                      <option value="little_boy">{t("Little Boy")}</option>
                      <option value="child">{t("Child")}</option>
                      <option value="teenager_girl">{t("Teenager Girl")}</option>
                      <option value="teenager_boy">{t("Teenager Boy")}</option>
                      <option value="young_female">{t("Young Female")}</option>
                      <option value="young_male">{t("Young Male")}</option>
                      <option value="old_man">{t("Old Man")}</option>
                      <option value="chipmunk">{t("Chipmunk")}</option>
                      <option value="monster">{t("Monster")}</option>
                      <option value="alien">{t("Alien")}</option>
                      <option value="robot">{t("Robot")}</option>
                      <option value="cave">{t("Cave Echo")}</option>
                      <option value="radio">{t("Radio")}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="style"
                      className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1.5"
                    >
                      <Activity className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t("Visual Style")}</span>
                    </label>
                    <select
                      id="style"
                      className="w-full h-11 px-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-slate-800 outline-none cursor-pointer"
                      value={visualizerStyle}
                      onChange={(e) => setVisualizerStyle(e.target.value as VisualizerStyle)}
                    >
                      <option value="bars">{t("Bars")}</option>
                      <option value="wave">{t("Wave")}</option>
                      <option value="circle">{t("Circular Pulse")}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="speed"
                      className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <FastForward className="w-3.5 h-3.5 text-slate-400" />
                        {t("Speed")}
                      </span>
                      <span className="font-mono-tabular text-slate-700">{playbackRate.toFixed(1)}x</span>
                    </label>
                    <div className="h-11 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5">
                      <input
                        id="speed"
                        type="range"
                        min="0.5"
                        max="2"
                        step="0.1"
                        value={playbackRate}
                        onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="volume"
                      className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                        {t("Volume")}
                      </span>
                      <span className="font-mono-tabular text-slate-700">{Math.round(volume * 100)}%</span>
                    </label>
                    <div className="h-11 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5">
                      <input
                        id="volume"
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  </div>
                </div>

                {/* TTS Mode Content */}
                {inputMode === "tts" && (
                  <div className="space-y-6 pt-2 border-t border-slate-100">
                    {/* Multi-speaker Config */}
                    {isMultiSpeaker && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-slate-500" />
                          <h3 className="text-sm font-semibold text-slate-800">{t("Speaker Configuration")}</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1.5">
                              {t("Speaker 1")}
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={speaker1Name}
                                onChange={(e) => setSpeaker1Name(e.target.value)}
                                className="flex-1 min-w-0 h-11 px-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 text-sm outline-none"
                                placeholder={t("Name (e.g. Interviewer)")}
                              />
                              <select
                                value={speaker1Voice}
                                onChange={(e) => setSpeaker1Voice(e.target.value as Voice)}
                                className="w-28 h-11 px-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 text-sm outline-none cursor-pointer"
                              >
                                {VOICES.map((v) => (
                                  <option key={v} value={v}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1.5">
                              {t("Speaker 2")}
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={speaker2Name}
                                onChange={(e) => setSpeaker2Name(e.target.value)}
                                className="flex-1 min-w-0 h-11 px-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 text-sm outline-none"
                                placeholder={t("Name (e.g. Guest)")}
                              />
                              <select
                                value={speaker2Voice}
                                onChange={(e) => setSpeaker2Voice(e.target.value as Voice)}
                                className="w-28 h-11 px-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 text-sm outline-none cursor-pointer"
                              >
                                {VOICES.map((v) => (
                                  <option key={v} value={v}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500">
                          {t("Note: Format your text with speaker names preceding their dialogue")} (
                          <strong>{speaker1Name || "Interviewer"}:</strong> {t("Hello!")}{" "}
                          <strong>{speaker2Name || "Guest"}:</strong> {t("Hi there!")})
                        </p>
                      </div>
                    )}

                    {/* AI Script Assistant (Available in both Monologue & Conversation) */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                      <div className="flex items-center gap-2 mb-2.5">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        <h3 className="text-xs font-semibold text-slate-800">{t("Script Generation")}</h3>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && topic.trim() && !isGeneratingScript) {
                              handleGenerateScript();
                            }
                          }}
                          placeholder={t("Enter a topic for the script...")}
                          className="flex-1 h-10 px-3.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 text-sm outline-none"
                        />
                        <button
                          onClick={handleGenerateScript}
                          disabled={isGeneratingScript || !topic.trim()}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 h-10 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isGeneratingScript ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>{t("Generating Script...")}</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-4 h-4" />
                              <span>{t("Generate Script")}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Text Editor */}
                    <div>
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                        <label htmlFor="text" className="text-sm font-medium text-slate-700">
                          {t("Text to Speech")}
                        </label>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-400 font-mono-tabular">
                            {text.length} {t("characters")}
                          </span>
                          <select
                            className="bg-white border border-slate-200 rounded-lg text-xs sm:text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-600 cursor-pointer"
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === "podcast") {
                                setText(
                                  "Welcome back to 'Deep Dives'. Today we are exploring the uncharted territories of artificial intelligence, and what it means for our daily lives. So grab your coffee, sit back, and let's jump right into it."
                                );
                              } else if (val === "interview") {
                                setText(
                                  isMultiSpeaker
                                    ? `${speaker1Name}: Thanks for joining us today. Can you tell us about your latest project?\n${speaker2Name}: Of course! It's an absolute pleasure to be here. We've been working on something truly revolutionary.`
                                    : "Interviewer: Thanks for joining us today. Can you tell us about your latest project?\nGuest: Of course! It's an absolute pleasure to be here."
                                );
                              } else if (val === "storytelling") {
                                setText(
                                  "The wind howled through the ancient trees, carrying whispers of forgotten legends. She pulled her cloak tighter, her eyes fixed on the faintly glowing ruins in the distance. The journey had just begun."
                                );
                              } else {
                                setText("");
                              }
                              e.target.value = "presets";
                            }}
                            defaultValue="presets"
                          >
                            <option value="presets" disabled>
                              {t("Load a preset...")}
                            </option>
                            <option value="podcast">{t("Podcast Intro")}</option>
                            <option value="interview">{t("Interview")}</option>
                            <option value="storytelling">{t("Storytelling")}</option>
                            <option value="custom">{t("Clear Text")}</option>
                          </select>
                        </div>
                      </div>
                      <textarea
                        id="text"
                        rows={6}
                        dir={textDir}
                        className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-shadow resize-y text-slate-800 text-base leading-relaxed outline-none"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={t("Enter text to convert to speech...")}
                      />
                    </div>
                  </div>
                )}

                {/* Upload Mode Content */}
                {inputMode === "upload" && (
                  <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-center bg-slate-50/60">
                    <Upload className="w-10 h-10 text-slate-400 mb-3" />
                    <h3 className="text-base font-semibold text-slate-900 mb-1">{t("Upload Audio")}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mb-5">
                      {t("WAV, MP3, AAC, M4A, OGG up to 50MB")}
                    </p>
                    <label className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-6 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      <span>{t("Choose Audio File")}</span>
                      <input type="file" accept="audio/*" onChange={handleUploadAudio} className="hidden" />
                    </label>
                  </div>
                )}

                {/* Record Mode Content */}
                {inputMode === "record" && (
                  <div className="p-8 border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center bg-slate-50/50">
                    <div
                      className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all ${
                        isRecording ? "bg-red-100 text-red-600 ring-4 ring-red-100" : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      <Mic className="w-7 h-7" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mb-1">
                      {isRecording ? t("Recording...") : t("Record Audio")}
                    </h3>
                    {isRecording ? (
                      <p className="text-sm font-mono-tabular font-semibold text-red-600 mb-5">
                        {formatSeconds(recordingSeconds)}
                      </p>
                    ) : (
                      <p className="text-xs sm:text-sm text-slate-500 mb-5">
                        {t("Use your microphone to record a custom voice clip")}
                      </p>
                    )}
                    {isRecording ? (
                      <button
                        onClick={stopRecording}
                        className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2.5 px-7 rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Square className="w-4 h-4 fill-current" />
                        <span>{t("Stop Recording")}</span>
                      </button>
                    ) : (
                      <button
                        onClick={startRecording}
                        disabled={isLoading}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-7 rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Mic className="w-4 h-4" />
                        <span>{t("Record")}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Live Audio Visualizer & Peak Meter (forced LTR for accurate waveforms/bars) */}
                <div className="flex gap-3 h-24" dir="ltr">
                  <div className="flex-1 bg-slate-50 rounded-xl overflow-hidden border border-slate-200 flex items-end px-2 pt-2 pb-0">
                    <canvas ref={canvasRef} width={800} height={200} className="w-full h-full" />
                  </div>
                  <div
                    className="w-7 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 p-1 flex flex-col justify-end relative"
                    title="Peak Level (dB)"
                  >
                    <div
                      ref={meterRef}
                      className="w-full bg-gradient-to-t from-green-500 via-yellow-400 to-red-500 rounded-[2px] transition-all duration-75"
                      style={{ height: "0%" }}
                    />
                  </div>
                </div>

                {/* Processing indicator */}
                {isApplyingEffect && (
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3.5 py-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>{t("Applying effect...")}</span>
                  </div>
                )}

                {/* Error Banner */}
                {error && (
                  <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-sm flex items-center justify-between gap-3 border border-red-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                      <span className="break-words">{error}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {inputMode === "tts" && text.trim() && (
                        <button
                          onClick={handleGenerate}
                          disabled={isLoading}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{t("Retry")}</span>
                        </button>
                      )}
                      <button
                        onClick={() => setError("")}
                        className="text-slate-400 hover:text-slate-600 p-1 text-sm cursor-pointer"
                        aria-label="Dismiss"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}

                {/* Primary Transport & Export Controls */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  {inputMode === "tts" && (
                    <button
                      onClick={handleGenerate}
                      disabled={isLoading || !text.trim()}
                      className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>{t("Generating Audio...")}</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-5 h-5" />
                          <span>{t("Generate Audio")}</span>
                        </>
                      )}
                    </button>
                  )}

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                    {audioData && (
                      <button
                        onClick={() => playPCMBase64(audioData)}
                        disabled={isPlaying || isLoading}
                        className="flex-1 sm:flex-initial bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium py-3 px-5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>{t("Preview")}</span>
                      </button>
                    )}

                    <button
                      onClick={stopAudio}
                      disabled={!isPlaying}
                      className="flex-1 sm:flex-initial bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      <span>{t("Stop")}</span>
                    </button>

                    <div className="flex bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                      <select
                        value={exportFormat}
                        onChange={(e) => setExportFormat(e.target.value as "wav" | "mp3" | "aac")}
                        disabled={!audioData || isLoading || isConverting}
                        aria-label={t("Export Format")}
                        className="bg-transparent text-slate-700 font-medium py-3 ps-3.5 pe-8 focus:outline-none disabled:opacity-50 text-sm border-e border-slate-200 appearance-none cursor-pointer"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                          backgroundPosition: isAppRtl ? "left 0.45rem center" : "right 0.45rem center",
                          backgroundRepeat: "no-repeat",
                          backgroundSize: "1.25em 1.25em",
                        }}
                      >
                        <option value="wav">WAV</option>
                        <option value="mp3">MP3</option>
                        <option value="aac">AAC</option>
                      </select>
                      <button
                        onClick={handleDownload}
                        disabled={!audioData || isLoading || isConverting}
                        className="hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer"
                        title={t("Export Audio")}
                      >
                        {isConverting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Unified Post-Processing Workbench (Clean single-level tabbed UI, no nested cards) */}
                {audioData && (
                  <div className="pt-6 border-t border-slate-200 space-y-5">
                    {/* Clean unboxed Audio Metadata Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <Info className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-700">{t("Audio Metadata")}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {t("Duration")}: {audioDuration.toFixed(2)}s
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">24 kHz</span>
                        <span aria-hidden="true">·</span>
                        <span>{t("Mono")}</span>
                      </div>

                      {isModifiedFromOriginal && (
                        <button
                          onClick={resetToOriginalAudio}
                          disabled={isApplyingEffect}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t("Reset Original")}</span>
                        </button>
                      )}
                    </div>

                    {/* Workbench Segmented Tabs */}
                    <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                      <button
                        onClick={() => setWorkbenchTab("trim")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          workbenchTab === "trim"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>{t("Trim")}</span>
                      </button>
                      <button
                        onClick={() => setWorkbenchTab("echo")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          workbenchTab === "echo"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5" />
                        <span>{t("Echo")}</span>
                      </button>
                      <button
                        onClick={() => setWorkbenchTab("noise")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          workbenchTab === "noise"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Filter className="w-3.5 h-3.5" />
                        <span>{t("Noise")}</span>
                      </button>
                      <button
                        onClick={() => setWorkbenchTab("vocal")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          workbenchTab === "vocal"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t("Vocal & Gain")}</span>
                      </button>
                    </div>

                    {/* Workbench Active Panel */}
                    {workbenchTab === "trim" && (
                      <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600">
                          <span>{t("Trim Audio")}</span>
                          <span className="font-mono-tabular text-slate-500">
                            {t("Selected: ")}
                            {Math.max(0, trimEnd - trimStart).toFixed(1)}s / {audioDuration.toFixed(1)}s
                          </span>
                        </div>

                        {/* Dual range trimmer forced LTR so slider handles align with visual track */}
                        <div className="relative h-7 flex items-center px-2" dir="ltr">
                          <div className="absolute left-2 right-2 h-2 bg-slate-200 rounded-lg overflow-hidden">
                            <div
                              className="absolute h-full bg-blue-600"
                              style={{
                                left: `${(trimStart / safeDuration) * 100}%`,
                                width: `${Math.max(0, ((trimEnd - trimStart) / safeDuration) * 100)}%`,
                              }}
                            />
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={audioDuration}
                            step={0.1}
                            value={trimStart}
                            aria-label="Trim Start"
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (val <= trimEnd - 0.1) setTrimStart(val);
                            }}
                            className="absolute left-0 right-0 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-grab z-10"
                          />
                          <input
                            type="range"
                            min={0}
                            max={audioDuration}
                            step={0.1}
                            value={trimEnd}
                            aria-label="Trim End"
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (val >= trimStart + 0.1) setTrimEnd(val);
                            }}
                            className="absolute left-0 right-0 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-grab z-20"
                          />
                        </div>

                        <div className="flex justify-between text-xs font-mono-tabular text-slate-500">
                          <span>
                            {t("Start: ")}
                            {trimStart.toFixed(1)}s
                          </span>
                          <span>
                            {t("End: ")}
                            {trimEnd.toFixed(1)}s
                          </span>
                        </div>
                      </div>
                    )}

                    {workbenchTab === "echo" && (
                      <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="flex justify-between text-xs font-medium text-slate-600 mb-2">
                              <span>{t("Echo Delay")}</span>
                              <span className="font-mono-tabular">{echoDelay.toFixed(2)}s</span>
                            </label>
                            <input
                              type="range"
                              min={0.1}
                              max={1.0}
                              step={0.05}
                              value={echoDelay}
                              onChange={(e) => setEchoDelay(Number(e.target.value))}
                              className="w-full accent-blue-600 cursor-pointer"
                            />
                          </div>
                          <div>
                            <label className="flex justify-between text-xs font-medium text-slate-600 mb-2">
                              <span>{t("Echo Feedback")}</span>
                              <span className="font-mono-tabular">{Math.round(echoFeedback * 100)}%</span>
                            </label>
                            <input
                              type="range"
                              min={0.1}
                              max={0.9}
                              step={0.05}
                              value={echoFeedback}
                              onChange={(e) => setEchoFeedback(Number(e.target.value))}
                              className="w-full accent-blue-600 cursor-pointer"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button
                            onClick={applyCustomEcho}
                            disabled={isApplyingEffect || !originalAudioData}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                          >
                            {isApplyingEffect ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Wand2 className="w-4 h-4" />
                            )}
                            <span>{t("Apply Custom Echo")}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {workbenchTab === "noise" && (
                      <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                              {t("Noise Reduction Preset")}
                            </label>
                            <select
                              className="w-full h-10 px-3 border border-slate-200 rounded-lg text-sm bg-white cursor-pointer outline-none"
                              onChange={(e) => setNoiseThreshold(Number(e.target.value))}
                              value={noiseThreshold > 0.08 ? 0.1 : noiseThreshold > 0.03 ? 0.04 : 0.02}
                            >
                              <option value={0.02}>{t("Light (Low Noise)")}</option>
                              <option value={0.04}>{t("Moderate")}</option>
                              <option value={0.1}>{t("Aggressive (Heavy Noise)")}</option>
                            </select>
                          </div>
                          <div>
                            <label className="flex justify-between text-xs font-medium text-slate-600 mb-2">
                              <span>{t("Noise Threshold")}</span>
                              <span className="font-mono-tabular">{Math.round(noiseThreshold * 100)}%</span>
                            </label>
                            <input
                              type="range"
                              min={0.01}
                              max={0.2}
                              step={0.01}
                              value={noiseThreshold}
                              onChange={(e) => setNoiseThreshold(Number(e.target.value))}
                              className="w-full accent-blue-600 cursor-pointer"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button
                            onClick={applyNoiseRemoval}
                            disabled={isApplyingEffect || !originalAudioData}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                          >
                            {isApplyingEffect && noiseRemovalProgress !== null ? (
                              <span className="font-mono-tabular text-xs">{noiseRemovalProgress}%</span>
                            ) : isApplyingEffect ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Wand2 className="w-4 h-4" />
                            )}
                            <span>
                              {isApplyingEffect && noiseRemovalProgress !== null
                                ? t("Removing Noise...")
                                : t("Apply Noise Removal")}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {workbenchTab === "vocal" && (
                      <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-5">
                        {/* Vocal Isolation / Removal */}
                        <div className="space-y-3">
                          <label className="block text-xs font-medium text-slate-600">{t("Vocal Mode")}</label>
                          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                            <div className="flex bg-slate-200/70 p-1 rounded-lg flex-1">
                              <button
                                onClick={() => setVocalMode("keep")}
                                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-md transition-all cursor-pointer ${
                                  vocalMode === "keep"
                                    ? "bg-white text-slate-900 shadow-sm"
                                    : "text-slate-600 hover:text-slate-900"
                                }`}
                              >
                                {t("Keep Vocals")}
                              </button>
                              <button
                                onClick={() => setVocalMode("remove")}
                                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-md transition-all cursor-pointer ${
                                  vocalMode === "remove"
                                    ? "bg-white text-slate-900 shadow-sm"
                                    : "text-slate-600 hover:text-slate-900"
                                }`}
                              >
                                {t("Remove Vocals")}
                              </button>
                            </div>
                            <button
                              onClick={applyVocalProcessing}
                              disabled={isApplyingEffect || !originalAudioData}
                              className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                            >
                              {isApplyingEffect && vocalProcessingProgress !== null ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Filter className="w-4 h-4" />
                              )}
                              <span>
                                {isApplyingEffect && vocalProcessingProgress !== null
                                  ? t("Processing Vocals...")
                                  : t("Apply Vocal Effect")}
                              </span>
                            </button>
                          </div>
                        </div>

                        <div className="border-t border-slate-200 pt-4 space-y-3">
                          <label className="flex justify-between text-xs font-medium text-slate-600">
                            <span>{t("Gain Multiplier")}</span>
                            <span className="font-mono-tabular">{gainMultiplier.toFixed(1)}x</span>
                          </label>
                          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                            <input
                              type="range"
                              min={0.1}
                              max={5.0}
                              step={0.1}
                              value={gainMultiplier}
                              onChange={(e) => setGainMultiplier(Number(e.target.value))}
                              className="flex-1 accent-blue-600 cursor-pointer"
                            />
                            <button
                              onClick={applyGainBoost}
                              disabled={isApplyingEffect || !originalAudioData}
                              className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                            >
                              {isApplyingEffect && gainBoostProgress !== null ? (
                                <span className="font-mono-tabular text-xs">{gainBoostProgress}%</span>
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                              <span>
                                {isApplyingEffect && gainBoostProgress !== null
                                  ? t("Boosting Volume...")
                                  : t("Apply Volume Boost")}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar: Recent Generations */}
            <aside className="w-full flex flex-col gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-500" />
                    <h2 className="text-sm font-semibold text-slate-900">{t("Recent Generation")}</h2>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono-tabular text-slate-500">{history.length}/5</span>
                    {history.length > 0 && (
                      <button
                        onClick={clearAllHistory}
                        className="text-xs text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        title={t("Clear All")}
                      >
                        {t("Clear All")}
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-slate-50/40 space-y-2.5 max-h-[600px] overflow-y-auto">
                  {history.length === 0 ? (
                    <div className="text-center py-10 px-4">
                      <div className="w-11 h-11 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Clock className="w-5 h-5 text-slate-400" />
                      </div>
                      <p className="text-sm text-slate-500">{t("Your recent generations will appear here.")}</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-blue-200 transition-colors"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-sm font-medium text-slate-800 truncate"
                              title={item.topic || item.text || t("Custom Text")}
                            >
                              {item.topic || (item.text ? item.text.slice(0, 40) : t("Custom Text"))}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-1 font-mono-tabular">
                              <span>
                                {new Date(item.timestamp).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.duration.toFixed(1)}s</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {item.isMultiSpeaker ? `${item.speaker1Voice} / ${item.speaker2Voice}` : item.voice}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Always accessible action row (mobile-friendly) */}
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => playPCMBase64(item.audioData, 0, item.duration)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title={t("Play Audio")}
                            >
                              <Play className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => restoreHistoryItem(item)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title={t("Restore Settings")}
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => downloadHistoryItem(item)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title={t("Download Audio")}
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleCopyLink(item)}
                              className="p-1.5 text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors cursor-pointer"
                              title={t(copiedLinkId === item.id ? "Link Copied!" : "Copy Shareable Link")}
                            >
                              {copiedLinkId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-green-600" />
                              ) : (
                                <Link2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                          <button
                            onClick={() => deleteHistoryItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title={t("Delete")}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <ImageStudio t={t} appLang={appLang} />
          </div>
        )}
      </main>
    </div>
  );
}
