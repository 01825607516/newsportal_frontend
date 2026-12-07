// Original template-er per-page <head>, <body class> ar jQuery script load/cleanup handle kore.
const SCRIPTS = [
  '/js/jquery.min.js',
  '/js/bootstrap.min.js',
  '/js/easing.min.js',
  '/js/owl-carousel.min.js',
  '/js/flickity.pkgd.min.js',
  '/js/twitterFetcher_min.js',
  '/js/jquery.newsTicker.min.js',
  '/js/modernizr.min.js'
]

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.async = false
    s.dataset.legacy = '1'
    s.onload = resolve
    s.onerror = reject
    document.body.appendChild(s)
  })

function cleanup() {
  const $ = window.jQuery
  if ($) {
    try { $(window).off(); $(document).off(); $('body').off(); $('html').removeClass('mobile') } catch (e) {}
  }
  document.querySelectorAll('script[data-legacy="1"]').forEach((s) => s.remove())
}

export function useLegacyPage(meta) {
  const links = [{ rel: 'stylesheet', href: meta.font }]
  // order matters: colour css must come after style.css
  if (meta.color) links.push({ rel: 'stylesheet', href: `/css/colors/${meta.color}.css` })

  useHead({
    title: meta.title,
    bodyAttrs: { class: meta.body_class },
    link: links
  })

  onMounted(async () => {
    const list = [...SCRIPTS]
    if (meta.gmap) list.push('http://maps.google.com/maps/api/js', '/js/gmap3.min.js')
    for (const src of list) await loadScript(src)
    await loadScript('/js/scripts.js')
    if (meta.gmap) {
      const s = document.createElement('script')
      s.dataset.legacy = '1'
      s.text = `
        $(document).ready(function(){
          var gmapDiv = $("#google-map");
          var gmapMarker = gmapDiv.attr("data-address");
          gmapDiv.gmap3({
            zoom: 16, address: gmapMarker, oomControl: true, navigationControl: true, scrollwheel: false,
            styles: [{ "featureType":"all","elementType":"all","stylers":[{ "saturation":"0" }] }]
          })
          .marker({ address: gmapMarker, icon: "/img/map_pin.png" })
          .infowindow({ content: "V Tytana St, Manila, Philippines" })
          .then(function (infowindow) {
            var map = this.get(0); var marker = this.get(1);
            marker.addListener('click', function() { infowindow.open(map, marker); });
          });
        });`
      document.body.appendChild(s)
    }
  })

  onBeforeUnmount(cleanup)
}
