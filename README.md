# 🎧 The "Apple-Style" Hardware Product Launch

A highly interactive, cinematic product landing page built to mimic the premium scroll-driven experiences found on Apple's hardware launch sites. This demo profiles the AirPods Pro (2nd Generation) using complex scroll choreography, image sequence scrubbing, audio visualization, and generative user interaction tracking.

## ✨ Key Features

- **Cinematic Scroll Animations:** Powered by GSAP and ScrollTrigger, featuring smooth fade-ins, blurs, and parallax text effects.
- **Exploded Architecture View:** Layered product renders that peel back dynamically as the user scrolls to reveal internal components.
- **"Aura" Sequence Scrubbing:** A prerendered 90-frame sequence mapped directly to the user's scroll position for a buttery-smooth 3D rotation effect.
- **Pulse Audio Visualization:** An opt-in, generative Web Audio API integration that visualizes audio frequencies on an HTML5 Canvas in real-time.
- **Generative Motion DNA:** A unique module that tracks the user's scroll rhythm, mouse path, and audio energy to generate a one-of-a-kind "Motion DNA" SVG certificate.
- **Seamless Loading State:** A full-page, cinematic blackout loading screen that ensures all high-res assets are fully assembled before revealing the experience.

## 🛠 Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router) & React
- **Styling:** CSS Variables, Grid/Flexbox, Custom Animations (Integrated with Tailwind CSS)
- **Animation Engine:** [GSAP](https://gsap.com/) & ScrollTrigger
- **Graphics & Visuals:** HTML5 `<canvas>` API & SVG Generation
- **Audio:** Native Web Audio API (`AudioContext`, `AnalyserNode`)

## 🚀 Getting Started

To run this project locally, follow these steps:

### 1. Clone the repository
```bash
git clone [https://github.com/yourusername/apple-style-product-launch.git](https://github.com/yourusername/apple-style-product-launch.git)
cd apple-style-product-launch
```
### 2. Install dependencies
**Make sure you have Node.js installed, then run:**
```bash
npm install
```
### 3. Run the development server
```bash
npm run dev
```
**Open `http://localhost:3000` with your browser to see the result.**


## 📁 Project Structure Highlights
**src/app/page.tsx:** The main engine of the page. Contains all the GSAP timelines, Canvas drawing logic, Web Audio API setup, and the React component structure.

**src/app/globals.css:** Holds the complex, layered radial gradients, CSS variables, and responsive media queries that give the site its dark, premium aesthetic.

**public/sequence/:** Contains the image frames used for the scroll-scrubbing Aura track feature.

## 💡 Inspiration
This project was heavily inspired by the interaction design, typographic hierarchy, and scroll-linked animations of modern Apple hardware launch pages. It aims to reverse-engineer and recreate those premium web experiences using modern web technologies.