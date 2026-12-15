# Hasnain Ali — Personal Portfolio

A responsive portfolio website for Hasnain Ali, showcasing his ventures, professional journey, perspectives and background.

**Website:** https://www.hasnainali.co.uk/

## Tech Stack

- React 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- Motion
- React Bits visual effects

## Features

- Full-screen hero with an interactive background and magnetic buttons
- Numeric loading splash with a smooth reveal
- Eight independent venture image carousels
- Full-card company links and animated overlays
- Scroll-driven professional journey
- Perspective, About, business takeaways and contact sections
- Responsive layouts for mobile, tablet and desktop
- Keyboard navigation and reduced-motion support
- Native smooth scrolling
- Build-time prerendering for readable static HTML
- SEO metadata, structured data, sitemap and robots.txt

## Getting Started

### Requirements

- A recent Node.js LTS release
- npm

### Installation

Clone the repository, open its directory and install dependencies:

    npm install

Start the development server:

    npm run dev

### Production Build

    npm run build

The build generates the production website in `dist/`, including prerendered HTML.

Preview the production build locally:

    npm run preview

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check, build and prerender the website |
| `npm run preview` | Preview the production build |
| `npm start` | Opt in to the Node portfolio and public MCP server after building |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run automated tests |

## Project Structure

    public/
      assets/                 Images, icons and visual assets
        ventures/slides/      Venture carousel images
      favicon.svg
      robots.txt
      sitemap.xml
    src/
      components/
        hero/
        ventures/
        journey/
        perspective/
        about/
        takeaways/
        cta/
        footer/
      App.tsx
      main.tsx
      entry-server.tsx
      styles.css
    scripts/                  Build and prerendering scripts
    tests/                    Automated tests
    index.html

## Customization

### Venture Content and Links

Edit:

    src/components/ventures/ventureData.ts

Each venture contains its name, description, website URL and slide configuration.

Replace unresolved `#` destinations with complete HTTPS URLs. External company links open in a new tab.

### Venture Images

Images are stored in:

    public/assets/ventures/slides/

Each company has its own folder with numbered images such as `01.png`, `02.png` and `03.png`.

The `slides` array in `ventureData.ts` determines playback order, image paths and crop settings. Replacing a file with the same filename updates the image without changing the configuration.

Detailed image instructions are available in:

    instructions/ventures-carousels/images.md

### About Image

Replace:

    public/assets/about-portrait.png

The current portrait uses a 510 × 638 aspect ratio.

### About Scroll Animation

Edit these constants in:

    src/components/about/ScrollLinkedText.tsx

- `LEFT_TEXT_SCROLL_OFFSETS`
- `RIGHT_TEXT_SCROLL_OFFSETS`

Each pair controls the viewport positions where the text starts and finishes sliding. Lower values make those points occur later during downward scrolling.

### Design Tokens

Shared colors, fonts and easing are defined in:

    src/styles.css

### Loading Splash

The initial splash markup is in `index.html`. Its readiness checks, counter and reveal animation are controlled by:

    src/components/LoadingSplash.tsx

## Accessibility and Motion

The website supports keyboard navigation, visible focus states and reduced-motion preferences.

Carousels provide pause controls and pause during interaction. Reduced-motion mode disables automatic sliding and uses readable static alternatives for scroll-driven content.

## Deployment

Build the project and deploy the contents of `dist/` to a static hosting provider.

The production build requires no Node.js server. Keep the canonical URL, social metadata and sitemap consistent with the deployed domain.

An optional Node 24 runtime serves the same static build plus four public read-only
MCP tools. Its separate setup and staging requirements are in
[the Node runtime note](deployment/hostinger/node-runtime.md); `package:hostinger`
continues to produce the static recovery archive.

## Credits

- Design supplied through Figma
- Selected visual effects adapted from React Bits
- Geist and Libre Baskerville typography

## License

No license has been specified. Project content, photography and brand assets remain subject to their respective owners’ permissions.git add README.md
git commit -m "Update README"
git push origin <branch-name>
