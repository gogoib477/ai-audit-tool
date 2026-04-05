# 🚀 AI Website Audit Tool

🔗 **Live Demo:** https://ai-audit-tool-virid.vercel.app/  
📂 **Repository:** https://github.com/gogoib477/ai-audit-tool  

---

## 🧠 Overview

AI Website Audit Tool is a lightweight SaaS-style web app that analyzes any website and provides actionable insights on:

- 🔍 SEO issues  
- 🎨 User Experience (UX) improvements  
- 💰 Conversion optimization  

Just paste a URL and get an instant audit.

---

## 💡 Why this project?

Website audits are usually:
- Time-consuming  
- Expensive  
- Require expertise  

This project simplifies the process using AI to generate quick, structured insights — making it useful for developers, freelancers, and founders.

---

## ⚙️ Features

- 🌐 URL-based website analysis  
- 🤖 AI-powered suggestions (via OpenRouter)  
- 📊 Structured output:
  - SEO Analysis  
  - UX Improvements  
  - Conversion Suggestions  
- ⚡ Fast and responsive UI  
- 🛡️ Fallback handling for API failures  
- 🎯 Clean SaaS-style interface  

---

## 🏗️ Tech Stack

- **Frontend:** Next.js 14  
- **Backend:** Next.js API Routes  
- **AI:** OpenRouter (`openrouter/free`)  
- **Deployment:** Vercel  
- **Styling:** Tailwind CSS  

---

## 🚀 How it works

1. User enters a website URL  
2. Backend processes the request  
3. AI analyzes the input  
4. Returns structured insights:
   - SEO  
   - UX  
   - Conversion  

---

## 📸 Demo Flow

---

## 🧪 Running Locally

### 1. Clone the repo
```bash
git clone https://github.com/gogoib477/ai-audit-tool.git
cd ai-audit-tool
npm install
OPENROUTER_API_KEY=your_key_here
npm run dev
