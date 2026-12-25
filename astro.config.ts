import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwind from '@astrojs/tailwind'
import { transformerCopyButton } from '@rehype-pretty/transformers'
import {
  transformerMetaHighlight,
  transformerNotationDiff,
} from '@shikijs/transformers'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import rehypeExternalLinks, { type CreateRel } from 'rehype-external-links'
import rehypePrettyCode from 'rehype-pretty-code'
import remarkEmoji from 'remark-emoji'
import remarkMath from 'remark-math'
import remarkToc from 'remark-toc'
import sectionize from '@hbsnow/rehype-sectionize'

import icon from 'astro-icon'

import cloudflare from '@astrojs/cloudflare'

// Links to my own projects pass their ranking on and tell the other site where
// the visitor came from. Every other outside link stays nofollow.
const OWN_SITES = new Set(['getfusen.dev', 'notionconvert.com'])

const externalLinkRel: CreateRel = (element) => {
  const href = String(element.properties.href)
  const own = OWN_SITES.has(new URL(href, 'https://souvikinator.xyz').hostname)
  return own ? ['noopener'] : ['nofollow', 'noreferrer', 'noopener']
}

// https://astro.build/config
export default defineConfig({
  site: 'https://souvikinator.xyz',

  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
    sitemap(),
    mdx(),
    react(),
    icon(),
  ],

  // Pages are built as `work.html`, not `work/index.html`: Cloudflare serves the
  // first at /work, and redirects /work to /work/ for the second.
  trailingSlash: 'never',
  build: { format: 'file' },

  markdown: {
    syntaxHighlight: false,
    rehypePlugins: [
      [
        rehypeExternalLinks,
        {
          target: '_blank',
          rel: externalLinkRel,
        },
      ],
      rehypeHeadingIds,
      rehypeKatex,
      // @ts-ignore
      sectionize,
      [
        rehypePrettyCode,
        {
          theme: {
            light: 'github-light-high-contrast',
            dark: 'github-dark-high-contrast',
          },
          transformers: [
            transformerNotationDiff(),
            transformerMetaHighlight(),
            transformerCopyButton({
              visibility: 'hover',
              feedbackDuration: 1000,
            }),
          ],
        },
      ],
    ],
    remarkPlugins: [remarkToc, remarkMath, remarkEmoji],
  },

  server: {
    port: 1234,
    host: true,
  },

  devToolbar: {
    enabled: false,
  },

  adapter: cloudflare(),
})
