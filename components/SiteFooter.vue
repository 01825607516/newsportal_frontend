<template>
  <footer v-if="loaded" class="pa-footer">
    <div class="pa-footer__inner">
      <NuxtLink class="pa-footer__brand" to="/" :aria-label="brandName">
        <img v-if="footerLogoUrl" :src="footerLogoUrl" :alt="brandName" class="pa-footer__logo-img">
        <template v-else>
          <span class="pa-footer__sun" aria-hidden="true"></span><strong>{{ site.portal_link || brandName }}</strong>
        </template>
      </NuxtLink>
      <p v-if="site.footer_tagline_bn" class="pa-footer__tagline">{{ site.footer_tagline_bn }}</p>

      <nav v-if="footerSites.length" class="pa-footer__sites" aria-label="অন্যান্য প্রকাশনা">
        <a v-for="item in footerSites" :key="item.label" :href="item.url" target="_blank" rel="noopener">{{ item.label }}</a>
      </nav>

      <div v-if="hasSocials" class="pa-footer__follow-row">
        <div class="pa-footer__follow">
          <span>অনুসরণ করুন</span>
          <div class="pa-footer__socials">
            <a v-if="socials.facebook" class="is-facebook" :href="socials.facebook" target="_blank" rel="noopener" aria-label="Facebook">f</a>
            <a v-if="socials.twitter" class="is-twitter" :href="socials.twitter" target="_blank" rel="noopener" aria-label="X">𝕏</a>
            <a v-if="socials.instagram" class="is-instagram" :href="socials.instagram" target="_blank" rel="noopener" aria-label="Instagram">◎</a>
            <a v-if="socials.youtube" class="is-youtube" :href="socials.youtube" target="_blank" rel="noopener" aria-label="YouTube">▶</a>
            <a v-if="socials.linkedin" class="is-linkedin" :href="socials.linkedin" target="_blank" rel="noopener" aria-label="LinkedIn">in</a>
            <a v-if="socials.tiktok" class="is-tiktok" :href="socials.tiktok" target="_blank" rel="noopener" aria-label="TikTok">♪</a>
          </div>
        </div>
      </div>

      <nav v-if="footerLegal.length" class="pa-footer__legal" aria-label="প্রয়োজনীয় লিংক">
        <template v-for="(item, index) in footerLegal" :key="item.label">
          <i v-if="index"></i>
          <a v-if="item.url" :href="item.url" :target="item.url.startsWith('mailto:') || item.url.startsWith('tel:') ? undefined : '_blank'" rel="noopener">{{ item.label }}</a>
          <span v-else>{{ item.label }}</span>
        </template>
      </nav>
      <p v-if="copyrightLine" class="pa-footer__copyright">{{ copyrightLine }}</p>
      <p v-if="site.footer_builder_name" class="pa-footer__copyright">
        <a v-if="builderUrl" :href="builderUrl" target="_blank" rel="noopener">{{ site.footer_builder_name }}</a>
        <template v-else>{{ site.footer_builder_name }}</template>
      </p>
    </div>
  </footer>
</template>

<script setup>
// Shared site footer: brand, partner sites, social links, legal line.
const route = useRoute()
const isArticlePage = computed(() => route.path === '/news' || Boolean(route.params.newsSlug || route.params.videoSlug))
const { settings: site, loaded, brandName, socials } = useSiteSettings({ immediate: !isArticlePage.value })
const hasSocials = computed(() => Object.values(socials.value).some(Boolean))
const footerLogoUrl = computed(() => safeUrl(site.value.footer_logo_path_url))
const builderUrl = computed(() => safeUrl(site.value.footer_builder_url))
const footerSites = computed(() => [
  { label: 'পরিবার', url: safeUrl(site.value.footer_family_url) },
  { label: site.value.footer_partner_name || '', url: safeUrl(site.value.footer_partner_url) }
].filter((item) => item.label && item.url))
const footerLegal = computed(() => [
  { label: 'নীতিমালা', url: safeUrl(site.value.footer_privacy_url) },
  { label: site.value.email ? `ইমেইল: ${site.value.email}` : '', url: site.value.email ? `mailto:${site.value.email}` : '' },
  { label: site.value.contact ? `যোগাযোগ: ${site.value.contact}` : '', url: '' },
  { label: site.value.address || '', url: '' },
  { label: site.value.registration_no ? `নিবন্ধন নং: ${site.value.registration_no}` : '', url: '' }
].filter((item) => item.label && (item.url || !item.label.startsWith('নীতিমালা'))))
const copyrightLine = computed(() => [site.value.footer_copyright_bn, site.value.editor_info_bn].filter(Boolean).join(' | '))
</script>

<style scoped>
.pa-footer { --pa-w: min(1080px, calc(100% - 32px)); }
.pa-footer { margin-top: 64px; border-top: 3px solid #e1e1e1; background: #fff; color: #222; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.pa-footer__inner { width: var(--pa-w); margin: 0 auto; padding: 52px 0 22px; }
.pa-footer a { color: inherit; text-decoration: none; }
.pa-footer__brand { position: relative; display: inline-flex; align-items: center; gap: 9px; margin-bottom: 58px; font-family: Arial, sans-serif; font-size: 24px; }
.pa-footer__brand strong { font-weight: 700; }
.pa-footer__sun { position: relative; display: inline-block; width: 26px; height: 26px; border-radius: 50%; background: #ed2c2c; }
.pa-footer__sun::before { position: absolute; top: -11px; left: 50%; width: 34px; height: 34px; transform: translateX(-50%); background: repeating-conic-gradient(#ed2c2c 0deg 6deg, transparent 6deg 30deg); -webkit-mask: radial-gradient(circle, transparent 0 10px, #000 11px); mask: radial-gradient(circle, transparent 0 10px, #000 11px); content: ''; }
.pa-footer__sites { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 18px 26px; padding-bottom: 34px; }
.pa-footer__sites a { font-size: 15px; }
.pa-footer__sites a:hover, .pa-footer__legal a:hover { color: #0878e8; }
.pa-footer__follow-row { display: flex; align-items: flex-start; justify-content: space-between; padding: 22px 0 46px; border-top: 3px solid #e1e1e1; }
.pa-footer__follow { display: flex; flex-direction: column; gap: 15px; color: #777; font-size: 13px; }
.pa-footer__socials { display: flex; align-items: center; gap: 24px; }
.pa-footer__socials a { display: grid; width: 36px; height: 36px; padding: 0; place-items: center; border: 0; border-radius: 50%; background: #1877f2; color: #fff; cursor: pointer; font: 700 24px/1 Arial, sans-serif; text-decoration: none; }
.pa-footer__socials .is-twitter { background: #111; font-size: 20px; }
.pa-footer__socials .is-instagram { background: linear-gradient(35deg, #ffbf45, #f02776 55%, #7649cc); font-size: 29px; }
.pa-footer__socials .is-youtube { background: #f00000; font-size: 17px; }
.pa-footer__socials .is-linkedin { background: #0a66c2; font-size: 17px; }
.pa-footer__socials .is-tiktok { background: #111; font-size: 20px; }
.pa-footer__logo-img { display: block; width: auto; max-height: 48px; object-fit: contain; }
.pa-footer__tagline { margin: 0 0 18px; color: #666; font-size: 14px; line-height: 1.6; }
.pa-footer__legal { display: flex; align-items: center; justify-content: center; gap: 15px; padding: 16px 0; border-top: 3px solid #e1e1e1; border-bottom: 3px solid #e1e1e1; }
.pa-footer__legal a { color: #666; font-size: 13px; }
.pa-footer__legal i { width: 7px; height: 7px; border-radius: 50%; background: #c9c9c9; }
.pa-footer__copyright { margin: 10px 0 0; color: #999; font-size: 12px; text-align: center; }
@media (max-width: 860px) {
  .pa-footer__sites { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .pa-footer__legal { flex-wrap: wrap; }
}
@media (max-width: 680px) {
  .pa-footer { margin-top: 36px; }
  .pa-footer__inner { padding-top: 32px; }
  .pa-footer__brand { margin-bottom: 32px; }
  .pa-footer__sites { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; padding-bottom: 24px; }
  .pa-footer__follow-row { flex-direction: column; gap: 28px; padding-bottom: 28px; }
  .pa-footer__legal { gap: 9px; }
}
</style>
