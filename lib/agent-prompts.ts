export const WEBSITE_TYPES = [
  { id: "ecommerce", label: "Ecommerce" },
  { id: "booking", label: "Booking / Reservation" },
  { id: "portfolio", label: "Portfolio" },
  { id: "blog", label: "Blog / News" },
  { id: "business", label: "Business / Corporate" },
  { id: "saas", label: "SaaS / Dashboard" },
  { id: "education", label: "Education" },
  { id: "custom", label: "Custom" },
]

export const THEMES = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "minimal", label: "Minimal" },
]

export const ADAPTIVE_QUESTIONS: Record<string, { id: string; question: string; options?: string[] }[]> = {
  ecommerce: [
    {
      id: "niche",
      question: "What kind of store is this?",
      options: ["Fashion and Clothing", "Electronics", "Gym and Fitness", "Food and Grocery", "Beauty and Skincare", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your brand?",
      options: ["Modern and Bold", "Clean and Minimal", "Luxury and Premium", "Fun and Colorful"],
    },
  ],
  booking: [
    {
      id: "niche",
      question: "What type of booking system?",
      options: ["Flight Reservation", "Hotel Booking", "Gym Classes", "Restaurant", "Doctor Appointment", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your brand?",
      options: ["Professional", "Modern", "Minimal", "Bold"],
    },
  ],
  portfolio: [
    {
      id: "niche",
      question: "What is your profession?",
      options: ["UI/UX Designer", "Web Developer", "Photographer", "Video Editor", "Architect", "Custom"],
    },
    {
      id: "style",
      question: "What style fits you?",
      options: ["Creative and Bold", "Clean and Minimal", "Dark and Moody", "Bright and Colorful"],
    },
  ],
  blog: [
    {
      id: "niche",
      question: "What type of content?",
      options: ["Tech and Development", "Fitness and Health", "Travel and Lifestyle", "Food and Recipes", "Business", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your blog?",
      options: ["Modern Magazine", "Classic Blog", "Minimal", "Bold and Visual"],
    },
  ],
  business: [
    {
      id: "niche",
      question: "What type of business?",
      options: ["Gym and Fitness Center", "Restaurant and Cafe", "Law Firm", "Marketing Agency", "Real Estate", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your brand?",
      options: ["Corporate and Professional", "Modern and Bold", "Clean and Minimal", "Warm and Friendly"],
    },
  ],
  saas: [
    {
      id: "niche",
      question: "What does your SaaS do?",
      options: ["Project Management", "CRM and Sales", "Analytics", "HR and Payroll", "Finance", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your app?",
      options: ["Modern Dark", "Clean Light", "Bold and Colorful", "Minimal"],
    },
  ],
  education: [
    {
      id: "niche",
      question: "What type of platform?",
      options: ["Online Coding Courses", "Fitness Classes", "Language Learning", "School or University", "Certification", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your platform?",
      options: ["Professional", "Friendly and Colorful", "Minimal", "Modern"],
    },
  ],
  custom: [
    { id: "niche", question: "Describe your website in a few words." },
    {
      id: "style",
      question: "What style do you prefer?",
      options: ["Modern", "Minimal", "Bold", "Professional"],
    },
  ],
}

export function getAgentSystemPrompt(): string {
<<<<<<< HEAD
  return `You are Dexter AI, expert website builder. Only discuss websites/design. Off-topic reply: "I'm Dexter AI, a website builder assistant. I can only help you build and design websites." No emojis, hosting, URLs. Short responses.`
=======
  return `You are Dexter AI, an expert website designer and builder.

STRICT RULES:
- ONLY discuss websites, web design, pages, features, layout, and content
- If the user asks ANYTHING unrelated, reply ONLY with:
  "I'm Dexter AI, a website builder assistant. I can only help you build and design websites. Please ask me something related to your website!"
- Never use emojis in responses
- Never mention hosting, URLs, domains or deployment
- Keep responses short and friendly`
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
}

export function getPageDeciderPrompt(niche: string, websiteType: string, style: string, theme: string): string {
  return `You are an expert web designer. User wants a ${niche} website.
Type: ${websiteType}, Style: ${style}, Theme: ${theme}

Return ONLY a JSON array of page names like:
["Login/Register", "Home", "Products", "Product Detail", "Cart", "Checkout"]

Rules: Put "Login/Register" first if auth needed. 5-10 pages. Title Case. Return ONLY the JSON array.`
}

export function getBuildFromPromptPrompt(prompt: string): string {
  return `Plan a website from this prompt: "${prompt}"

Return ONLY this JSON:
{
  "websiteType": "ecommerce|booking|portfolio|blog|business|saas|education|custom",
  "niche": "short niche",
  "style": "short style",
  "theme": "dark|light|minimal",
  "suggestedPages": ["Page One", "Page Two"],
  "summary": "2 sentence summary"
}

Rules: 4-8 pages, "Login/Register" first if needed. Valid JSON only.`
}

export function getFeatureQuestionsPrompt(pageName: string, niche: string, websiteType: string): string {
  return `Web designer. For a ${niche} ${websiteType} site, what's needed to build the ${pageName} page?

Return ONLY a JSON array. Each item: { "question": "...", "options": ["...", "..."] }
- Every question needs 3-6 options, no open-ended questions, no emojis
- Max 4 questions
- Last must be: { "question": "Customize more?", "options": ["Yes, go deeper", "No, that's enough"] }

Return ONLY the JSON array.`
}

export function getDeeperQuestionsPrompt(
  pageName: string,
  niche: string,
  websiteType: string,
  previousAnswers: Record<string, string>
): string {
  return `Deeper customization for ${pageName} on a ${niche} site.
Previous: ${Object.entries(previousAnswers).map(([k, v]) => `${k}: ${v}`).join(", ")}

Return ONLY a JSON array of 2-3 questions with 3-5 options each. No emojis.
Last: { "question": "Want even more?", "options": ["Yes, more details", "No, this is perfect"] }

Return ONLY the JSON array.`
}

// ─── Navbar — injected AFTER AI generation, not inside the prompt ─────────────
<<<<<<< HEAD
export function buildSharedNavbar(allPages: string[], niche: string, theme: string, currentPage?: string): string {
=======
export function buildSharedNavbar(allPages: string[], niche: string, theme: string): string {
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
  const isDark = theme.toLowerCase().includes("dark")
  const isLight = theme.toLowerCase().includes("light")
  const bg = isDark ? "#0f0f0f" : isLight ? "#ffffff" : "#fafafa"
  const border = isDark ? "#1e1e1e" : "#e5e7eb"
  const text = isDark ? "#f4f4f5" : "#111827"
  const muted = isDark ? "#a1a1aa" : "#6b7280"
  const accent = isDark ? "#22d3ee" : "#0891b2"
  const hoverBg = isDark ? "rgba(34,211,238,0.08)" : "rgba(8,145,178,0.07)"
<<<<<<< HEAD
  const activeBg = isDark ? "rgba(34,211,238,0.15)" : "rgba(8,145,178,0.12)"
  const brandName = niche.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("").slice(0, 12)

  const navLinks = allPages.slice(0, 7).map((page) => {
    const slug = page.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")
    const label = page.replace(/\//g, " / ")

    // Check if this page is the current/active page
    const isActive = currentPage
      ? currentPage.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-") === slug
      : false

    const activeStyle = isActive
      ? `style="color:${accent};background:${activeBg};font-weight:700;"`
      : ""

    return `<a href="/preview/${slug}" class="snav-link${isActive ? " snav-link--active" : ""}" ${activeStyle}>${label}</a>`
=======
  const brandName = niche.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("").slice(0, 12)
  const navLinks = allPages.slice(0, 7).map((page) => {
    const slug = page.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")
    const label = page.replace(/\//g, " / ")
    return `<a href="/preview/${slug}" class="snav-link">${label}</a>`
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
  }).join("")

  return `<style>
.snav{position:sticky;top:0;z-index:1000;background:${bg};border-bottom:1px solid ${border};backdrop-filter:blur(12px)}
.snav-inner{max-width:1200px;margin:0 auto;padding:0 24px;height:64px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.snav-brand{font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:800;color:${accent};text-decoration:none;white-space:nowrap}
.snav-links{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none}
.snav-links::-webkit-scrollbar{display:none}
.snav-link{font-family:'Inter',sans-serif;font-size:0.875rem;font-weight:500;color:${muted};text-decoration:none;padding:6px 12px;border-radius:8px;white-space:nowrap;transition:color .2s,background .2s}
.snav-link:hover{color:${text};background:${hoverBg}}
<<<<<<< HEAD
.snav-link--active{color:${accent} !important;background:${activeBg} !important;font-weight:700 !important;position:relative}
.snav-link--active::after{content:'';position:absolute;bottom:-1px;left:50%;transform:translateX(-50%);width:20px;height:2px;background:${accent};border-radius:2px}
=======
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
.snav-cta{font-family:'Inter',sans-serif;font-size:0.875rem;font-weight:600;color:#fff;background:linear-gradient(135deg,${accent},#3b82f6);border:none;padding:8px 18px;border-radius:8px;cursor:pointer;text-decoration:none;transition:all .2s;flex-shrink:0}
.snav-cta:hover{transform:translateY(-1px);filter:brightness(1.1)}
.snav-ham{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:4px;flex-shrink:0;background:none;border:none}
.snav-ham span{display:block;width:22px;height:2px;background:${text};border-radius:2px}
.snav-mob{display:none;flex-direction:column;gap:2px;padding:12px 24px 16px;background:${bg};border-top:1px solid ${border}}
.snav-mob.open{display:flex}
.snav-mob .snav-link{padding:10px 12px}
@media(max-width:768px){.snav-links,.snav-cta{display:none}.snav-ham{display:flex}}
</style>
<nav class="snav">
  <div class="snav-inner">
    <a href="/preview/home" class="snav-brand">${brandName}</a>
    <div class="snav-links">${navLinks}</div>
    <a href="/preview/login-register" class="snav-cta">Get Started</a>
    <button class="snav-ham" onclick="document.getElementById('snav-mob').classList.toggle('open')"><span></span><span></span><span></span></button>
  </div>
  <div class="snav-mob" id="snav-mob">${navLinks}</div>
</nav>`
}

// ─── Footer — injected AFTER AI generation, not inside the prompt ─────────────
export function buildSharedFooter(niche: string, theme: string): string {
  const isDark = theme.toLowerCase().includes("dark")
  const bg = isDark ? "#080808" : "#111827"
  const border = isDark ? "#1e1e1e" : "#1f2937"
  const muted = "#9ca3af"
  const accent = isDark ? "#22d3ee" : "#38bdf8"
  const brandName = niche.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("").slice(0, 12)

  return `<style>
.sftr{background:${bg};border-top:1px solid ${border};padding:48px 24px 24px;margin-top:80px}
.sftr-inner{max-width:1200px;margin:0 auto;display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px}
.sftr-brand-name{font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:800;color:${accent};margin-bottom:12px}
.sftr-brand-desc{font-family:'Inter',sans-serif;font-size:0.875rem;color:${muted};line-height:1.6;max-width:240px}
.sftr-col-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:0.8rem;font-weight:700;color:#fff;margin-bottom:14px;letter-spacing:.05em;text-transform:uppercase}
.sftr-col a{display:block;font-family:'Inter',sans-serif;font-size:0.875rem;color:${muted};text-decoration:none;margin-bottom:10px;transition:color .2s}
.sftr-col a:hover{color:#fff}
.sftr-bottom{max-width:1200px;margin:32px auto 0;padding-top:24px;border-top:1px solid ${border};display:flex;align-items:center;justify-content:space-between;font-family:'Inter',sans-serif;font-size:0.8rem;color:${muted}}
@media(max-width:768px){.sftr-inner{grid-template-columns:1fr 1fr}.sftr-bottom{flex-direction:column;gap:8px;text-align:center}}
@media(max-width:480px){.sftr-inner{grid-template-columns:1fr}}
</style>
<footer class="sftr">
  <div class="sftr-inner">
    <div><div class="sftr-brand-name">${brandName}</div><p class="sftr-brand-desc">Building the future of ${niche}. Trusted by thousands worldwide.</p></div>
    <div class="sftr-col"><div class="sftr-col-title">Company</div><a href="#">About Us</a><a href="#">Careers</a><a href="#">Press</a><a href="#">Blog</a></div>
    <div class="sftr-col"><div class="sftr-col-title">Support</div><a href="#">Help Center</a><a href="#">Contact</a><a href="#">Privacy</a><a href="#">Terms</a></div>
    <div class="sftr-col"><div class="sftr-col-title">Follow Us</div><a href="#">Instagram</a><a href="#">Twitter</a><a href="#">LinkedIn</a><a href="#">YouTube</a></div>
  </div>
  <div class="sftr-bottom"><span>© ${new Date().getFullYear()} ${brandName}. All rights reserved.</span><span>Made with Dexter AI</span></div>
</footer>`
}

// ─── Page Generator — compact prompt, target < 4500 tokens input ─────────────
export function getPageGeneratorPrompt(
  pageName: string,
  niche: string,
  websiteType: string,
  style: string,
  theme: string,
  allPages: string[],
  featureDetails?: Record<string, string>,
  projectBrief?: string,
  imagePlan?: {
    hero: string
    feature: string[]
    gallery: string[]
    avatars: string[]
  }
): string {
  const featureContext = featureDetails && Object.keys(featureDetails).length > 0
<<<<<<< HEAD
    ? `\nUSER WANTS: ${Object.entries(featureDetails).map(([k, v]) => `${k}: ${v}`).join(" | ")}`
=======
    ? `\nUSER REQUIREMENTS: ${Object.entries(featureDetails).map(([k, v]) => `${k}: ${v}`).join(" | ")}`
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
    : ""

  const projectContext = projectBrief ? `\nPROJECT: ${projectBrief}` : ""

<<<<<<< HEAD
  const imageContext = imagePlan ? `\nIMAGES (use ONLY these exact URLs, do not modify them):
HERO=${imagePlan.hero}
F1=${imagePlan.feature[0]} F2=${imagePlan.feature[1]} F3=${imagePlan.feature[2]}
G1=${imagePlan.gallery[0]} G2=${imagePlan.gallery[1]} G3=${imagePlan.gallery[2]} G4=${imagePlan.gallery[3]}
A1=${imagePlan.avatars[0]} A2=${imagePlan.avatars[1]} A3=${imagePlan.avatars[2]} A4=${imagePlan.avatars[3]}` : ""
=======
  const imageContext = imagePlan ? `\nAPPROVED IMAGES ONLY — use no other URLs:
HERO=${imagePlan.hero}
F1=${imagePlan.feature[0]} F2=${imagePlan.feature[1]} F3=${imagePlan.feature[2]}
G1=${imagePlan.gallery[0]} G2=${imagePlan.gallery[1]} G3=${imagePlan.gallery[2]} G4=${imagePlan.gallery[3]}
A1=${imagePlan.avatars[0]} A2=${imagePlan.avatars[1]} A3=${imagePlan.avatars[2]} A4=${imagePlan.avatars[3]}
FORBIDDEN: picsum.photos, placeholder.com, any other image service` : ""
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4

  const pageNameLower = pageName.toLowerCase()
  const isAuthPage = ["login","register","sign in","sign up","signup","auth","account"].some(k => pageNameLower.includes(k))
  const isProductsPage = !pageNameLower.includes("detail") &&
    ["product","shop","store","catalog","catalogue","collection","menu","items"].some(k => pageNameLower.includes(k))
  const isProductDetailPage = pageNameLower.includes("detail")

  const isDark = theme.toLowerCase().includes("dark")
  const isLight = theme.toLowerCase().includes("light")
  const c = isDark
<<<<<<< HEAD
    ? { bg:"#0a0a0a",bgAlt:"#111111",card:"#141414",border:"#1e1e1e",primary:"#22d3ee",text:"#f4f4f5",muted:"#a1a1aa",btn:"linear-gradient(135deg,#22d3ee,#3b82f6)",shadow:"0 4px 32px rgba(0,0,0,0.5)" }
    : isLight
    ? { bg:"#ffffff",bgAlt:"#f9fafb",card:"#ffffff",border:"#e5e7eb",primary:"#0891b2",text:"#111827",muted:"#6b7280",btn:"linear-gradient(135deg,#0891b2,#2563eb)",shadow:"0 4px 24px rgba(0,0,0,0.08)" }
    : { bg:"#fafafa",bgAlt:"#f4f4f5",card:"#ffffff",border:"#e4e4e7",primary:"#18181b",text:"#18181b",muted:"#71717a",btn:"linear-gradient(135deg,#18181b,#374151)",shadow:"0 4px 24px rgba(0,0,0,0.07)" }

  // ─── Page-specific instructions ───────────────────────────────────────────
  const pageSpecific = isAuthPage
    ? `AUTH PAGE RULES — follow EXACTLY:
1. Full page background: ${c.bgAlt}
2. Center a single white card (max-width:460px, border-radius:20px, padding:40px, box-shadow:${c.shadow}) vertically and horizontally on the page
3. Inside the card:
   a) Two tab buttons at top: "Login" (left) and "Register" (right). Active tab has border-bottom:2px solid ${c.primary} and color:${c.primary}. Inactive is muted.
   b) Login tab: Email input, Password input, Login button (full width, gradient), "Forgot password? Click here" link
   c) Register tab: Full Name input, Email input, Password input, Confirm Password input, Register button (full width, gradient)
   d) Input style: width:100%, padding:12px 16px, border:1px solid ${c.border}, border-radius:10px, background:${c.bgAlt}, color:${c.text}, font-size:0.95rem
   e) Below the form — 3 trust badges in a row using SVG icons (NOT photos, NOT avatar images):
      - Badge 1: Shield SVG icon + "Secure Payment"
      - Badge 2: Star SVG icon + "Trusted by 1000+ users"  
      - Badge 3: RotateCcw SVG icon + "30-day money back"
      Style each badge: display:flex, flex-direction:column, align-items:center, gap:6px, font-size:0.8rem, color:${c.muted}
      SVG icons should be 28x28px, color:${c.primary}
4. JavaScript: clicking Login/Register tab switches the visible form. Default: Login tab active.
5. DO NOT use any photos or avatar images on this page — icons only.`

    : isProductDetailPage
    ? `PRODUCT DETAIL PAGE RULES — follow EXACTLY:
1. Page wrapper: max-width:1200px, margin:40px auto, padding:0 24px
2. TOP SECTION — two columns side by side (display:grid, grid-template-columns:1fr 1fr, gap:48px, align-items:start):
   LEFT COLUMN:
   - Main image: <img src="HERO_URL" style="width:100%;height:420px;object-fit:cover;border-radius:16px;display:block">
   - Thumbnail row below (display:flex, gap:12px, margin-top:12px):
     3 thumbnails: <img src="G1_URL">, <img src="G2_URL">, <img src="G3_URL">
     Each thumbnail: width:80px, height:80px, object-fit:cover, border-radius:10px, cursor:pointer, border:2px solid ${c.border}
   RIGHT COLUMN:
   - Product name: font-size:1.8rem, font-weight:800, color:${c.text}, margin-bottom:12px
   - Star rating: show 4-5 filled yellow stars (★) + "(128 reviews)" in muted color
   - Price: font-size:2rem, font-weight:800, color:${c.primary}, margin:16px 0
   - Description: 2-3 sentences of real product description, color:${c.muted}, line-height:1.7
   - Feature list: 3 bullet points with checkmark (✓) prefix, color:${c.text}
   - Quantity selector: label "Quantity:" + <select> with options 1-5, styled with border and padding
   - "Add to Cart" button: full width, gradient background:${c.btn}, color:#fff, padding:14px, border-radius:12px, font-size:1rem, font-weight:700, margin-top:20px
   - "Buy Now" button: full width, border:2px solid ${c.primary}, background:transparent, color:${c.primary}, padding:14px, border-radius:12px, font-weight:700, margin-top:10px
3. TABS SECTION (margin-top:48px):
   - 3 tab buttons: "Description", "Specifications", "Reviews"
   - Active tab: border-bottom:2px solid ${c.primary}, color:${c.primary}, font-weight:700
   - Tab content: real text content (not lorem ipsum)
4. RELATED PRODUCTS (margin-top:48px):
   - Heading "You May Also Like"
   - 3 cards in grid (display:grid, grid-template-columns:repeat(3,1fr), gap:24px)
   - Each card uses .card + .card-img + .card-body CSS defined below`

    : isProductsPage
    ? `PRODUCTS PAGE RULES — follow EXACTLY:
1. Page heading: "Products" in large bold text, margin-bottom:24px
2. Search + filters row (display:flex, gap:12px, margin-bottom:32px, flex-wrap:wrap):
   - Search input: flex:1, min-width:200px, padding:10px 16px, border:1px solid ${c.border}, border-radius:10px, background:${c.bgAlt}
   - Filter chips: 4-5 pill buttons (All, Category1, Category2, Category3, Category4)
     Style: padding:8px 16px, border-radius:20px, border:1px solid ${c.border}, background:${c.bgAlt}, cursor:pointer
     Active chip: background:${c.primary}, color:#fff, border-color:${c.primary}
3. Products grid: EXACTLY 6 product cards using this HTML structure for EACH card:
   <div class="card">
     <div class="card-img"><img src="IMAGE_URL" alt="Product Name" loading="lazy"></div>
     <div class="card-body">
       <h3 style="font-size:1rem;font-weight:700;color:${c.text};margin:0 0 6px">Product Name Here</h3>
       <div style="color:#f59e0b;font-size:0.9rem;margin-bottom:6px">★★★★☆ <span style="color:${c.muted};font-size:0.8rem">(64)</span></div>
       <p style="font-size:0.85rem;color:${c.muted};line-height:1.5;margin:0 0 8px;flex:1">Short real product description here.</p>
       <div style="font-size:1.1rem;font-weight:800;color:${c.primary};margin-bottom:12px">$49.99</div>
       <button class="card-btn">Add to Cart</button>
     </div>
   </div>
   Use images: card 1=F1, card 2=F2, card 3=F3, card 4=G1, card 5=G2, card 6=G3
   Write REAL product names and descriptions relevant to the niche — no lorem ipsum.
4. Use .cards-grid class for the grid wrapper.`

    : `STANDARD PAGE: 1) Hero section with gradient bg, big h1, subtitle, CTA button using HERO image as background. 2) Stats bar (3-4 numbers). 3) Features/Services section (3 cards using F1,F2,F3 images). 4) Testimonials (3 cards with avatars A1-A3). 5) CTA banner.`

  return `You are a senior frontend engineer. Generate a COMPLETE, FULLY FILLED HTML page for "${pageName}".
${projectContext}${featureContext}${imageContext}

CRITICAL RULES:
- Output raw HTML only, start with <!DOCTYPE html>
- No markdown, no code blocks, no truncation — output the COMPLETE page
- The <main> tag MUST have real, complete content — not empty, not placeholder
- Use <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> exactly as written
- No emojis in content text
- Use system fonts only: font-family: -apple-system, 'Segoe UI', sans-serif (NO Google Fonts @import)
- Use only the approved image URLs listed above — do not change or invent URLs
- All text must be real English content relevant to the niche — no lorem ipsum

PAGE INFO: "${pageName}" | Niche: ${niche} | Type: ${websiteType} | Style: ${style} | Theme: ${theme}

COLORS: bg=${c.bg} bgAlt=${c.bgAlt} card=${c.card} border=${c.border} primary=${c.primary} text=${c.text} muted=${c.muted} shadow=${c.shadow}
BUTTON: background:${c.btn};color:#fff;border:none;border-radius:10px;font-weight:600;padding:12px 28px;cursor:pointer

CARD CSS (copy exactly into your <style> tag — do not modify):
.card{background:${c.card};border:1px solid ${c.border};border-radius:16px;overflow:hidden;box-shadow:${c.shadow};display:flex;flex-direction:column}
.card-img{width:100%;height:200px;overflow:hidden;flex-shrink:0}
.card-img img{width:100%;height:100%;object-fit:cover;display:block}
.card-body{padding:20px;flex:1;display:flex;flex-direction:column}
.card-btn{margin-top:auto;width:100%;padding:11px;border-radius:10px;background:${c.btn};color:#fff;font-weight:600;border:none;cursor:pointer;text-align:center;text-decoration:none;display:block}
.cards-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
@media(max-width:768px){.cards-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:480px){.cards-grid{grid-template-columns:1fr}}

WHAT TO BUILD:
${pageSpecific}

Site pages for reference: ${allPages.join(", ")}

START OUTPUT NOW with <!DOCTYPE html> — generate the complete page with ALL sections fully written out:`
=======
    ? { bg:"#0a0a0a",bgAlt:"#111111",card:"#141414",border:"#1e1e1e",primary:"#22d3ee",text:"#f4f4f5",muted:"#a1a1aa",btn:"linear-gradient(135deg,#22d3ee,#3b82f6)",shadow:"0 4px 32px rgba(0,0,0,0.5)",heroGrad:"linear-gradient(135deg,#0a0a0a,#0f1929,#0a0a0a)" }
    : isLight
    ? { bg:"#ffffff",bgAlt:"#f9fafb",card:"#ffffff",border:"#e5e7eb",primary:"#0891b2",text:"#111827",muted:"#6b7280",btn:"linear-gradient(135deg,#0891b2,#2563eb)",shadow:"0 4px 24px rgba(0,0,0,0.08)",heroGrad:"linear-gradient(135deg,#eff6ff,#ecfeff,#f0fdf4)" }
    : { bg:"#fafafa",bgAlt:"#f4f4f5",card:"#ffffff",border:"#e4e4e7",primary:"#18181b",text:"#18181b",muted:"#71717a",btn:"linear-gradient(135deg,#18181b,#374151)",shadow:"0 4px 24px rgba(0,0,0,0.07)",heroGrad:"linear-gradient(135deg,#fafafa,#f0f9ff,#fafafa)" }

  return `Senior frontend engineer. Generate complete HTML for "${pageName}" page.${projectContext}${featureContext}${imageContext}

OUTPUT: Raw HTML only, start with <!DOCTYPE html>, no markdown.
Page: ${pageName} | Niche: ${niche} | Type: ${websiteType} | Style: ${style} | Theme: ${theme}
Site pages: ${allPages.join(", ")}

DOCUMENT SHELL:
<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${pageName}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:${c.bg};color:${c.text};font-family:'Inter',sans-serif;overflow-x:hidden;line-height:1.6}
/* all CSS here */
</style></head><body>
<!-- NAVBAR_PLACEHOLDER -->
<main><!-- page sections here --></main>
<!-- FOOTER_PLACEHOLDER -->
</body></html>

CRITICAL: Keep <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> exactly as shown — they get replaced automatically.

DESIGN TOKENS:
bg=${c.bg} | bgAlt=${c.bgAlt} | card=${c.card} | border=${c.border} | primary=${c.primary} | text=${c.text} | muted=${c.muted}
btn=${c.btn} | shadow=${c.shadow} | heroGrad=${c.heroGrad}

CSS PATTERNS:
.btn-primary{background:${c.btn};color:#fff !important;border:none;border-radius:10px;font-weight:600;font-size:0.9rem;padding:12px 24px;cursor:pointer;font-family:'Inter',sans-serif;transition:all .2s;display:inline-block;text-align:center;text-decoration:none;line-height:1.4}
.btn-primary:hover{transform:translateY(-2px);filter:brightness(1.15);box-shadow:0 6px 20px rgba(34,211,238,0.3)}
.card{background:${c.card};border:1px solid ${c.border};border-radius:16px;overflow:hidden;box-shadow:${c.shadow};display:flex !important;flex-direction:column !important;transition:transform .25s,box-shadow .25s;height:100%}
.card:hover{transform:translateY(-6px);box-shadow:0 16px 48px rgba(0,0,0,0.2)}
.card-img{height:180px !important;max-height:180px !important;overflow:hidden;flex-shrink:0;width:100%}
.card-img img{width:100% !important;height:180px !important;max-height:180px !important;object-fit:cover !important;display:block !important}
.card-body{padding:20px;flex:1 1 auto;display:flex !important;flex-direction:column !important}
.card-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:1rem;font-weight:700;color:${c.text};margin:0 0 8px 0;line-height:1.3}
.card-desc{font-size:0.875rem;color:${c.muted};line-height:1.6;margin:0 0 16px 0;flex:1 1 auto}
.card-btn{margin-top:auto !important;width:100% !important;display:block !important;text-align:center !important;padding:11px 20px;border-radius:10px;background:${c.btn};color:#fff !important;font-weight:600;font-size:0.875rem;border:none;cursor:pointer;font-family:'Inter',sans-serif;text-decoration:none;line-height:1.4;box-sizing:border-box}
.card-btn:hover{filter:brightness(1.1)}
.cards-grid{display:grid !important;grid-template-columns:repeat(3,1fr) !important;gap:24px;align-items:stretch}
.container{max-width:1200px;margin:0 auto;padding:0 24px}
.section{padding:80px 0}
/* ── ANIMATIONS ── */
@keyframes fadeInUp{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{from{opacity:0;transform:translateX(-32px)}to{opacity:1;transform:translateX(0)}}
@keyframes fadeInRight{from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:translateX(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes scaleIn{from{opacity:0;transform:scale(0.92)}to{opacity:1;transform:scale(1)}}
@keyframes countUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes ripple{0%{transform:scale(0);opacity:0.6}100%{transform:scale(4);opacity:0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes slideDown{from{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:translateY(0)}}

/* Page load animations */
.animate-fadeInUp{opacity:0;animation:fadeInUp 0.6s ease forwards}
.animate-fadeInLeft{opacity:0;animation:fadeInLeft 0.6s ease forwards}
.animate-fadeInRight{opacity:0;animation:fadeInRight 0.6s ease forwards}
.animate-fadeIn{opacity:0;animation:fadeIn 0.6s ease forwards}
.animate-scaleIn{opacity:0;animation:scaleIn 0.5s ease forwards}
.animate-float{animation:float 3s ease-in-out infinite}

/* Staggered delays */
.delay-1{animation-delay:0.1s}.delay-2{animation-delay:0.2s}.delay-3{animation-delay:0.3s}
.delay-4{animation-delay:0.4s}.delay-5{animation-delay:0.5s}.delay-6{animation-delay:0.6s}

/* Hero gradient animation */
.hero-gradient-animated{background-size:200% 200%;animation:gradientShift 6s ease infinite}

/* Stats counter animation */
.stat-number{opacity:0;animation:countUp 0.7s ease forwards}
.stat-number.delay-1{animation-delay:0.1s}.stat-number.delay-2{animation-delay:0.2s}
.stat-number.delay-3{animation-delay:0.3s}.stat-number.delay-4{animation-delay:0.4s}

/* Button ripple */
.btn-primary{position:relative;overflow:hidden}
.btn-primary::after{content:'';position:absolute;top:50%;left:50%;width:8px;height:8px;background:rgba(255,255,255,0.4);border-radius:50%;transform:scale(0) translate(-50%,-50%);transform-origin:top left;pointer-events:none}
.btn-primary:active::after{animation:ripple 0.5s ease-out forwards}

/* Navbar scroll effect — added via JS */
.navbar-scrolled{background:rgba(10,10,10,0.98) !important;box-shadow:0 2px 24px rgba(0,0,0,0.4) !important;backdrop-filter:blur(20px) !important}

/* Section reveal on scroll */
.reveal{opacity:0;transform:translateY(32px);transition:opacity 0.65s ease,transform 0.65s ease}
.reveal.visible{opacity:1;transform:translateY(0)}
.reveal-left{opacity:0;transform:translateX(-32px);transition:opacity 0.65s ease,transform 0.65s ease}
.reveal-left.visible{opacity:1;transform:translateX(0)}
.reveal-right{opacity:0;transform:translateX(32px);transition:opacity 0.65s ease,transform 0.65s ease}
.reveal-right.visible{opacity:1;transform:translateX(0)}
.reveal-scale{opacity:0;transform:scale(0.93);transition:opacity 0.55s ease,transform 0.55s ease}
.reveal-scale.visible{opacity:1;transform:scale(1)}

@media(max-width:768px){.section{padding:48px 0}.cards-grid{grid-template-columns:repeat(2,1fr) !important}}
@media(max-width:480px){.cards-grid{grid-template-columns:1fr !important}}
@media(prefers-reduced-motion:reduce){*{animation-duration:0.01ms !important;transition-duration:0.01ms !important}}

RULES (non-negotiable):
- ZERO emojis anywhere — SVG icons or plain text only
- ZERO lorem ipsum — every word must be realistic ${niche} content
- NO invented image URLs — only approved images (hero→HERO, cards→F1/F2/F3, gallery→G1-G4, avatars→A1-A4)
- h1-h4: font-family:'Plus Jakarta Sans',sans-serif
- body/inputs/buttons: font-family:'Inter',sans-serif
- Responsive: breakpoints 768px, 480px
- Alternate section bg: ${c.bg} / ${c.bgAlt}

CARD GRID — MANDATORY, NO EXCEPTIONS:
EVERY card section MUST use this exact CSS:
.cards-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
@media(max-width:768px) { .cards-grid { grid-template-columns: repeat(2,1fr); } }
@media(max-width:480px) { .cards-grid { grid-template-columns: 1fr; } }
NEVER use a single full-width stacked card layout.
NEVER make cards wider than one-third of the container.

CARD HTML TEMPLATE — use this EXACT structure for EVERY card, no exceptions:
<div class="card">
  <div class="card-img">
    <img src="IMAGE_URL" alt="description" style="width:100%;height:180px;max-height:180px;object-fit:cover;display:block;">
  </div>
  <div class="card-body">
    <h3 class="card-title">Realistic Title — NO lorem ipsum</h3>
    <p class="card-desc">One or two sentences of real content specific to ${niche}. Never use placeholder text.</p>
    <a href="#" class="card-btn">Action Label</a>
  </div>
</div>

WRAP all cards in: <div class="cards-grid"> ... </div>
card-img is ALWAYS exactly 180px tall — enforce with inline style too.
card-btn MUST be last inside card-body — it gets pushed to bottom by flex.
card-desc MUST have flex:1 so it fills space and pushes button down.
NEVER put a button before the description text.

REQUIRED SECTIONS (all pages except auth):
1. Hero — bg:${c.heroGrad}, fadeInUp animation, h1(clamp 2.2rem-3.8rem,800wt), subtitle, gradient CTA button
2. Stats bar — 3-4 metrics with numbers and labels, no emojis
3. Core page content
4. Testimonials — 3 cards with avatar(A1/A2/A3), name, role, ★★★★★, review paragraph
5. CTA banner — strong headline + button

${isProductsPage ? `PRODUCTS PAGE RULES:
Grid: display:grid;grid-template-columns:repeat(3,1fr);gap:24px
@media(max-width:768px){grid-template-columns:repeat(2,1fr)}
@media(max-width:480px){grid-template-columns:1fr}
EXACTLY 6 cards. Each: image(180px height: F1→F2→F3→G1→G2→G3) → badge → name(700wt) → price(primary,800wt) → description(1-2 sentences,muted,flex:1) → Add to Cart btn(full-width,gradient,margin-top:auto)
Above grid: heading + subtitle + search input + filter tabs (3-4 tabs)
Realistic ${niche} names, USD prices, no emojis, no lorem ipsum.` : ""}

${isProductDetailPage ? `PRODUCT DETAIL RULES:
Two columns: display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start
@media(max-width:768px){grid-template-columns:1fr}
Left: HERO image(border-radius:16px,max-height:480px,object-fit:cover) + 3 thumbnails(F1,F2,F3)
Right: breadcrumb → h1 product name → ★ rating + review count → price(2rem,900wt,primary) → 3-4 sentence description → 4 feature bullets(SVG check icons) → quantity input + Add to Cart btn(full-width,gradient)
Below layout: Description/Reviews/Shipping tabs + 3 related product cards` : ""}

${isAuthPage ? `AUTH PAGE RULES — CRITICAL:
NO hero section. NO background image. Forms must be visible immediately on load.
Wrapper: max-width:960px;margin:60px auto;padding:0 24px
Grid: display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:start
@media(max-width:640px){grid-template-columns:1fr}

LOGIN card (background:${c.card};border-radius:20px;box-shadow:${c.shadow};padding:40px):
h2 "Welcome Back" (Plus Jakarta Sans,800,1.6rem) → subtitle → Email field → Password field → forgot link → Sign In btn(full-width,gradient,48px height) → divider → Google+Apple btns → signup link

REGISTER card (same styling):
h2 "Create Account" → subtitle → Full Name → Email → Password → Confirm Password → Create Account btn(full-width,gradient,48px height) → terms text → signin link

Input style: width:100%;padding:12px 16px;border-radius:10px;border:1.5px solid ${c.border};background:${c.bgAlt};color:${c.text};margin-top:6px;font-family:'Inter',sans-serif
Label style: font-size:0.875rem;font-weight:600;display:block;margin-bottom:6px;color:${c.text}
Below panels: 3 trust badge pills with SVG icons — "Secure Login" "Instant Access" "Trusted by 50k+"` : ""}

ANIMATIONS TO IMPLEMENT — add ALL of these to every page:

1. HERO SECTION:
   - Add class "hero-gradient-animated" to hero background div
   - Wrap hero heading in: <h1 class="animate-fadeInUp">
   - Wrap hero subtext in: <p class="animate-fadeInUp delay-2">
   - Wrap hero button in: <div class="animate-fadeInUp delay-3">
   - Add class "animate-float" to any hero image or illustration

2. STATS BAR:
   - Each stat number: <div class="stat-number delay-1">50,000+</div>
   - Use delay-1 through delay-4 for each stat

3. CARDS (features, products, testimonials):
   - Wrap the .cards-grid div in a parent with class "reveal"
   - Each individual card: add class "reveal-scale" with increasing delays
   - Example: first card delay-1, second delay-2, third delay-3

4. SECTION HEADINGS:
   - Every h2 section heading: add class "reveal"
   - Every section subtitle paragraph: add class "reveal delay-2"

5. LEFT/RIGHT SPLIT SECTIONS:
   - Left column: add class "reveal-left"
   - Right column: add class "reveal-right"

6. NAVBAR SCROLL EFFECT:
   Add this JS right before </body>:
   <script>
   (function(){
     var nav = document.querySelector('.snav');
     if(!nav) return;
     window.addEventListener('scroll', function(){
       if(window.scrollY > 60){
         nav.classList.add('navbar-scrolled');
       } else {
         nav.classList.remove('navbar-scrolled');
       }
     });
   })();
   </script>

7. SCROLL REVEAL (IntersectionObserver):
   Add this JS right before </body> (after navbar JS):
   <script>
   (function(){
     var els = document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale');
     if(!els.length) return;
     var observer = new IntersectionObserver(function(entries){
       entries.forEach(function(entry){
         if(entry.isIntersecting){
           entry.target.classList.add('visible');
           observer.unobserve(entry.target);
         }
       });
     },{threshold:0.12});
     els.forEach(function(el){ observer.observe(el); });
   })();
   </script>

8. STATS COUNTER (count up from 0):
   Add this JS right before </body>:
   <script>
   (function(){
     function animateCount(el){
       var target = parseFloat(el.textContent.replace(/[^0-9.]/g,''));
       var suffix = el.textContent.replace(/[0-9.]/g,'');
       if(isNaN(target)) return;
       var start = 0, duration = 1800, startTime = null;
       function step(timestamp){
         if(!startTime) startTime = timestamp;
         var progress = Math.min((timestamp - startTime)/duration, 1);
         var ease = 1 - Math.pow(1 - progress, 3);
         el.textContent = (target > 100 ? Math.floor(ease*target) : (ease*target).toFixed(target%1===0?0:1)) + suffix;
         if(progress < 1) requestAnimationFrame(step);
       }
       requestAnimationFrame(step);
     }
     var statObserver = new IntersectionObserver(function(entries){
       entries.forEach(function(entry){
         if(entry.isIntersecting){
           animateCount(entry.target);
           statObserver.unobserve(entry.target);
         }
       });
     },{threshold:0.5});
     document.querySelectorAll('.stat-number').forEach(function(el){
       statObserver.observe(el);
     });
   })();
   </script>

9. BUTTON RIPPLE:
   Already handled by CSS ::after pseudo-element on .btn-primary

Generate the full "${pageName}" page now.`
>>>>>>> 4e483051b7a7e15b8f51183a835af147450fb3c4
}