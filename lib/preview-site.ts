import { GeneratedPage } from "@/types"
import { normalizePageName } from "@/lib/text-case"

export const PREVIEW_STORAGE_KEY = "dexter-ai-preview-site"

export interface PreviewPage {
  name: string
  slug: string
  html: string
}

export function slugifyPageName(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  return slug || "page"
}

export function extractCss(html: string) {
  const styleMatches = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
  const css = styleMatches.map((match) => match[1]).join("\n")

  return css
    .replace(/:root/g, ".preview-site")
    .replace(/\bhtml\s*,\s*body\b/g, ".preview-site")
    .replace(/\bbody\s*,\s*html\b/g, ".preview-site")
    .replace(/\bhtml\b/g, ".preview-site")
    .replace(/\bbody\b/g, ".preview-site")
}

export function extractBody(html: string) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)

  if (bodyMatch) {
    return bodyMatch[1].trim()
  }

  return html
    .replace(/<!DOCTYPE html>/gi, "")
    .replace(/<html[^>]*>/gi, "")
    .replace(/<\/html>/gi, "")
    .replace(/<head>[\s\S]*?<\/head>/gi, "")
    .trim()
}

export function getPreviewPages(pages: GeneratedPage[]): PreviewPage[] {
  const seen = new Set<string>()

  return pages
    .filter((page) => page.html)
    .map((page) => {
      let slug = slugifyPageName(page.name)
      let suffix = 2

      while (seen.has(slug)) {
        slug = `${slugifyPageName(page.name)}-${suffix}`
        suffix += 1
      }

      seen.add(slug)

      return {
        name: normalizePageName(page.name),
        slug,
        html: page.html,
      }
    })
}

export function getPreviewPath(slug?: string) {
  return slug ? `/preview/${slug}` : "/preview"
}
