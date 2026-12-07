// Menu + section (category) er shob hisab ekhane -- header, section page, home feed shobai eta use kore.
// Notun menu add korte: ekta line joda dao (slug = URL: /section/<slug>).

// Kon page-e koyta khobor dekhabe (ekhane change korlei shob jayga-e change hoy)
export const LATEST_LIMIT = 5          // "সর্বশেষ" list: home, news page sidebar, tab -- prottek jaygay 5 ta
export const ALL_CATEGORY_LIMIT = 10   // section page-er niche: shob category er shorboshesh 10 ta
export const RELATED_LIMIT = 6         // news page-er "আরও দেখুন": ei khobor-er related 6 ta

// Kon menu-te ম্যাগাজিন + টাইমলাইন UI dekhabe (default: shesh menu = video). Onno menu chaile slug bodlao.
export const MAGAZINE_SLUG = 'video'

// pattern = backend category-r nam / en_name / key_name-er sathe milabe. null = shob khobor.
export const SECTIONS = {
  latest: { label: 'সর্বশেষ', pattern: null },
  bangladesh: { label: 'বাংলাদেশ', pattern: /\b(bangladesh|national|local)\b|বাংলাদেশ|জাতীয়|দেশীয়/i },
  politics: { label: 'রাজনীতি', pattern: /\b(politics?|political)\b|রাজনীতি/i },
  world: { label: 'বিশ্ব', pattern: /\b(world|international|global)\b|বিশ্ব|আন্তর্জাতিক/i },
  business: { label: 'বাণিজ্য', pattern: /\b(business|economy|finance)\b|বাণিজ্য|অর্থনীতি/i },
  opinion: { label: 'মতামত', pattern: /\b(opinion|editorial|column)\b|মতামত|সম্পাদকীয়/i },
  sports: { label: 'খেলা', pattern: /\b(sports?)\b|খেলা|ক্রীড়া/i },
  entertainment: { label: 'বিনোদন', pattern: /\b(entertainment|cinema)\b|বিনোদন/i },
  jobs: { label: 'চাকরি', pattern: /\b(jobs?|career|employment)\b|চাকরি|নিয়োগ/i },
  lifestyle: { label: 'জীবনযাপন', pattern: /\b(lifestyle)\b|জীবনযাপন|জীবনধারা/i },
  video: { label: 'ভিডিও', pattern: null } // news_type 3 diye filter hoy ([slug].vue)
}

// Header-er menu: SECTIONS-er sequence-i menu-r sequence
export const MENU_ITEMS = Object.entries(SECTIONS).map(([slug, { label }]) => ({ slug, label }))
