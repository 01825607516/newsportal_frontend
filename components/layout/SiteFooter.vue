<template>
  <footer v-if="loaded" class="pa-footer">
    <div class="pa-footer__inner">
      <NuxtLink class="pa-footer__brand" to="/" :aria-label="brandName">
        <img v-if="footerLogoUrl" :src="footerLogoUrl" alt="" class="pa-footer__logo-img">
        <span v-else class="pa-footer__sun" aria-hidden="true"></span>
        <strong>{{ site.portal_link || brandName }}</strong>
      </NuxtLink>
      <p v-if="site.footer_tagline_bn" class="pa-footer__tagline">{{ site.footer_tagline_bn }}</p>

      <nav v-if="footerSites.length" class="pa-footer__sites" aria-label="অন্যান্য প্রকাশনা">
        <a v-for="item in footerSites" :key="item.label" :href="item.url" target="_blank" rel="noopener">{{ item.label }}</a>
      </nav>

      <div v-if="hasSocials || hasAppStores" class="pa-footer__follow-row">
        <div v-if="hasSocials" class="pa-footer__follow">
          <span>{{ site.footer_social_heading || 'অনুসরণ করুন' }}</span>
          <div class="pa-footer__socials">
            <a v-if="socials.facebook" class="is-facebook" :href="socials.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><SocialIcon platform="facebook" /></a>
            <a v-if="socials.twitter" class="is-twitter" :href="socials.twitter" target="_blank" rel="noopener noreferrer" aria-label="X"><SocialIcon platform="twitter" /></a>
            <a v-if="socials.instagram" class="is-instagram" :href="socials.instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><SocialIcon platform="instagram" /></a>
            <a v-if="socials.youtube" class="is-youtube" :href="socials.youtube" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><SocialIcon platform="youtube" /></a>
            <a v-if="socials.linkedin" class="is-linkedin" :href="socials.linkedin" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><SocialIcon platform="linkedin" /></a>
            <a v-if="socials.tiktok" class="is-tiktok" :href="socials.tiktok" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><SocialIcon platform="tiktok" /></a>
          </div>
        </div>
        <div v-if="hasAppStores" class="pa-footer__apps">
          <span>{{ site.footer_apps_heading || 'মোবাইল অ্যাপস ডাউনলোড করুন' }}</span>
          <div class="pa-footer__store-links">
            <a v-if="googlePlayUrl" class="pa-footer__store" :href="googlePlayUrl" target="_blank" rel="noopener noreferrer" aria-label="Google Play থেকে ডাউনলোড করুন">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34a853" d="M3 2.5v19l10-9.5z"/><path fill="#4285f4" d="m3 2.5 13.2 6.7-3.2 2.8z"/><path fill="#fbbc04" d="m13 12 3.2 2.8L3 21.5z"/><path fill="#ea4335" d="m16.2 9.2 4.1 2.1a.8.8 0 0 1 0 1.4l-4.1 2.1L13 12z"/></svg>
              <span><small>GET IT ON</small><strong>Google Play</strong></span>
            </a>
            <a v-if="appStoreUrl" class="pa-footer__store" :href="appStoreUrl" target="_blank" rel="noopener noreferrer" aria-label="App Store থেকে ডাউনলোড করুন">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.8 12.5c0-2 1.6-3 1.7-3.1-.9-1.3-2.3-1.5-2.8-1.6-1.2-.2-2.3.7-2.9.7-.6 0-1.6-.7-2.6-.7-1.3 0-2.5.8-3.2 1.9-1.4 2.3-.4 5.7 1 7.5.7.8 1.4 1.8 2.3 1.8.9 0 1.2-.5 2.2-.5s1.3.5 2.2.5 1.6-.8 2.2-1.8c.7-.9 1-1.8 1-1.9-.1 0-2.1-.8-2.1-2.8ZM15.4 5.9c.5-.6.7-1.4.7-2.3-.8 0-1.7.5-2.2 1.1-.5.6-.8 1.4-.7 2.2.8.1 1.7-.4 2.2-1Z"/></svg>
              <span><small>Download on the</small><strong>App Store</strong></span>
            </a>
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
const { settings: site, loaded, brandName, socials } = useSiteSettings({ immediate: route.path !== '/news' })
const hasSocials = computed(() => Object.values(socials.value).some(Boolean))
const googlePlayUrl = computed(() => safeUrl(site.value.footer_google_play_url))
const appStoreUrl = computed(() => safeUrl(site.value.footer_app_store_url))
const hasAppStores = computed(() => Boolean(googlePlayUrl.value || appStoreUrl.value))
const footerLogoUrl = computed(() => safeUrl(site.value.footer_logo_path_url))
const builderUrl = computed(() => safeUrl(site.value.footer_builder_url))
const footerSites = computed(() => {
  const configured = (site.value.footer_sites || [])
    .map((item) => ({ label: String(item.label || '').trim(), url: safeUrl(item.url) }))
    .filter((item) => item.label && item.url)
  return configured.length ? configured : [
    { label: 'পরিবার', url: safeUrl(site.value.footer_family_url) },
    { label: site.value.footer_partner_name || '', url: safeUrl(site.value.footer_partner_url) }
  ].filter((item) => item.label && item.url)
})
const footerLegal = computed(() => {
  const configured = (site.value.footer_legal_links || [])
    .map((item) => ({ label: String(item.label || '').trim(), url: safeUrl(item.url) }))
    .filter((item) => item.label && item.url)
  return configured.length ? configured : [
    { label: 'নীতিমালা', url: safeUrl(site.value.footer_privacy_url) },
    { label: site.value.email ? `ইমেইল: ${site.value.email}` : '', url: site.value.email ? `mailto:${site.value.email}` : '' },
    { label: site.value.contact ? `যোগাযোগ: ${site.value.contact}` : '', url: '' },
    { label: site.value.address || '', url: '' },
    { label: site.value.registration_no ? `নিবন্ধন নং: ${site.value.registration_no}` : '', url: '' }
  ].filter((item) => item.label && (item.url || !item.label.startsWith('নীতিমালা')))
})
const copyrightLine = computed(() => [site.value.footer_copyright_bn, site.value.editor_info_bn].filter(Boolean).join(' | '))
</script>

<style scoped>
.pa-footer { --pa-w: min(1240px, calc(100% - 32px)); }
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
.pa-footer__socials a { display: grid; width: 36px; height: 36px; padding: 0; place-items: center; border: 0; border-radius: 50%; background: #1877f2; color: #fff; cursor: pointer; text-decoration: none; }
.pa-footer__socials svg { width: 22px; height: 22px; }
.pa-footer__socials .is-twitter { background: #111; }
.pa-footer__socials .is-instagram { background: linear-gradient(35deg, #ffbf45, #f02776 55%, #7649cc); }
.pa-footer__socials .is-youtube { background: #f00000; }
.pa-footer__socials .is-linkedin { background: #0a66c2; }
.pa-footer__socials .is-tiktok { background: #111; }
.pa-footer__apps { display: flex; flex-direction: column; gap: 15px; color: #777; font-size: 13px; }
.pa-footer__store-links { display: flex; flex-wrap: wrap; gap: 12px; }
.pa-footer__store { display: flex; min-width: 144px; min-height: 44px; align-items: center; gap: 8px; padding: 5px 10px; border: 1px solid #ddd; border-radius: 5px; background: #fff; }
.pa-footer__store svg { width: 24px; height: 24px; flex: 0 0 auto; fill: #111; }
.pa-footer__store span { display: flex; flex-direction: column; color: #222; line-height: 1.1; }
.pa-footer__store small { font-size: 9px; }
.pa-footer__store strong { font-size: 15px; font-weight: 600; white-space: nowrap; }
.pa-footer__logo-img { display: block; width: auto; max-width: 70px; max-height: 48px; object-fit: contain; }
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
