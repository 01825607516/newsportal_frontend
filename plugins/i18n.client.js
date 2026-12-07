// Bangla / English support — template-er markup ekdom change na kore.
//  - UI text (menu, button, label, footer ...) : shob somoy Bangla
//  - News text (headline, excerpt, article body) : default Bangla, header-er toggle diye English kora jay
// Dictionary: /locales/bn.json  ->  { ui, news, attr, title }
import dict from '~/locales/bn.json'

const STORAGE_KEY = 'deus-news-lang'
const ATTRS = ['placeholder', 'aria-label', 'alt', 'title']
const norm = (s) => s.replace(/\s+/g, ' ').trim()

export default defineNuxtPlugin((nuxtApp) => {
  let lang = 'bn'
  try { lang = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'bn' } catch (e) {}

  const origText = new WeakMap() // text node -> original English
  const origAttr = new WeakMap() // element -> { attr: original English }

  const showBn = (kind) => kind === 'ui' || lang === 'bn'

  function lookup(s) {
    const k = norm(s)
    if (!k) return null
    if (dict.ui[k] !== undefined) return { kind: 'ui', bn: dict.ui[k] }
    if (dict.news[k] !== undefined) return { kind: 'news', bn: dict.news[k] }
    return null
  }

  function applyText(node) {
    const orig = origText.has(node) ? origText.get(node) : node.nodeValue
    const hit = lookup(orig)
    if (!hit) return
    origText.set(node, orig)
    const lead = orig.match(/^\s*/)[0]
    const trail = orig.match(/\s*$/)[0]
    const next = showBn(hit.kind) ? lead + hit.bn + trail : orig
    if (node.nodeValue !== next) node.nodeValue = next
  }

  function applyAttrs(el) {
    if (el.closest && el.closest('.lang-toggle')) return
    const saved = origAttr.get(el) || {}
    const names = [...ATTRS]
    const isBtn = el.tagName === 'INPUT' && ['submit', 'button'].includes((el.getAttribute('type') || '').toLowerCase())
    if (isBtn) names.push('value')
    for (const a of names) {
      if (!el.hasAttribute(a)) continue
      const orig = saved[a] !== undefined ? saved[a] : el.getAttribute(a)
      const bn = dict.attr[norm(orig)]
      if (bn === undefined) continue
      saved[a] = orig
      if (el.getAttribute(a) !== bn) el.setAttribute(a, bn)
    }
    if (Object.keys(saved).length) origAttr.set(el, saved)
  }

  function walk(root) {
    if (!root) return
    if (root.nodeType === Node.TEXT_NODE) {
      const p = root.parentNode
      if (p && !['SCRIPT', 'STYLE', 'TEXTAREA'].includes(p.nodeName) && !p.closest('.lang-toggle')) applyText(root)
      return
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return
    if (['SCRIPT', 'STYLE'].includes(root.nodeName) || root.closest('.lang-toggle')) return
    applyAttrs(root)
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => {
        if (n.nodeType === Node.ELEMENT_NODE) {
          return ['SCRIPT', 'STYLE'].includes(n.nodeName) || n.classList.contains('lang-toggle')
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_SKIP
        }
        return NodeFilter.FILTER_ACCEPT
      }
    })
    root.querySelectorAll('[placeholder],[aria-label],[alt],[title],input[type=submit],input[type=button]').forEach(applyAttrs)
    let n
    while ((n = tw.nextNode())) {
      if (n.parentNode.nodeName !== 'TEXTAREA') applyText(n)
    }
  }

  // ---- document title (always Bangla) ----
  function fixTitle() {
    const t = dict.title[document.title]
    if (t && document.title !== t) document.title = t
  }

  // ---- header toggle ----
  function renderToggle(btn) {
    btn.innerHTML =
      `<span class="lang-toggle__opt ${lang === 'bn' ? 'is-active' : ''}">বাং</span>` +
      `<span class="lang-toggle__opt ${lang === 'en' ? 'is-active' : ''}">EN</span>`
    btn.setAttribute('aria-pressed', String(lang === 'en'))
    btn.setAttribute('aria-label', lang === 'bn' ? 'সংবাদ ইংরেজিতে দেখুন' : 'Read news in Bangla')
    btn.title = lang === 'bn' ? 'সংবাদ ইংরেজিতে দেখুন' : 'Read news in Bangla'
  }

  function ensureToggle() {
    const right = document.querySelector('.nav__right')
    if (!right || right.querySelector('.lang-toggle')) return
    const item = document.createElement('div')
    item.className = 'nav__right-item lang-toggle-wrap'
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'lang-toggle'
    renderToggle(btn)
    btn.addEventListener('click', () => setLang(lang === 'bn' ? 'en' : 'bn'))
    item.appendChild(btn)
    right.insertBefore(item, right.firstChild)
  }

  function setLang(next) {
    lang = next
    try { localStorage.setItem(STORAGE_KEY, lang) } catch (e) {}
    document.documentElement.classList.toggle('news-en', lang === 'en')
    document.querySelectorAll('.lang-toggle').forEach(renderToggle)
    walk(document.body)
  }

  // ---- boot ----
  document.documentElement.lang = 'bn'
  document.documentElement.classList.toggle('news-en', lang === 'en')

  let queued = false
  const pending = new Set()
  const flush = () => {
    queued = false
    ensureToggle()
    fixTitle()
    pending.forEach((n) => { if (n.isConnected) walk(n) })
    pending.clear()
  }
  const observer = new MutationObserver((muts) => {
    for (const m of muts) m.addedNodes.forEach((n) => pending.add(n))
    if (!queued) { queued = true; queueMicrotask(flush) }
  })

  nuxtApp.hook('app:mounted', () => {
    observer.observe(document.body, { childList: true, subtree: true })
    const t = document.querySelector('title')
    if (t) new MutationObserver(fixTitle).observe(t, { childList: true, characterData: true, subtree: true })
    ensureToggle(); walk(document.body); fixTitle()
  })
  nuxtApp.hook('page:finish', () => { ensureToggle(); walk(document.body); fixTitle() })
})
