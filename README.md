This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# Dexter AI — New Sections Setup

## Files to Copy

| File | Copy To |
|------|---------|
| `OurWork.tsx` | `components/builder/OurWork.tsx` |
| `Testimonials.tsx` | `components/builder/Testimonials.tsx` |
| `AboutUs.tsx` | `components/builder/AboutUs.tsx` |
| `ContactUs.tsx` | `components/builder/ContactUs.tsx` |
| `Navbar.tsx` | `components/builder/Navbar.tsx` (replace existing) |
| `page.tsx` | `app/page.tsx` (replace existing) |

## Fonts — Add to globals.css

```css
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
```

## Sections

- `#hero` — original splash / hero screen
- `#our-work` — 6 project cards
- `#testimonials` — interactive testimonials carousel
- `#about` — about us with stats + team
- `#contact` — contact form with success state