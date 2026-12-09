// Menu + section (category) er shob hisab ekhane -- header, section page, home feed shobai eta use kore.
// Notun menu add korte: ekta line joda dao (category URL = /<slug>, latest = /collection/latest).

// Kon page-e koyta khobor dekhabe (ekhane change korlei shob jayga-e change hoy)
export const LATEST_LIMIT = 5          // "সর্বশেষ" list: home, news page sidebar, tab -- prottek jaygay 5 ta
export const RELATED_LIMIT = 6         // news page-er "আরও দেখুন": ei khobor-er related 6 ta

// pattern = backend category-r nam / en_name / key_name-er sathe milabe. null = shob khobor.
export const SECTIONS = {
  latest: { label: 'সর্বশেষ', pattern: null },
  bangladesh: {
    label: 'বাংলাদেশ',
    pattern: /\b(bangladesh|national|local)\b|বাংলাদেশ|জাতীয়|দেশীয়/i,
    // Backend-e ei section-er nijer sub-category (children) na thakle ei list-i header dropdown ar section page-e dekhabe.
    // Backend-e sub-category thakle oigulo-i priority pay. Notun sub add korte ekta line joda dao.
    subs: [
      { id: 'capital', label: 'রাজধানী', pattern: /dhaka|capital|ঢাকা|রাজধানী/i },
      { id: 'district', label: 'জেলা', pattern: /district|জেলা/i },
      { id: 'coronavirus', label: 'করোনাভাইরাস', pattern: /coronavirus|covid|করোনা/i },
      { id: 'crime', label: 'অপরাধ', pattern: /crime|অপরাধ/i },
      { id: 'environment', label: 'পরিবেশ', pattern: /environment|পরিবেশ/i }
    ]
  },
  politics: { label: 'রাজনীতি', pattern: /\b(politics?|political)\b|রাজনীতি/i },
  world: {
    label: 'বিশ্ব',
    pattern: /\b(world|international|global)\b|বিশ্ব|আন্তর্জাতিক/i,
    // বিশ্ব পাতার নির্দিষ্ট বিষয়গুলো মেনু এবং পাতার লিংক—দুই জায়গাতেই দেখাই।
    preferStaticSubs: true,
    subs: [
      { id: 'iran-war', label: 'ইরান যুদ্ধ', pattern: /\biran\b|ইরান/i },
      { id: 'india', label: 'ভারত', pattern: /\bindia\b|ভারত/i },
      { id: 'pakistan', label: 'পাকিস্তান', pattern: /\bpakistan\b|পাকিস্তান/i },
      { id: 'china', label: 'চীন', pattern: /\bchina\b|চীন/i },
      { id: 'middle-east', label: 'মধ্যপ্রাচ্য', pattern: /middle east|মধ্যপ্রাচ্য/i },
      { id: 'united-states', label: 'যুক্তরাষ্ট্র', pattern: /\b(united states|usa|u\.s\.)\b|যুক্তরাষ্ট্র|আমেরিকা/i },
      { id: 'asia', label: 'এশিয়া', pattern: /\basia\b|এশিয়া/i },
      { id: 'europe', label: 'ইউরোপ', pattern: /\beurope\b|ইউরোপ/i },
      { id: 'africa', label: 'আফ্রিকা', pattern: /\bafrica\b|আফ্রিকা/i },
      { id: 'latin-america', label: 'লাতিন আমেরিকা', pattern: /latin america|লাতিন আমেরিকা/i }
    ]
  },
  business: {
    label: 'বাণিজ্য',
    pattern: /\b(business|economy|finance)\b|বাণিজ্য|অর্থনীতি/i,
    preferStaticSubs: true,
    subs: [
      { id: 'share-market', label: 'শেয়ারবাজার', pattern: /share market|stock market|capital market|শেয়ারবাজার|শেয়ারবাজার|পুঁজিবাজার/i },
      { id: 'bank', label: 'ব্যাংক', pattern: /\bbank(s|ing)?\b|ব্যাংক/i },
      { id: 'industry', label: 'শিল্প', pattern: /\bindustr(y|ies|ial)\b|শিল্প/i },
      { id: 'economy', label: 'অর্থনীতি', pattern: /\beconom(y|ic)\b|অর্থনীতি/i },
      { id: 'world-trade', label: 'বিশ্ববাণিজ্য', pattern: /world trade|international trade|বিশ্ববাণিজ্য|বিশ্ব বাণিজ্য/i },
      { id: 'analysis', label: 'বিশ্লেষণ', pattern: /analysis|বিশ্লেষণ/i },
      { id: 'your-money', label: 'আপনার টাকা', pattern: /your money|personal finance|আপনার টাকা/i },
      { id: 'entrepreneur', label: 'উদ্যোক্তা', pattern: /entrepreneur(ship)?|উদ্যোক্তা/i },
      { id: 'corporate-news', label: 'করপোরেট সংবাদ', pattern: /corporate|করপোরেট|কর্পোরেট/i },
      { id: 'budget-2026-27', label: 'বাজেট ২০২৬-২৭', pattern: /budget.*2026|2026.*budget|বাজেট.*২০২৬|২০২৬.*বাজেট/i },
      { id: 'hat-bazaar', label: 'হাটবাজার', pattern: /hat bazaar|marketplace|হাটবাজার|হাট বাজার/i }
    ]
  },
  opinion: {
    label: 'মতামত',
    pattern: /\b(opinion|editorial|column)\b|মতামত|সম্পাদকীয়/i,
    preferStaticSubs: true,
    subs: [
      { id: 'editorial', label: 'সম্পাদকীয়', pattern: /editorial|সম্পাদকীয়|সম্পাদকীয়/i },
      { id: 'column', label: 'কলাম', pattern: /\bcolumn(s)?\b|কলাম/i },
      { id: 'interview', label: 'সাক্ষাৎকার', pattern: /interview|সাক্ষাৎকার/i },
      { id: 'tribute', label: 'স্মরণ', pattern: /tribute|in memoriam|স্মরণ/i },
      { id: 'response', label: 'প্রতিক্রিয়া', pattern: /response|reaction|প্রতিক্রিয়া|প্রতিক্রিয়া/i },
      { id: 'letters', label: 'চিঠি', pattern: /letter(s)?|চিঠি/i }
    ]
  },
  sports: {
    label: 'খেলা',
    pattern: /\b(sports?)\b|খেলা|ক্রীড়া/i,
    preferStaticSubs: true,
    subs: [
      { id: 'cricket', label: 'ক্রিকেট', pattern: /\bcricket\b|ক্রিকেট/i },
      { id: 'football', label: 'ফুটবল', pattern: /\bfootball\b|ফুটবল/i },
      { id: 'tennis', label: 'টেনিস', pattern: /\btennis\b|টেনিস/i },
      { id: 'other-sports', label: 'অন্যান্য খেলা', pattern: /other sports|অন্যান্য খেলা/i },
      { id: 'interview', label: 'সাক্ষাৎকার', pattern: /interview|সাক্ষাৎকার/i },
      { id: 'photo-feature', label: 'ফটো ফিচার', pattern: /photo feature|photo-feature|ফটো ফিচার/i },
      { id: 'quiz', label: 'কুইজ', pattern: /\bquiz\b|কুইজ/i },
      { id: 'saat-rong', label: 'সাত রং', pattern: /saat rong|সাত রং|সাতরং/i },
      { id: 'video', label: 'ভিডিও', pattern: /\bvideo(s)?\b|ভিডিও/i },
      { id: 'todays-games', label: 'আজকের খেলা', pattern: /today'?s games?|today'?s fixtures?|আজকের খেলা/i }
    ]
  },
  entertainment: {
    label: 'বিনোদন',
    pattern: /\b(entertainment|cinema)\b|বিনোদন/i,
    preferStaticSubs: true,
    subs: [
      { id: 'television', label: 'টেলিভিশন', pattern: /television|\btv\b|টেলিভিশন/i },
      { id: 'ott', label: 'ওটিটি', pattern: /\bott\b|streaming|ওটিটি/i },
      { id: 'tollywood', label: 'টালিউড', pattern: /tollywood|টালিউড/i },
      { id: 'dhallywood', label: 'ঢালিউড', pattern: /dhallywood|ঢালিউড/i },
      { id: 'bollywood', label: 'বলিউড', pattern: /bollywood|বলিউড/i },
      { id: 'hollywood', label: 'হলিউড', pattern: /hollywood|হলিউড/i },
      { id: 'world-cinema', label: 'বিশ্ব চলচ্চিত্র', pattern: /world cinema|বিশ্ব চলচ্চিত্র/i },
      { id: 'music', label: 'গান', pattern: /music|song|গান/i },
      { id: 'drama', label: 'নাটক', pattern: /drama|নাটক/i },
      { id: 'alapon', label: 'আলাপন', pattern: /alapon|আলাপন/i }
    ]
  },
  jobs: {
    label: 'চাকরি',
    pattern: /\b(jobs?|career|employment)\b|চাকরি|নিয়োগ/i,
    preferStaticSubs: true,
    subs: [
      { id: 'news', label: 'খবর', pattern: /\b(job news|employment news)\b|চাকরির খবর|নিয়োগের খবর|খবর/i },
      { id: 'recruitment', label: 'নিয়োগ', pattern: /recruitment|hiring|নিয়োগ|নিয়োগ/i },
      { id: 'advice', label: 'পরামর্শ', pattern: /career advice|job advice|পরামর্শ/i },
      { id: 'interview', label: 'সাক্ষাৎকার', pattern: /interview|সাক্ষাৎকার/i }
    ]
  },
  lifestyle: {
    label: 'জীবনযাপন',
    pattern: /\b(lifestyle)\b|জীবনযাপন|জীবনধারা/i,
    preferStaticSubs: true,
    subs: [
      { id: 'travel', label: 'ভ্রমণ', pattern: /\btravel\b|ভ্রমণ/i },
      { id: 'relationships', label: 'সম্পর্ক', pattern: /relationship(s)?|সম্পর্ক/i },
      { id: 'wellness', label: 'সুস্থতা', pattern: /wellness|health|সুস্থতা|স্বাস্থ্য/i },
      { id: 'horoscope', label: 'রাশি', pattern: /horoscope|zodiac|রাশি/i },
      { id: 'fashion', label: 'ফ্যাশন', pattern: /fashion|ফ্যাশন/i },
      { id: 'style', label: 'স্টাইল', pattern: /style|স্টাইল/i },
      { id: 'beauty', label: 'রূপচর্চা', pattern: /beauty|skincare|রূপচর্চা/i },
      { id: 'home-decor', label: 'গৃহসজ্জা', pattern: /home decor|interior design|গৃহসজ্জা/i },
      { id: 'cooking', label: 'রান্না', pattern: /cooking|recipe|রান্না/i },
      { id: 'shopping', label: 'কেনাকাটা', pattern: /shopping|কেনাকাটা/i }
    ]
  },
  video: {
    label: 'ভিডিও',
    pattern: null, // news_type 3 diye filter hoy ([slug].vue)
    preferStaticSubs: true,
    subs: [
      { id: 'bangladesh', label: 'বাংলাদেশ', pattern: /bangladesh|বাংলাদেশ/i },
      { id: 'bishal-bangla', label: 'বিশাল বাংলা', pattern: /bishal bangla|বিশাল বাংলা/i },
      { id: 'entertainment', label: 'বিনোদন', pattern: /entertainment|বিনোদন/i },
      { id: 'international', label: 'আন্তর্জাতিক', pattern: /international|বিশ্ব|আন্তর্জাতিক/i },
      { id: 'peoples-stories', label: 'মানুষের গল্প', pattern: /people'?s stories?|মানুষের গল্প/i },
      { id: 'lifestyle', label: 'জীবনযাত্রা', pattern: /lifestyle|জীবনযাত্রা|জীবনযাপন/i },
      { id: 'why-how', label: 'কী যে কেন', pattern: /why|how|কী যে কেন/i },
      { id: 'sports', label: 'খেলা', pattern: /sports?|খেলা|ক্রীড়া/i },
      { id: 'miscellaneous', label: 'বিচিত্র', pattern: /miscellaneous|odd|বিচিত্র/i }
    ]
  }
}

// Header-er menu: SECTIONS-er sequence-i menu-r sequence
export const MENU_ITEMS = Object.entries(SECTIONS).map(([slug, { label }]) => ({ slug, label }))
