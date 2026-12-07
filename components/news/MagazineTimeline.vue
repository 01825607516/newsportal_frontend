<template>
  <section class="mt" aria-label="ম্যাগাজিন ভিউ">
    <!-- ========== ১ম UI: পত্রিকা / ম্যাগাজিন লেআউট ========== -->
    <div v-if="view === 'magazine'" class="mag">
      <div class="mag__rule"></div>
      <div class="mag__grid">
        <!-- বাম কলাম -->
        <div class="mag__left">
          <div class="mag__top">
            <div class="mag__date">
              <small>আজ</small>
              <strong>১৭</strong>
              <b>৫</b>
              <span>২০২৬</span>
              <em>সংক্ষিপ্ত পরিচিতি</em>
            </div>
            <div class="mag__tools">
              <label>
                <small>খুঁজুন</small>
                <input type="text" placeholder="এখানে লিখুন" aria-label="খুঁজুন">
              </label>
              <ul>
                <li><small>সোশ্যাল মিডিয়া</small></li>
                <li>ব্লগ</li>
                <li>ফেসবুক</li>
                <li>টুইটার</li>
              </ul>
            </div>
          </div>
          <div class="mag__box mag__box--tall">
            <small>বিশ্বের</small>
            <h2>সবচেয়ে বড়<br>সংগ্রহ</h2>
            <h3>শিল্প ও<br>স্থাপত্যের</h3>
          </div>
        </div>

        <!-- মাঝের কলাম -->
        <div class="mag__mid">
          <p class="mag__label">প্রবেশ বিনামূল্যে</p>
          <div class="ph ph--dark ph--wide"></div>
          <p class="mag__text">উদ্বোধনী সপ্তাহে প্রবেশ সম্পূর্ণ বিনামূল্যে। এই কয়দিন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত খোলা থাকবে।</p>
          <p class="mag__label mag__label--line">প্রতিদিনের পরিচিতি</p>
          <div class="ph ph--dark ph--tall"></div>
          <p class="mag__text">প্রতিদিন বিকেলে একটি পরিচিতি-সফর হবে, যেখানে ভবন ও সংগ্রহ সম্পর্কে জানানো হবে। সফর বিনামূল্যে, শুধু প্রবেশ টিকিট লাগবে।</p>
          <p class="mag__text">নির্দিষ্ট দিনগুলোতে সফরের জন্য সামান্য ফি প্রযোজ্য হতে পারে।</p>
        </div>

        <!-- ডান কলাম -->
        <div class="mag__right">
          <div class="mag__box">
            <small>নতুন</small>
            <h2>উদ্বোধন</h2>
            <h3>নতুন ভবন,<br>নতুন স্থাপত্য</h3>
          </div>
          <p class="mag__label mag__label--right">শুভেচ্ছা বাণী</p>
          <div class="ph ph--light ph--wide"></div>
          <p class="mag__text"><a href="#" @click.prevent>শুভেচ্ছা বাণী</a> — নতুন ভবনের উদ্বোধন উপলক্ষে পরিচালক ও সংগ্রহ-প্রধানের পক্ষ থেকে সবার প্রতি আন্তরিক আমন্ত্রণ।</p>
        </div>
      </div>

      <div class="mt__btnwrap">
        <button type="button" class="mt__btn" @click="go('timeline')">আমাদের ইতিহাস দেখুন</button>
      </div>
    </div>

    <!-- ========== ২য় UI: ভার্টিক্যাল টাইমলাইন ========== -->
    <div v-else class="tl">
      <div class="tl__line" aria-hidden="true"></div>

      <article v-for="(item, i) in items" :key="item.title" class="tl__row" :class="i % 2 === 0 ? 'tl__row--img-left' : 'tl__row--img-right'">
        <div class="tl__img"><div class="ph ph--warm" :class="'ph--v' + (i % 3)"></div></div>
        <div class="tl__dot" aria-hidden="true"><i></i></div>
        <div class="tl__body">
          <p class="tl__year">{{ item.year }}</p>
          <p v-if="item.kicker" class="tl__kicker">{{ item.kicker }}</p>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text1 }}</p>
          <p>{{ item.text2 }}</p>
        </div>
      </article>

      <div class="mt__btnwrap">
        <button type="button" class="mt__btn mt__btn--ghost" @click="go('magazine')">← ফিরে যান</button>
      </div>
    </div>
  </section>
</template>

<script setup>
// শুধু UI: ডেটা/API নেই। প্রথমে ম্যাগাজিন লেআউট, বাটনে চাপলে টাইমলাইন।
const view = ref('magazine')
const go = (next) => {
  view.value = next
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const lorem1 = 'লোরেম ইপসাম ডলর সিট অ্যামেট, কনসেকটেচার অ্যাডিপিসিং এলিট, সেড ডু এইউসমড টেম্পর ইনসিডিডান্ট ইউট ল্যাবর এট ডলর ম্যাগনা অ্যালিকুয়া।'
const lorem2 = 'ভলুপ্টাটেম অ্যাকুসান্টিয়াম ডলোরেমকিউ লডান্টিয়াম, টোটাম রেম অ্যাপেরিয়াম, ইপসা কুয়ে অ্যাব ইলো ইনভেন্টর ভেরিটাটিস এট কুয়াসি আর্কিটেক্টো।'
const items = [
  { year: '১৯৬০–১৯৬৫', kicker: 'প্রতিষ্ঠানের ইতিহাস', title: 'আর্কাইভ', text1: lorem1, text2: lorem2 },
  { year: '১৯৭০–১৯৭৮', kicker: 'স্থানান্তর', title: 'নতুন ঠিকানা', text1: lorem1, text2: lorem2 },
  { year: '১৯৮২–১৯৯৫', kicker: '', title: 'অনুষ্ঠান', text1: lorem1, text2: lorem2 }
]
</script>

<style scoped>
.mt { margin: 6px 0 10px; color: #111; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.mt__btnwrap { display: flex; justify-content: center; margin: 34px 0 6px; }
.mt__btn { padding: 11px 30px; border: 1px solid #111; background: #111; color: #fff; font: inherit; font-size: 15px; letter-spacing: .02em; cursor: pointer; transition: background .2s, color .2s; }
.mt__btn:hover { background: #fff; color: #111; }
.mt__btn--ghost { background: #fff; color: #111; }
.mt__btn--ghost:hover { background: #111; color: #fff; }

/* ---------- ছবির জায়গা (placeholder) ---------- */
.ph { width: 100%; background: #cfcfcf; }
.ph--dark { background: linear-gradient(160deg, #2b2b2b 0%, #5a5a5a 55%, #9b9b9b 100%); }
.ph--light { background: linear-gradient(180deg, #e4e4e4 0%, #b9b9b9 60%, #8c8c8c 100%); }
.ph--wide { aspect-ratio: 1.55; }
.ph--tall { aspect-ratio: 0.9; }
.ph--warm { aspect-ratio: .78; }
.ph--v0 { background: linear-gradient(160deg, #efe9df, #d9d2c5 60%, #bfb7a8); }
.ph--v1 { aspect-ratio: 1.12; background: linear-gradient(140deg, #d9693a, #e8935a 50%, #8d4a2e); }
.ph--v2 { background: linear-gradient(180deg, #e6e1da 0%, #cfc7bb 55%, #a89f90 100%); }

/* ---------- ম্যাগাজিন ---------- */
.mag__rule { height: 3px; margin-bottom: 18px; background: #111; }
.mag__grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; align-items: start; }
.mag__left { display: grid; gap: 20px; }
.mag__top { display: grid; grid-template-columns: 90px 1fr; gap: 14px; border-bottom: 2px solid #111; padding-bottom: 14px; }
.mag__date { display: grid; justify-items: end; text-align: right; line-height: 1; }
.mag__date small, .mag__tools small, .mag__box small, .mag__label { font-size: 10px; letter-spacing: .08em; }
.mag__date strong { margin: 6px 0 2px; font-size: 44px; font-weight: 400; }
.mag__date b { font-size: 26px; font-weight: 400; }
.mag__date span { margin-top: 4px; font-size: 16px; }
.mag__date em { margin-top: 8px; font-size: 9px; font-style: normal; }
.mag__tools label { display: block; margin-bottom: 10px; }
.mag__tools input { width: 100%; margin-top: 4px; padding: 4px 6px; border: 1px solid #999; font: inherit; font-size: 12px; }
.mag__tools ul { margin: 0; padding: 0; list-style: none; text-align: right; font-size: 14px; line-height: 1.8; }
.mag__box { padding: 16px 18px 18px; border: 2px solid #111; text-align: right; }
.mag__box small { display: block; }
.mag__box h2 { margin: 4px 0 6px; font-size: 26px; font-weight: 400; line-height: 1.25; letter-spacing: .03em; }
.mag__box h3 { margin: 0; font-size: 22px; font-weight: 400; line-height: 1.3; }
.mag__box--tall { min-height: 250px; display: flex; flex-direction: column; justify-content: flex-end; }
.mag__box--tall h2 { font-size: 34px; }
.mag__label { margin: 0 0 6px; text-align: right; color: #333; }
.mag__label--line { margin-top: 14px; padding-top: 10px; border-top: 2px solid #111; }
.mag__label--right { margin-top: 18px; padding-top: 10px; border-top: 2px solid #111; }
.mag__text { margin: 8px 0 0; font-family: Georgia, 'Noto Serif Bengali', serif; font-size: 12.5px; line-height: 1.65; }
.mag__text a { color: #b8860b; text-decoration: none; }

/* ---------- টাইমলাইন ---------- */
.tl { position: relative; padding: 10px 0 0; }
.tl__line { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: #bbb; transform: translateX(-.5px); }
.tl__row { position: relative; display: grid; grid-template-columns: 1fr 1fr; align-items: center; margin-bottom: 90px; }
.tl__img { padding: 0 60px; }
.tl__img .ph { max-width: 300px; }
.tl__body { padding: 0 60px; }
.tl__dot { position: absolute; top: 14px; left: 50%; width: 9px; height: 9px; transform: translateX(-50%); }
.tl__dot i { position: absolute; top: 0; left: 0; display: block; width: 9px; height: 9px; border-radius: 50%; background: #444; }
.tl__row--img-left .tl__img { grid-column: 1; justify-self: end; }
.tl__row--img-left .tl__body { grid-column: 2; }
.tl__row--img-right .tl__img { grid-column: 2; grid-row: 1; }
.tl__row--img-right .tl__body { grid-column: 1; grid-row: 1; text-align: right; }
.tl__year { position: absolute; top: 6px; margin: 0; color: #666; font-family: Georgia, serif; font-size: 12px; letter-spacing: .1em; }
.tl__row--img-left .tl__year { left: calc(50% + 28px); }
.tl__row--img-right .tl__year { right: calc(50% + 28px); }
.tl__row--img-left .tl__year::before, .tl__row--img-right .tl__year::after { content: ''; position: absolute; top: 50%; width: 22px; height: 1px; background: #888; }
.tl__row--img-left .tl__year::before { left: -26px; }
.tl__row--img-right .tl__year::after { right: -26px; }
.tl__body { padding-top: 46px; align-self: start; }
.tl__kicker { margin: 0 0 4px; color: #c19a5b; font-family: Georgia, serif; font-size: 11px; font-style: italic; }
.tl__body h3 { margin: 0 0 10px; font-family: Georgia, 'Noto Serif Bengali', serif; font-size: 26px; font-weight: 400; letter-spacing: .08em; }
.tl__body p:not(.tl__year):not(.tl__kicker) { margin: 0 0 10px; max-width: 360px; color: #555; font-size: 12px; line-height: 1.7; }
.tl__row--img-right .tl__body p:not(.tl__year):not(.tl__kicker) { margin-left: auto; }

@media (max-width: 860px) {
  .mag__grid { grid-template-columns: 1fr; }
  .mag__box--tall { min-height: 0; }
  .tl__line { left: 14px; }
  .tl__row { grid-template-columns: 1fr; margin-bottom: 56px; padding-left: 40px; }
  .tl__img, .tl__body { padding: 0; }
  .tl__row--img-left .tl__img, .tl__row--img-right .tl__img { grid-column: 1; grid-row: 2; justify-self: start; margin-top: 16px; }
  .tl__row--img-left .tl__body, .tl__row--img-right .tl__body { grid-column: 1; grid-row: 1; text-align: left; }
  .tl__row--img-right .tl__body p:not(.tl__year):not(.tl__kicker) { margin-left: 0; }
  .tl__dot { left: 14px; }
  .tl__row--img-left .tl__year, .tl__row--img-right .tl__year { left: 40px; right: auto; }
  .tl__row--img-right .tl__year::after { display: none; }
  .tl__row--img-right .tl__year::before { content: ''; position: absolute; top: 50%; left: -26px; width: 22px; height: 1px; background: #888; }
}
</style>
