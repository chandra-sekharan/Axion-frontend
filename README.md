<p align="center">
  <img src="public/logo.png" alt="Axion logo" width="160" />
</p>

<h1 align="center">Axion AI</h1>

<p align="center">
  Describe an app in plain English — Axion plans it, writes the code, builds it and gives you a live preview.
</p>

<p align="center">
  <a href="https://youtu.be/AK12yOTNxBE?si=Z8I7kjj8kmajciVn">▶️ Watch the demo</a> ·
  <a href="LICENSE">MIT License</a>
</p>

---

## Demo

[![Axion demo video](https://img.youtube.com/vi/AK12yOTNxBE/maxresdefault.jpg)](https://youtu.be/AK12yOTNxBE?si=Z8I7kjj8kmajciVn)

## Features

- **Prompt-to-app generation** — type what you want to build and Axion generates a complete React project from your prompt.
- **AI chat workspace** — keep iterating on a project through chat; ask for changes and Axion updates the relevant files.
- **Built-in code editor** — browse and edit generated files with a CodeMirror editor (JS/TS, HTML, CSS, JSON, Markdown, Python, XML) with a dark theme.
- **Live preview** — see the running app side by side with the code, served on its own preview URL.
- **Model selection** — choose between LLM models, with free and pro tiers based on your plan.
- **Credits** — usage is tracked through a per-user credit balance.
- **Projects dashboard** — view, open and delete all your projects in one place.
- **Project sharing** — share a project with other users so they can open it too.
- **Download as ZIP** — export the generated source code at any time.
- **Authentication** — sign up / log in via an in-app auth modal.
- **Admin user management** — admins can manage users, plans, credits and available models.
- **3D landing page** — interactive homepage built with React Three Fiber.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **State Management:** Zustand
- **Editor:** CodeMirror 6
- **3D:** Three.js, React Three Fiber, Drei

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A running instance of [Axion Backend](../Axion-Backend)

### Installation

```bash
npm install
# or
yarn install
```

### Development

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Build & Deploy

```bash
npm run build
npm start
```

A `Dockerfile` is also included for containerized deployments.

## Project Structure

```
Axion-frontend/
├── app/                   # Next.js app directory (routes: dashboard, projects, users)
├── src/
│   ├── components/        # Code editor, dashboard, header, login, ui (shadcn)
│   └── sections/          # Page sections (home, dashboard, project, users)
├── store/                 # Zustand stores
├── lib/                   # Utilities & API helpers
├── types/                 # TypeScript types
└── public/                # Static assets (logo, covers)
```

## Environment Variables

Copy `.env.local.example` to `.env.local` and update with your configuration:

```bash
cp .env.local.example .env.local
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run linting

## License

This project is licensed under the [MIT License](LICENSE).
