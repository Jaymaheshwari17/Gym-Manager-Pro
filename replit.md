# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains a Gym Management SaaS Mobile App built with Expo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (not used in mobile app — uses AsyncStorage)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Gym Management App (`artifacts/gym-mobile`)
- **Type**: Expo (React Native) mobile app
- **Route**: `/` (preview path)
- **Storage**: AsyncStorage (no backend DB needed)
- **Auth**: Role-based (Owner, Trainer, Member) with JWT-style tokens stored locally
- **Roles**:
  - **Owner**: Full dashboard, manage members/trainers, payments, attendance overview, plans overview
  - **Trainer**: View assigned members, create/edit workout and diet plans, view attendance
  - **Member**: Dashboard, view plans, mark attendance, track progress/weight

### Demo Credentials
- **Owner**: owner@gym.com / owner123
- **Trainer**: alex@gym.com / trainer123
- **Member**: jordan@email.com / member123

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Features Implemented
- JWT-like authentication with role detection
- Owner: Create trainers/members with credential display cards, manage payments, attendance override
- Trainer: Assigned member list, workout plan builder (add/edit exercises per day), diet plan builder (add/edit meals per day)
- Member: Dashboard with today's workout/diet/payment status, plans viewer by day, daily attendance marking, weight progress tracking with chart
- Form validation: all forms validate inline with error messages
- Dark mode support via useColors hook
- AsyncStorage persistence for all data
