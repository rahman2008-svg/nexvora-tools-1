/* ==========================================================================
   NexVora Tools — i18n scaffold
   User-facing chrome text lives here (data-i18n keys), not hardcoded in
   markup, so new languages can be added without touching components.
   Only "en" and a partial "bn" are filled in for v1 — the rest fall back
   to English until translated.
   ========================================================================== */

const NX_LANGS = [
  { code:'en', label:'English' },
  { code:'bn', label:'বাংলা' },
  { code:'hi', label:'हिन्दी' },
  { code:'es', label:'Español' },
  { code:'ar', label:'العربية' },
  { code:'fr', label:'Français' },
  { code:'pt', label:'Português' },
];

const NX_I18N = {
  en: {
    'nav.tools':'Tools', 'nav.categories':'Categories', 'nav.popular':'Popular', 'nav.about':'About',
    'hero.eyebrow':'Privacy-first tools',
    'hero.title':'Powerful tools. Private by design.',
    'hero.lede':'A growing collection of fast, useful utilities that work directly in your browser. No account required. No unnecessary uploads.',
    'search.placeholder':'Search tools...',
    'search.label':'What do you need to do?',
    'search.empty':'No tools match your search yet.',
    'section.popular.title':'Reach for these first',
    'section.popular.sub':'The tools people open most.',
    'section.featured.title':'Featured tools',
    'section.featured.sub':'A closer look at a few tools worth trying.',
    'section.categories.title':'Browse by category',
    'section.recent.title':'Recently used',
    'section.recent.empty':'No recently used tools yet.',
    'section.recent.emptySub':'Open a tool and it will appear here.',
    'section.favorites.title':'Favorites',
    'section.why.title':'Why NexVora Tools?',
    'section.privacy.title':'Your data should stay yours.',
    'section.privacy.sub':'Whenever possible, NexVora Tools processes your data directly in your browser instead of uploading it to a server. Many tools process data locally in your browser — check each tool page for its exact privacy status, since not every tool works fully offline.',
    'cta.title':'Pick a tool and get started',
    'cta.sub':'No sign-up. No setup. Just open a tool and go.',
    'footer.tagline':'Every useful tool. One simple place.',
    'footer.rights':'All processing happens in your browser.',
    'theme.toggle':'Toggle theme',
    'lang.toggle':'Change language',
  },
  bn: {
    'nav.tools':'টুলস', 'nav.categories':'ক্যাটাগরি', 'nav.popular':'জনপ্রিয়', 'nav.about':'সম্পর্কে',
    'hero.eyebrow':'প্রাইভেসি-ফার্স্ট টুলস',
    'hero.title':'শক্তিশালী টুল। প্রাইভেসি মাথায় রেখে তৈরি।',
    'hero.lede':'দ্রুত ও দরকারি টুলের একটি বাড়তে থাকা সংগ্রহ, যা সরাসরি আপনার ব্রাউজারে চলে। কোনো অ্যাকাউন্ট লাগে না। অপ্রয়োজনীয় আপলোড নেই।',
    'search.placeholder':'টুল খুঁজুন...',
    'search.label':'আপনার কী দরকার?',
    'search.empty':'আপনার খোঁজের সাথে মিলে এমন কোনো টুল নেই।',
    'section.popular.title':'প্রথমে এগুলো দেখুন',
    'section.popular.sub':'সবচেয়ে বেশি ব্যবহৃত টুল।',
    'section.featured.title':'বিশেষভাবে বাছাইকৃত টুল',
    'section.featured.sub':'চেষ্টা করার মতো কিছু টুল, কাছ থেকে দেখুন।',
    'section.categories.title':'ক্যাটাগরি অনুযায়ী দেখুন',
    'section.recent.title':'সম্প্রতি ব্যবহৃত',
    'section.recent.empty':'এখনো কোনো সম্প্রতি ব্যবহৃত টুল নেই।',
    'section.recent.emptySub':'একটি টুল খুললে সেটি এখানে দেখা যাবে।',
    'section.favorites.title':'পছন্দের',
    'section.why.title':'কেন NexVora Tools?',
    'section.privacy.title':'আপনার ডেটা আপনারই থাকা উচিত।',
    'section.privacy.sub':'যেখানে সম্ভব, NexVora Tools সার্ভারে আপলোড না করে সরাসরি আপনার ব্রাউজারে ডেটা প্রসেস করে। অনেক টুল ব্রাউজারেই স্থানীয়ভাবে চলে — প্রতিটি টুলের সঠিক প্রাইভেসি অবস্থা দেখতে সেই টুলের পাতা দেখুন, কারণ প্রতিটি টুল সম্পূর্ণ অফলাইনে কাজ নাও করতে পারে।',
    'cta.title':'একটি টুল বেছে নিয়ে শুরু করুন',
    'cta.sub':'সাইন-আপ লাগবে না। সেটআপ লাগবে না। শুধু একটি টুল খুলুন।',
    'footer.tagline':'সব দরকারি টুল। এক সহজ জায়গায়।',
    'footer.rights':'সব প্রসেসিং আপনার ব্রাউজারেই হয়।',
    'theme.toggle':'থিম পরিবর্তন',
    'lang.toggle':'ভাষা পরিবর্তন',
  }
};

function nxT(key){
  const lang = NXStore.getLanguage();
  const dict = NX_I18N[lang] || NX_I18N.en;
  return dict[key] || NX_I18N.en[key] || key;
}

function nxApplyTranslations(root){
  (root||document).querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = nxT(el.getAttribute('data-i18n'));
  });
  (root||document).querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.setAttribute('placeholder', nxT(el.getAttribute('data-i18n-placeholder')));
  });
}
