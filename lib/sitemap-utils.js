const isAbsoluteHttpUrl = value =>
  typeof value === 'string' && /^(https?:)?\/\//i.test(value.trim())

export const normalizeSitemapBaseUrl = link => {
  if (typeof link !== 'string') return ''
  return link.trim().replace(/\/+$/, '')
}

export const normalizeSitemapLocale = locale => {
  if (!locale) return ''
  const value = String(locale).trim()
  if (!value) return ''
  return value.startsWith('/') ? value : `/${value}`
}

export const toSitemapDateString = (
  dateInput,
  fallbackDate
) => {
  if (dateInput == null || dateInput === '') return fallbackDate
  const date = new Date(dateInput)
  if (Number.isNaN(date.getTime())) {
    return fallbackDate
  }
  return date.toISOString().split('T')[0]
}

export const buildSitemapLoc = ({
  baseUrl,
  locale = '',
  slug
} = {}) => {
  const normalizedBaseUrl = normalizeSitemapBaseUrl(baseUrl)
  if (!normalizedBaseUrl) return null

  const normalizedLocale = normalizeSitemapLocale(locale)

  if (slug === undefined || slug === null || slug === '') {
    return `${normalizedBaseUrl}${normalizedLocale}`
  }

  const rawSlug = String(slug).trim()
  if (!rawSlug || rawSlug === '#') {
    return null
  }

  if (isAbsoluteHttpUrl(rawSlug)) {
    try {
      const targetUrl = new URL(rawSlug, normalizedBaseUrl)
      const siteUrl = new URL(normalizedBaseUrl)

      // sitemap 仅收录本站链接，避免外链混入
      if (targetUrl.hostname !== siteUrl.hostname) {
        return null
      }

      return targetUrl.toString().replace(/\/+$/, '')
    } catch (error) {
      return null
    }
  }

  const normalizedSlug = rawSlug.replace(/^\/+/, '')
  if (!normalizedSlug) {
    return `${normalizedBaseUrl}${normalizedLocale}`
  }

  return `${normalizedBaseUrl}${normalizedLocale}/${normalizedSlug}`
}

export const normalizeSiteUrl = normalizeSitemapBaseUrl

export const createSiteUrl = (baseUrl, slug) =>
  buildSitemapLoc({ baseUrl, slug })

// next-sitemap serializes loc as XML text without escaping it.
export function getSitemapFields(baseUrl, allPages = [], locale = '') {
  const fields = new Map()
  const add = (slug, lastmod) => {
    const loc = buildSitemapLoc({ baseUrl, locale, slug })
    if (!loc) return
    const previous = fields.get(loc)
    if (!previous || (lastmod && (!previous.lastmod || lastmod > previous.lastmod))) {
      fields.set(loc, {
        loc: loc.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
        lastmod
      })
    }
  }

  for (const slug of ['', 'archive', 'category', 'tag']) add(slug)
  for (const page of allPages) {
    if (page?.status !== 'Published' || page.password) continue
    if (!page.type || page.type.includes('Menu')) continue
    const slug = page.slug?.trim()
    if (!slug || /[?#]/.test(slug) || (/^[a-z][a-z\d+.-]*:/i.test(slug) && !isAbsoluteHttpUrl(slug))) continue
    add(slug, toSitemapDateString(page.lastEditedDate))
  }
  return Array.from(fields.values())
}
