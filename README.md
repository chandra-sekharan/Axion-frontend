# Axion AI

Production-ready Next.js boilerplate with modern tech stack.

## Tech Stack

- **Framework:** Next.js 15+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **State Management:** Zustand

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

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

## Project Structure

```
axion/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles & Tailwind
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── store/                 # Zustand stores
│   └── useAppStore.ts
├── lib/                   # Utilities
│   ├── utils.ts          # Helper functions (cn)
│   └── api.ts            # API utilities
├── types/                 # TypeScript types
└── public/                # Static assets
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

MIT
