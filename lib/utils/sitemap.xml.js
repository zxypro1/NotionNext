import BLOG from '@/blog.config'
import fs from 'fs'
import { buildSitemapXml } from 'next-sitemap'
import { siteConfig } from '../config'
import { getSitemapFields } from '../sitemap-utils'

export function generateSitemapXml({ allPages, NOTION_CONFIG }) {
  const link = siteConfig('LINK', BLOG.LINK, NOTION_CONFIG)
  const xml = buildSitemapXml(getSitemapFields(link, allPages))
  try {
    fs.writeFileSync('sitemap.xml', xml)
    fs.writeFileSync('./public/sitemap.xml', xml)
  } catch (error) {
    console.warn('无法写入文件', error)
  }
}
