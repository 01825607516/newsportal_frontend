const pagePlacements = {
  HOM: { top: 'top_banner', side: 'sidebar', after: 'after_lead', feed: 'in_feed', bottom: 'footer' },
  DET: { top: null, side: 'sidebar', after: 'in_article', feed: 'in_article', bottom: 'below_article' },
  CAT: { top: 'top_banner', side: 'sidebar', after: 'in_feed', feed: 'in_feed', bottom: 'bottom' },
  SEA: { top: 'top_banner', side: 'sidebar', after: 'in_feed', feed: 'in_feed', bottom: 'bottom' },
  ARC: { top: 'top_banner', side: 'sidebar', after: 'in_feed', feed: 'in_feed', bottom: 'bottom' },
  VID: { top: null, side: 'sidebar', after: 'in_article', feed: 'in_article', bottom: 'below_article' },
  PHO: { top: 'top_banner', side: 'sidebar', after: 'in_feed', feed: 'in_feed', bottom: 'bottom' }
}

const slotPositions = {
  belowMenu: 'top',
  rightColumn: 'side',
  bottomBanner: 'bottom',
  sportsTop: 'after',
  sportsBottom: 'feed',
  bangladeshRight: 'side',
  newsSidebar: 'side'
}

export function adRequest(name, page, categoryId) {
  const route = useRoute()
  const path = route.path
  const segments = path.split('/').filter(Boolean)
  const routePage = name === 'newsSidebar' ? 'DET'
    : path.startsWith('/video/') ? 'VID'
      : path.startsWith('/topic/') ? 'CAT'
        : path === '/search' ? 'SEA'
          : path === '/news' || path === '/reporter' ? 'ARC'
            : path === '/video' ? 'VID'
              : path.startsWith('/section/') ? 'ARC'
                : segments.length === 2 ? 'DET' : 'HOM'
  const selectedPage = page || routePage
  const positionKey = slotPositions[name]
  const position = pagePlacements[selectedPage]?.[positionKey]
  if (!position) return null
  if (selectedPage === 'CAT' && !categoryId) return null

  const query = { page: selectedPage, position }
  if (selectedPage === 'CAT' && categoryId) query.category_id = String(categoryId)
  return query
}

export const useAds = () => ({ adRequest })
