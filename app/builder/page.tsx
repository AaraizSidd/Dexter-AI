"use client"

import { useEffect, useRef, useState } from "react"
import AgentChat from "@/components/builder/AgentChat"
import HistoryPanel from "@/components/builder/HistoryPanel"
import LivePreview from "@/components/builder/LivePreview"
import { ADAPTIVE_QUESTIONS, THEMES, WEBSITE_TYPES } from "@/lib/agent-prompts"
import { PREVIEW_STORAGE_KEY } from "@/lib/preview-site"
import { normalizePageName, toDisplayTitleCase } from "@/lib/text-case"
import { BuilderState, Choice, FeatureQuestion, Message } from "@/types"

// ── Save Projects types ───────────────────────────────────────────────────────
const PROJECTS_STORAGE_KEY = "dexter_projects"

interface SavedProject {
  id: string
  name: string
  savedAt: string
  websiteType: string
  niche: string
  style: string
  theme: string
  pages: { name: string; html: string }[]
}

const initialState: BuilderState = {
  messages: [],
  choices: [],
  currentStep: "website_type",
  websiteType: "",
  projectBrief: "",
  selectedPages: [],
  generatedPages: [],
  activePageIndex: 0,
  isGenerating: false,
  isComplete: false,
  featureQuestions: [],
  currentFeatureIndex: 0,
  currentPageIndex: 0,
}

interface PromptQuestion {
  question: string
  options?: string[]
}

interface BuildContext {
  websiteType: string
  niche: string
  style: string
  theme: string
  projectBrief?: string
}

interface PromptBuildResponse {
  message: string
  offTopic?: boolean
  websiteType: string
  niche: string
  style: string
  theme: string
  suggestedPages: string[]
  projectBrief?: string
}

function getQuestionMessage(question: PromptQuestion, pageName?: string) {
  const normalizedOptions =
    question.options && question.options.length > 0
      ? question.options
      : ["Clean and simple", "Balanced and professional", "Bold and premium"]
  return {
    content: pageName ? `Let's customize your ${pageName} page. ${question.question}` : question.question,
    options: normalizedOptions,
  }
}

function generateId() {
  return Math.random().toString(36).slice(2, 11)
}

function createWelcomeMessage(): Message {
  return {
    id: generateId(),
    role: "agent",
    content:
      "Hi! I'm Dexter, your AI website builder.\n\nChoose options if you want, or just type one full prompt like: build me a flight booking website with login, search, results, payment, and a modern dark UI.",
    timestamp: new Date(),
    options: WEBSITE_TYPES.map((type) => type.label),
  }
}

// ── Save Projects Panel ───────────────────────────────────────────────────────
function SaveProjectsPanel({
  niche,
  theme,
  style,
  websiteType,
  generatedPages,
  onLoad,
  onClose,
}: {
  niche: string
  theme: string
  style: string
  websiteType: string
  generatedPages: BuilderState["generatedPages"]
  onLoad: (project: SavedProject) => void
  onClose: () => void
}) {
  const [projects, setProjects] = useState<SavedProject[]>([])
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROJECTS_STORAGE_KEY)
      if (raw) setProjects(JSON.parse(raw))
    } catch {}
  }, [])

  function saveCurrentProject() {
    const readyPages = generatedPages.filter((p) => p.html && !p.isGenerating)
    if (readyPages.length === 0) return
    const project: SavedProject = {
      id: generateId(),
      name: niche || websiteType || "My Project",
      savedAt: new Date().toISOString(),
      websiteType,
      niche,
      style,
      theme,
      pages: readyPages.map((p) => ({ name: p.name, html: p.html })),
    }
    const updated = [project, ...projects].slice(0, 10) // keep max 10
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated))
    setProjects(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function deleteProject(id: string) {
    const updated = projects.filter((p) => p.id !== id)
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated))
    setProjects(updated)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#11151d] shadow-2xl shadow-black/60">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
          <div>
            <h2 className="font-semibold text-white">Saved Projects</h2>
            <p className="text-xs text-zinc-500 mt-0.5">Save your current site or load a previous one</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-white transition">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Save current */}
        <div className="border-b border-white/[0.06] p-5">
          <button
            onClick={saveCurrentProject}
            disabled={generatedPages.filter((p) => p.html).length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 py-3 text-sm font-semibold text-[#04111d] transition hover:brightness-110 disabled:opacity-40"
          >
            {saved ? (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Project Saved!
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save Current Project ({generatedPages.filter((p) => p.html).length} pages)
              </>
            )}
          </button>
        </div>

        {/* Projects list */}
        <div className="max-h-72 overflow-y-auto p-5 space-y-3">
          {projects.length === 0 ? (
            <p className="text-center text-sm text-zinc-500 py-6">No saved projects yet</p>
          ) : (
            projects.map((project) => (
              <div key={project.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0d12] p-4">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white text-sm truncate">{project.name}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    {project.pages.length} pages · {project.theme} · {new Date(project.savedAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  onClick={() => { onLoad(project); onClose() }}
                  className="flex-shrink-0 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-300/40 hover:bg-cyan-300/20"
                >
                  Load
                </button>
                <button
                  onClick={() => deleteProject(project.id)}
                  className="flex-shrink-0 rounded-lg p-1.5 text-zinc-600 hover:bg-white/[0.06] hover:text-red-400 transition"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ── AI Chat After Build Panel ─────────────────────────────────────────────────
function AIChatPanel({
  pageName,
  pageHtml,
  niche,
  websiteType,
  theme,
  onApply,
  onClose,
}: {
  pageName: string
  pageHtml: string
  niche: string
  websiteType: string
  theme: string
  onApply: (newHtml: string) => void
  onClose: () => void
}) {
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [history, setHistory] = useState<{ role: "user" | "ai"; content: string }[]>([])

  async function handleSend() {
    const msg = input.trim()
    if (!msg || isLoading) return
    setInput("")
    setHistory((prev) => [...prev, { role: "user", content: msg }])
    setIsLoading(true)

    try {
      const res = await fetch("/api/builder-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageName,
          websiteType,
          niche,
          style: "Modern",
          theme,
          allPages: [pageName],
          projectBrief: `EXISTING PAGE HTML:\n${pageHtml.slice(0, 3000)}\n\nUSER CHANGE REQUEST: ${msg}\n\nApply the requested changes to the page while keeping everything else the same.`,
        }),
      })
      const data = await res.json()
      if (data.html) {
        onApply(data.html)
        setHistory((prev) => [...prev, { role: "ai", content: `Done! Applied: "${msg}" to the ${pageName} page.` }])
      } else {
        setHistory((prev) => [...prev, { role: "ai", content: "Sorry, could not apply that change. Try again." }])
      }
    } catch {
      setHistory((prev) => [...prev, { role: "ai", content: "Something went wrong. Please try again." }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-4 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#11151d] shadow-2xl shadow-black/60 flex flex-col" style={{ maxHeight: "480px" }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] p-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Edit with AI</h3>
            <p className="text-xs text-zinc-500">Editing: {pageName}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-white transition">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Chat history */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: "160px" }}>
          {history.length === 0 && (
            <div className="text-center py-4">
              <p className="text-xs text-zinc-500">Tell me what to change on this page.</p>
              <div className="mt-3 flex flex-wrap gap-1.5 justify-center">
                {[
                  "Make the hero bigger",
                  "Change button color to green",
                  "Add a pricing section",
                  "Make it more minimal",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-400 hover:text-white hover:border-white/[0.15] transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {history.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-[#04111d] font-medium"
                  : "border border-white/[0.06] bg-[#0b0d12] text-zinc-300"
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-xl border border-white/[0.06] bg-[#0b0d12] px-3 py-2">
                <div className="flex gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-white/[0.06] p-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0b0d12] px-3 py-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSend() }}
              placeholder="e.g. Make the navbar sticky"
              disabled={isLoading}
              className="flex-1 bg-transparent text-xs text-white placeholder-zinc-600 focus:outline-none disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 disabled:opacity-40 transition hover:brightness-110"
            >
              <svg className="h-3 w-3 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Builder Page ─────────────────────────────────────────────────────────
export default function BuilderPage() {
  const [state, setState] = useState<BuilderState>(() => ({
    ...initialState,
    messages: [createWelcomeMessage()],
  }))
  const [adaptiveQuestionIndex, setAdaptiveQuestionIndex] = useState(0)
  const [niche, setNiche] = useState("")
  const [style, setStyle] = useState("")
  const [theme, setTheme] = useState("dark")
  const [projectBrief, setProjectBrief] = useState("")
  const [showSavePanel, setShowSavePanel] = useState(false)
  const [showAIChat, setShowAIChat] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [state.messages])

  useEffect(() => {
    window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify({ pages: state.generatedPages }))
  }, [state.generatedPages])

  function addAgentMessage(content: string, extras?: Partial<Message>) {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, { id: generateId(), role: "agent", content, timestamp: new Date(), ...extras }],
    }))
  }

  function addUserMessage(content: string) {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, { id: generateId(), role: "user", content, timestamp: new Date() }],
    }))
  }

  function addChoice(question: string, answer: string, step: string) {
    setState((prev) => ({
      ...prev,
      choices: [...prev.choices, { id: generateId(), question, answer, step }],
    }))
  }

  async function generatePreview(
    pageName: string,
    allPages: string[],
    featureDetails?: Record<string, string>,
    buildContext?: BuildContext
  ) {
    const context = buildContext || { websiteType: state.websiteType, niche, style, theme, projectBrief }

    setState((prev) => ({
      ...prev,
      generatedPages: [
        ...prev.generatedPages,
        { name: pageName, html: "", isGenerating: true, featureDetails },
      ],
      activePageIndex: prev.generatedPages.length,
    }))

    try {
      const res = await fetch("/api/builder-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageName,
          websiteType: context.websiteType,
          niche: context.niche,
          style: context.style,
          theme: context.theme,
          allPages,
          featureDetails,
          projectBrief: context.projectBrief,
        }),
      })

      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
      const data = await res.json()
      if (data.error || !data.html) throw new Error(data.error || "Empty HTML")

      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, html: data.html, isGenerating: false } : page
        ),
      }))
    } catch (error) {
      console.error("Preview generation failed:", error)
      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, isGenerating: false } : page
        ),
      }))
      addAgentMessage(`Could not generate the ${pageName} page — Groq API may be rate limited. You can retry in a moment.`)
    }
  }

  // ── REGENERATE ───────────────────────────────────────────────────────────────
  async function handleRegenerate(pageName: string) {
    addAgentMessage(`Regenerating ${pageName} page with fresh AI output...`)

    // Mark this page as generating again
    setState((prev) => ({
      ...prev,
      generatedPages: prev.generatedPages.map((page) =>
        page.name === pageName ? { ...page, html: "", isGenerating: true } : page
      ),
    }))

    try {
      const res = await fetch("/api/builder-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageName,
          websiteType: state.websiteType,
          niche,
          style,
          theme,
          allPages: state.selectedPages,
          projectBrief,
        }),
      })

      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
      const data = await res.json()
      if (data.error || !data.html) throw new Error(data.error || "Empty HTML")

      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, html: data.html, isGenerating: false } : page
        ),
      }))
      addAgentMessage(`${pageName} has been regenerated.`)
    } catch (error) {
      console.error("Regenerate failed:", error)
      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, isGenerating: false } : page
        ),
      }))
      addAgentMessage(`Could not regenerate ${pageName}. Please try again in a moment.`)
    }
  }

  // ── LOAD SAVED PROJECT ───────────────────────────────────────────────────────
  function handleLoadProject(project: SavedProject) {
    setNiche(project.niche)
    setStyle(project.style)
    setTheme(project.theme)
    setState((prev) => ({
      ...prev,
      websiteType: project.websiteType,
      selectedPages: project.pages.map((p) => p.name),
      generatedPages: project.pages.map((p) => ({ name: p.name, html: p.html, isGenerating: false })),
      activePageIndex: 0,
      currentStep: "complete",
      isComplete: true,
    }))
    addAgentMessage(`Project "${project.name}" loaded. ${project.pages.length} pages are ready.`)
  }

  // ── AI APPLY CHANGE ──────────────────────────────────────────────────────────
  function handleApplyAIChange(newHtml: string) {
    const pageName = state.generatedPages[state.activePageIndex]?.name
    if (!pageName) return
    setState((prev) => ({
      ...prev,
      generatedPages: prev.generatedPages.map((page) =>
        page.name === pageName ? { ...page, html: newHtml } : page
      ),
    }))
  }

  async function getFeatureQuestions(pageName: string) {
    try {
      const res = await fetch(
        `/api/builder-preview?pageName=${encodeURIComponent(pageName)}&niche=${encodeURIComponent(niche)}&websiteType=${encodeURIComponent(state.websiteType)}`
      )
      const data = await res.json()
      return data.questions || []
    } catch {
      return []
    }
  }

  async function buildFromPrompt(pages: string[], buildContext: BuildContext) {
    const normalizedPages = pages.map((page) => normalizePageName(page))
    const normalizedNiche = toDisplayTitleCase(buildContext.niche)
    const normalizedStyle = toDisplayTitleCase(buildContext.style)

    setNiche(normalizedNiche)
    setStyle(normalizedStyle)
    setTheme(buildContext.theme)
    setProjectBrief(buildContext.projectBrief || "")

    setState((prev) => ({
      ...prev,
      websiteType: buildContext.websiteType,
      projectBrief: buildContext.projectBrief || "",
      selectedPages: normalizedPages,
      generatedPages: [],
      activePageIndex: 0,
      currentStep: "generating",
      isGenerating: true,
      isComplete: false,
      featureQuestions: [],
      currentFeatureIndex: 0,
      currentPageIndex: 0,
    }))

    for (const [index, page] of normalizedPages.entries()) {
      setState((prev) => ({ ...prev, currentPageIndex: index }))
      addAgentMessage(`Building ${page} page...`)
      await generatePreview(page, normalizedPages, undefined, {
        ...buildContext,
        niche: normalizedNiche,
        style: normalizedStyle,
      })
      addAgentMessage(`${page} is ready.`)
    }

    setState((prev) => ({ ...prev, currentStep: "complete", isGenerating: false, isComplete: true }))
    addAgentMessage("Your website is ready. Open the site preview to navigate it like a real website.")
  }

  async function startFeatureCollection(pageName: string, allPages: string[]) {
    setState((prev) => ({ ...prev, currentStep: "feature_questions", isGenerating: true }))
    const questions = await getFeatureQuestions(pageName)

    if (questions.length === 0) {
      addAgentMessage(`Building ${pageName} page...`)
      await generatePreview(pageName, allPages)
      addAgentMessage(`${pageName} is ready.`)
      return nextPage()
    }

    setState((prev) => ({
      ...prev,
      featureQuestions: questions.map((question: PromptQuestion): FeatureQuestion => ({
        pageName,
        question: question.question,
        options: question.options,
        answered: false,
      })),
      currentFeatureIndex: 0,
      currentPageIndex: allPages.indexOf(pageName),
    }))

    const firstQuestion = getQuestionMessage(questions[0], pageName)
    addAgentMessage(firstQuestion.content, { options: firstQuestion.options })
    setState((prev) => ({ ...prev, isGenerating: false }))
  }

  async function handleFeatureAnswer(answer: string) {
    const { featureQuestions, currentFeatureIndex, selectedPages } = state
    const currentQuestion = featureQuestions[currentFeatureIndex]
    const isLastQuestion = currentFeatureIndex === featureQuestions.length - 1
    const normalizedQuestion = currentQuestion.question.toLowerCase()
    const normalizedAnswer = answer.toLowerCase().trim()
    const isDeeperQuestion =
      normalizedQuestion.includes("go deeper") ||
      normalizedQuestion.includes("more detail") ||
      normalizedQuestion.includes("customization")

    const updatedQuestions = [...featureQuestions]
    updatedQuestions[currentFeatureIndex] = { ...currentQuestion, answered: true, answer }
    setState((prev) => ({ ...prev, featureQuestions: updatedQuestions }))

    if (
      isLastQuestion &&
      (normalizedAnswer.includes("yes") || normalizedAnswer.includes("go deeper") || normalizedAnswer.includes("more"))
    ) {
      setState((prev) => ({ ...prev, isGenerating: true }))
      const previousAnswers: Record<string, string> = {}
      updatedQuestions.forEach((q) => {
        if (q.answer && !q.question.toLowerCase().includes("go deeper")) {
          previousAnswers[q.question] = q.answer
        }
      })

      try {
        const res = await fetch("/api/builder-preview", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pageName: currentQuestion.pageName, niche, websiteType: state.websiteType, previousAnswers }),
        })
        const data = await res.json()
        if (data.questions && data.questions.length > 0) {
          const deeperQuestions = data.questions.map((q: PromptQuestion): FeatureQuestion => ({
            pageName: currentQuestion.pageName,
            question: q.question,
            options: q.options,
            answered: false,
          }))
          setState((prev) => ({
            ...prev,
            featureQuestions: [...updatedQuestions, ...deeperQuestions],
            currentFeatureIndex: currentFeatureIndex + 1,
            isGenerating: false,
          }))
          addAgentMessage(`Let's go deeper. ${deeperQuestions[0].question}`, { options: deeperQuestions[0].options })
          return
        }
      } catch {}
    }

    if (currentFeatureIndex < featureQuestions.length - 1) {
      setState((prev) => ({ ...prev, currentFeatureIndex: currentFeatureIndex + 1, isGenerating: true }))
      setTimeout(() => {
        const nextQuestion = updatedQuestions[currentFeatureIndex + 1]
        const questionMessage = getQuestionMessage(nextQuestion)
        addAgentMessage(questionMessage.content, { options: questionMessage.options })
        setState((prev) => ({ ...prev, isGenerating: false }))
      }, 300)
      return
    }

    const featureDetails: Record<string, string> = {}
    updatedQuestions.forEach((q) => {
      const p = q.question.toLowerCase()
      if (q.answer && !p.includes("go deeper") && !p.includes("more detail") && !p.includes("customization")) {
        featureDetails[q.question] = q.answer
      }
    })

    addAgentMessage(`Building ${currentQuestion.pageName} with your customizations...`)
    await generatePreview(currentQuestion.pageName, selectedPages, featureDetails)
    addAgentMessage(`${currentQuestion.pageName} is ready.`)
    if (isDeeperQuestion) setState((prev) => ({ ...prev, isGenerating: false }))
    nextPage()
  }

  function nextPage() {
    const { currentPageIndex, selectedPages } = state
    const nextIndex = currentPageIndex + 1
    if (nextIndex < selectedPages.length) {
      startFeatureCollection(selectedPages[nextIndex], selectedPages)
      return
    }
    setState((prev) => ({ ...prev, currentStep: "complete", isComplete: true }))
    addAgentMessage("Your website is complete. Use the navbar or Open Site button to navigate the pages.")
  }

  async function handleOptionSelect(option: string) {
    const { currentStep, websiteType } = state
    addUserMessage(option)

    if (currentStep === "feature_questions") { await handleFeatureAnswer(option); return }

    if (currentStep === "website_type") {
      const selectedType = WEBSITE_TYPES.find((t) => t.label === option)
      const typeId = selectedType?.id || "custom"
      addChoice("Website Type", option, "website_type")
      setState((prev) => ({ ...prev, websiteType: typeId, currentStep: "adaptive_questions", isGenerating: true }))
      const questions = ADAPTIVE_QUESTIONS[typeId] || ADAPTIVE_QUESTIONS.custom
      setTimeout(() => {
        addAgentMessage(`Great choice.\n\n${questions[0].question}`, { options: questions[0].options })
        setState((prev) => ({ ...prev, isGenerating: false }))
      }, 600)
      return
    }

    if (currentStep === "adaptive_questions") {
      const questions = ADAPTIVE_QUESTIONS[websiteType] || ADAPTIVE_QUESTIONS.custom
      const currentQuestion = questions[adaptiveQuestionIndex]
      addChoice(currentQuestion.question, option, "adaptive_questions")
      if (adaptiveQuestionIndex === 0) setNiche(option)
      else if (currentQuestion.id === "style") setStyle(option)
      const nextIndex = adaptiveQuestionIndex + 1
      if (nextIndex < questions.length) {
        setAdaptiveQuestionIndex(nextIndex)
        setState((prev) => ({ ...prev, isGenerating: true }))
        setTimeout(() => {
          addAgentMessage(questions[nextIndex].question, { options: questions[nextIndex].options })
          setState((prev) => ({ ...prev, isGenerating: false }))
        }, 500)
      } else {
        setState((prev) => ({ ...prev, currentStep: "theme", isGenerating: true }))
        setTimeout(() => {
          addAgentMessage("Last question. What theme do you want?", { options: THEMES.map((t) => t.label) })
          setState((prev) => ({ ...prev, isGenerating: false }))
        }, 500)
      }
      return
    }

    if (currentStep === "theme") {
      const selectedTheme = THEMES.find((t) => t.label === option)
      const themeId = selectedTheme?.id || "dark"
      addChoice("Theme", option, "theme")
      setTheme(themeId)
      setState((prev) => ({ ...prev, currentStep: "suggest_pages", isGenerating: true }))
      try {
        const res = await fetch("/api/builder-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [], choices: {}, currentStep: "suggest_pages", websiteType: state.websiteType, niche, style, theme: themeId }),
        })
        const data = await res.json()
        addAgentMessage(data.message, { isPageSuggestion: true, suggestedPages: data.suggestedPages })
      } catch {}
      finally { setState((prev) => ({ ...prev, isGenerating: false })) }
    }
  }

  async function handlePagesConfirm(pages: string[]) {
    const normalizedPages = pages.map((page) => normalizePageName(page))
    addUserMessage("Let's build these pages.")
    addChoice("Pages", normalizedPages.join(", "), "pages")
    setState((prev) => ({ ...prev, selectedPages: normalizedPages, currentStep: "generating" }))
    addAgentMessage(`Building your ${niche || state.websiteType} website. I'll ask about each page first.`)
    startFeatureCollection(normalizedPages[0], normalizedPages)
  }

  async function handleUserMessage(message: string) {
    addUserMessage(message)
    setState((prev) => ({ ...prev, isGenerating: true }))

    try {
      if (state.currentStep === "feature_questions") { await handleFeatureAnswer(message); return }

      const canBuildFromPrompt = state.currentStep !== "feature_questions" && state.currentStep !== "generating"

      if (canBuildFromPrompt) {
        const res = await fetch("/api/builder-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...state.messages, { role: "user", content: message }],
            currentStep: "build_from_prompt",
            websiteType: state.websiteType,
            niche, style, theme,
            prompt: message,
          }),
        })
        const data = await res.json() as PromptBuildResponse
        if (data.offTopic) {
          addAgentMessage(data.message)
          setState((prev) => ({ ...prev, isGenerating: false }))
          return
        }
        addChoice("Build Prompt", message, "build_from_prompt")
        addAgentMessage(data.message)
        await buildFromPrompt(data.suggestedPages, {
          websiteType: data.websiteType || "custom",
          niche: data.niche || "Custom Website",
          style: data.style || "Modern",
          theme: data.theme || "dark",
          projectBrief: data.projectBrief || message,
        })
        return
      }

      const res = await fetch("/api/builder-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...state.messages, { role: "user", content: message }],
          choices: {}, currentStep: state.currentStep,
          websiteType: state.websiteType, niche, style, theme, prompt: projectBrief,
        }),
      })
      const data = await res.json()
      if (data.offTopic) {
        addAgentMessage(data.message)
        setState((prev) => ({ ...prev, isGenerating: false }))
        return
      }
      addAgentMessage(data.message)
    } catch {
      addAgentMessage("Sorry, something went wrong. Can you try again?")
    } finally {
      setState((prev) => ({ ...prev, isGenerating: false }))
    }
  }

  function handleEdit(choice: Choice) {
    const choiceIndex = state.choices.findIndex((item) => item.id === choice.id)
    addAgentMessage(`Sure. Let's update "${choice.question}". What would you like to change it to?`)
    setState((prev) => ({
      ...prev,
      choices: prev.choices.slice(0, choiceIndex),
      currentStep: choice.step,
      generatedPages: [],
      activePageIndex: 0,
      isComplete: false,
      currentFeatureIndex: 0,
      currentPageIndex: 0,
      featureQuestions: [],
      projectBrief: "",
    }))
    setProjectBrief("")
    setAdaptiveQuestionIndex(0)
  }

  const activePage = state.generatedPages[state.activePageIndex]

  return (
    <div className="min-h-screen bg-[#0b0d12] text-white xl:flex xl:h-screen xl:overflow-hidden">
      <HistoryPanel choices={state.choices} onEdit={handleEdit} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden border-x border-white/[0.06] bg-[#0f1218]">
        {/* Toolbar — Save & AI Edit buttons */}
        {state.isComplete && state.generatedPages.some((p) => p.html) && (
          <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#0b0d12] px-4 py-2">
            <span className="text-xs text-zinc-500 mr-1">Project tools:</span>
            <button
              onClick={() => setShowSavePanel(true)}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.15] hover:text-white"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Save Project
            </button>
            <button
              onClick={() => setShowAIChat((p) => !p)}
              className="flex items-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-400/20"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit with AI
            </button>
          </div>
        )}

        <AgentChat
          messages={state.messages}
          isGenerating={state.isGenerating}
          onUserMessage={handleUserMessage}
          onOptionSelect={handleOptionSelect}
          onPagesConfirm={handlePagesConfirm}
        />
        <div ref={bottomRef} />
      </div>

      <LivePreview
        pages={state.generatedPages}
        activePageIndex={state.activePageIndex}
        onPageSelect={(index) => setState((prev) => ({ ...prev, activePageIndex: index }))}
        onRegenerate={handleRegenerate}
      />

      {/* Save Projects Panel */}
      {showSavePanel && (
        <SaveProjectsPanel
          niche={niche}
          theme={theme}
          style={style}
          websiteType={state.websiteType}
          generatedPages={state.generatedPages}
          onLoad={handleLoadProject}
          onClose={() => setShowSavePanel(false)}
        />
      )}

      {/* AI Chat After Build */}
      {showAIChat && activePage?.html && (
        <AIChatPanel
          pageName={activePage.name}
          pageHtml={activePage.html}
          niche={niche}
          websiteType={state.websiteType}
          theme={theme}
          onApply={handleApplyAIChange}
          onClose={() => setShowAIChat(false)}
        />
      )}
    </div>
  )
}