// Template-er plain <a href="/about"> link gulo ke SPA navigation e convert kore (markup change na kore).
export default defineNuxtPlugin(() => {
  const router = useRouter()
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target.closest && e.target.closest('a[href]')
    if (!a || a.target === '_blank') return
    const href = a.getAttribute('href')
    if (!href || !href.startsWith('/') || href.startsWith('//')) return
    // lets the template's own handler run for "#top" etc.
    e.preventDefault()
    router.push(href)
    window.scrollTo(0, 0)
  })
})
