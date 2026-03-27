# EvoluirTEA 🧩

**AI-Powered Web Platform for Autism Support**

EvoluirTEA is a modern web platform designed to support educators and therapists working with autistic children and adolescents (ages 0–17). It helps professionals track development, personalize interventions, analyze progress using AI, and access specialized educational resources.

## 🎯 Key Features

- **Student Profile Management** — Detailed profiles with autism support levels, sensory & communication characteristics
- **Professional Profiles** — Multi-disciplinary team management with role-based access
- **Session & Activity Tracking** — Log therapy/educational sessions with attachments
- **Goals & Development Milestones** — Individualized therapy goals with visual progress tracking
- **AI Progress Analysis** — Pattern detection, trend analysis, and regression alerts
- **Educational Resource Library** — Curated activities with filtering by age, difficulty, and skill
- **Reporting System** — Automated monthly/quarterly progress reports (PDF/DOCX export)
- **AI Virtual Assistant** — Professional Q&A, activity recommendations, session summaries
- **Collaboration Tools** — Internal messaging, shared notes, interdisciplinary timeline

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL (via Prisma ORM) |
| Cache | Redis |
| Auth | JWT + bcrypt + 2FA (TOTP) |
| AI | OpenAI GPT API |
| Storage | Local / S3-compatible |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- npm 9+

### Installation

```bash
# Clone and install dependencies
cd EvoluirTEA
npm install

# Setup environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with your database and API credentials

# Run database migrations
npm run db:migrate

# Seed initial data
npm run db:seed

# Start development servers
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend API at `http://localhost:3001`.

### Environment Variables

See `backend/.env.example` for all required configuration.

## 📁 Project Structure

```
EvoluirTEA/
├── backend/                 # Express + TypeScript API
│   ├── prisma/             # Database schema & migrations
│   ├── src/
│   │   ├── config/         # App configuration
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── modules/        # Feature modules
│   │   │   ├── auth/
│   │   │   ├── students/
│   │   │   ├── professionals/
│   │   │   ├── sessions/
│   │   │   ├── goals/
│   │   │   ├── resources/
│   │   │   ├── reports/
│   │   │   └── ai/
│   │   ├── shared/         # Shared utilities
│   │   └── server.ts       # Entry point
│   └── package.json
├── frontend/               # React + Vite SPA
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route pages
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API client
│   │   ├── stores/         # State management
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utilities
│   └── package.json
└── package.json            # Monorepo root
```

## 🔒 Security & Privacy

- LGPD compliant data handling
- Encrypted sensitive data
- Role-based access control (RBAC)
- Multi-factor authentication (2FA/TOTP)
- Access audit logs
- JWT token-based authentication

## ♿ Accessibility

- WCAG 2.1 AA compliant
- High contrast UI option
- Readable typography (Atkinson Hyperlegible)
- Adjustable text sizes
- Reducible motion animations
- Neurodiversity-friendly design

## 📄 License

Proprietary — All rights reserved.
