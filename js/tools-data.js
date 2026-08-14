/* ==========================================================================
   NexVora Tools — Tool Registry
   Single source of truth for every tool. Adding a tool = add an entry here
   + create /tools/<slug>/index.html + /js/tools/<slug>.js
   ========================================================================== */

const NX_CATEGORIES = [
  { id:'math',        name:'Mathematics',  emoji:'🧮', desc:'Calculators for everyday and scientific math' },
  { id:'converters',  name:'Converters',   emoji:'🔄', desc:'Length, weight, temperature and more' },
  { id:'image',       name:'Image',        emoji:'🖼️', desc:'Compress, resize and inspect images' },
  { id:'pdf',         name:'PDF',          emoji:'📄', desc:'Merge, split and build PDFs' },
  { id:'developer',   name:'Developer',    emoji:'💻', desc:'JSON, encoding, hashes and IDs' },
  { id:'security',    name:'Security',     emoji:'🔐', desc:'Passwords, hashes and random secrets' },
  { id:'text',        name:'Text',         emoji:'📝', desc:'Count, clean and reshape text' },
  { id:'datetime',    name:'Date & Time',  emoji:'📅', desc:'Ages, durations and countdowns' },
  { id:'finance',     name:'Finance',      emoji:'💰', desc:'Interest, loans and EMI estimates' },
  { id:'study',       name:'Study',        emoji:'📚', desc:'GPA, focus timers and countdowns' },
  { id:'web',         name:'Web Tools',    emoji:'🌐', desc:'QR codes, color and web utilities' },
];

const NX_TOOLS = [
  {
    id:'calculator', name:'Calculator', slug:'calculator',
    description:'A fast scientific calculator with keyboard support and history.',
    category:'math', subcategory:'Calculators',
    keywords:['calculator','math','arithmetic','scientific','sums'], tags:['popular'],
    icon:'🧮', popular:true, featured:true, offline:true, privacy:'local',
    component:'calculator', relatedTools:['percentage-calculator','gpa-calculator','simple-compound-interest']
  },
  {
    id:'percentage-calculator', name:'Percentage Calculator', slug:'percentage-calculator',
    description:'Find percentages, percentage change and what-percent-of instantly.',
    category:'math', subcategory:'Calculators',
    keywords:['percentage','percent','discount','change'], tags:['popular'],
    icon:'％', popular:true, featured:false, offline:true, privacy:'local',
    component:'percentage-calculator', relatedTools:['calculator','simple-compound-interest','loan-emi-calculator']
  },
  {
    id:'unit-converter', name:'Unit Converter', slug:'unit-converter',
    description:'Convert length, weight, temperature, area, volume, speed and data.',
    category:'converters', subcategory:'Universal',
    keywords:['unit','convert','length','weight','temperature','speed','data','area','volume'], tags:['popular'],
    icon:'🔄', popular:true, featured:true, offline:true, privacy:'local',
    component:'unit-converter', relatedTools:['percentage-calculator','calculator','color-picker-converter']
  },
  {
    id:'age-calculator', name:'Age Calculator', slug:'age-calculator',
    description:'Calculate exact age in years, months, days — and days until your next birthday.',
    category:'datetime', subcategory:'Dates',
    keywords:['age','birthday','date of birth','years old'], tags:['popular'],
    icon:'🎂', popular:true, featured:false, offline:true, privacy:'local',
    component:'age-calculator', relatedTools:['date-difference','days-countdown','gpa-calculator']
  },
  {
    id:'date-difference', name:'Date Difference', slug:'date-difference',
    description:'Find the exact number of days, weeks and months between two dates.',
    category:'datetime', subcategory:'Dates',
    keywords:['date','difference','days between','duration'], tags:[],
    icon:'📆', popular:false, featured:false, offline:true, privacy:'local',
    component:'date-difference', relatedTools:['age-calculator','days-countdown']
  },
  {
    id:'days-countdown', name:'Countdown Timer', slug:'days-countdown',
    description:'Count down the days, hours and minutes to any future date.',
    category:'datetime', subcategory:'Dates',
    keywords:['countdown','days left','event','deadline'], tags:[],
    icon:'⏳', popular:false, featured:false, offline:true, privacy:'local',
    component:'days-countdown', relatedTools:['date-difference','age-calculator','pomodoro-timer']
  },
  {
    id:'image-compressor', name:'Image Compressor', slug:'image-compressor',
    description:'Shrink JPG, PNG and WebP file size right in your browser.',
    category:'image', subcategory:'Optimize',
    keywords:['image','compress','optimize','shrink','photo'], tags:['popular'],
    icon:'🖼️', popular:true, featured:true, offline:true, privacy:'local',
    component:'image-compressor', relatedTools:['image-resizer','color-picker-converter']
  },
  {
    id:'image-resizer', name:'Image Resizer', slug:'image-resizer',
    description:'Resize images to exact dimensions or a percentage, without uploading them.',
    category:'image', subcategory:'Optimize',
    keywords:['image','resize','dimensions','scale','photo'], tags:[],
    icon:'📐', popular:false, featured:false, offline:true, privacy:'local',
    component:'image-resizer', relatedTools:['image-compressor','color-picker-converter']
  },
  {
    id:'json-formatter', name:'JSON Formatter', slug:'json-formatter',
    description:'Format, validate and minify JSON with clear error locations.',
    category:'developer', subcategory:'Data',
    keywords:['json','formatter','validator','minify','pretty print'], tags:['popular'],
    icon:'{ }', popular:true, featured:true, offline:true, privacy:'local',
    component:'json-formatter', relatedTools:['base64-tool','url-encoder-decoder','hash-generator']
  },
  {
    id:'base64-tool', name:'Base64 Encoder / Decoder', slug:'base64-tool',
    description:'Encode text to Base64 or decode Base64 back to plain text.',
    category:'developer', subcategory:'Encoding',
    keywords:['base64','encode','decode'], tags:[],
    icon:'⌘', popular:false, featured:false, offline:true, privacy:'local',
    component:'base64-tool', relatedTools:['url-encoder-decoder','json-formatter','hash-generator']
  },
  {
    id:'url-encoder-decoder', name:'URL Encoder / Decoder', slug:'url-encoder-decoder',
    description:'Percent-encode or decode URLs and query strings.',
    category:'developer', subcategory:'Encoding',
    keywords:['url','encode','decode','percent encoding','uri'], tags:[],
    icon:'🔗', popular:false, featured:false, offline:true, privacy:'local',
    component:'url-encoder-decoder', relatedTools:['base64-tool','json-formatter']
  },
  {
    id:'uuid-generator', name:'UUID Generator', slug:'uuid-generator',
    description:'Generate RFC-4122 v4 UUIDs, one at a time or in bulk.',
    category:'developer', subcategory:'Generators',
    keywords:['uuid','guid','unique id','generator'], tags:[],
    icon:'#', popular:false, featured:false, offline:true, privacy:'local',
    component:'uuid-generator', relatedTools:['hash-generator','password-generator']
  },
  {
    id:'hash-generator', name:'Hash Generator', slug:'hash-generator',
    description:'Generate SHA-256, SHA-384 and SHA-512 hashes from text.',
    category:'security', subcategory:'Hashing',
    keywords:['hash','sha256','sha512','checksum'], tags:[],
    icon:'🔒', popular:false, featured:false, offline:true, privacy:'local',
    component:'hash-generator', relatedTools:['uuid-generator','password-generator','base64-tool']
  },
  {
    id:'password-generator', name:'Password Generator', slug:'password-generator',
    description:'Create strong, random passwords with full control over length and character sets.',
    category:'security', subcategory:'Generators',
    keywords:['password','generator','random','secure','passphrase'], tags:['popular'],
    icon:'🔑', popular:true, featured:true, offline:true, privacy:'local',
    component:'password-generator', relatedTools:['hash-generator','uuid-generator']
  },
  {
    id:'word-counter', name:'Word Counter', slug:'word-counter',
    description:'Count words, characters, sentences and estimated reading time.',
    category:'text', subcategory:'Analyze',
    keywords:['word count','character count','reading time'], tags:['popular'],
    icon:'📝', popular:true, featured:false, offline:true, privacy:'local',
    component:'word-counter', relatedTools:['case-converter','lorem-ipsum-generator']
  },
  {
    id:'case-converter', name:'Text Case Converter', slug:'case-converter',
    description:'Switch text between UPPERCASE, lowercase, Title Case and more.',
    category:'text', subcategory:'Transform',
    keywords:['case','uppercase','lowercase','title case','sentence case'], tags:[],
    icon:'Aa', popular:false, featured:false, offline:true, privacy:'local',
    component:'case-converter', relatedTools:['word-counter','lorem-ipsum-generator']
  },
  {
    id:'lorem-ipsum-generator', name:'Lorem Ipsum Generator', slug:'lorem-ipsum-generator',
    description:'Generate placeholder paragraphs, sentences or words for mockups.',
    category:'text', subcategory:'Generators',
    keywords:['lorem ipsum','placeholder','dummy text'], tags:[],
    icon:'¶', popular:false, featured:false, offline:true, privacy:'local',
    component:'lorem-ipsum-generator', relatedTools:['word-counter','case-converter']
  },
  {
    id:'qr-generator', name:'QR Code Generator', slug:'qr-generator',
    description:'Turn any link or text into a downloadable QR code.',
    category:'web', subcategory:'Utilities',
    keywords:['qr','qr code','generator','link'], tags:['popular'],
    icon:'▦', popular:true, featured:false, offline:false, privacy:'local',
    component:'qr-generator', relatedTools:['color-picker-converter','url-encoder-decoder']
  },
  {
    id:'color-picker-converter', name:'Color Picker & Converter', slug:'color-picker-converter',
    description:'Pick a color and convert instantly between HEX, RGB and HSL.',
    category:'web', subcategory:'Design',
    keywords:['color','hex','rgb','hsl','picker','converter'], tags:[],
    icon:'🎨', popular:false, featured:false, offline:true, privacy:'local',
    component:'color-picker-converter', relatedTools:['image-compressor','qr-generator']
  },
  {
    id:'gpa-calculator', name:'GPA Calculator', slug:'gpa-calculator',
    description:'Calculate your GPA from course grades and credit hours.',
    category:'study', subcategory:'Grades',
    keywords:['gpa','cgpa','grade','credit hours','student'], tags:['popular'],
    icon:'🎓', popular:true, featured:false, offline:true, privacy:'local',
    component:'gpa-calculator', relatedTools:['pomodoro-timer','age-calculator']
  },
  {
    id:'pomodoro-timer', name:'Pomodoro Timer', slug:'pomodoro-timer',
    description:'Stay focused with 25-minute work sessions and short breaks.',
    category:'study', subcategory:'Focus',
    keywords:['pomodoro','focus timer','study timer','productivity'], tags:[],
    icon:'🍅', popular:false, featured:false, offline:true, privacy:'local',
    component:'pomodoro-timer', relatedTools:['stopwatch','days-countdown']
  },
  {
    id:'stopwatch', name:'Stopwatch', slug:'stopwatch',
    description:'A simple stopwatch with lap timing.',
    category:'study', subcategory:'Focus',
    keywords:['stopwatch','timer','laps'], tags:[],
    icon:'⏱️', popular:false, featured:false, offline:true, privacy:'local',
    component:'stopwatch', relatedTools:['pomodoro-timer','days-countdown']
  },
  {
    id:'simple-compound-interest', name:'Interest Calculator', slug:'simple-compound-interest',
    description:'Compare simple vs. compound interest on any principal.',
    category:'finance', subcategory:'Calculators',
    keywords:['interest','simple interest','compound interest','savings'], tags:[],
    icon:'💹', popular:false, featured:false, offline:true, privacy:'local',
    component:'simple-compound-interest', relatedTools:['loan-emi-calculator','percentage-calculator']
  },
  {
    id:'loan-emi-calculator', name:'Loan / EMI Calculator', slug:'loan-emi-calculator',
    description:'Estimate monthly EMI payments and total interest on a loan.',
    category:'finance', subcategory:'Calculators',
    keywords:['loan','emi','mortgage','installment'], tags:[],
    icon:'🏦', popular:false, featured:false, offline:true, privacy:'local',
    component:'loan-emi-calculator', relatedTools:['simple-compound-interest','percentage-calculator']
  },
  {
    id:'pdf-merge', name:'PDF Merge', slug:'pdf-merge',
    description:'Combine multiple PDF files into one, in the order you choose.',
    category:'pdf', subcategory:'Combine',
    keywords:['pdf','merge','combine','join'], tags:['popular'],
    icon:'📄', popular:true, featured:false, offline:false, privacy:'local',
    component:'pdf-merge', relatedTools:['pdf-split','image-to-pdf']
  },
  {
    id:'pdf-split', name:'PDF Split', slug:'pdf-split',
    description:'Extract a page range from a PDF into a new file.',
    category:'pdf', subcategory:'Combine',
    keywords:['pdf','split','extract pages','separate'], tags:[],
    icon:'✂️', popular:false, featured:false, offline:false, privacy:'local',
    component:'pdf-split', relatedTools:['pdf-merge','image-to-pdf']
  },
  {
    id:'image-to-pdf', name:'Image to PDF', slug:'image-to-pdf',
    description:'Turn one or more images into a single downloadable PDF.',
    category:'pdf', subcategory:'Convert',
    keywords:['image to pdf','jpg to pdf','photo to pdf'], tags:[],
    icon:'🖼️', popular:false, featured:false, offline:false, privacy:'local',
    component:'image-to-pdf', relatedTools:['pdf-merge','image-compressor']
  },
];

// Notes shown on every tool page — kept factual and non-legal.
const NX_FINANCE_NOTE = 'This is a calculation utility for estimates only — it is not financial advice.';

function nxToolBySlug(slug){ return NX_TOOLS.find(t => t.slug === slug); }
function nxCategoryById(id){ return NX_CATEGORIES.find(c => c.id === id); }
function nxToolsByCategory(id){ return NX_TOOLS.filter(t => t.category === id); }
function nxPopularTools(){ return NX_TOOLS.filter(t => t.popular); }
function nxFeaturedTools(){ return NX_TOOLS.filter(t => t.featured); }
function nxRelated(tool){ return (tool.relatedTools||[]).map(nxToolBySlug).filter(Boolean); }
