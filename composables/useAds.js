// Bigapon / ad config. Ekhane kono slot e ad boshale oi jayga-tei dekhabe,
// null/empty thakle jayga ekdom collapse hoye jabe (layout nosto hobe na).
//
// Format (jekono ekta):
//   { image: '/ads/banner.jpg', link: 'https://...', alt: 'Meril' }
//   { iframe: 'https://ad-server/...', width: 970, height: 90 }
//
// Slot name: belowMenu | rightColumn | bottomBanner | sportsTop | sportsBottom | bangladeshRight | newsSidebar
export const adConfig = {
  belowMenu: null,
  rightColumn: null,
  bottomBanner: null,
  // খেলা সেকশনের ডানদিকে: উপরে একটা, নিচে একটা
  sportsTop: { image: '/ads/ad-1.png', link: '#', alt: 'বিজ্ঞাপন', width: 220 },
  sportsBottom: { image: '/ads/ad-2.png', link: '#', alt: 'বিজ্ঞাপন', width: 130 },
  // বাংলাদেশ সেকশনের তৃতীয় (ডান) কলামে
  bangladeshRight: { image: '/ads/ad-3.png', link: '#', alt: 'বিজ্ঞাপন', width: 280 },
  // খবরের বিস্তারিত পাতার ডান সাইডবারে
  newsSidebar: null
}

export const useAds = () => adConfig
