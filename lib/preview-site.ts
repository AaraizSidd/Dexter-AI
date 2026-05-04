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

// Extract only <style> tag contents — used as a fallback
export function extractCss(html: string) {
  const styleMatches = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
  return styleMatches.map((match) => match[1]).join("\n")
}

// Extract <body> content including scripts
export function extractBody(html: string) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  if (bodyMatch) return bodyMatch[1].trim()
  return html
    .replace(/<!DOCTYPE html>/gi, "")
    .replace(/<html[^>]*>/gi, "")
    .replace(/<\/html>/gi, "")
    .replace(/<head>[\s\S]*?<\/head>/gi, "")
    .trim()
}

// Check if HTML is a complete document
export function isCompleteHtml(html: string): boolean {
  return html.trim().toLowerCase().startsWith("<!doctype") ||
    html.trim().toLowerCase().startsWith("<html")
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