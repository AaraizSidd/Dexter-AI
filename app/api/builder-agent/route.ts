import { type NextRequest, NextResponse } from "next/server"
import { groqChat } from "@/lib/groq-client"
import {
  getAgentSystemPrompt,
  getBuildFromPromptPrompt,
  getPageDeciderPrompt,
} from "@/lib/agent-prompts"
import { normalizePageName, toDisplayTitleCase } from "@/lib/text-case"

type ChatMessage = {
  role: "system" | "user" | "assistant"
  content: string
}

type BuilderConversationMessage = {
  role: "agent" | "user"
  content: string
}

type PromptBuildPlan = {
  websiteType: string
  niche: string
  style: string
  theme: string
  suggestedPages: string[]
  summary: string
}

const OFF_TOPIC_REPLY =
  "I'm Dexter AI, a website builder assistant. I can only help you build and design websites. Please ask me something related to your website! 🚀"

// Checks if the message is related to website building
async function isOffTopic(message: string): Promise<boolean> {
  const result = await groqChat(
    [
      {
        role: "system",
        content: `You are a classifier. Your only job is to decide if a user message is related to website building, web design, pages, features, layout, or content.
Reply with ONLY "yes" if it is off-topic (unrelated to websites), or "no" if it is related to website building.
Examples of OFF-TOPIC: "hii", "hello", "how are you", "what is 2+2", "tell me a joke", "who are you", "what can you do", "write code for me"
Examples of ON-TOPIC: "build me a portfolio", "I want an ecommerce site", "add a contact page", "make it dark theme"
Reply with ONLY the word "yes" or "no". Nothing else.`,
      },
      { role: "user", content: message },
    ],
    10
  )
  return result.trim().toLowerCase().startsWith("yes")
}

function normalizeSuggestedPages(pages: string[]) {
  return pages.map((page) => normalizePageName(page))
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function retryGroqChat(
  messages: ChatMessage[],
  maxTokens: number,
  retries = 3
): Promise<string> {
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

export async function POST(request: NextRequest) {
  try {
    const { messages, currentStep, websiteType, niche, style, theme, prompt } =
      (await request.json()) as {
        messages: BuilderConversationMessage[]
        currentStep: string
        websiteType: string
        niche?: string
        style?: string
        theme?: string
        prompt?: string
      }

    if (!messages) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 })
    }

    // --- OFF-TOPIC GUARD ---
    // Only check for free-text inputs, not structured steps like suggest_pages/theme
    const freeTextSteps = ["build_from_prompt", "chat", "complete", ""]
    const userMessage =
      prompt || messages[messages.length - 1]?.content || ""

    if (
      freeTextSteps.includes(currentStep) &&
      userMessage.trim().length > 0
    ) {
      const offTopic = await isOffTopic(userMessage)
      if (offTopic) {
        return NextResponse.json({
          success: true,
          message: OFF_TOPIC_REPLY,
          offTopic: true,           // <-- frontend checks this flag
          nextStep: currentStep,
          suggestedPages: [],
          isPageSuggestion: false,
        })
      }
    }
    // --- END OFF-TOPIC GUARD ---

    let response = ""
    let suggestedPages: string[] = []
    let isPageSuggestion = false
    let nextStep = currentStep

    if (currentStep === "build_from_prompt") {
      const sourcePrompt = prompt || messages[messages.length - 1]?.content || ""

      const planJson = await retryGroqChat(
        [
          {
            role: "system",
            content: "You are a web strategist. Return only valid JSON.",
          },
          { role: "user", content: getBuildFromPromptPrompt(sourcePrompt) },
        ],
        900
      )

      let plan: PromptBuildPlan

      try {
        const cleaned = planJson
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim()

        plan = JSON.parse(cleaned) as PromptBuildPlan
      } catch {
        plan = {
          websiteType: "custom",
          niche: "Custom website",
          style: "Modern",
          theme: "dark",
          suggestedPages: ["Home", "About", "Services", "Contact"],
          summary:
            "I'll turn your prompt into a complete multi-page website and start building it now.",
        }
      }

      plan = {
        ...plan,
        niche: toDisplayTitleCase(plan.niche || "Custom website"),
        style: toDisplayTitleCase(plan.style || "Modern"),
        suggestedPages: normalizeSuggestedPages(plan.suggestedPages || []),
      }

      response = plan.summary
      suggestedPages = plan.suggestedPages
      nextStep = "generating"
      isPageSuggestion = true

      return NextResponse.json({
        success: true,
        message: response,
        nextStep,
        suggestedPages,
        isPageSuggestion,
        offTopic: false,
        websiteType: plan.websiteType,
        niche: plan.niche,
        style: plan.style,
        theme: plan.theme,
        projectBrief: sourcePrompt,
      })
    } else if (currentStep === "suggest_pages") {
      const pageDeciderPrompt = getPageDeciderPrompt(
        niche || websiteType,
        websiteType,
        style || "Modern",
        theme || "dark"
      )

      const pagesJson = await retryGroqChat(
        [
          {
            role: "system",
            content:
              "You are a web design expert. Return only a JSON array of page names.",
          },
          { role: "user", content: pageDeciderPrompt },
        ],
        500
      )

      try {
        const cleaned = pagesJson
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim()
        suggestedPages = normalizeSuggestedPages(
          JSON.parse(cleaned) as string[]
        )
      } catch {
        suggestedPages = [
          "Login/Register",
          "Home",
          "Dashboard",
          "Profile",
          "Settings",
        ]
      }

      isPageSuggestion = true
      nextStep = "generating"

      response = await retryGroqChat(
        [
          {
            role: "system",
            content: getAgentSystemPrompt(),
          },
          {
            role: "user",
            content: `Tell the user excitedly that you will build their ${niche || websiteType} website with these pages: ${suggestedPages.join(", ")}.
Mention 1-2 unique/creative pages you included specifically for ${niche || websiteType}.
Keep it under 3 sentences. Be enthusiastic!`,
          },
        ],
        300
      )
    } else {
      response = await retryGroqChat(
        [
          { role: "system", content: getAgentSystemPrompt() },
<<<<<<< HEAD
          ...messages.slice(-10).map(
=======
          ...messages.map(
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
            (m): ChatMessage => ({
              role: m.role === "agent" ? "assistant" : "user",
              content: m.content,
            })
          ),
        ],
        500
      )
    }

    return NextResponse.json({
      success: true,
      message: response,
      nextStep,
      suggestedPages,
      isPageSuggestion,
      offTopic: false,
    })
  } catch (error) {
    console.error("[Dexter] Agent error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Agent failed" },
      { status: 500 }
    )
  }
}