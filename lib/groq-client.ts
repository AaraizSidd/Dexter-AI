const GROQ_API_KEYS = process.env.GROQ_API_KEYS?.split(',').map(k => k.trim()).filter(Boolean) ?? []

// Only valid, working Groq models — openai/gpt-oss-20b is NOT a real Groq model
const GROQ_MODELS =
  process.env.GROQ_MODELS?.split(',').map(model => model.trim()).filter(Boolean) ?? [
    'llama-3.3-70b-versatile',
    'llama-3.1-70b-versatile',
    'llama-3.1-8b-instant',
    'gemma2-9b-it',
  ]

if (GROQ_API_KEYS.length === 0) {
  console.error(' No GROQ_API_KEYS found in .env file!')
} else {
  console.log(` Loaded ${GROQ_API_KEYS.length} Groq API key(s)`)
}

let currentKeyIndex = 0

function getNextKey(): string {
  if (GROQ_API_KEYS.length === 0) throw new Error('No Groq API keys available')
  const key = GROQ_API_KEYS[currentKeyIndex]
  currentKeyIndex = (currentKeyIndex + 1) % GROQ_API_KEYS.length
  return key
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

async function readGroqError(res: Response) {
  const err = await res.json().catch(() => ({}))
  if (
    typeof err === "object" && err &&
    "error" in err &&
    typeof err.error === "object" && err.error &&
    "message" in err.error
  ) {
    return String(err.error.message)
  }
  return String(res.status)
}

export async function groqChat(
  messages: { role: string; content: string }[],
  maxTokens = 4000
) {
  const failures: string[] = []

  for (const model of GROQ_MODELS) {
    const attemptsForModel = Math.max(GROQ_API_KEYS.length, 1)

    for (let attempt = 0; attempt < attemptsForModel; attempt++) {
      try {
        const apiKey = getNextKey()

        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.7,
            max_tokens: maxTokens,
          }),
        })

        if (!res.ok) {
          const errMsg = await readGroqError(res)

          if (res.status === 429) {
            failures.push(`Rate limited on ${model}`)
            console.warn(`⚠️ Rate limited on ${model}, trying next key/model...`)
            await sleep(1200)
            continue
          }

          if (res.status === 401 || res.status === 403) {
            failures.push(`Auth error on ${model}: ${errMsg}`)
            console.warn(`⚠️ Auth error on ${model}, trying next key...`)
            continue
          }

          if (res.status === 400) {
            // Bad request — model probably doesn't exist, skip to next model immediately
            failures.push(`Bad request on ${model}: ${errMsg}`)
            console.warn(`⚠️ Bad request on ${model} (model may not exist), skipping...`)
            break
          }

          throw new Error(`Groq error: ${errMsg}`)
        }

        const data = await res.json()
        const content = data.choices?.[0]?.message?.content

        if (!content) {
          throw new Error(`Empty response from ${model}`)
        }

        console.log(`✅ Success with model: ${model}`)
        return content as string

      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        failures.push(`${model}: ${msg}`)

        if (attempt < attemptsForModel - 1) {
          await sleep(800)
        } else {
          console.warn(`❌ All attempts failed for model: ${model}`)
        }
      }
    }
  }

  throw new Error(
    failures.length > 0
      ? `All Groq models failed.\n${failures.slice(-6).join('\n')}`
      : 'All models failed. No Groq API keys were loaded.'
  )
}