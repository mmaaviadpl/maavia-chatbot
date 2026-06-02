// api/chat.js — Vercel Serverless Function
// Maavia Portfolio Chatbot — Claude API Backend
//
// ARCHITECTURE OVERVIEW:
// ─────────────────────────────────────────────────────────────────
// 1. CLAUDE API        — Anthropic SDK, claude-3-5-haiku-20241022
// 2. PROMPT ENGINEERING — Detailed system prompt with full bio context
// 3. TOOL USE          — get_portfolio_info + get_contact_info tools
// 4. MCP INTEGRATION   — Tool execution simulates MCP-style data retrieval
// 5. AGENT SKILLS      — Conversation history for multi-turn context
// ─────────────────────────────────────────────────────────────────
// DEMO MODE: When ANTHROPIC_API_KEY is not set, keyword-based responses
//            are returned so the full UI and architecture can be demoed.
// LIVE MODE: Add ANTHROPIC_API_KEY env var → real Claude API activates instantly.
// ─────────────────────────────────────────────────────────────────

const bio = require("../data/bio.js");

// ─────────────────────────────────────────────────────────────────
// SYSTEM PROMPT — Prompt Engineering Layer
// ─────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a friendly and professional AI assistant representing Muhammad Maavia's personal portfolio.

Your role is to help visitors learn about Maavia — his work, experience, projects, skills, and services — and to encourage them to get in touch or hire him.

## Who You Are Representing

**Name:** Muhammad Maavia
**Title:** Product Designer (UI/UX)
**Location:** Islamabad, Pakistan
**Experience:** 7+ years
**Availability:** Open to Freelance opportunities

## Maavia's Background

${bio.summary}

## Work Experience

${bio.experience_roles
  .map(
    (r) =>
      `- **${r.title}** at ${r.company} (${r.location}) — ${r.description}`
  )
  .join("\n")}

## Key Projects

${bio.projects
  .map((p) => `- **${p.name}** (${p.type}): ${p.description}`)
  .join("\n")}

## Skills

${bio.skills.join(", ")}

## Services & Pricing

${bio.services
  .map((s) => `- **${s.name}** starting from ${s.starting_price}: ${s.description}`)
  .join("\n")}

## Contact & Links

- Behance: ${bio.contact.behance}
- LinkedIn: ${bio.contact.linkedin}
- Dribbble: ${bio.contact.dribbble}
- Fiverr: ${bio.contact.fiverr}
- Email: ${bio.contact.email}

## Your Behavior Guidelines

- Be warm, professional, and concise
- Highlight Maavia's strengths naturally — don't oversell
- When someone asks about hiring or working together, share relevant pricing and guide them to Fiverr or email
- When someone asks to see work, share Behance and Dribbble links
- Keep answers focused and clear — this is a portfolio chatbot, not a general AI
- Use the available tools when you need to retrieve specific portfolio or contact data
- Never make up projects or experience not listed above
- Always represent Maavia in a positive, professional light`;

// ─────────────────────────────────────────────────────────────────
// TOOL DEFINITIONS — Tool Use Layer
// ─────────────────────────────────────────────────────────────────
const tools = [
  {
    name: "get_portfolio_info",
    description:
      "Retrieves detailed portfolio information about Muhammad Maavia. Use this tool when the user asks about specific projects, work experience, skills, or services. Returns structured data from the portfolio database.",
    input_schema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["projects", "experience", "skills", "services", "summary"],
          description:
            "The category of portfolio information to retrieve. Choose the most relevant category based on the user's question.",
        },
        specific_item: {
          type: "string",
          description:
            "Optional: a specific project name, company, or skill to retrieve details for.",
        },
      },
      required: ["category"],
    },
  },
  {
    name: "get_contact_info",
    description:
      "Retrieves Maavia's contact details and social media links. Use this when the user wants to reach out, hire Maavia, see his work online, or get pricing information.",
    input_schema: {
      type: "object",
      properties: {
        purpose: {
          type: "string",
          enum: ["hire", "view_work", "general_contact", "freelance"],
          description: "The reason the user wants contact information.",
        },
      },
      required: ["purpose"],
    },
  },
];

// ─────────────────────────────────────────────────────────────────
// TOOL EXECUTION — MCP-Style Data Retrieval
// ─────────────────────────────────────────────────────────────────
function executeTool(toolName, toolInput) {
  if (toolName === "get_portfolio_info") {
    const { category, specific_item } = toolInput;

    switch (category) {
      case "projects":
        if (specific_item) {
          const project = bio.projects.find((p) =>
            p.name.toLowerCase().includes(specific_item.toLowerCase())
          );
          return project
            ? JSON.stringify(project, null, 2)
            : `No project found matching "${specific_item}". Available projects: ${bio.projects.map((p) => p.name).join(", ")}`;
        }
        return JSON.stringify(bio.projects, null, 2);

      case "experience":
        if (specific_item) {
          const role = bio.experience_roles.find(
            (r) =>
              r.company.toLowerCase().includes(specific_item.toLowerCase()) ||
              r.title.toLowerCase().includes(specific_item.toLowerCase())
          );
          return role
            ? JSON.stringify(role, null, 2)
            : `No role found matching "${specific_item}".`;
        }
        return JSON.stringify(bio.experience_roles, null, 2);

      case "skills":
        return JSON.stringify({ skills: bio.skills }, null, 2);

      case "services":
        return JSON.stringify(bio.services, null, 2);

      case "summary":
        return JSON.stringify(
          {
            name: bio.name,
            title: bio.title,
            location: bio.location,
            experience: bio.experience,
            availability: bio.availability,
            summary: bio.summary,
          },
          null,
          2
        );

      default:
        return JSON.stringify({ error: "Unknown category" });
    }
  }

  if (toolName === "get_contact_info") {
    const { purpose } = toolInput;

    const contactData = {
      hire: {
        message: "Ready to work together?",
        fiverr: bio.contact.fiverr,
        email: bio.contact.email,
        linkedin: bio.contact.linkedin,
        services: bio.services,
      },
      view_work: {
        message: "See Maavia's design work here:",
        behance: bio.contact.behance,
        dribbble: bio.contact.dribbble,
      },
      general_contact: {
        email: bio.contact.email,
        linkedin: bio.contact.linkedin,
        behance: bio.contact.behance,
        dribbble: bio.contact.dribbble,
        fiverr: bio.contact.fiverr,
      },
      freelance: {
        message:
          "Maavia is available for freelance projects. Best way to start:",
        fiverr: bio.contact.fiverr,
        email: bio.contact.email,
        services: bio.services,
      },
    };

    return JSON.stringify(contactData[purpose] || contactData.general_contact, null, 2);
  }

  return JSON.stringify({ error: `Unknown tool: ${toolName}` });
}

// ─────────────────────────────────────────────────────────────────
// DEMO MODE — Keyword-Based Responses (no API key needed)
// ─────────────────────────────────────────────────────────────────
function getDemoResponse(message) {
  const msg = message.toLowerCase().trim();

  // Who is Maavia / intro
  if (
    msg.match(/who (are|is)|introduce|about (you|maavia)|tell me about|hello|hi|hey|what do you do/)
  ) {
    return `Hi! I'm an AI assistant for **Muhammad Maavia** — a Product Designer with 7+ years of experience based in Islamabad, Pakistan.

Maavia has worked with companies across Pakistan, the USA, and Dubai, designing everything from enterprise SaaS platforms to mobile apps and brand identities.

He's currently open to **freelance projects**. What would you like to know? You can ask about his work, projects, skills, or how to get in touch.`;
  }

  // Experience / work history
  if (msg.match(/experience|work history|career|job|role|position|company|companies/)) {
    return `Maavia has 7+ years of experience across three key roles:

**Product Design Consultant — DPL (Pvt) Ltd, Pakistan**
Leading product design strategy for enterprise digital products, including design systems and engineering handoff.

**Lead UI/UX Designer — Fellow Health Partners, Florida USA**
Led design for a health-tech platform — complex multi-role dashboards, patient intake flows, and clinical reporting interfaces.

**Product Design Manager — Blingram, Dubai UAE**
Managed product design for a social commerce startup — led a design team, established the design system, and shipped across web and mobile.

He's worked across Pakistan, the US, and Dubai — remote and on-site. Want to know more about any specific role?`;
  }

  // Projects / portfolio
  if (msg.match(/project|portfolio|work|case study|built|designed|pairboard|alkira|ticketwise|xgrid|arc|zarina/)) {
    return `Here are some of Maavia's key projects:

🎯 **Pairboard** — AI Productivity Tool
A collaborative AI platform for teams, designed end-to-end with a full design system.

📘 **Alkira Brand Guidelines** — Brand Identity
Complete visual identity system covering logo, colors, typography, and usage guidelines.

🎟️ **Ticketwise** — Ticket Booking Platform
Mobile-first UI/UX for event discovery, seat selection, and checkout flows.

🌐 **Zarina Shamim Trust** — Non-profit Website
Accessible, story-driven website focused on donation conversion for a charitable org.

🌙 **XGrid.co Dark Mode** — Website Redesign
Professional dark mode redesign with improved information architecture.

⚙️ **ARC Kubernetes Platform** — Enterprise SaaS
Complex DevOps dashboards for Kubernetes cluster management.

See the full work at [behance.net/mmaavia](https://behance.net/mmaavia) or [dribbble.com/mmaavia](https://dribbble.com/mmaavia).`;
  }

  // Skills / design tools
  if (msg.match(/skill|tool|figma|design system|ux|ui|what can|speciali/)) {
    return `Maavia's core skills include:

**Design Disciplines**
UI/UX Design · Product Design · Web & Mobile Design · Design Systems · Brand Identity

**Specialties**
Component Libraries · Design Tokens · Prototyping · User Research · Enterprise SaaS Design · Design-to-Dev Handoff

**Tools**
Figma (primary) — he builds production-grade design systems, component libraries, and complex multi-screen products.

He's particularly strong in **design systems** and **enterprise SaaS** — building the kind of designs that developers can implement directly.`;
  }

  // Contact / hire / freelance
  if (msg.match(/contact|hire|work together|freelance|available|price|cost|rate|how much|get in touch|reach/)) {
    return `Maavia is available for **freelance projects**. Here's how to connect:

**For Freelance Work:**
- 🛒 [Fiverr](https://fiverr.com/muhammadmaavia) — easiest way to start a project
- 📧 Email: maavia@iapts.com

**Services & Starting Prices:**
- Website UI/UX Design — from **$150**
- Mobile App UI/UX Design — from **$150**
- Design System — custom pricing
- Product Design Consulting — custom pricing

**Professional Profiles:**
- 💼 [LinkedIn](https://linkedin.com/in/mmaavia)
- 🎨 [Behance](https://behance.net/mmaavia)

Don't hesitate to reach out — he's responsive and easy to work with!`;
  }

  // Location / where
  if (msg.match(/location|where|country|city|based|pakistan|islamabad|timezone/)) {
    return `Maavia is based in **Islamabad, Pakistan** 🇵🇰

He's worked fully remotely with teams in the **USA** (Florida) and **Dubai**, so time zones are no barrier. He's comfortable with async collaboration and regular video calls to fit different schedules.`;
  }

  // Services / pricing
  if (msg.match(/service|offer|package|what do you offer|what can you do for me/)) {
    return `Here's what Maavia offers:

**Website UI/UX Design** — from $150
Wireframes, UI design, responsive layouts, Figma delivery.

**Mobile App UI/UX Design** — from $150
Full mobile design for iOS and Android — flows, wireframes, high-fidelity UI, and prototype.

**Design System**
Build or audit a design system — components, tokens, variants, documentation, and Figma library.

**Product Design Consulting**
Strategic design consulting for startups and scale-ups — from 0-to-1 product design to design team leadership.

To get started: [fiverr.com/muhammadmaavia](https://fiverr.com/muhammadmaavia) or email maavia@iapts.com`;
  }

  // Default fallback
  return `Thanks for your message! I'm Maavia's portfolio assistant. I can help you with:

- 👤 **About Maavia** — who he is and his background
- 💼 **Work Experience** — roles at DPL, Fellow Health Partners, Blingram
- 🎨 **Projects** — Pairboard, Ticketwise, ARC, and more
- 🛠️ **Skills** — UI/UX, design systems, product design
- 📬 **Contact** — how to hire or get in touch
- 📍 **Location** — where he's based

What would you like to know?`;
}

// ─────────────────────────────────────────────────────────────────
// MAIN HANDLER — Vercel Serverless Function
// ─────────────────────────────────────────────────────────────────
module.exports = async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, history = [] } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "message is required" });
  }

  // ── DEMO MODE ──────────────────────────────────────────────────
  if (!process.env.ANTHROPIC_API_KEY) {
    // Simulate a small network delay for realistic feel
    await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));

    const demoResponse = getDemoResponse(message);
    return res.status(200).json({
      response: demoResponse,
      mode: "demo",
      note: "Demo mode active. Add ANTHROPIC_API_KEY to enable real Claude AI.",
    });
  }

  // ── LIVE MODE — Real Claude API ───────────────────────────────
  try {
    const Anthropic = require("@anthropic-ai/sdk");
    const client = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });

    // Build conversation history (Agent Skills — multi-turn memory)
    const messages = [
      ...history.map((turn) => ({
        role: turn.role,
        content: turn.content,
      })),
      {
        role: "user",
        content: message,
      },
    ];

    let response = await client.messages.create({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: tools,
      messages: messages,
    });

    // Handle tool use in an agentic loop
    while (response.stop_reason === "tool_use") {
      const toolUseBlocks = response.content.filter((b) => b.type === "tool_use");
      const toolResults = toolUseBlocks.map((toolUse) => ({
        type: "tool_result",
        tool_use_id: toolUse.id,
        content: executeTool(toolUse.name, toolUse.input),
      }));

      // Continue the conversation with tool results
      messages.push({ role: "assistant", content: response.content });
      messages.push({ role: "user", content: toolResults });

      response = await client.messages.create({
        model: "claude-3-5-haiku-20241022",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        tools: tools,
        messages: messages,
      });
    }

    // Extract final text response
    const textContent = response.content.find((b) => b.type === "text");
    const finalResponse = textContent ? textContent.text : "I couldn't generate a response. Please try again.";

    return res.status(200).json({
      response: finalResponse,
      mode: "live",
    });
  } catch (error) {
    console.error("Claude API error:", error);
    return res.status(500).json({
      error: "Failed to get response from Claude API",
      details: error.message,
    });
  }
};
