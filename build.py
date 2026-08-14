#!/usr/bin/env python3
"""
NexVora Tools — static site generator.

Single source of truth for the page shell (header/nav/footer) lives here so
it isn't hand-copied into 25+ HTML files. Run with: python3 build.py
Regenerates index.html, categories.html, favorites.html, about.html and
every /tools/<slug>/index.html from the TOOLS list below.

NOTE: js/tools-data.js is the *runtime* registry the browser actually uses
(search, cards, related tools). TOOLS below mirrors it for page generation
(meta tags, breadcrumb, how-to-use / features / FAQ copy). Keep both in
sync when adding a tool.
"""
import os, json, re

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE_URL = "https://nexvoratools.com"

CATEGORIES = [
    ("math", "Mathematics", "🧮", "Calculators for everyday and scientific math"),
    ("converters", "Converters", "🔄", "Length, weight, temperature and more"),
    ("image", "Image", "🖼️", "Compress, resize and inspect images"),
    ("pdf", "PDF", "📄", "Merge, split and build PDFs"),
    ("developer", "Developer", "💻", "JSON, encoding, hashes and IDs"),
    ("security", "Security", "🔐", "Passwords, hashes and random secrets"),
    ("text", "Text", "📝", "Count, clean and reshape text"),
    ("datetime", "Date & Time", "📅", "Ages, durations and countdowns"),
    ("finance", "Finance", "💰", "Interest, loans and EMI estimates"),
    ("study", "Study", "📚", "GPA, focus timers and countdowns"),
    ("web", "Web Tools", "🌐", "QR codes, color and web utilities"),
]
CAT_NAME = {c[0]: c[1] for c in CATEGORIES}

# id, name, description, category, icon, offline(bool)
TOOLS = [
    ("calculator", "Calculator", "A fast scientific calculator with keyboard support and history.", "math", "🧮", True),
    ("percentage-calculator", "Percentage Calculator", "Find percentages, percentage change and what-percent-of instantly.", "math", "％", True),
    ("unit-converter", "Unit Converter", "Convert length, weight, temperature, area, volume, speed and data.", "converters", "🔄", True),
    ("age-calculator", "Age Calculator", "Calculate exact age in years, months, days — and days until your next birthday.", "datetime", "🎂", True),
    ("date-difference", "Date Difference", "Find the exact number of days, weeks and months between two dates.", "datetime", "📆", True),
    ("days-countdown", "Countdown Timer", "Count down the days, hours and minutes to any future date.", "datetime", "⏳", True),
    ("image-compressor", "Image Compressor", "Shrink JPG, PNG and WebP file size right in your browser.", "image", "🖼️", True),
    ("image-resizer", "Image Resizer", "Resize images to exact dimensions or a percentage, without uploading them.", "image", "📐", True),
    ("json-formatter", "JSON Formatter", "Format, validate and minify JSON with clear error locations.", "developer", "{ }", True),
    ("base64-tool", "Base64 Encoder / Decoder", "Encode text to Base64 or decode Base64 back to plain text.", "developer", "⌘", True),
    ("url-encoder-decoder", "URL Encoder / Decoder", "Percent-encode or decode URLs and query strings.", "developer", "🔗", True),
    ("uuid-generator", "UUID Generator", "Generate RFC-4122 v4 UUIDs, one at a time or in bulk.", "developer", "#", True),
    ("hash-generator", "Hash Generator", "Generate SHA-256, SHA-384 and SHA-512 hashes from text.", "security", "🔒", True),
    ("password-generator", "Password Generator", "Create strong, random passwords with full control over length and character sets.", "security", "🔑", True),
    ("word-counter", "Word Counter", "Count words, characters, sentences and estimated reading time.", "text", "📝", True),
    ("case-converter", "Text Case Converter", "Switch text between UPPERCASE, lowercase, Title Case and more.", "text", "Aa", True),
    ("lorem-ipsum-generator", "Lorem Ipsum Generator", "Generate placeholder paragraphs, sentences or words for mockups.", "text", "¶", True),
    ("qr-generator", "QR Code Generator", "Turn any link or text into a downloadable QR code.", "web", "▦", False),
    ("color-picker-converter", "Color Picker & Converter", "Pick a color and convert instantly between HEX, RGB and HSL.", "web", "🎨", True),
    ("gpa-calculator", "GPA Calculator", "Calculate your GPA from course grades and credit hours.", "study", "🎓", True),
    ("pomodoro-timer", "Pomodoro Timer", "Stay focused with 25-minute work sessions and short breaks.", "study", "🍅", True),
    ("stopwatch", "Stopwatch", "A simple stopwatch with lap timing.", "study", "⏱️", True),
    ("simple-compound-interest", "Interest Calculator", "Compare simple vs. compound interest on any principal.", "finance", "💹", True),
    ("loan-emi-calculator", "Loan / EMI Calculator", "Estimate monthly EMI payments and total interest on a loan.", "finance", "🏦", True),
    ("pdf-merge", "PDF Merge", "Combine multiple PDF files into one, in the order you choose.", "pdf", "📄", False),
    ("pdf-split", "PDF Split", "Extract a page range from a PDF into a new file.", "pdf", "✂️", False),
    ("image-to-pdf", "Image to PDF", "Turn one or more images into a single downloadable PDF.", "pdf", "🖼️", False),
]

# Per-tool page copy: how to use / features / FAQ. Kept specific, not generic filler.
CONTENT = {
"calculator": dict(
  steps=["Tap the number and operator keys, or type them on your keyboard.", "Use the parentheses keys for grouped expressions.", "Press = or Enter to see the result.", "Open History to reuse an earlier calculation."],
  features=["Full keyboard support, including Enter and Backspace", "Safe expression parsing — no unsafe eval on your input", "Running history of your last calculations", "Copy any result with one tap"],
  faqs=[("Does this calculator send my numbers anywhere?", "No. Every calculation runs locally in your browser and nothing is transmitted."),
        ("Can I use parentheses and order of operations?", "Yes — standard order of operations (PEMDAS) is respected, including nested parentheses.")]
),
"percentage-calculator": dict(
  steps=["Choose what you want to find: percentage of a number, percentage change, or what-percent-of.", "Enter your two values.", "Read the result instantly — no submit button needed."],
  features=["Three common percentage modes in one tool", "Live results as you type", "Handles negative changes (decreases) correctly", "Copy the result to your clipboard"],
  faqs=[("How is percentage change calculated?", "As ((new − old) / old) × 100, shown with a + or − sign so increases and decreases are clear."),
        ("Can I calculate a discount price?", "Yes — use the \"percentage of a number\" mode to find the discount amount, then subtract it yourself, or use the change mode to check the resulting percentage off.")]
),
"unit-converter": dict(
  steps=["Pick a category — length, weight, temperature and more.", "Choose the unit you're converting from and to.", "Type a value in either field — the other updates instantly."],
  features=["Seven categories: length, weight, temperature, area, volume, speed and data", "Precise conversion factors, not rounded approximations", "Swap direction with one tap", "Keyboard-friendly number inputs"],
  faqs=[("Are the conversions accurate?", "Yes — each category uses standard, precise conversion factors (e.g. exact SI definitions where they exist)."),
        ("Does temperature use the same linear formula as other units?", "No — Celsius, Fahrenheit and Kelvin use their correct offset formulas, not a simple multiplier.")]
),
"age-calculator": dict(
  steps=["Enter your date of birth.", "Optionally change \"as of\" date — it defaults to today.", "See your exact age in years, months and days, plus the countdown to your next birthday."],
  features=["Exact year/month/day breakdown, not just a rounded age", "Days until your next birthday", "Total days lived", "Works for any past date"],
  faqs=[("Does this store my birth date anywhere?", "No — the date stays in your browser tab and is never saved or sent anywhere."),
        ("What if I was born on February 29?", "Your next birthday is calculated correctly even in non-leap years, landing on Feb 28 or Mar 1 depending on convention used by your calendar.")]
),
"date-difference": dict(
  steps=["Pick a start date and an end date.", "See the difference in total days, and broken down into years, months and days."],
  features=["Handles dates in any order automatically", "Shows both a total-day count and a calendar breakdown", "Includes total weeks for quick reference"],
  faqs=[("Can the end date be before the start date?", "Yes — the tool automatically works out the absolute difference either way.")]
),
"days-countdown": dict(
  steps=["Enter a target date (and optional time).", "Watch the live countdown in days, hours, minutes and seconds."],
  features=["Live-updating countdown", "Works for any future date", "Clear message once the date has passed"],
  faqs=[("Does the countdown keep running if I leave the tab open?", "Yes, it updates every second while the page is open.")]
),
"image-compressor": dict(
  steps=["Drop an image or choose one from your device.", "Adjust the quality slider to balance size and clarity.", "Download the compressed image."],
  features=["Runs entirely in your browser using the Canvas API", "Live before/after file size comparison", "Adjustable quality for JPG and WebP output", "No file ever leaves your device"],
  faqs=[("Are my photos uploaded to a server?", "No — compression happens locally using your browser's built-in image encoder."),
        ("Which formats are supported?", "JPG, PNG and WebP images can be compressed; output can be saved as JPG or WebP for the smallest size.")]
),
"image-resizer": dict(
  steps=["Choose an image from your device.", "Enter exact pixel dimensions or a percentage scale.", "Download the resized image."],
  features=["Resize by exact pixels or by percentage", "Optional locked aspect ratio", "Instant preview before download", "Fully local processing"],
  faqs=[("Will resizing reduce image quality?", "Scaling down generally preserves visual quality; scaling up beyond the original resolution may look softer, which is a limit of the source image, not the tool.")]
),
"json-formatter": dict(
  steps=["Paste or type JSON into the input panel.", "Click Format to pretty-print it, or Minify to compress it.", "Copy or download the result."],
  features=["Clear error messages with the line/column of the problem", "One-click minify and format", "Copy or download output", "Handles large JSON documents smoothly"],
  faqs=[("What happens if my JSON is invalid?", "The tool highlights where parsing failed so you can find and fix the issue quickly."),
        ("Is my JSON sent anywhere?", "No — formatting and validation happen entirely in your browser.")]
),
"base64-tool": dict(
  steps=["Type or paste text.", "Choose Encode or Decode.", "Copy the result."],
  features=["Instant two-way conversion", "UTF-8 safe encoding", "Clear error if decoding invalid Base64"],
  faqs=[("Can I decode Base64 that isn't valid text?", "The tool will show an error if the input isn't valid Base64 — binary output beyond plain text isn't rendered.")]
),
"url-encoder-decoder": dict(
  steps=["Paste a URL or query string.", "Choose Encode or Decode.", "Copy the result."],
  features=["Standard percent-encoding (RFC 3986 compatible via encodeURIComponent)", "Two-way conversion", "Great for debugging query parameters"],
  faqs=[("What's the difference between encoding a full URL and a component?", "This tool encodes text as a URL component — safe for query values — rather than leaving reserved URL characters like : and / untouched.")]
),
"uuid-generator": dict(
  steps=["Choose how many UUIDs you need.", "Click Generate.", "Copy one or all of them."],
  features=["Cryptographically strong RFC-4122 v4 UUIDs", "Bulk generation", "One-click copy per ID or all at once"],
  faqs=[("Are these UUIDs unique?", "Each is generated with the browser's cryptographically secure random number generator, making collisions astronomically unlikely.")]
),
"hash-generator": dict(
  steps=["Type or paste your text.", "Choose SHA-256, SHA-384 or SHA-512.", "Copy the resulting hash."],
  features=["Uses the browser's native Web Crypto API", "Three hash strengths", "Nothing is transmitted — hashing happens locally"],
  faqs=[("Can I use this to verify a file's checksum?", "This version hashes text input; paste the file's known hash alongside your own text-based hash to compare manually."),
        ("Is SHA-256 reversible?", "No — hashing is one-way. This tool cannot recover original text from a hash.")]
),
"password-generator": dict(
  steps=["Set your desired length.", "Choose which character sets to include.", "Click Generate and copy the password."],
  features=["Uses a cryptographically secure random source", "Uppercase, lowercase, numbers and symbols toggles", "Live strength indicator", "Nothing is stored or transmitted"],
  faqs=[("Are generated passwords stored anywhere?", "No — passwords are generated locally and never saved or sent, so close the tab and it's gone unless you copied it."),
        ("How strong is \"strong\"?", "The strength indicator is a rough estimate based on length and character variety — for critical accounts, use the maximum length your account allows.")]
),
"word-counter": dict(
  steps=["Paste or type your text.", "See word, character, sentence and paragraph counts update live.", "Check the estimated reading time."],
  features=["Live counts as you type", "Reading time estimate", "Character count with and without spaces"],
  faqs=[("How is reading time estimated?", "Using an average adult silent-reading speed of about 200 words per minute.")]
),
"case-converter": dict(
  steps=["Paste your text.", "Pick a case: UPPERCASE, lowercase, Title Case, Sentence case, or aLtErNaTiNg.", "Copy the converted text."],
  features=["Five case styles", "Instant conversion", "One-click copy"],
  faqs=[("Does it handle punctuation correctly in Sentence case?", "Yes — Sentence case capitalizes the first letter after periods, question marks and exclamation marks.")]
),
"lorem-ipsum-generator": dict(
  steps=["Choose paragraphs, sentences or words, and how many.", "Click Generate.", "Copy the placeholder text."],
  features=["Classic Lorem Ipsum source text", "Paragraph, sentence or word output", "One-click copy"],
  faqs=[("Is this real Latin?", "It's the traditional scrambled Latin-derived placeholder text used across publishing and design since the 1500s — not meant to be readable.")]
),
"qr-generator": dict(
  steps=["Type or paste a link or any text.", "The QR code updates automatically.", "Download it as a PNG."],
  features=["Instant live preview", "Downloadable PNG", "Works for URLs, text, or plain data"],
  faqs=[("Does generating a QR code send my link anywhere?", "The QR image is drawn locally by a small in-browser library; your text is not uploaded to build the code."),
        ("Can I scan it immediately after downloading?", "Yes — the downloaded PNG is a standard QR code readable by any scanner app.")]
),
"color-picker-converter": dict(
  steps=["Pick a color using the picker, or type a HEX/RGB/HSL value.", "See it converted to the other formats instantly.", "Copy any format you need."],
  features=["HEX, RGB and HSL shown together", "Native browser color picker support", "One-click copy per format"],
  faqs=[("Can I paste an RGB value directly?", "Yes — typing into any of the HEX, RGB or HSL fields updates the others automatically.")]
),
"gpa-calculator": dict(
  steps=["Add each course with its letter grade and credit hours.", "The GPA updates automatically as you add rows.", "Remove or edit a course any time."],
  features=["Standard 4.0 grade scale", "Add unlimited course rows", "Automatic credit-weighted average"],
  faqs=[("Which grading scale does this use?", "A standard 4.0 scale (A=4.0 down to F=0.0) — check your institution's exact scale if it differs, since some schools use +/- variants."),
        ("Can I calculate CGPA across semesters?", "Add every course from every semester as rows and the tool will compute your overall credit-weighted average.")]
),
"pomodoro-timer": dict(
  steps=["Press Start to begin a 25-minute focus session.", "Take the short break when it ends.", "After four sessions, take a longer break."],
  features=["Classic 25/5 Pomodoro cycle with a longer break every four rounds", "Sound-free visual alerts", "Pause and reset anytime"],
  faqs=[("Can I change the session length?", "Yes — the work and break durations can be adjusted before starting a session.")]
),
"stopwatch": dict(
  steps=["Press Start to begin timing.", "Press Lap to record a split.", "Press Stop, then Reset when you're done."],
  features=["Lap timing with a full list of splits", "Millisecond precision", "Simple keyboard-friendly controls"],
  faqs=[("Does the stopwatch keep running if I switch tabs?", "Yes — it continues timing in the background while the tab stays open.")]
),
"simple-compound-interest": dict(
  steps=["Enter your principal, annual interest rate, and time period.", "Compare the simple-interest and compound-interest results side by side."],
  features=["Side-by-side simple vs. compound comparison", "Adjustable compounding frequency", "Clear breakdown of interest earned vs. total"],
  faqs=[("Which should I use to estimate real savings growth?", "Compound interest more closely reflects how most savings accounts and investments actually grow, since interest is earned on interest.")]
),
"loan-emi-calculator": dict(
  steps=["Enter the loan amount, annual interest rate, and term.", "See your estimated monthly payment (EMI), total interest, and total repayment."],
  features=["Standard reducing-balance EMI formula", "Total interest and total repayment breakdown", "Instant recalculation as you adjust inputs"],
  faqs=[("Does this include fees or insurance?", "No — this estimates principal and interest only; your actual lender may add fees, taxes or insurance on top.")]
),
"pdf-merge": dict(
  steps=["Choose two or more PDF files.", "Drag to reorder them if needed.", "Click Merge, then download the combined PDF."],
  features=["Reorder files by drag-and-drop before merging", "Handles any number of PDFs in one pass", "Runs using a client-side PDF library — nothing is uploaded to build the file"],
  faqs=[("Is there a file count or size limit?", "Only the limits of your own device's memory — very large PDFs or many files may be slower on low-memory phones."),
        ("Does merging change page content or quality?", "No — pages are copied as-is; merging doesn't re-render or compress them.")]
),
"pdf-split": dict(
  steps=["Choose a PDF file.", "Enter the page range you want (e.g. 2-5).", "Download the extracted pages as a new PDF."],
  features=["Extract any page range", "Preview total page count before choosing a range", "Original file is untouched — this creates a new PDF"],
  faqs=[("Can I extract non-consecutive pages?", "This version supports a single continuous range per export; run it again for another range.")]
),
"image-to-pdf": dict(
  steps=["Choose one or more images.", "Reorder them if needed.", "Click Build PDF and download the result — one image per page."],
  features=["Combine multiple images into a single PDF", "Each image becomes its own page, sized to fit", "Runs using a client-side PDF library — images aren't uploaded to build the file"],
  faqs=[("What image formats are supported?", "JPG, PNG and WebP images can all be combined into one PDF.")]
),
}

# ---------------------------------------------------------------------------

def esc(s): return s.replace('"', '&quot;')

def head_meta(title, desc, canonical, extra=""):
    return f"""  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{canonical}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{canonical}">
  <meta property="og:site_name" content="NexVora Tools">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  <meta name="theme-color" content="#0E9F8E">
  <link rel="manifest" href="/manifest.json">
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/icons/icon-192.png">
  <link rel="stylesheet" href="/css/styles.css">
{extra}"""

def header_html(depth="", active="", include_search=True):
    # All links are root-relative ("/x"), so they resolve correctly no matter
    # how deep the current page is (tools/<slug>/index.html included) as long
    # as the site is served from its root — true on Vercel/GitHub Pages and
    # on a local static server started from the project folder.
    p = ""
    def cur(name): return ' aria-current="page"' if active == name else ''
    search_block = compact_search_html() if include_search else ""
    return f"""  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="container">
      <a class="brand" href="{p}/index.html">
        <span class="mark" aria-hidden="true">N</span>
        <span>NexVora Tools</span>
      </a>
      <nav class="main-nav" aria-label="Primary">
        <a href="{p}/categories.html" data-i18n="nav.tools"{cur('tools')}>Tools</a>
        <a href="{p}/categories.html" data-i18n="nav.categories"{cur('categories')}>Categories</a>
        <a href="{p}/index.html#popular" data-i18n="nav.popular"{cur('popular')}>Popular</a>
        <a href="{p}/about.html" data-i18n="nav.about"{cur('about')}>About</a>
      </nav>
{search_block}
      <div class="header-actions">
        <button class="btn btn-icon btn-ghost" id="themeToggle" aria-label="Toggle theme" data-i18n-title="theme.toggle" title="Toggle theme">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>
        <button class="btn btn-icon btn-ghost" id="langToggle" aria-label="Change language" title="Change language">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20 15 15 0 010-20z"/></svg>
        </button>
        <a class="btn btn-icon btn-ghost" href="{p}/favorites.html" aria-label="Favorites">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 5a5.5 5.5 0 019.5 7c-2.5 4.5-9.5 9-9.5 9z"/></svg>
        </a>
        <button class="btn btn-icon btn-ghost mobile-toggle" id="mobileToggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobileDrawer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
        </button>
      </div>
    </div>
  </header>
  <div class="mobile-drawer" id="mobileDrawer">
    <div class="sheet" role="dialog" aria-label="Menu">
      <a href="{p}/categories.html" data-i18n="nav.tools">Tools</a>
      <a href="{p}/categories.html" data-i18n="nav.categories">Categories</a>
      <a href="{p}/index.html#popular" data-i18n="nav.popular">Popular</a>
      <a href="{p}/favorites.html">Favorites</a>
      <a href="{p}/about.html" data-i18n="nav.about">About</a>
    </div>
  </div>"""

def footer_html(depth=""):
    p = ""
    return f"""  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="brand" style="margin-bottom:10px;">
            <span class="mark" aria-hidden="true">N</span><span>NexVora Tools</span>
          </div>
          <p data-i18n="footer.tagline" style="max-width:32ch;">Every useful tool. One simple place.</p>
        </div>
        <div>
          <h4>Categories</h4>
          <ul>
            <li><a href="{p}/categories.html?id=math">Mathematics</a></li>
            <li><a href="{p}/categories.html?id=developer">Developer</a></li>
            <li><a href="{p}/categories.html?id=image">Image</a></li>
            <li><a href="{p}/categories.html?id=pdf">PDF</a></li>
            <li><a href="{p}/categories.html?id=security">Security</a></li>
          </ul>
        </div>
        <div>
          <h4>Product</h4>
          <ul>
            <li><a href="{p}/categories.html">All tools</a></li>
            <li><a href="{p}/favorites.html">Favorites</a></li>
            <li><a href="{p}/about.html">About</a></li>
          </ul>
        </div>
        <div>
          <h4>Trust</h4>
          <ul>
            <li><span class="badge badge-offline">Works offline</span></li>
            <li><span class="badge badge-privacy">Runs in browser</span></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 NexVora Tools</span>
        <span data-i18n="footer.rights">All processing happens in your browser.</span>
      </div>
    </div>
  </footer>
  <script src="{p}/js/tools-data.js"></script>
  <script src="{p}/js/storage.js"></script>
  <script src="{p}/js/i18n.js"></script>
  <script src="{p}/js/app.js"></script>"""

def compact_search_html():
    return """      <div class="search-wrap header-search" style="max-width:280px;">
        <div class="search-box" style="padding:4px 6px 4px 12px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>
          <input id="nxSearchInput" type="search" placeholder="Search tools..." data-i18n-placeholder="search.placeholder" aria-label="Search tools">
        </div>
        <div class="search-results" id="nxSearchResults" role="listbox"></div>
      </div>"""

def page_wrap(depth, active, title, desc, canonical, body, extra_head="", include_header_search=True):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
{head_meta(title, desc, canonical, extra_head)}
</head>
<body>
{header_html(depth, active, include_header_search)}
  <main id="main">
{body}
  </main>
{footer_html(depth)}
</body>
</html>
"""

# ---------------------------------------------------------------------------
# HOME PAGE
# ---------------------------------------------------------------------------

def build_home():
    body = f"""    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow" data-i18n="hero.eyebrow">Privacy-first tools</span>
          <h1 data-i18n="hero.title">Powerful tools. Private by design.</h1>
          <p class="lede" data-i18n="hero.lede">A growing collection of fast, useful utilities that work directly in your browser. No account required. No unnecessary uploads.</p>
          <div class="search-wrap">
            <label class="visually-hidden" for="nxSearchInput" data-i18n="search.label">What do you need to do?</label>
            <div class="search-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>
              <input id="nxSearchInput" type="search" placeholder="Search tools..." data-i18n-placeholder="search.placeholder" aria-label="Search tools" autocomplete="off">
              <span class="search-kbd">Ctrl K</span>
            </div>
            <div class="search-results" id="nxSearchResults" role="listbox"></div>
          </div>
          <div class="search-examples">
            <button type="button">age</button>
            <button type="button">json</button>
            <button type="button">compress</button>
            <button type="button">qr</button>
            <button type="button">percentage</button>
            <button type="button">base64</button>
          </div>
          <p class="hero-popular"><strong>Popular:</strong> <span id="heroPopularStrip"></span></p>
        </div>
        <div class="readout" aria-hidden="true">
          <div class="readout-head"><span></span><span></span><span></span></div>
          <div class="readout-line" style="animation-delay:.05s"><span class="q">42 × 7</span><span class="r">= 294</span></div>
          <div class="readout-line" style="animation-delay:.15s"><span class="q">10 km</span><span class="r">= 6.21 mi</span></div>
          <div class="readout-line" style="animation-delay:.25s"><span class="q">15% of 240</span><span class="r">= 36</span></div>
          <div class="readout-line" style="animation-delay:.35s"><span class="q">age: 1998-04-12</span><span class="r">27y 4m</span></div>
          <div class="readout-line" style="animation-delay:.45s"><span class="q">sha-256("hi")</span><span class="r">8f434...</span></div>
          <div class="readout-line" style="animation-delay:.55s"><span class="q">#e3f5f2</span><span class="r">rgb(227,245,242)</span></div>
        </div>
      </div>
    </section>

    <section class="section" id="popular" data-reveal>
      <div class="container">
        <div class="section-head">
          <div>
            <h2 data-i18n="section.popular.title">Reach for these first</h2>
            <p data-i18n="section.popular.sub">The tools people open most.</p>
          </div>
          <a class="see-all" href="/categories.html">See all tools →</a>
        </div>
        <div class="tool-grid" id="popularGrid"></div>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="container">
        <div class="section-head">
          <div><h2 data-i18n="section.recent.title">Recently used</h2></div>
        </div>
        <ul class="tool-grid" id="recentGrid" style="grid-template-columns:1fr;"></ul>
        <div class="empty-state" id="recentEmpty">
          <div class="emoji">🕓</div>
          <p data-i18n="section.recent.empty">No recently used tools yet.</p>
          <p style="font-size:12.5px;" data-i18n="section.recent.emptySub">Open a tool and it will appear here.</p>
        </div>
      </div>
    </section>

    <section class="section" id="featuredSection" data-reveal>
      <div class="container">
        <div class="section-head">
          <div>
            <h2 data-i18n="section.featured.title">Featured tools</h2>
            <p data-i18n="section.featured.sub">A closer look at a few tools worth trying.</p>
          </div>
        </div>
        <div class="tool-grid" id="featuredGrid"></div>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="container">
        <div class="section-head">
          <div><h2 data-i18n="section.categories.title">Browse by category</h2></div>
        </div>
        <div class="category-grid" id="categoryGrid"></div>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="container">
        <div class="section-head">
          <div><h2 data-i18n="section.why.title">Why NexVora Tools?</h2></div>
        </div>
        <div class="why-grid">
          <div class="why-card"><span class="emoji" aria-hidden="true">🔒</span><h3>Privacy-first</h3><p>Many tools process data directly in your browser.</p></div>
          <div class="why-card"><span class="emoji" aria-hidden="true">⚡</span><h3>Fast</h3><p>No unnecessary account or server round-trip for local tools.</p></div>
          <div class="why-card"><span class="emoji" aria-hidden="true">🌐</span><h3>No account required</h3><p>Start using any tool immediately.</p></div>
          <div class="why-card"><span class="emoji" aria-hidden="true">📱</span><h3>Works everywhere</h3><p>A responsive experience across desktop, tablet and mobile.</p></div>
          <div class="why-card"><span class="emoji" aria-hidden="true">🧩</span><h3>Growing toolkit</h3><p>A growing collection of practical utilities.</p></div>
        </div>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="container">
        <div class="privacy-section">
          <div>
            <h2 data-i18n="section.privacy.title">Your data should stay yours.</h2>
            <p data-i18n="section.privacy.sub" style="max-width:56ch;">Whenever possible, NexVora Tools processes your data directly in your browser instead of uploading it to a server. Many tools process data locally in your browser — check each tool page for its exact privacy status, since not every tool works fully offline.</p>
          </div>
          <div class="privacy-flow" aria-hidden="true">
            <div class="step">Your device</div>
            <span class="arrow">↓</span>
            <div class="step">Browser</div>
            <span class="arrow">↓</span>
            <div class="step">Tool processing</div>
            <span class="arrow">↓</span>
            <div class="step">Result</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="container">
        <div class="cta-section">
          <h2 data-i18n="cta.title">Pick a tool and get started</h2>
          <p data-i18n="cta.sub">No sign-up. No setup. Just open a tool and go.</p>
          <a class="btn btn-primary" href="/categories.html">Browse all tools →</a>
        </div>
      </div>
    </section>
"""
    extra_head = '<script src="/js/tools-data.js"></script>'
    html = page_wrap("", "tools", "NexVora Tools — Powerful tools. Private by design.",
                      "A privacy-first collection of calculators, converters and everyday utilities that run directly in your browser.",
                      f"{SITE_URL}/", body, extra_head, include_header_search=False)
    # home.js render script appended before closing body via footer already includes app.js; add home.js
    html = html.replace("</body>", '  <script src="/js/home.js"></script>\n</body>')
    write("index.html", html)

# ---------------------------------------------------------------------------
# CATEGORIES PAGE
# ---------------------------------------------------------------------------

def build_categories():
    body = """    <div class="container page-head">
      <h1 id="catTitle">All tools</h1>
      <p id="catSub" style="color:var(--ink-500);">Browse every tool, or pick a category.</p>
    </div>
    <div class="container section" style="padding-top:0;">
      <div id="categoryChips" class="row" style="margin-bottom:24px;"></div>
      <div class="tool-grid" id="toolsGrid"></div>
    </div>
"""
    html = page_wrap("", "categories", "Browse categories — NexVora Tools",
                      "Browse every NexVora Tools utility by category: math, converters, image, developer, security, text, dates, finance, study and web tools.",
                      f"{SITE_URL}/categories.html", body)
    html = html.replace("</body>", '  <script src="/js/categories.js"></script>\n</body>')
    write("categories.html", html)

# ---------------------------------------------------------------------------
# FAVORITES PAGE
# ---------------------------------------------------------------------------

def build_favorites():
    body = """    <div class="container page-head">
      <h1 data-i18n="section.favorites.title">Favorites</h1>
      <p style="color:var(--ink-500);">Tools you've starred, saved locally on this device.</p>
    </div>
    <div class="container section" style="padding-top:0;">
      <div class="tool-grid" id="favGrid"></div>
      <div class="empty-state" id="favEmpty" style="display:none;">
        <div class="emoji">☆</div>
        <p>No favorites yet — tap the star on any tool to save it here.</p>
      </div>
    </div>
"""
    html = page_wrap("", "", "Favorites — NexVora Tools",
                      "Your favorite NexVora Tools utilities, saved locally on this device.",
                      f"{SITE_URL}/favorites.html", body)
    html = html.replace("</body>", '  <script src="/js/favorites.js"></script>\n</body>')
    write("favorites.html", html)

# ---------------------------------------------------------------------------
# ABOUT PAGE
# ---------------------------------------------------------------------------

def build_about():
    body = """    <div class="container page-head">
      <h1>About NexVora Tools</h1>
    </div>
    <div class="container section" style="padding-top:8px; max-width:760px;">
      <p style="font-size:15.5px;">NexVora Tools is a privacy-first, AI-free collection of everyday utilities — calculators, converters, formatters and generators — built to be fast, deterministic and dependable.</p>
      <p>No mandatory accounts. No AI chatbot. No uploading your files to a server just to resize an image or format some JSON. Wherever technically possible, a tool's processing happens entirely inside your browser, on your device.</p>
      <h2 style="font-size:18px;margin-top:28px;">Why AI-free?</h2>
      <p>AI is a poor fit for tools that need the exact same, correct answer every single time. A percentage calculator, a hash generator, a unit converter — these need to be deterministic, auditable and instant. NexVora Tools is built on straightforward, predictable code, not a language model.</p>
      <h2 style="font-size:18px;margin-top:28px;">Privacy</h2>
      <p>Each tool page states clearly whether it runs fully in your browser or needs to contact a server for a specific step. We never upload images, PDFs, passwords or private text unless a tool explicitly says otherwise.</p>
      <h2 style="font-size:18px;margin-top:28px;">Roadmap</h2>
      <p>NexVora Tools launched with a curated set of high-quality tools across math, converters, image, PDF, developer, security, text, dates, finance, study and web categories. More tools are added deliberately — quality first, quantity second.</p>

      <h2 style="font-size:18px;margin-top:36px;">About the Developer</h2>
      <div class="about-card">
        <h3>Prince AR Abdur Rahman</h3>
        <p>Independent App Developer passionate about building modern Android applications, productivity tools, AI-powered experiences, media players, educational apps, and next-generation digital products.</p>
        <div class="contact-links">
          <a class="btn btn-sm" href="https://wa.me/8801707424006" target="_blank" rel="noopener">WhatsApp: 01707424006</a>
          <a class="btn btn-sm" href="https://wa.me/8801796951709" target="_blank" rel="noopener">WhatsApp: 01796951709</a>
          <a class="btn btn-sm" href="https://www.facebook.com/share/1BNn32qoJo/" target="_blank" rel="noopener">Facebook</a>
          <a class="btn btn-sm" href="https://www.instagram.com/ur___abdur____rahman__2008" target="_blank" rel="noopener">Instagram</a>
        </div>
      </div>

      <h2 style="font-size:18px;margin-top:32px;">About the Company</h2>
      <div class="about-card">
        <h3>NexVora Lab's Ofc</h3>
        <p>NexVora Lab's Ofc focuses on creating innovative Android applications designed to improve productivity, entertainment, learning, and digital experiences.</p>
        <p><strong>Mission:</strong> Build fast, beautiful, privacy-friendly, and user-focused applications accessible to everyone.</p>
      </div>

      <h2 style="font-size:18px;margin-top:32px;">Technical Information</h2>
      <div class="result-row"><span class="k">Version</span><span class="v">1.0.0</span></div>

      <h2 style="font-size:18px;margin-top:32px;">Credits</h2>
      <p style="font-size:13.5px;color:var(--ink-500);">
        Developed by Prince AR Abdur Rahman<br>
        Published by NexVora Lab's Ofc<br>
        © 2026 NexVora Lab's Ofc. All Rights Reserved.
      </p>
    </div>
"""
    html = page_wrap("", "about", "About — NexVora Tools",
                      "Why NexVora Tools is AI-free, privacy-first and built for deterministic, dependable everyday utilities — plus who builds it.",
                      f"{SITE_URL}/about.html", body)
    write("about.html", html)

# ---------------------------------------------------------------------------
# TOOL PAGES
# ---------------------------------------------------------------------------

# Extra third-party scripts a specific tool page needs (loaded before its own script)
_PDF_LIB = '<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>'
TOOL_EXTRA_SCRIPTS = {
    "qr-generator": ['<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>'],
    "pdf-merge": [_PDF_LIB],
    "pdf-split": [_PDF_LIB],
    "image-to-pdf": [_PDF_LIB],
}

def build_tool_page(slug, name, desc, cat_id, icon, offline):
    c = CONTENT.get(slug, dict(steps=[], features=[], faqs=[]))
    cat_name = CAT_NAME[cat_id]
    steps_html = "".join(f"<li>{s}</li>" for s in c["steps"])
    feats_html = "".join(f"<li>{f}</li>" for f in c["features"])
    faq_html = "".join(
        f'<details class="faq-item"><summary>{q}</summary><p>{a}</p></details>'
        for q, a in c["faqs"]
    )
    finance_note = ('<p class="hint" style="margin-top:-4px;">This is a calculation utility for estimates only — '
                     'it is not financial advice.</p>') if cat_id == "finance" else ""
    offline_badge = '<span class="badge badge-offline">Works offline</span>' if offline else ""
    library_note = ('<p class="hint" style="margin-top:-4px;">This tool loads a small local-processing library from a '
                     'CDN the first time you open it. Your files are never uploaded to build the result.</p>'
                     ) if (not offline and slug in TOOL_EXTRA_SCRIPTS) else ""

    body = f"""    <div class="container" style="padding-top:24px;">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/index.html">Home</a><span>/</span>
        <a href="/categories.html?id={cat_id}">{cat_name}</a><span>/</span>
        <span aria-current="page">{name}</span>
      </nav>

      <div class="tool-header">
        <div class="titles">
          <div class="icon" aria-hidden="true">{icon}</div>
          <div>
            <h1>{name}</h1>
            <p class="desc">{desc}</p>
          </div>
        </div>
        <div class="tool-actions">
          <button class="fav-btn btn btn-icon" data-fav-slug="{slug}" aria-pressed="false" aria-label="Toggle favorite: {name}">☆</button>
          <button class="btn btn-sm" id="shareBtn">Share tool</button>
        </div>
      </div>
      <div class="tool-badges">
        {offline_badge}
        <span class="badge badge-privacy">Runs in browser</span>
      </div>
      {finance_note}
      {library_note}

      <div class="tool-panel">
        <div id="tool-app" data-tool="{slug}">
          <p class="hint">Loading tool…</p>
        </div>
      </div>

      <div class="info-blocks">
        <div class="info-block">
          <h2>How to use</h2>
          <ol>{steps_html}</ol>
        </div>
        <div class="info-block">
          <h2>Features</h2>
          <ul>{feats_html}</ul>
        </div>
      </div>

      <div class="faq">
        <h2 style="font-size:16px;">FAQ</h2>
        {faq_html}
      </div>

      <div class="related-tools">
        <h2>Related tools</h2>
        <div class="tool-grid" id="relatedGrid"></div>
      </div>
    </div>
"""
    extra_head = f'<script src="/js/tools-data.js"></script>'
    canonical = f"{SITE_URL}/tools/{slug}/"
    html = page_wrap("/..", "", f"{name} — NexVora Tools", desc, canonical, body, extra_head)
    scripts_block = ("\n".join(TOOL_EXTRA_SCRIPTS.get(slug, [])) + "\n") if TOOL_EXTRA_SCRIPTS.get(slug) else ""
    html = html.replace(
        "</body>",
        f'{scripts_block}  <script src="/js/tool-page.js"></script>\n'
        f'  <script src="/js/tools/{slug}.js"></script>\n</body>'
    )
    os.makedirs(os.path.join(ROOT, "tools", slug), exist_ok=True)
    write(f"tools/{slug}/index.html", html)

# ---------------------------------------------------------------------------

def write(rel_path, content):
    full = os.path.join(ROOT, rel_path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content)

def build_sitemap():
    urls = ["", "/categories.html", "/favorites.html", "/about.html"] + [f"/tools/{t[0]}/" for t in TOOLS]
    body = "\n".join(f"  <url><loc>{SITE_URL}{u}</loc></url>" for u in urls)
    xml = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}\n</urlset>\n'
    write("sitemap.xml", xml)

def build_robots():
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n")

if __name__ == "__main__":
    build_home()
    build_categories()
    build_favorites()
    build_about()
    for t in TOOLS:
        build_tool_page(*t)
    build_sitemap()
    build_robots()
    print(f"Built {4 + len(TOOLS)} pages + sitemap.xml + robots.txt")
