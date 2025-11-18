# Hi Chroney - AI Business Chatbot Platform

## Overview
Hi Chroney is a multi-tenant AI chatbot platform designed for businesses to enhance customer engagement and lead generation. It provides an AI-powered conversational interface for managing products, FAQs, and leads. Key capabilities include dynamic product showcasing, knowledge base Q&A, automated lead capture, and an AI-powered appointment booking system. The platform offers a secure, role-based access control system and aims to deliver efficient, intelligent solutions for business growth and improved customer interaction. It offers an 82% cost reduction for voice mode with the upgraded `gpt-realtime-mini` model.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The frontend is built with React 18, TypeScript, Vite, Shadcn UI (Radix UI), and Tailwind CSS, supporting light/dark modes. The design emphasizes conversational clarity with a fixed gradient header, role-based sidebar, and a responsive, centered layout. AI responses are card-based, and user input uses gradient bubbles. The navigation prioritizes Home, Insights, Conversations, Leads, Admin sections, Train Chroney, Products, FAQs, Shopify, Calendar, Website Scan, and Widget. A modern, split-layout login page features an auto-rotating use case carousel and glassmorphism design. Specific UI implementations include a two-column calendar page with visual indicators, a Google-style weekly schedule interface with an explicit edit mode, and a Widget Studio with a split-screen layout and live preview for customization (including size, position, style, behavior, and auto-open settings). The Website Analysis page features a gradient hero section, tabbed organization, and organized business profile cards. The embedded chatbot widget now displays fullscreen on mobile devices (≤480px width) with an intuitive, app-like experience. Customizable AI Assistant Avatars are available, with 6 preset professional 3D avatars and custom upload capability, appearing consistently across all chat interfaces, including the floating chat button.

### Technical Implementations
The backend uses Express.js with Node.js, implementing session-based authentication with httpOnly cookies, bcrypt hashing, and role-based access control. APIs support authentication, SuperAdmin business account management, and CRUD operations for conversations, messages, products, FAQs, and leads, with multi-tenancy enforced by `businessAccountId` filtering. OpenAI API keys are stored as plain text in the database.

### Feature Specifications
-   **Multi-Tenant Authentication & Admin Dashboards**: SuperAdmins manage business accounts and users; Business Users manage products, FAQs, leads, company descriptions, and chatbot training.
-   **Account Management**: SuperAdmins can suspend business accounts and toggle features like Shopify and Appointments per business account.
-   **Insights & Demos**: SuperAdmins have a comprehensive insights dashboard and can create shareable demo pages. Business users have an insights dashboard.
-   **Shareable Public Chat Links**: Business users can generate and share unique public chat links for unauthenticated access, with optional password protection and tracking.
-   **Chroney AI Chat**: Powered by OpenAI GPT-4.1 nano, featuring context-aware typing indicators, tool-based function calling (products, FAQs, lead capture, appointment booking), 15-minute conversation memory, and word-by-word streaming. Lead generation is always included except during appointment contexts.
-   **Real-Time Conversational Voice Mode**: ChatGPT Advanced Voice Mode-style full-screen interface with animated gradient orb, powered by OpenAI Realtime API. WebSocket-based bidirectional audio streaming with full-duplex communication and intelligent interruption handling via Web Audio API-based VAD. Supports 36+ languages. Voice mode is available in the embedded chatbot widget when enabled for a business account and uses `gpt-realtime-mini` for cost optimization.
-   **AI-Powered Appointment Booking**: A comprehensive scheduling system with conversational booking, weekly schedule templates, and a calendar management page.
-   **Training & Configuration**: Business Users can train Chroney using natural language and customize chatbot appearance and behavior via the Widget Studio (Style, Behavior, Embed tabs with live preview).
-   **Data Management**: Supports product image uploads, optional pricing, intelligent product cataloging, proactive AI-driven lead capture, and direct FAQ management.
-   **Conversations & Leads**: A two-panel interface for viewing searchable/filterable conversation lists and full message histories. Leads are linked directly to their generating conversations.
-   **Website Analysis**: Allows Business Users to scrape and analyze website content using OpenAI GPT-4o with an evidence-backed anti-hallucination system.
-   **PDF Training Documents**: Business Users can upload PDF documents for Chroney to extract and integrate knowledge.
-   **Shopify Integration**: Provides an overview of sync status, a product table for Shopify products, and settings for credentials and auto-sync.
-   **Security & Data Isolation**: Secure password reset functionality. All business data is isolated by `businessAccountId` at the database level.

### System Design Choices
-   **Database**: PostgreSQL with Drizzle ORM and Neon serverless driver, enforcing multi-tenancy and UUID primary keys.
-   **Data Validation**: Zod schemas for end-to-end type safety.
-   **State Management**: TanStack Query for server state; local React state for UI.
-   **Security**: bcrypt for password hashing; `httpOnly`, `secure`, `sameSite=strict` session cookies; signed cookies for public chat password verification; cryptographically random cookie secrets; role-based middleware and database-level filtering.
-   **Chat Performance Optimizations**: Achieved through rotating intro messages, context-aware typing indicators, automatic memory reset, word-by-word animation, business context caching, parallel context loading, and smart tool selection.

## External Dependencies

-   **AI Services**: OpenAI API (GPT-4.1 nano for chat, GPT-4o and GPT-4o-mini for analysis, OpenAI Realtime API for voice mode).
-   **E-commerce Integration**: Shopify GraphQL Admin API (`@shopify/shopify-api`).
-   **Database Services**: Neon Serverless PostgreSQL.
-   **Web Scraping**: cheerio.
-   **File Upload**: multer.
-   **Security Libraries**: `bcrypt`, `cookie-parser`.
-   **UI Component Libraries**: Radix UI.
-   **Styling & Fonts**: Google Fonts, Tailwind CSS, PostCSS.