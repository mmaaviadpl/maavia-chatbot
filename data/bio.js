// Muhammad Maavia — Structured Portfolio Data
// Used by both DEMO MODE and real Claude API mode

const bio = {
  name: "Muhammad Maavia",
  title: "Product Designer (UI/UX)",
  location: "Islamabad, Pakistan",
  experience: "7+ years",
  availability: "Available for Freelance",
  tagline: "I design digital products that are clean, intuitive, and built to ship.",

  summary:
    "Muhammad Maavia is a Product Designer with 7+ years of experience designing enterprise platforms, mobile apps, SaaS products, and brand identities. He has worked with companies in Pakistan, the USA, and Dubai, and is currently open to freelance projects and full-time roles.",

  contact: {
    email: "maavia@iapts.com",
    behance: "https://behance.net/mmaavia",
    linkedin: "https://linkedin.com/in/mmaavia",
    dribbble: "https://dribbble.com/mmaavia",
    fiverr: "https://fiverr.com/muhammadmaavia",
  },

  experience_roles: [
    {
      title: "Product Design Consultant",
      company: "DPL (Pvt) Ltd",
      location: "Pakistan",
      type: "Consulting",
      description:
        "Leading product design strategy and execution for enterprise digital products. Responsible for end-to-end UI/UX design, design system development, and engineering handoff.",
    },
    {
      title: "Lead UI/UX Designer",
      company: "Fellow Health Partners",
      location: "Florida, USA",
      type: "Full-time (Remote)",
      description:
        "Led design for a health-tech platform serving patients and care providers in Florida. Built complex multi-role dashboards, patient intake flows, and clinical reporting interfaces.",
    },
    {
      title: "Product Design Manager",
      company: "Blingram",
      location: "Dubai, UAE",
      type: "Full-time (Remote)",
      description:
        "Managed product design operations for a social commerce startup in Dubai. Oversaw a team of designers, established the design system, and shipped the core product across web and mobile.",
    },
  ],

  projects: [
    {
      name: "Pairboard",
      type: "AI Productivity Tool",
      description:
        "A collaborative AI productivity platform designed for teams. Maavia led the end-to-end product design — from concept and user flows to final UI and design system. Focus on AI-assisted task pairing and team alignment.",
      tags: ["AI", "SaaS", "Web App", "Design System"],
    },
    {
      name: "Alkira Brand Guidelines",
      type: "Brand Identity",
      description:
        "Complete brand identity and visual guidelines system for Alkira. Covers logo usage, color system, typography, iconography, and application across digital and print formats.",
      tags: ["Branding", "Identity", "Guidelines"],
    },
    {
      name: "Ticketwise",
      type: "Ticket Booking Platform",
      description:
        "End-to-end UI/UX design for a ticket booking product covering event discovery, seat selection, checkout, and confirmation flows. Built with a mobile-first approach.",
      tags: ["Mobile", "Web", "E-commerce", "UX"],
    },
    {
      name: "Zarina Shamim Trust Website",
      type: "Non-profit Website",
      description:
        "Designed and delivered the website for the Zarina Shamim Trust — a charitable organization. The design focused on storytelling, donation conversion, and accessibility.",
      tags: ["Website", "Non-profit", "UI Design"],
    },
    {
      name: "XGrid.co Dark Mode",
      type: "Website Redesign",
      description:
        "Redesigned the XGrid.co marketing website with a professional dark mode. Improved information architecture, visual hierarchy, and developer-focused messaging.",
      tags: ["Website", "Dark Mode", "Redesign"],
    },
    {
      name: "ARC Kubernetes Platform",
      type: "Enterprise SaaS",
      description:
        "Designed the UI/UX for ARC, a Kubernetes management platform targeting DevOps and engineering teams. Complex data-heavy dashboards, resource visualization, and cluster management flows.",
      tags: ["Enterprise", "SaaS", "Dashboard", "DevOps"],
    },
  ],

  skills: [
    "UI/UX Design",
    "Product Design",
    "Web & Mobile Design",
    "Design Systems",
    "Component Libraries",
    "Prototyping",
    "User Research",
    "Figma",
    "Design Tokens",
    "Enterprise SaaS Design",
    "Design-to-Dev Handoff",
    "Brand Identity",
  ],

  services: [
    {
      name: "Website UI/UX Design",
      starting_price: "$150",
      description:
        "Full website UI/UX design — wireframes, UI design, responsive layouts, and Figma delivery.",
    },
    {
      name: "Mobile App UI/UX Design",
      starting_price: "$150",
      description:
        "Complete mobile app design for iOS and Android — user flows, wireframes, high-fidelity UI, and prototype.",
    },
    {
      name: "Design System",
      starting_price: "Custom",
      description:
        "Build or audit a design system — components, tokens, variants, documentation, and Figma library.",
    },
    {
      name: "Product Design Consulting",
      starting_price: "Custom",
      description:
        "Strategic product design consulting for startups and scale-ups — from 0-to-1 product design to design team leadership.",
    },
  ],
};

// Export for Node.js (api/chat.js)
if (typeof module !== "undefined" && module.exports) {
  module.exports = bio;
}
