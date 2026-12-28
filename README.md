# Shivendra Pratap Singh, portfolio

A dark, 3D portfolio built with Next.js, TypeScript, Tailwind CSS, React Three Fiber, GSAP, Framer Motion and Lenis.

## Run it

You need Node.js 20 or newer.

    npm install
    npm run dev

Open http://localhost:3000.

## Change the words

Everything is in `content/site.ts`: your name, links, about text, skills and projects.
Leave a value as `''` to hide its button, such as `linkedin` or `booking`.

## Folders

    app/                  pages, page titles, sitemap
      work/[slug]/        one page for each project
    components/
      scene/              the 3D sculpture (forms.ts holds its five shapes)
      sections/           hero, work, about, skills, contact, case study
      demos/              the small "Try it" demos
      ui/                 loader, cursor, buttons, heading animation, smooth scroll
    content/site.ts       all the words
    styles/tokens.css     colours, type sizes, spacing
    public/               images, fonts, resume

## Put it online with Vercel

1. Push this folder to a GitHub repo.
2. In Vercel choose Add New, then Project, and import the repo. The settings are found automatically.
3. Under Environment Variables add `NEXT_PUBLIC_SITE_URL` with your live address, such as https://your-name.vercel.app. Link previews and the sitemap need it.
4. Press Deploy.

## Before you share it

- [ ] Read every line in `content/site.ts` and check that it is true
- [ ] Open the live site on your own phone and laptop, and scroll to the end
- [ ] Run Lighthouse on the live site
- [ ] Send yourself the link on WhatsApp and check the preview image
- [ ] Press every button, including Download resume

## Credits

Fonts: Instrument Serif and Inter Tight, both under the SIL Open Font License. Built with Claude Code.
