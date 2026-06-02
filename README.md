# Maavia Portfolio Chatbot

An AI-powered portfolio chatbot for **Muhammad Maavia** (Product Designer), built for the Anthropic course challenge.

---

## How It Covers All 5 Requirements

### 1. Claude API
The backend (`api/chat.js`) uses the official **Anthropic SDK** (`@anthropic-ai/sdk`) to call `claude-3-5-haiku-20241022`. When `ANTHROPIC_API_KEY` is set, real Claude responses are returned.

### 2. Prompt Engineering
A detailed, structured **system prompt** is defined in `api/chat.js` containing:
- Maavia's full bio, work history, project list, skills, services, and contact links
- Behavioral guidelines for tone and focus
- Clear constraints to prevent hallucination

### 3. Tool Use
Two tools are defined with full JSON Schema:
- `get_portfolio_info(category, specific_item?)` — retrieves structured portfolio data by category (projects, experience, skills, services, summary)
- `get_contact_info(purpose)` — returns the right contact links based on the user's intent (hire, view_work, freelance, general_contact)

Claude decides when to call these tools. An **agentic loop** in the backend handles multi-step tool execution before returning the final response.

### 4. MCP Integration
The tool execution layer in `executeTool()` functions as an **MCP-style data retrieval system** — Claude invokes tools by name and receives structured JSON back, exactly matching the MCP pattern of capability-based external data access. The `data/bio.js` file acts as the external data source/context store.

### 5. Agent Skills
**Conversation history** is maintained in `script.js` (`conversationHistory[]`) and passed to every API call. The backend appends messages to a growing `messages[]` array and replays tool calls within the same session — enabling multi-turn, context-aware responses that remember what was discussed earlier.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND  (index.html + style.css + script.js)             │
│  ─ Chat UI with typing indicator, message bubbles,          │
│    suggestion chips, and conversation history               │
└───────────────────────┬─────────────────────────────────────┘
                        │ POST /api/chat
                        │ { message, history[] }
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  BACKEND  (api/chat.js — Vercel Serverless Function)        │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  SYSTEM PROMPT (Prompt Engineering)                  │   │
│  │  Full bio + behavior guidelines injected here        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  TOOL DEFINITIONS (Tool Use)                         │   │
│  │  get_portfolio_info / get_contact_info               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  AGENTIC LOOP (Agent Skills)                         │   │
│  │  while stop_reason === "tool_use": execute + replay  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  DEMO MODE (no API key needed)                       │   │
│  │  Keyword-based responses from bio.js                 │   │
│  └─────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │ tool calls
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  DATA LAYER  (data/bio.js — MCP-style context store)        │
│  Structured portfolio data: experience, projects,           │
│  skills, services, contact links                            │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
maavia-chatbot/
├── index.html        Beautiful chat UI
├── style.css         Dark mode, modern design
├── script.js         Frontend chat logic + conversation history
├── server.js         Local dev server (Express)
├── api/
│   └── chat.js       Vercel serverless function (Claude API backend)
├── data/
│   └── bio.js        Structured portfolio data
├── package.json
├── vercel.json
├── .gitignore
└── README.md
```

---

## Running Locally

**1. Install dependencies**
```bash
cd maavia-chatbot
npm install
```

**2. Run in Demo Mode (no API key needed)**
```bash
node server.js
# Open http://localhost:3000
```

**3. Run in Live Mode (real Claude AI)**
```bash
ANTHROPIC_API_KEY=sk-ant-your-key node server.js
# Open http://localhost:3000
```

---

## Deploying to Vercel

**1. Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/maavia-chatbot
git push -u origin main
```

**2. Import on Vercel**
- Go to [vercel.com](https://vercel.com) → New Project
- Import your GitHub repo
- Vercel auto-detects the config from `vercel.json`

**3. Add API Key (optional — for Live Mode)**
- Vercel Dashboard → Project → Settings → Environment Variables
- Add: `ANTHROPIC_API_KEY` = `sk-ant-your-key`
- Redeploy

Without the API key it runs in **Demo Mode** — still fully functional for demos.

---

## Demo Mode vs Live Mode

| Feature | Demo Mode | Live Mode |
|---------|-----------|-----------|
| Requires API key | No | Yes |
| Responses | Keyword-matched, pre-written | Real Claude AI |
| Conversation history | Tracked in UI | Sent to Claude |
| Tool use | N/A | Full tool execution |
| Prompt engineering | N/A | Full system prompt |
| Deploy to Vercel | Free, instant | Needs API credits |

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (no frameworks)
- **Backend:** Node.js, Vercel Serverless Functions
- **AI:** Anthropic Claude API (`claude-3-5-haiku-20241022`)
- **SDK:** `@anthropic-ai/sdk`
- **Deploy:** Vercel (free tier)

---

Built by Muhammad Maavia · [behance.net/mmaavia](https://behance.net/mmaavia) · [linkedin.com/in/mmaavia](https://linkedin.com/in/mmaavia)
