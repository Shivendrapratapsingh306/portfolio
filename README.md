# Shivendra Pratap Singh, portfolio

**Live site: [portfolio-k5bi.vercel.app](https://portfolio-k5bi.vercel.app/)**

[![The portfolio's home page, with a portrait made of small tiles](public/preview.jpg)](https://portfolio-k5bi.vercel.app/)

My portfolio as a designer and full stack developer. Thousands of small 3D tiles, cut from my own project screens, gather into my portrait and fly apart as you scroll. My projects then fly towards you out of the dark, and each one opens into a case study with a small demo to try.

## Projects in it

- [Oracy](https://portfolio-k5bi.vercel.app/work/oracy): AI interview practice with feedback you can check
- [TeamUp](https://portfolio-k5bi.vercel.app/work/teamup): finds hackathon teammates who fill your gaps
- [Sipora](https://portfolio-k5bi.vercel.app/work/sipora): a 3D bottle built entirely in code

## Built with

Next.js, TypeScript, Tailwind CSS, React Three Fiber, GSAP, Framer Motion and Lenis. Hosted on Vercel.

If a device cannot run 3D smoothly, the site shows a still picture instead. It also respects the reduced motion setting.

## Run it on your computer

You need Node.js 20 or newer.

    npm install
    npm run dev

Then open the address shown in the terminal.

## Folders

    app/                  pages, page titles, sitemap
      work/[slug]/        one page for each project
    components/
      scene/              the 3D portrait
      sections/           hero, work, about, skills, contact, case study
      demos/              the small "Try it" demos
      ui/                 loader, cursor, buttons, smooth scroll
    content/site.ts       all the text on the site
    styles/tokens.css     colours, type sizes, spacing
    public/               images, fonts, resume

## Credits

Fonts: Instrument Serif and Inter Tight, both under the SIL Open Font License. Built with Claude Code.
