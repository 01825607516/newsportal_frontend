# components/ folder guide

| Folder | কী |
| --- | --- |
| `layout/` | `SiteHeader.vue`, `SiteFooter.vue` — সব page-এর উপরে/নিচে (মেনু আসে `data/sections.js` থেকে) |
| `ads/` | `AdSlot.vue` (নিজের বিজ্ঞাপন, `composables/useAds.js`-এ ঠিক করুন), `GoogleAdSlot.vue` (AdSense, `.env`-এ `NUXT_PUBLIC_ADSENSE_*` লাগে) |
| `news/` | `NewsCardGrid.vue` — খবরের card grid। বিভাগের পাতার "সব বিভাগের সর্বশেষ" আর খবরের পাতার "আরও দেখুন" দুটোই এটা দিয়ে |
| `home/` | হোম পেজের এক একটি অংশ (নিচে) |
| `home/section/` | হোম পেজের "বাকি সেকশন"-এর layout গুলো |

Component-এর নাম: `layout/`, `ads/`, `news/` folder-এর গুলো folder-এর নাম ছাড়া (`<SiteHeader />`, `<AdSlot />`, `<NewsCardGrid />`)। `home/`-এর গুলো `Home` সহ (`<HomeTopGrid />`)। এটা `nuxt.config.ts`-এর `components` setting-এ ঠিক করা।

## হোম পেজ (`pages/index.vue`) কীভাবে সাজানো

`index.vue` শুধু অংশগুলো পরপর বসায়। খবরের হিসাব `composables/useHomeFeed.js`-এ।
প্রতিটি component-এর নিজের style তার `<style>`-এ; সবার কমন style `assets/css/home-shared.css`-এ।

| হোম পেজের অংশ | Component |
| --- | --- |
| উপরের ৩ কলাম (শীর্ষ / লিড / সর্বশেষ + ডানের বিজ্ঞাপন) | `home/TopGrid.vue` |
| আলোচিত বিষয় | `home/Topics.vue` |
| ভিডিও স্লাইডার | `home/Videos.vue` |
| গোলাপি স্ট্রিপ | `home/Strip.vue` |
| সর্বশেষ/ছবি/ভিডিও ট্যাব + খেলা | `home/Sports.vue` |
| বাংলাদেশ + আমার এলাকা | `home/Bangladesh.vue` (এলাকার তালিকা: `data/areas.js`) |
| বিশ্ব | `home/World.vue` |
| বিনোদন, জীবনযাপন, বাণিজ্য, আপনার জন্য, ছবি, বিভাগসমূহ | `home/ExtraSection.vue` → `home/section/*.vue` |

নতুন section যোগ করতে: `home/` বা `home/section/`-এ নতুন `.vue` বানান (নাম থেকে tag হয়, যেমন `home/Foo.vue` → `<HomeFoo />`), তারপর `index.vue`-এ বসান।
