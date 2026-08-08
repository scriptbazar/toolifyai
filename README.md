# 🚀 ToolifyAI - Enterprise-Grade Smart Utility & AI SaaS Platform

![ToolifyAI Banner](https://img.shields.io/badge/ToolifyAI-160%2B%20Smart%20Tools-8b5cf6?style=for-the-badge&logo=next.js&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16.3-000000?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![PWA Ready](https://img.shields.io/badge/PWA-Installable-emerald?style=for-the-badge&logo=pwa)
![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen?style=for-the-badge)

**ToolifyAI** is an ultra-fast, modern, highly responsive SaaS application featuring **160+ smart online utility tools** powered by Next.js 16 (App Router), Tailwind CSS, Firebase, Web Audio API, Client-Side Canvas Processing, and Google Gemini 2.0 AI.

---

## 📐 Architecture & Project Folder Structure

```
d:\Mobile App Orginal Made By Ganesh\project\
├── public/                     # Static assets, PWA icons, manifest.json
├── src/
│   ├── ai/                     # Genkit & Gemini 2.0 AI flows & schemas
│   ├── app/                    # Next.js 16 App Router pages
│   │   ├── (dashboard)/        # User workspace dashboard routes
│   │   ├── (public)/           # Public tool, blog, pricing, contact routes
│   │   ├── admin/              # Enterprise Admin Panel routes
│   │   ├── api/                # Edge & Serverless API routes
│   │   ├── globals.css         # Tailwind tokens, keyframe animations
│   │   ├── layout.tsx          # Root layout & PWA metadata
│   │   └── manifest.json       # PWA Web Manifest
│   ├── components/
│   │   ├── admin/              # Admin table, charts, announcement widgets
│   │   ├── common/             # Header, Footer, Spotlight Orb, Voice Button
│   │   ├── home/               # Homepage hero, Live Sandbox widget
│   │   ├── tools/              # 160+ modular tool React components
│   │   └── ui/                 # Shadcn UI accessible component primitives
│   ├── context/                # Firebase AuthContext & Theme Provider
│   ├── firebase/               # Client & Admin Firebase SDK initializers
│   ├── hooks/                  # Custom React hooks (useToast, useAuth)
│   ├── lib/                    # Helper utilities, PDF generators, tool maps
│   └── types/                  # TypeScript interface definitions
├── firebase-service-account-key.json (Ignored from git)
├── next.config.mjs             # Turbopack & Next.js config
├── tailwind.config.ts          # Color tokens & theme extension
└── tsconfig.json               # Strict TypeScript config
```

---

## 🧰 160+ Smart Utility Tools Categories

### 🔤 1. Text & Voice Processing Tools
- **Case Converter**: Convert text to lowercase, UPPERCASE, Title Case, Sentence case, camelCase, snake_case, kebab-case, and CONSTANT_CASE. Includes **Hands-Free Voice Dictation (Speech-to-Text)** via browser Web Speech API.
- **Text to Morse Code & Translator**: Audio sine-tone sound synthesis via Web Audio API `AudioContext` and real-time visual signal flashing.
- **Text to Speech Converter**: Real-time natural speech synthesis using native browser Web Speech API.
- **Word & Character Counter**: Real-time metrics for word count, character count, sentence count, reading duration, and keyword density.
- **Text Cleaner & Converter**: Remove duplicate lines, trim whitespace, remove HTML tags, reverse text, and sort lines alphabetically.

### 🖼️ 2. Image Manipulation & Graphics Utilities
- **Image Resizer & Compressor**: Client-side HTML5 Canvas API image resizing and lossy WebP/JPEG compression with 0 server latency.
- **Aspect Ratio Calculator**: Calculate dimensions for 16:9, 4:3, 1:1, 9:16 aspect ratios for web and social media.
- **Image Watermark Adder**: Overlay custom text or logo watermarks with opacity and angle controls.
- **Image to Text (OCR)**: Extract editable text from images directly in the browser.

### 📄 3. PDF Management & Document Utilities
- **PDF Merger & Organizer**: Combine multiple PDF files, reorder pages, remove unwanted pages, and download unified documents.
- **Image to PDF Converter**: Convert JPEG/PNG images into styled PDF documents.
- **PDF Security**: Encrypt PDFs with passwords or unlock protected documents.
- **Executive PDF Report Generator**: Generate branded executive reports with styled KPI summary cards, data tables (`autoTable`), headers, and footers.

### 💰 4. Revenue, Financial & Business Calculators
- **AdMob Revenue Calculator**: Calculate estimated daily, monthly, and yearly eCPM revenue. Features an interactive **Earnings Bar Chart** and styled PDF download.
- **AdSense Revenue Calculator**: Estimate website earnings based on pageviews, CTR, and CPC.
- **Investment Calculators**: SIP Calculator, Mutual Fund Return Estimator, GST Calculator, Loan EMI Calculator, NPS Return Calculator.

### 💻 5. Developer & System Utilities
- **JSON Formatter & Validator**: Format, minify, and validate JSON payloads with syntax highlighting.
- **Universal Hash Generator**: Generate MD5, SHA-1, SHA-256, SHA-512 hashes.
- **Base64 & ASCII Converters**: Encode and decode strings/files to Base64 and ASCII.
- **UUID & Barcode/QR Generator**: Create v4 UUIDs, barcodes, and customizable QR codes.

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

## 👤 Author & Maintainer

Developed and maintained by **Ganesh Kumar** ([ScriptBazar](https://github.com/scriptbazar)).
