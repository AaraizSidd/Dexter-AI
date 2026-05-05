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

<<<<<<< HEAD
// Extract only <style> tag contents — used as CSS fallback
=======
// Extract only <style> tag contents — used as a fallback
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
export function extractCss(html: string) {
  const styleMatches = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
  return styleMatches.map((match) => match[1]).join("\n")
}

<<<<<<< HEAD
// Extract <body> content — strips <script> tags to prevent JS errors
// in the dangerouslySetInnerHTML fallback renderer
export function extractBody(html: string) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  let body = bodyMatch
    ? bodyMatch[1].trim()
    : html
        .replace(/<!DOCTYPE html>/gi, "")
        .replace(/<html[^>]*>/gi, "")
        .replace(/<\/html>/gi, "")
        .replace(/<head>[\s\S]*?<\/head>/gi, "")
        .trim()

  // Remove <script> tags — they throw errors in dangerouslySetInnerHTML
  // and are not needed for the CSS-only fallback path
  body = body.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")

  return body
=======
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
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
}

// Check if HTML is a complete document
export function isCompleteHtml(html: string): boolean {
<<<<<<< HEAD
  const trimmed = html.trim().toLowerCase()
  return trimmed.startsWith("<!doctype") || trimmed.startsWith("<html")
=======
  return html.trim().toLowerCase().startsWith("<!doctype") ||
    html.trim().toLowerCase().startsWith("<html")
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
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