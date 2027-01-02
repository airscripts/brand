// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

import { offline } from "./scripts/offline.ts";

const fonts = "../brand-assets/fonts";

export default defineConfig({
  output: "static",
  site: "https://brand.airscript.it",
  trailingSlash: "always",
  integrations: [sitemap({ filter: (page) => !page.endsWith("/offline/") }), offline()],

  // The next page is fetched while the pointer moves towards its link.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },

  // Self-hosted, with fallback faces of the same size, so text never moves when a font arrives.
  fonts: [
    {
      name: "Jersey 10",
      cssVariable: "--font-pixel",
      provider: fontProviders.local(),
      fallbacks: ["ui-monospace", "monospace"],
      options: {
        variants: [
          {
            src: [`${fonts}/jersey-10-latin-400-normal.woff2`],
            weight: 400,
            style: "normal",
          },
        ],
      },
    },
    {
      name: "Space Grotesk",
      cssVariable: "--font-text",
      provider: fontProviders.local(),
      fallbacks: ["system-ui", "sans-serif"],
      options: {
        variants: [
          {
            src: [`${fonts}/space-grotesk-latin-wght-normal.woff2`],
            weight: "300 700",
            style: "normal",
          },
        ],
      },
    },
    {
      name: "JetBrains Mono",
      cssVariable: "--font-mono",
      provider: fontProviders.local(),
      fallbacks: ["ui-monospace", "monospace"],
      options: {
        variants: [
          {
            src: [`${fonts}/jetbrains-mono-latin-wght-normal.woff2`],
            weight: "100 800",
            style: "normal",
          },
        ],
      },
    },
  ],

  // Astro hashes its own inline styles and scripts, and nothing else may run.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'self'",
        "form-action 'none'",
        "object-src 'none'",
      ],
    },
  },

  // Nothing here shows code in colors, and the default way would need styles that the policy blocks.
  markdown: { syntaxHighlight: false },

  build: { inlineStylesheets: "always" },

  vite: {
    // Small scripts would become data: addresses, which the policy blocks.
    build: { assetsInlineLimit: 0 },

    // The book shows what the repository holds, so it reads the folders beside it.
    server: { fs: { allow: [".."] } },
  },
});
