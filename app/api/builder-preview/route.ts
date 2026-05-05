import { type NextRequest, NextResponse } from "next/server"
import { groqChat } from "@/lib/groq-client"
import {
  getPageGeneratorPrompt,
  getFeatureQuestionsPrompt,
  getDeeperQuestionsPrompt,
  buildSharedNavbar,
  buildSharedFooter,
} from "@/lib/agent-prompts"
import { getPageImagePlan } from "@/lib/page-images"

type ChatMessage = {
  role: "system" | "user" | "assistant"
  content: string
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

async function retryGroqChat(messages: ChatMessage[], maxTokens: number, retries = 3): Promise<string> {
  for (let i = 0; i < retries; i++) {
    try {
      return await groqChat(messages, maxTokens)
    } catch (error) {
      if (i < retries - 1) {
        await sleep(2000 * (i + 1))
      } else {
        throw error
      }
    }
  }
  throw new Error("All retries failed")
}

/**
 * Post-processing: inject the pre-built navbar and footer into the AI-generated HTML.
<<<<<<< HEAD
 * Passes currentPage so the active link gets highlighted in the navbar.
=======
 * The AI is told to place <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER -->
 * in its output. We replace those with the real HTML here, so we don't waste tokens
 * sending navbar/footer HTML as part of the prompt.
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
 */
function injectNavbarAndFooter(
  html: string,
  allPages: string[],
  niche: string,
<<<<<<< HEAD
  theme: string,
  currentPage?: string
): string {
  const navbar = buildSharedNavbar(allPages, niche, theme, currentPage)
=======
  theme: string
): string {
  const navbar = buildSharedNavbar(allPages, niche, theme)
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
  const footer = buildSharedFooter(niche, theme)

  let result = html

<<<<<<< HEAD
  result = result.replace(/<!--\s*NAVBAR_PLACEHOLDER\s*-->/gi, navbar)
  result = result.replace(/<!--\s*FOOTER_PLACEHOLDER\s*-->/gi, footer)

  if (!result.includes("snav-brand")) {
    result = result.replace(/<body[^>]*>/, (match) => `${match}\n${navbar}`)
  }

  if (!result.includes("sftr")) {
=======
  // Replace placeholder comments
  result = result.replace(/<!--\s*NAVBAR_PLACEHOLDER\s*-->/gi, navbar)
  result = result.replace(/<!--\s*FOOTER_PLACEHOLDER\s*-->/gi, footer)

  // Fallback: if AI forgot the placeholders but has a <body> tag, inject after <body>
  if (!result.includes(navbar)) {
    result = result.replace(/<body[^>]*>/, (match) => `${match}\n${navbar}`)
  }

  // Fallback: inject footer before </body> if placeholder was missed
  if (!result.includes(footer)) {
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    result = result.replace(/<\/body>/i, `${footer}\n</body>`)
  }

  return result
}

<<<<<<< HEAD
/**
 * Fix 1: Remove external font/CSS links that fail silently in iframe srcdoc sandbox.
 * Fix 2: Inject safety CSS for cards and images to prevent layout breaks.
 */
function sanitizeHtml(html: string): string {
  // Strip Google Fonts <link> tags
  let result = html.replace(
    /<link[^>]*href=["'][^"']*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^"']*["'][^>]*\/?>/gi,
    ""
  )

  // Strip @import font rules inside <style> tags
  result = result.replace(
    /@import\s+url\(['"]?https?:\/\/fonts\.googleapis\.com[^'")\s]*['"]?\)\s*;?/gi,
    ""
  )

  // Inject card + image safety CSS before </head>
  const safetyCSS = `
<style id="dexter-safety">
  /* Card layout safety */
  .card { display: flex !important; flex-direction: column !important; overflow: hidden !important; }
  .card-img { width: 100% !important; height: 200px !important; overflow: hidden !important; flex-shrink: 0 !important; }
  .card-img img { width: 100% !important; height: 100% !important; object-fit: cover !important; display: block !important; }
  .card-body { flex: 1 !important; display: flex !important; flex-direction: column !important; }
  .card-btn { margin-top: auto !important; }
  /* General image safety */
  img { max-width: 100%; }
  /* Product detail two-column layout safety */
  .product-detail-grid { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 48px !important; align-items: start !important; }
  @media(max-width: 768px) { .product-detail-grid { grid-template-columns: 1fr !important; } }
</style>`

  result = result.replace(/<\/head>/i, `${safetyCSS}\n</head>`)

  if (!result.includes("dexter-safety")) {
    result = result.replace(/<body/i, `${safetyCSS}\n<body`)
  }

  return result
}

=======
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
// GET — feature questions for a page
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const pageName = searchParams.get("pageName")
    const niche = searchParams.get("niche")
    const websiteType = searchParams.get("websiteType")

    if (!pageName) {
      return NextResponse.json({ error: "Page name is required" }, { status: 400 })
    }

    const prompt = getFeatureQuestionsPrompt(
      pageName,
      niche || websiteType || "General",
      websiteType || "custom"
    )

    const questionsJson = await retryGroqChat(
      [
        {
          role: "system",
          content: "You are a web design expert. Return ONLY a valid JSON array. No markdown, no extra text.",
        },
        { role: "user", content: prompt },
      ],
      800
    )

<<<<<<< HEAD
=======
    // Robust JSON cleaning — handle truncated arrays gracefully
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    let cleaned = questionsJson
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim()

<<<<<<< HEAD
=======
    // If JSON is truncated, attempt to close the array
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    if (!cleaned.endsWith("]")) {
      const lastCompleteObj = cleaned.lastIndexOf("},")
      if (lastCompleteObj > 0) {
        cleaned = cleaned.slice(0, lastCompleteObj + 1) + "]"
      } else {
        cleaned = "[]"
      }
    }

    const questions = JSON.parse(cleaned)
    return NextResponse.json({ success: true, questions, pageName })

  } catch (error) {
    console.error("[Dexter] Feature questions error:", error)
<<<<<<< HEAD
=======
    // Return empty questions on failure — the page will just be built without customization
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    return NextResponse.json({ success: true, questions: [], pageName: "" })
  }
}

// PUT — deeper questions
export async function PUT(request: NextRequest) {
  try {
    const { pageName, niche, websiteType, previousAnswers } = await request.json()

    if (!pageName) {
      return NextResponse.json({ error: "Page name is required" }, { status: 400 })
    }

    const prompt = getDeeperQuestionsPrompt(
      pageName,
      niche || websiteType || "General",
      websiteType || "custom",
      previousAnswers || {}
    )

    const questionsJson = await retryGroqChat(
      [
        {
          role: "system",
          content: "You are a web design expert. Return ONLY a valid JSON array. No markdown.",
        },
        { role: "user", content: prompt },
      ],
      800
    )

    let cleaned = questionsJson
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim()

    if (!cleaned.endsWith("]")) {
      const lastCompleteObj = cleaned.lastIndexOf("},")
      if (lastCompleteObj > 0) {
        cleaned = cleaned.slice(0, lastCompleteObj + 1) + "]"
      } else {
        cleaned = "[]"
      }
    }

    const questions = JSON.parse(cleaned)
    return NextResponse.json({ success: true, questions, pageName })

  } catch (error) {
    console.error("[Dexter] Deeper questions error:", error)
    return NextResponse.json({ success: true, questions: [], pageName: "" })
  }
}

// POST — generate page HTML
export async function POST(request: NextRequest) {
  try {
    console.log("[Dexter] POST /api/builder-preview called")
    const {
      pageName,
      websiteType,
      niche,
      style,
      theme,
      allPages,
      featureDetails,
      projectBrief,
    } = await request.json()

    if (!pageName) {
      return NextResponse.json({ error: "Page name is required" }, { status: 400 })
    }

    console.log("[Dexter] Generating preview for", pageName)

    const imagePlan = await getPageImagePlan(niche || websiteType, pageName, websiteType || "custom")

    const prompt = getPageGeneratorPrompt(
      pageName,
      niche || websiteType,
      websiteType,
      style || "Modern",
      theme || "dark",
      allPages || [pageName],
      featureDetails,
      projectBrief,
      imagePlan
    )

    const rawHtml = await retryGroqChat(
      [
        {
          role: "system",
          content:
<<<<<<< HEAD
           "You are an expert HTML/CSS developer. Generate COMPLETE, FULLY FILLED standalone HTML pages. " +
"The <main> section MUST contain real, complete content — never leave it empty or with placeholder text. " +
"Return ONLY raw HTML starting with <!DOCTYPE html>. " +
"No markdown, no code blocks, no explanations, no truncation. " +
"Never use emojis in content. Never use Google Fonts @import. Use system fonts only. " +
"All product/service text must be real English — no lorem ipsum. " +
"Keep <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> comments exactly as written.",
=======
            "You are an expert HTML/CSS developer. Generate complete, standalone HTML pages. " +
            "Return ONLY raw HTML starting with <!DOCTYPE html>. " +
            "No markdown, no code blocks, no explanations. " +
            "Never use emojis. " +
            "Keep <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> comments exactly as written.",
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
        },
        { role: "user", content: prompt },
      ],
      6000
    )

<<<<<<< HEAD
=======
    // Strip any markdown wrappers the model might add
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    const strippedHtml = rawHtml
      .replace(/```html\n?/g, "")
      .replace(/```\n?/g, "")
      .trim()

<<<<<<< HEAD
    // Step 1: inject navbar + footer (pass pageName as currentPage for active link)
    const withNav = injectNavbarAndFooter(
      strippedHtml,
      allPages || [pageName],
      niche || websiteType || "website",
      theme || "dark",
      pageName  // <-- active page passed here
    )

    // Step 2: sanitize (strip broken font links, inject card safety CSS)
    const finalHtml = sanitizeHtml(withNav)

=======
    // Inject the real navbar and footer (post-processing — saves ~8000 prompt tokens)
    const finalHtml = injectNavbarAndFooter(
      strippedHtml,
      allPages || [pageName],
      niche || websiteType || "website",
      theme || "dark"
    )

>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    return NextResponse.json({ success: true, html: finalHtml, pageName })

  } catch (error) {
    console.error("[Dexter] Preview error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Preview generation failed" },
      { status: 500 }
    )
  }
}