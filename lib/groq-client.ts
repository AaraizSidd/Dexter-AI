const GROQ_API_KEYS = process.env.GROQ_API_KEYS?.split(',').map(k => k.trim()).filter(Boolean) ?? []

const OPENROUTER_KEYS = process.env.OPENROUTER_API_KEY?.split(',').map(k => k.trim()).filter(Boolean) ?? []

// ── Valid Groq models as of May 2025 ─────────────────────────────────────────
const GROQ_MODELS: { id: string; tpmLimit: number }[] = [
  { id: 'llama-3.3-70b-versatile',  tpmLimit: 12000 },
  { id: 'llama3-70b-8192',          tpmLimit: 6000  },
  { id: 'llama3-8b-8192',           tpmLimit: 30000 },
  { id: 'mixtral-8x7b-32768',       tpmLimit: 5000  },
]

// OpenRouter free models — high token limits
const OPENROUTER_MODELS = [
  'openrouter/free',
  'deepseek/deepseek-r1:free',
  'google/gemini-2.0-flash-exp:free',
]

const DECOMMISSIONED = new Set([
  'llama-3.1-70b-versatile',
  'llama-3.1-8b-instant',
  'gemma2-9b-it',
  'gemma-7b-it',
  'openai/gpt-oss-20b',
])

if (GROQ_API_KEYS.length === 0) {
  console.error(' No GROQ_API_KEYS found in .env file!')
} else {
  console.log(` Loaded ${GROQ_API_KEYS.length} Groq API key(s)`)
}

if (OPENROUTER_KEYS.length === 0) {
  console.error(' No OPENROUTER_API_KEY found in .env file!')
} else {
  console.log(`Loaded ${OPENROUTER_KEYS.length} OpenRouter API key(s)`)
}

let currentKeyIndex = 0
let currentOpenRouterKeyIndex = 0

function getNextKey(): string {
  if (GROQ_API_KEYS.length === 0) throw new Error('No Groq API keys available')
  const key = GROQ_API_KEYS[currentKeyIndex]
  currentKeyIndex = (currentKeyIndex + 1) % GROQ_API_KEYS.length
  return key
}

function getNextOpenRouterKey(): string {
  if (OPENROUTER_KEYS.length === 0) throw new Error('No OpenRouter API keys available')
  const key = OPENROUTER_KEYS[currentOpenRouterKeyIndex]
  currentOpenRouterKeyIndex = (currentOpenRouterKeyIndex + 1) % OPENROUTER_KEYS.length
  return key
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

function estimateTokens(messages: { role: string; content: string }[], maxTokens: number): number {
  const inputChars = messages.reduce((sum, m) => sum + m.content.length, 0)
  return Math.ceil(inputChars / 4) + maxTokens
}

async function readGroqError(res: Response): Promise<string> {
  try {
    const err = await res.json()
    if (typeof err?.error?.message === 'string') return err.error.message
  } catch {}
  return `HTTP ${res.status}`
}

// ── OpenRouter Fallback ───────────────────────────────────────────────────────
async function openRouterFallback(
  messages: { role: string; content: string }[]
): Promise<string> {
  if (OPENROUTER_KEYS.length === 0) {
    throw new Error('No OpenRouter API keys available')
  }

  for (const model of OPENROUTER_MODELS) {
    for (let attempt = 0; attempt < OPENROUTER_KEYS.length; attempt++) {
      try {
        const apiKey = getNextOpenRouterKey()
        console.log(`[OpenRouter] Trying model: ${model}`)

        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://localhost:3000',
            'X-Title': 'AI Builder',
          },
          body: JSON.stringify({
            model,
            max_tokens: 4000,
            messages,
          }),
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          const msg = err?.error?.message || `HTTP ${res.status}`
          console.warn(`⚠️ OpenRouter error on ${model}: ${msg}`)

          // Rate limited — try next key
          if (res.status === 429) {
            await sleep(1500 * (attempt + 1))
            continue
          }
          break // try next model
        }

        const data = await res.json()
        const content = data.choices?.[0]?.message?.content

        if (!content || content.trim().length === 0) {
          console.warn(`⚠️ Empty response from OpenRouter model: ${model}`)
          break
        }

        console.log(`✅ OpenRouter success with model: ${model}`)
        return content as string

      } catch (error) {
        console.warn(`⚠️ OpenRouter attempt failed: ${error}`)
      }
    }
  }

  throw new Error('All OpenRouter models failed')
}

// ── Main groqChat function ────────────────────────────────────────────────────
export async function groqChat(
  messages: { role: string; content: string }[],
  maxTokens = 2500
): Promise<string> {
  const failures: string[] = []
  const estimatedTokens = estimateTokens(messages, maxTokens)

  console.log(`[Groq] Estimated tokens: ${estimatedTokens}, maxTokens: ${maxTokens}`)

  for (const model of GROQ_MODELS) {
    if (DECOMMISSIONED.has(model.id)) {
      console.log(`[Groq] Skipping decommissioned model: ${model.id}`)
      continue
    }

    if (estimatedTokens > model.tpmLimit) {
      console.warn(`[Groq] Skipping ${model.id} — estimated ${estimatedTokens} tokens exceeds TPM limit ${model.tpmLimit}`)
      failures.push(`${model.id}: skipped (request too large: ${estimatedTokens} > ${model.tpmLimit} TPM)`)
      continue
    }

    const attemptsPerModel = Math.max(GROQ_API_KEYS.length, 1)

    for (let attempt = 0; attempt < attemptsPerModel; attempt++) {
      try {
        const apiKey = getNextKey()

        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model.id,
            messages,
            temperature: 0.7,
            max_tokens: maxTokens,
          }),
        })

        if (!res.ok) {
          const errMsg = await readGroqError(res)

          if (res.status === 429) {
            const waitMs = 1500 * (attempt + 1)
            failures.push(`${model.id}: rate limited (attempt ${attempt + 1})`)
            console.warn(`⚠️ Rate limited on ${model.id}, waiting ${waitMs}ms...`)
            await sleep(waitMs)
            continue
          }

          if (res.status === 401 || res.status === 403) {
            failures.push(`${model.id}: auth error — ${errMsg}`)
            console.warn(`⚠️ Auth error on ${model.id}, trying next key...`)
            continue
          }

          if (res.status === 400) {
            failures.push(`${model.id}: bad request — ${errMsg}`)
            console.warn(`⚠️ Bad request on ${model.id}: ${errMsg}`)
            if (errMsg.toLowerCase().includes('decommissioned') || errMsg.toLowerCase().includes('no longer supported')) {
              DECOMMISSIONED.add(model.id)
              console.warn(`[Groq] Dynamically marked ${model.id} as decommissioned`)
            }
            break
          }

          if (res.status === 413 || errMsg.toLowerCase().includes('too large') || errMsg.toLowerCase().includes('tokens per minute')) {
            failures.push(`${model.id}: request too large — ${errMsg}`)
            console.warn(`⚠️ Request too large for ${model.id}, skipping...`)
            break
          }

          throw new Error(`Groq API error on ${model.id}: ${errMsg}`)
        }

        const data = await res.json()
        const content = data.choices?.[0]?.message?.content

        if (!content || content.trim().length === 0) {
          throw new Error(`Empty response from ${model.id}`)
        }

        console.log(`✅ Success with model: ${model.id}`)
        return content as string

      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)

        if (msg.includes('Empty response') || msg.includes('Groq API error')) {
          failures.push(`${model.id}: ${msg}`)
          break
        }

        failures.push(`${model.id} attempt ${attempt + 1}: ${msg}`)

        if (attempt < attemptsPerModel - 1) {
          await sleep(1000)
        } else {
          console.warn(` All attempts failed for model: ${model.id}`)
        }
      }
    }
  }

  // ── Groq sab fail — OpenRouter pe fallback ───────────────────────────────
  console.log('[Fallback] Groq failed, switching to OpenRouter...')
  return await openRouterFallback(messages)
}