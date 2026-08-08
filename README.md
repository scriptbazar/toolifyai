# 🚀 ToolifyAI - Enterprise-Grade Smart Utility & AI SaaS Platform

![ToolifyAI Banner](https://img.shields.io/badge/ToolifyAI-160%2B%20Smart%20Tools-8b5cf6?style=for-the-badge&logo=next.js&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16.3-000000?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![PWA Ready](https://img.shields.io/badge/PWA-Installable-emerald?style=for-the-badge&logo=pwa)

**ToolifyAI** is an ultra-fast, modern, highly responsive SaaS application featuring **160+ smart online utility tools** powered by Next.js 16 (App Router), Tailwind CSS, Firebase, and Gemini 2.0 AI.

---

## 🌟 Key Highlights & Features

### 🧰 1. 160+ Smart Utilities & AI Tools
- **🔤 Text Tools**: Case Converter (with Hands-Free Voice Dictation), Word Counter, Text Cleaner, Find & Replace, Text to Morse Code, Text to Speech, Binary/ASCII Converters.
- **🖼️ Image Utilities**: Image Resizer, Compressor, Aspect Ratio Calculator, Image to PDF, Image Watermark Adder, Image to Text OCR.
- **📄 PDF Tools**: PDF Merger, Organizer, Page Remover, Reorder, Image to PDF, PDF Signer, PDF Encryption/Decryption.
- **💰 Revenue & Financial Calculators**: AdMob Revenue Calculator (with Executive PDF Export & Earnings Charts), AdSense Calculator, SIP, Loan, GST, NPS Calculators.
- **💻 Developer Utilities**: JSON Formatter, Base64 Encoder, UUID Generator, Universal Hash Generator, Universal SKU Encryptor.
- **🤖 AI Powered Tools**: AI Article Writer, AI Email Composer, AI Image Generator.

### 📱 2. Ultra-Responsive & PWA Native App Ready
- **PWA Installed Mode**: Installable on Android, iOS, Windows, and macOS with native app feel.
- **Touch-Optimized UI**: Fully responsive down to 320px screen width.
- **Cmd + K Spotlight Quick Launcher**: Floating Quick Orb for instant tool search anywhere.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router & Turbopack) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS + Shadcn UI + Lucide Icons |
| **Database & Auth** | Firebase Auth & Firestore Admin SDK |
| **AI Integration** | Genkit & Google Gemini 2.0 API |
| **Charts & Audio** | Custom Bar Charts & Web Audio API Engine |
| **Deployment** | Vercel / Firebase Hosting |

---

## 🚀 Getting Started locally

### Prerequisites
- Node.js `18.x` or higher
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/scriptbazar/toolifyai.git
cd toolifyai
```

### 2. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Set up Environment Variables
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=toolifyai-7sfvi
GEMINI_API_KEY=your_gemini_api_key
FIREBASE_SERVICE_ACCOUNT=your_service_account_json_string
NEXT_PUBLIC_URL=http://localhost:3000
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 🌐 Deploy on Vercel

1. Push your code to your GitHub repository.
2. Import the project into [Vercel](https://vercel.com).
3. Add the required **Environment Variables** (`GEMINI_API_KEY`, `FIREBASE_SERVICE_ACCOUNT`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`).
4. Click **Deploy**.

---

## 👤 Author & Owner

Developed and maintained by **Ganesh Kumar** ([ScriptBazar](https://github.com/scriptbazar)).
