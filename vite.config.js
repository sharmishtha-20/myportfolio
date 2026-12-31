import { defineConfig } from "vite";

// Writes the name and description from src/config.js into the page itself, so
// LinkedIn, WhatsApp and Google can read them. The picture they show is
// public/images/share.jpg (1200 x 630).
const linkPreview = {
  name: "link-preview",
  apply: "build",
  async transformIndexHtml(html) {
    const { site } = await import("./src/config.js");
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL; // set by Vercel, follows your domain
    const url = host ? `https://${host}` : "";
    const meta = (key, name, content) => ({ tag: "meta", attrs: { [key]: name, content }, injectTo: "head" });
    const text = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return {
      html: html
        .replace(/<title>.*?<\/title>/, () => `<title>${text(site.pageTitle)}</title>`)
        .replace(/\s*<meta name="description"[^>]*>/, ""),
      tags: [
        meta("name", "description", site.description),
        meta("property", "og:type", "website"),
        meta("property", "og:title", site.pageTitle),
        meta("property", "og:description", site.description),
        meta("property", "og:image", `${url}/images/share.jpg`),
        meta("property", "og:image:width", "1200"),
        meta("property", "og:image:height", "630"),
        meta("name", "twitter:card", "summary_large_image"),
        ...(url ? [meta("property", "og:url", url)] : []),
      ],
    };
  },
};

export default defineConfig({ plugins: [linkPreview] });
