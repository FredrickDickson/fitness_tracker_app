# FITTER - Replit Agent Guide

## Overview

FITTER is a fitness tracking mobile application built with React Native (Expo) and a Node.js/Express backend. It provides users with body composition tracking ("Digital Twin"), workout planning, nutrition logging, gym network discovery, and buddy matching features. The app uses a tab-based navigation structure with five main sections: Twin (body visualization), Edit (target adjustments), Fitness (workout tracking), Nutrition (meal logging), and Progress (analytics). Data is currently persisted client-side via AsyncStorage, with a PostgreSQL-backed server ready for future API expansion.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (React Native / Expo)

- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture (`newArchEnabled: true`) and React Compiler experiment.
- **Routing**: expo-router v6 with file-based routing. The `app/` directory defines all screens. Tab navigation lives under `app/(tabs)/` with five tabs: `twin`, `edit`, `fitness`, `nutrition`, `progress`. Profile-related screens are under `app/profile/`.
- **Navigation Flow**: `app/index.tsx` acts as a splash/redirect screen. It checks onboarding state from `AppContext` and redirects to either `/onboarding` or `/(tabs)/twin`.
- **State Management**: A central `AppContext` (React Context) in `lib/AppContext.tsx` manages all app state — user profile, snapshots, targets, workouts, meals, onboarding status, and gym check-in state. Data loads from AsyncStorage on mount.
- **Local Storage**: `lib/storage.ts` wraps `@react-native-async-storage/async-storage` with typed helper functions for all data entities (profiles, snapshots, targets, workouts, meals).
- **Styling**: No CSS-in-JS library — uses React Native `StyleSheet.create()` throughout. Theme system in `lib/useTheme.ts` returns colors from `constants/colors.ts` based on system color scheme (dark/light mode support).
- **Fonts**: Outfit font family (Regular, Medium, SemiBold, Bold) loaded via `@expo-google-fonts/outfit`.
- **UI Components**: Reusable components in `components/` — `HeaderBar`, `SectionCard`, `MetricCard`, `ProgressBar`, `ProfileDrawer`, `ErrorBoundary`, `KeyboardAwareScrollViewCompat`.
- **Data Fetching**: `@tanstack/react-query` is configured with a `QueryClient` in `lib/query-client.ts`. The `apiRequest` helper constructs URLs using `EXPO_PUBLIC_DOMAIN`. Currently most data is local-only via AsyncStorage, but the query infrastructure is in place for server API calls.

### Backend (Express / Node.js)

- **Server**: Express 5 application in `server/index.ts`. Runs on port 5000 (inferred from typical Replit setup).
- **Routes**: `server/routes.ts` creates an HTTP server but currently has no application routes defined. Routes should be prefixed with `/api`.
- **CORS**: Dynamic CORS setup that allows Replit dev/deployment domains and localhost origins for Expo web development.
- **Storage Layer**: `server/storage.ts` defines an `IStorage` interface with an in-memory implementation (`MemStorage`). Currently only has user CRUD operations. This is designed to be swapped for a database-backed implementation.
- **Static Serving**: In production, the server serves a built Expo web bundle. In development, it proxies to the Expo Metro bundler.
- **Build Pipeline**: `scripts/build.js` handles building the Expo web app for production. `server:build` uses esbuild to bundle the server. `server:prod` runs the production server.

### Database

- **ORM**: Drizzle ORM with PostgreSQL dialect, configured in `drizzle.config.ts`.
- **Schema**: `shared/schema.ts` defines a `users` table with `id` (UUID, auto-generated), `username` (unique text), and `password` (text). Uses `drizzle-zod` for insert schema validation.
- **Migrations**: Output to `./migrations` directory. Use `npm run db:push` to push schema changes.
- **Connection**: Requires `DATABASE_URL` environment variable for PostgreSQL connection.
- **Current State**: The database schema is minimal (just users). Most app data (profiles, workouts, meals, snapshots) is stored client-side in AsyncStorage. The server storage layer uses in-memory maps, not yet connected to Drizzle/Postgres.

### Key Development Commands

- `npm run expo:dev` — Start Expo dev server (configured for Replit)
- `npm run server:dev` — Start Express backend with tsx
- `npm run db:push` — Push Drizzle schema to PostgreSQL
- `npm run expo:static:build` — Build Expo web for production
- `npm run server:build` — Bundle server with esbuild
- `npm run server:prod` — Run production server

### Path Aliases

- `@/*` maps to project root
- `@shared/*` maps to `./shared/*`

## External Dependencies

- **PostgreSQL**: Required for the database layer. Connection via `DATABASE_URL` environment variable. Currently used minimally (users table only).
- **AsyncStorage**: `@react-native-async-storage/async-storage` for client-side persistence of all fitness data.
- **Expo Services**: Various Expo modules — `expo-haptics`, `expo-image-picker`, `expo-location`, `expo-linear-gradient`, `expo-blur`, `expo-glass-effect`, `expo-web-browser`.
- **React Query**: `@tanstack/react-query` for server state management (infrastructure ready, not heavily used yet).
- **Drizzle ORM + drizzle-zod**: Database ORM and schema validation.
- **Express 5**: Backend HTTP server.
- **patch-package**: Applied via postinstall script for any dependency patches (check `patches/` directory if it exists).