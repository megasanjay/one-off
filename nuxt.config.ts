import { SITE_URL } from "./shared/utils/site";

const title = "One Off: a word ladder game";
const description =
  "Turn one word into another by changing a single letter at a time. Endless word ladders, no timer and no account.";

export default defineNuxtConfig({
  modules: ["@nuxt/ui"],

  routeRules: {
    // Plain HTML, so search engines and link previews can read it
    "/": { prerender: true },
    // The game lives in the browser
    "/play": { ssr: false },
    // Built once; the same for everyone
    "/words.json": { prerender: true },
  },

  devtools: { enabled: true },

  // Light only
  ui: {
    colorMode: false,
  },

  app: {
    head: {
      title,
      htmlAttrs: { lang: "en" },
      meta: [
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { name: "description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "One Off" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: `${SITE_URL}/og.png` },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        {
          property: "og:image:alt",
          content: "A word ladder from cat to dog, next to the name One Off",
        },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "theme-color", content: "#f6c945" },
        { name: "apple-mobile-web-app-title", content: "One Off" },
        { name: "mobile-web-app-capable", content: "yes" },
        {
          name: "apple-mobile-web-app-status-bar-style",
          content: "default",
        },
      ],
      link: [
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
      ],
    },
  },

  css: ["~/assets/css/main.css"],

  compatibilityDate: "2026-12-01",
});
