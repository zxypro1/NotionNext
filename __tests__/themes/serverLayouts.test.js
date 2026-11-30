/** @jest-environment node */
import { Suspense } from 'react'
import { renderToReadableStream } from 'react-dom/server.browser'
import { DynamicLayout, getBaseLayoutByTheme } from '@/themes/theme'

jest.unmock('next/dynamic')
jest.mock('next/config', () => () => ({ publicRuntimeConfig: { THEMES: ['medium'] } }))
jest.mock('@/lib/utils', () => ({ getQueryParam: () => null, isBrowser: false }))
jest.mock('@/themes/medium', () => ({
  LayoutBase: ({ children }) => <main>{children}</main>,
  LayoutSlug: ({ post }) => <article>{post.body}</article>,
  LayoutArchive: () => <a href='/article/one'>One</a>
}))

it('returns article content and archive links on the first server render', async () => {
  const Base = getBaseLayoutByTheme('medium')
  for (const [layoutName, expected] of [
    ['LayoutSlug', '<article>Article body</article>'],
    ['LayoutArchive', '<a href="/article/one">One</a>']
  ]) {
    const stream = await renderToReadableStream(
      <Suspense fallback={null}>
        <Base>
          <DynamicLayout theme='medium' layoutName={layoutName} post={{ body: 'Article body' }} />
        </Base>
      </Suspense>
    )
    await stream.allReady
    expect(await new Response(stream).text()).toContain(expected)
  }
})
