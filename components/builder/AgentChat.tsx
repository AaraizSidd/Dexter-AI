"use client"

import { useEffect, useRef, useState } from "react"
import { Message } from "@/types"

interface AgentChatProps {
  messages: Message[]
  isGenerating: boolean
  onUserMessage: (message: string) => void
  onOptionSelect: (option: string) => void
  onPagesConfirm: (pages: string[]) => void
}

export default function AgentChat({
  messages,
  isGenerating,
  onUserMessage,
  onOptionSelect,
  onPagesConfirm,
}: AgentChatProps) {
  const [inputValue, setInputValue] = useState("")
  const [selectedPages, setSelectedPages] = useState<string[]>([])
  const [isFocused, setIsFocused] = useState(false)
  // Track which message has the custom input open, and its value
  const [customInputOpenId, setCustomInputOpenId] = useState<string | null>(null)
  const [customInputValue, setCustomInputValue] = useState("")
  const customInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Auto-focus the custom input when it opens
  useEffect(() => {
    if (customInputOpenId) {
      setTimeout(() => customInputRef.current?.focus(), 50)
    }
  }, [customInputOpenId])

  function handleSend() {
    if (!inputValue.trim() || isGenerating) return
    onUserMessage(inputValue.trim())
    setInputValue("")
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  function handleCustomSubmit() {
    const val = customInputValue.trim()
    if (!val) return
    setCustomInputOpenId(null)
    setCustomInputValue("")
    onOptionSelect(val)
  }

  function handleCustomKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault()
      handleCustomSubmit()
    }
    if (event.key === "Escape") {
      setCustomInputOpenId(null)
      setCustomInputValue("")
    }
  }

  function togglePage(page: string) {
    setSelectedPages((prev) =>
      prev.includes(page) ? prev.filter((item) => item !== page) : [...prev, page]
    )
  }

  function getProgress() {
    const steps = messages.filter((message) => message.role === "agent" && message.options).length
    return Math.min((steps / 5) * 100, 100)
  }

  // Decides whether to show "All of the above" for a given options list.
  // Skip it for yes/no questions and go-deeper questions.
  function shouldShowAllOfAbove(options: string[]): boolean {
    if (options.length < 2) return false
    const joined = options.join(" ").toLowerCase()
    if (
      joined.includes("yes") ||
      joined.includes("no") ||
      joined.includes("go deeper") ||
      joined.includes("more detail") ||
      joined.includes("that's enough") ||
      joined.includes("this is perfect") ||
      options.length <= 2
    ) {
      return false
    }
    return true
  }

  return (
    <div className="relative flex min-h-[55vh] flex-1 flex-col overflow-hidden bg-[#0f1218] xl:min-h-0">
      {/* Header */}
      <div className="relative flex flex-wrap items-center gap-3 border-b border-white/[0.07] bg-[#11151d] px-5 py-4">
        <div className="relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300">
            <span className="text-sm font-bold text-[#04111d]">D</span>
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#11151d] bg-emerald-400" />
        </div>
        <div>
          <h1 className="flex items-center gap-2 text-base font-semibold text-white">
            Dexter
            <span className="rounded-md bg-cyan-300 px-2 py-0.5 text-xs font-semibold text-[#04111d]">
              AI
            </span>
          </h1>
          <p className="text-xs text-zinc-500">Build, edit, and preview your site</p>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs text-zinc-500">Progress</span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-cyan-300 transition-all duration-500"
                style={{ width: `${getProgress()}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="relative flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="space-y-6">
          {messages.length === 0 && (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-300">
                <span className="text-2xl font-semibold text-[#04111d]">D</span>
              </div>
              <h2 className="mb-2 text-xl font-semibold text-white">Welcome to Dexter</h2>
              <p className="max-w-xs text-sm text-zinc-400">
                Answer a few questions and watch your website take shape in real time.
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={message.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {message.role === "agent" ? (
                <div className="flex max-w-[92%] gap-3 sm:max-w-[85%]">
                  <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-cyan-300">
                    <span className="text-xs font-bold text-[#04111d]">D</span>
                  </div>
                  <div className="space-y-3 w-full">
                    <div className="rounded-xl rounded-tl-sm border border-white/[0.08] bg-[#171b24] px-4 py-3 shadow-sm">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                        {message.content}
                      </p>
                    </div>

                    {message.options && message.options.length > 0 && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {message.options.map((option) => (
                            <button
                              key={option}
                              onClick={() => onOptionSelect(option)}
                              disabled={isGenerating}
                              className="group rounded-lg border border-white/[0.08] bg-[#11151d] px-4 py-3 text-left text-sm text-zinc-300 transition-all duration-200 hover:border-cyan-300/60 hover:bg-cyan-300/[0.08] hover:text-white disabled:opacity-50"
                            >
                              <span className="inline-block transition-transform group-hover:scale-[1.01]">
                                {option}
                              </span>
                            </button>
                          ))}

                          {/* All of the above — only for multi-choice questions */}
                          {shouldShowAllOfAbove(message.options) && (
                            <button
                              onClick={() => onOptionSelect(message.options!.join(", "))}
                              disabled={isGenerating}
                              className="group col-span-1 rounded-lg border border-cyan-300/30 bg-cyan-300/[0.08] px-4 py-3 text-left text-sm text-cyan-200 transition-all duration-200 hover:border-cyan-300/60 hover:bg-cyan-300/[0.14] hover:text-white disabled:opacity-50 sm:col-span-2"
                            >
                              <span className="flex items-center gap-2">
                                {/* Sparkle icon */}
                                <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3l1.5 4.5L11 9l-4.5 1.5L5 15l-1.5-4.5L-1 9l4.5-1.5L5 3zM19 11l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" />
                                </svg>
                                All of the above
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Type your own answer */}
                        {customInputOpenId === message.id ? (
                          <div className="flex items-center gap-2 rounded-lg border border-cyan-300/40 bg-[#11151d] px-3 py-2">
                            <input
                              ref={customInputRef}
                              type="text"
                              value={customInputValue}
                              onChange={(e) => setCustomInputValue(e.target.value)}
                              onKeyDown={handleCustomKeyDown}
                              placeholder="Type your own answer..."
                              className="flex-1 bg-transparent text-sm text-white placeholder-zinc-600 focus:outline-none"
                            />
                            <button
                              onClick={handleCustomSubmit}
                              disabled={!customInputValue.trim()}
                              className="flex h-7 w-7 items-center justify-center rounded-md bg-cyan-300 transition-all hover:bg-cyan-200 disabled:opacity-40"
                            >
                              <svg className="h-3.5 w-3.5 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                              </svg>
                            </button>
                            <button
                              onClick={() => { setCustomInputOpenId(null); setCustomInputValue("") }}
                              className="flex h-7 w-7 items-center justify-center rounded-md bg-white/[0.08] text-zinc-400 transition-all hover:text-white"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setCustomInputOpenId(message.id)
                              setCustomInputValue("")
                            }}
                            disabled={isGenerating}
                            className="flex w-full items-center gap-2 rounded-lg border border-dashed border-white/[0.1] bg-transparent px-4 py-2.5 text-sm text-zinc-500 transition-all duration-200 hover:border-zinc-500 hover:text-zinc-300 disabled:opacity-50"
                          >
                            <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Type your own answer
                          </button>
                        )}
                      </div>
                    )}

                    {/* Page suggestion UI — unchanged */}
                    {message.isPageSuggestion && message.suggestedPages && (
                      <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#11151d] p-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-cyan-400/20">
                            <svg className="h-3 w-3 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                          </div>
                          <p className="text-xs text-zinc-400">Select the pages to include</p>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {message.suggestedPages.map((page) => (
                            <button
                              key={page}
                              onClick={() => togglePage(page)}
                              className={`group flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-all duration-200 ${
                                selectedPages.includes(page)
                                  ? "border-cyan-300/60 bg-cyan-300/[0.10] text-cyan-100"
                                  : "border-white/[0.08] bg-[#171b24] text-zinc-300 hover:border-cyan-300/40 hover:bg-[#1b202b]"
                              }`}
                            >
                              <div
                                className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                                  selectedPages.includes(page)
                                    ? "scale-110 border-cyan-400 bg-cyan-400"
                                    : "border-zinc-600 group-hover:border-cyan-300"
                                }`}
                              >
                                {selectedPages.includes(page) && (
                                  <svg className="h-3 w-3 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                              <span className="truncate">{page}</span>
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={() =>
                            onPagesConfirm(
                              selectedPages.length > 0
                                ? selectedPages
                                : message.suggestedPages!
                            )
                          }
                          disabled={isGenerating}
                            className="w-full rounded-lg bg-cyan-300 py-3 text-sm font-semibold text-[#04111d] transition-all duration-200 hover:bg-cyan-200 disabled:opacity-50"
                        >
                          Build{" "}
                          {selectedPages.length > 0
                            ? selectedPages.length
                            : message.suggestedPages.length}{" "}
                          Pages
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex justify-end">
                  <div className="max-w-[82%] rounded-xl rounded-tr-sm bg-cyan-300 px-4 py-3 sm:max-w-[75%]">
                    <p className="text-sm leading-relaxed text-[#04111d]">{message.content}</p>
                  </div>
                </div>
              )}
            </div>
          ))}

          {isGenerating && (
            <div className="flex gap-3 animate-fade-in">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-cyan-300">
                <span className="text-xs font-bold text-[#04111d]">D</span>
              </div>
              <div className="rounded-xl rounded-tl-sm border border-white/[0.08] bg-[#171b24] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="h-2 w-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="h-2 w-2 rounded-full bg-teal-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Main input bar */}
      <div className="relative border-t border-white/[0.07] bg-[#11151d] p-4">
        <div
          className={`flex items-center gap-2 rounded-xl border bg-[#0f1218] px-2 transition-all duration-200 ${
            isFocused
              ? "border-cyan-300/50"
              : "border-white/[0.08]"
          }`}
        >
          <input
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Type a full website prompt or ask a question..."
            disabled={isGenerating}
            className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={isGenerating || !inputValue.trim()}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
              inputValue.trim() && !isGenerating
                ? "bg-cyan-300 hover:bg-cyan-200"
                : "bg-white/[0.08] text-zinc-600"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <svg className="h-4 w-4 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-zinc-600">
          Press <kbd className="rounded bg-[#1f1f1f] px-1.5 py-0.5 text-zinc-500">Enter</kbd> to send a full build prompt or a chat message
        </p>
      </div>
    </div>
  )
}
