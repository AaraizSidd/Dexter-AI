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
 * The AI is told to place <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER -->
 * in its output. We replace those with the real HTML here, so we don't waste tokens
 * sending navbar/footer HTML as part of the prompt.
 */
function injectNavbarAndFooter(
  html: string,
  allPages: string[],
  niche: string,
  theme: string
): string {
  const navbar = buildSharedNavbar(allPages, niche, theme)
  const footer = buildSharedFooter(niche, theme)

  let result = html

  // Replace placeholder comments
  result = result.replace(/<!--\s*NAVBAR_PLACEHOLDER\s*-->/gi, navbar)
  result = result.replace(/<!--\s*FOOTER_PLACEHOLDER\s*-->/gi, footer)

  // Fallback: if AI forgot the placeholders but has a <body> tag, inject after <body>
  if (!result.includes(navbar)) {
    result = result.replace(/<body[^>]*>/, (match) => `${match}\n${navbar}`)
  }

  // Fallback: inject footer before </body> if placeholder was missed
  if (!result.includes(footer)) {
    result = result.replace(/<\/body>/i, `${footer}\n</body>`)
  }

  return result
}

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

    // Robust JSON cleaning — handle truncated arrays gracefully
    let cleaned = questionsJson
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim()

    // If JSON is truncated, attempt to close the array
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
    // Return empty questions on failure — the page will just be built without customization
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
            "You are an expert HTML/CSS developer. Generate complete, standalone HTML pages. " +
            "Return ONLY raw HTML starting with <!DOCTYPE html>. " +
            "No markdown, no code blocks, no explanations. " +
            "Never use emojis. " +
            "Keep <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> comments exactly as written.",
        },
        { role: "user", content: prompt },
      ],
      6000
    )

    // Strip any markdown wrappers the model might add
    const strippedHtml = rawHtml
      .replace(/```html\n?/g, "")
      .replace(/```\n?/g, "")
      .trim()

    // Inject the real navbar and footer (post-processing — saves ~8000 prompt tokens)
    const finalHtml = injectNavbarAndFooter(
      strippedHtml,
      allPages || [pageName],
      niche || websiteType || "website",
      theme || "dark"
    )

    return NextResponse.json({ success: true, html: finalHtml, pageName })

  } catch (error) {
    console.error("[Dexter] Preview error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Preview generation failed" },
      { status: 500 }
    )
  }
}