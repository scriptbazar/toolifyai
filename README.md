# 🚀 ToolifyAI - Enterprise-Grade Smart Utility & AI SaaS Platform

![ToolifyAI Banner](https://img.shields.io/badge/ToolifyAI-160%2B%20Smart%20Tools-8b5cf6?style=for-the-badge&logo=next.js&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16.3-000000?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![PWA Ready](https://img.shields.io/badge/PWA-Installable-emerald?style=for-the-badge&logo=pwa)
![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)

**ToolifyAI** is an ultra-fast, modern, highly responsive SaaS application featuring **160+ smart online utility tools** powered by Next.js 16 (App Router), Tailwind CSS, Firebase, Web Audio API, Client-Side Canvas Processing, and Google Gemini 2.0 AI.

---

## 📑 Table of Contents
- [📐 Architecture & Project Folder Structure](#-architecture--project-folder-structure)
- [🔄 Core System Data Flow Diagram](#-core-system-data-flow-diagram)
- [🧰 Full Catalog of 160+ Smart Utility Tools](#-full-catalog-of-160-smart-utility-tools)
  - [🔤 1. Text & Voice Processing Tools](#-1-text--voice-processing-tools)
  - [🖼️ 2. Image Manipulation & Graphics Utilities](#-2-image-manipulation--graphics-utilities)
  - [📄 3. PDF Management & Document Utilities](#-3-pdf-management--document-utilities)
  - [💰 4. Revenue, Financial & Business Calculators](#-4-revenue-financial--business-calculators)
  - [💻 5. Developer, Crypto & System Utilities](#-5-developer-crypto--system-utilities)
  - [🔎 6. SEO & Webmaster Tools](#-6-seo--webmaster-tools)
  - [🤖 7. AI Multi-Modal Content Generators](#-7-ai-multi-modal-content-generators)
- [⚡ Performance, Security & Privacy Guarantees](#-performance-security--privacy-guarantees)
- [🔑 Environment Variables Reference Table](#-environment-variables-reference-table)
- [⌨️ Global Hotkeys & Shortcuts](#-global-hotkeys--shortcuts)
- [🚀 Local Installation & Setup Guide](#-local-installation--setup-guide)
- [🌐 Deployment Guide (Vercel & Firebase)](#-deployment-guide-vercel--firebase)
- [👤 Author & License](#-author--license)

---

## 📐 Architecture & Project Folder Structure

```
d:\Mobile App Orginal Made By Ganesh\project\
├── public/                     # Static assets, icons, manifest.json
├── src/
│   ├── ai/                     # Genkit & Gemini 2.0 AI flows & schemas
│   │   ├── flows/              # User management, email, settings flows
│   │   └── genkit.ts           # Genkit AI configuration
│   ├── app/                    # Next.js 16 App Router pages
│   │   ├── (dashboard)/        # User workspace dashboard routes
│   │   ├── (public)/           # Public tool, blog, pricing, contact routes
│   │   ├── admin/              # Enterprise Admin Panel routes
│   │   ├── api/                # Edge & Serverless API routes
│   │   ├── globals.css         # Tailwind tokens, keyframe animations
│   │   ├── layout.tsx          # Root layout & PWA metadata
│   │   └── manifest.json       # PWA Web Manifest
│   ├── components/
│   │   ├── admin/              # Admin tables, analytics charts, announcement widgets
│   │   ├── common/             # Header, Footer, Spotlight Quick Orb, Voice Button
│   │   ├── home/               # Homepage hero section, Live Sandbox widget
│   │   ├── tools/              # 160+ modular tool React components
│   │   └── ui/                 # Accessible Shadcn UI primitive components
│   ├── context/                # Firebase AuthContext & Theme Provider
│   ├── firebase/               # Client & Admin Firebase SDK initializers
│   ├── hooks/                  # Custom React hooks (useToast, useAuth)
│   ├── lib/                    # PDF report exporters, tool maps, audio synthesis
│   └── types/                  # TypeScript interface definitions
├── firebase-service-account-key.json (Ignored from git)
├── next.config.mjs             # Turbopack & Next.js config
├── tailwind.config.ts          # Color tokens & theme extension
└── tsconfig.json               # Strict TypeScript config
```

---

## 🔄 Core System Data Flow Diagram

```mermaid
graph TD
    A[User / Browser] -->|1. Requests Route| B[Next.js 16 App Router]
    B -->|2. Renders Page| C[React Server / Client Components]
    C -->|3. Client-Side Utilities| D[Browser Engine / Canvas / Web Audio API]
    C -->|4. AI & Cloud Tasks| E[Next.js API Edge Routes]
    E -->|5. AI Flows| F[Google Gemini 2.0 API]
    E -->|6. Auth & Data| G[Firebase Admin SDK / Firestore]
    D -->|Instant Output| A
    F -->|Streaming AI Text/Image| A
    G -->|JSON Payload| A
```

---

## 🧰 Full Catalog of 160+ Smart Utility Tools

### 🔤 1. Text & Voice Processing Tools
- **Case Converter**: Convert text to lowercase, UPPERCASE, Title Case, Sentence case, camelCase, snake_case, kebab-case, and CONSTANT_CASE. Features **Hands-Free Voice Dictation (Speech-to-Text)** via browser Web Speech API.
- **Text to Morse Code & Translator**: Audio sine-tone sound synthesis via Web Audio API `AudioContext` and real-time visual signal flashing.
- **Morse to Text Translator**: Translate Morse code patterns into clear English text.
- **Text to Speech Converter**: Real-time natural speech synthesis using native browser Web Speech API with voice selection.
- **Word & Character Counter**: Real-time metrics for word count, character count, sentence count, reading duration, and keyword density.
- **Advance Text Cleaner**: Remove duplicate lines, trim extra whitespace, remove HTML tags, reverse text, and sort lines alphabetically.
- **Find and Replace Tool**: Instant global search and case-sensitive replacement in large text blocks.
- **Text Repeater**: Repeat words or paragraphs multiple times with custom line breaks.
- **ASCII & Binary Text Converters**: Text to ASCII, ASCII to Text, Text to Binary, Binary to Text.

### 🖼️ 2. Image Manipulation & Graphics Utilities
- **Image Resizer & Compressor**: Client-side HTML5 Canvas API image resizing and lossy WebP/JPEG compression with 0 server latency.
- **Image Aspect Ratio Calculator**: Calculate dimensions for 16:9, 4:3, 1:1, 9:16 aspect ratios for web and social media.
- **Image Watermark Adder**: Overlay custom text or logo watermarks with opacity, placement, and angle controls.
- **Image to Text (OCR)**: Extract editable text from images directly inside the browser.
- **YouTube Thumbnail Downloader**: Extract HD, SD, and 4K thumbnails from any YouTube video URL.
- **Color Picker & Palette Generator**: Pick colors, generate complementary palettes, and copy HEX, RGB, HSL values.

### 📄 3. PDF Management & Document Utilities
- **PDF Merger & Organizer**: Combine multiple PDF files, reorder pages, remove unwanted pages, and download unified documents.
- **Image to PDF Converter**: Convert JPEG/PNG images into styled PDF documents.
- **PDF to Word / PDF to JPG**: Convert PDF document pages into image files or Word documents.
- **PDF Security**: Encrypt PDFs with passwords or unlock protected documents.
- **Executive PDF Report Generator**: Generate branded executive reports with styled KPI summary cards, data tables (`autoTable`), headers, and footers.

### 💰 4. Revenue, Financial & Business Calculators
- **AdMob Revenue Calculator**: Calculate estimated daily, monthly, and yearly eCPM revenue. Features an interactive **Earnings Bar Chart** and styled PDF download.
- **AdSense Revenue Calculator**: Estimate website earnings based on pageviews, CTR, and CPC.
- **SIP Calculator**: Calculate mutual fund Systematic Investment Plan (SIP) returns with compounding visual charts.
- **Loan EMI Calculator**: Compute monthly EMI payments, total interest, and amortization schedule.
- **GST & NPS Calculators**: Calculate Goods and Services Tax (GST) and National Pension Scheme (NPS) maturity amounts.
- **Flipkart Shipping Label Cropper**: Crop and format Flipkart/e-commerce PDF shipping labels for thermal printing.

### 💻 5. Developer, Crypto & System Utilities
- **JSON Formatter & Validator**: Format, minify, and validate JSON payloads with syntax highlighting.
- **Universal Hash Generator**: Generate MD5, SHA-1, SHA-256, SHA-512 cryptographic hashes.
- **Base64 Converter**: Encode and decode strings and binary files to Base64 format.
- **UUID & Barcode/QR Generator**: Create v4 UUIDs, barcodes, and customizable QR codes.
- **SKU Encryptor**: Encrypt product SKUs for inventory and e-commerce tracking.

### 🔎 6. SEO & Webmaster Tools
- **Meta Tag Generator**: Create SEO title, description, Open Graph, and Twitter card meta tags.
- **WhatsChat URL Generator**: Create direct WhatsApp click-to-chat links with custom pre-filled messages.

### 🤖 7. AI Multi-Modal Content Generators
- **AI Article Writer**: Generate long-form, SEO-optimized blog posts using Gemini 2.0 AI.
- **AI Email Composer**: Write professional emails, outreach messages, and replies in seconds.
- **AI Image Generator**: Generate custom AI art and graphics from text prompts.

---

## ⚡ Performance, Security & Privacy Guarantees

- **🔒 100% Client-Side Privacy**: Utilities (Text tools, Calculators, Code Formatters, PDF processing) execute 100% locally inside the user's browser. No private data is ever stored on external servers.
- **⚡ Sub-50ms Execution Time**: Zero-latency client execution powered by Next.js Turbopack and React client-side hooks.
- **📱 Responsive Breakpoint Engineering**:
  - `320px - 480px`: Ultra-compact mobile phones (iPhone SE, Redmi, Pixel)
  - `640px - 768px`: Tablets & landscape mobile screens
  - `1024px - 1440px`: Standard laptop & desktop displays
  - `1536px+`: Ultra-wide monitors

---

## 🔑 Environment Variables Reference Table

| Variable Name | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | Client Firebase API Key | `AIzaSyC...` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | Firebase Project Identifier | `toolifyai-7sfvi` |
| `GEMINI_API_KEY` | Yes | Google Gemini 2.0 AI Key | `AIzaSyC...` |
| `FIREBASE_SERVICE_ACCOUNT` | Yes | Firebase Admin JSON Key | `{"type":"service_account"...}` |
| `NEXT_PUBLIC_URL` | Yes | Base Domain URL | `http://localhost:3000` |

---

## ⌨️ Global Hotkeys & Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Cmd + K` / `Ctrl + K` | Open Spotlight Tool Search Modal |
| `Esc` | Close Spotlight / Modal Drawers |
| `Tab` | Accessible Focus Navigation |

---

## 🚀 Local Installation & Setup Guide

### 1. Clone & Navigate
```bash
git clone https://github.com/scriptbazar/toolifyai.git
cd toolifyai
```

### 2. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Configure Environment Variables (`.env.local`)
Create `.env.local` in root:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=toolifyai-7sfvi
GEMINI_API_KEY=your_gemini_api_key
FIREBASE_SERVICE_ACCOUNT=your_service_account_json_string
NEXT_PUBLIC_URL=http://localhost:3000
```

### 4. Start Development Server
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000) to test locally.

---

## 🌐 Deployment Guide (Vercel & Firebase)

1. Push your code to your GitHub repository.
2. Import the repository into [Vercel](https://vercel.com).
3. Set the Environment Variables (`GEMINI_API_KEY`, `FIREBASE_SERVICE_ACCOUNT`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`).
4. Click **Deploy**.

---

## 👤 Author & License

Developed and maintained by **Ganesh Kumar** ([ScriptBazar](https://github.com/scriptbazar)).  
Released under the **MIT License**.
