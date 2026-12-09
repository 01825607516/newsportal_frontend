# Pages folder guide

এই folder-এর প্রতিটি `.vue` file ওয়েবসাইটের একটি page। File-এর নাম থেকেই URL তৈরি হয়।

| ওয়েব ঠিকানা | File | কী দেখায় |
| --- | --- | --- |
| `/` | `index.vue` | মূল পাতা (হোম) |
| `/bangladesh`, `/world`, `/video` ... | `[slug].vue` | মেনুর বিভাগের খবর; layout `components/news/SectionPage.vue`-এ |
| `/collection/latest` | `collection/latest.vue` | সব বিভাগের সর্বশেষ খবর |
| `/section/<slug>` | `section/[slug].vue` | পুরোনো বিভাগ URL; নতুন URL-এ redirect করে |
| `/<category-slug>/<news-slug>` | `[category]/[newsSlug].vue` | খবরের slug-ভিত্তিক বিস্তারিত |
| `/news?id=123` | `news.vue` | পুরোনো খবরের URL; এখনও বিস্তারিত দেখায় |
| `/video/<category-slug>/<video-slug>` | `video/[category]/[videoSlug].vue` | ভিডিওর slug-ভিত্তিক বিস্তারিত |
| `/video?id=123` | `video.vue` | পুরোনো ভিডিওর URL; এখনও বিস্তারিত দেখায় |

## সংখ্যা ও মেনু কোথায় বদলাবেন

সব `data/sections.js`-এ:

- `MENU_ITEMS` / `SECTIONS` — মেনুর বিভাগ (নতুন বিভাগ যোগ করতে একটি লাইন)
- `LATEST_LIMIT = 5` — সব জায়গার "সর্বশেষ" (হোম, খবরের পাতার সাইডবার, ট্যাব)
- `RELATED_LIMIT = 6` — খবরের পাতার নিচে "আরও দেখুন"

## পাতাগুলোতে কী কী আছে

- **বিভাগের পাতা**: ওই বিভাগের খবর।
- **খবরের পাতা**: খবর → "আরও দেখুন" (এই খবরের সাথে মিলিয়ে related খবর) → ডানে সর্বশেষ ৫টি।

## নিরাপদ রাখার নিয়ম

- Article-এর HTML `news.vue`-এ `sanitizeArticleHtml` দিয়ে পরিষ্কার হয়। যাচাই ছাড়া `v-html` ব্যবহার করবেন না।
- Backend API token `.env`-এ রাখুন। `NUXT_PUBLIC_` নামের setting browser-এ দেখা যায়, তাই সেখানে secret লিখবেন না।
- URL ঠিক রাখতে page সরানো বা rename করার আগে link গুলো দেখে নিন।
