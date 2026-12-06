# 💬 Chat App

A real-time chat application with public channels, 1:1 direct messages, typing
indicators, reactions, message editing, and image sharing — built with React,
TypeScript, Vite, and Firebase, and deployed to Firebase Hosting via CI/CD.

**Live:** https://chatappdemo-e1b26.web.app

> _Add a screenshot or GIF here (e.g. `docs/screenshot.png`) — it's the first
> thing a reviewer looks at._

---

## ✨ Features

- **Authentication** — Google (popup) and email/password (sign in + create
  account), plus anonymous guest access.
- **Channels** — multiple public rooms (General, Random, Tech, Gaming, Music).
- **Direct messages** — start a 1:1 DM by clicking a user in any channel;
  conversations are private to their two members.
- **Real-time everything** — Firestore live updates for messages, typing
  indicators, and reactions.
- **Rich messaging** — message grouping with avatars and timestamps, date
  separators, emoji reactions, inline edit, delete (with a themed confirm),
  and image sharing.
- **Modern UI** — cohesive black/blue theme, glassmorphism, and a responsive
  layout with a slide-in sidebar drawer on mobile.

## 🛠 Tech Stack

| Area       | Choice                                                     |
| ---------- | ---------------------------------------------------------- |
| Framework  | React 18 + **TypeScript** (strict)                         |
| Build      | **Vite** (migrated from Create React App)                  |
| Styling    | Tailwind CSS                                               |
| Backend    | Firebase **Auth** + **Firestore**                          |
| Tooling    | ESLint, Prettier, Husky + lint-staged                      |
| Monitoring | Sentry (opt-in via env)                                    |
| CI/CD      | GitHub Actions → Firebase Hosting (lint + typecheck gates) |

## 🏗 Architecture

- **Generalized message layer.** Channels and DMs share one implementation via
  a `chatPath` (`["rooms", id]` or `["conversations", id]`); `Chat`,
  `SendMessage`, `TypingIndicator`, and the message actions all operate on it.
- **Chat context.** `ChatProvider` / `useChat` track the active conversation
  and handle opening rooms and DMs.
- **Security rules.** `firestore.rules` enforces author-only writes, payload
  validation, member-only DM access, and scoped reaction/edit/delete updates.
- **Images.** Compressed in-browser to a data URL and stored on the message
  (free-tier friendly; swap `compressImageToDataUrl` for object storage to
  scale).

```
src/
  main.tsx, App.tsx, ChatLayout.tsx   # entry, sign-in gate, signed-in shell
  features/
    auth/           # SignIn
    conversations/  # ChatProvider + useChat, SidebarNav, Header, channel list
    messages/       # Chat, Message, SendMessage, TypingIndicator, useTyping,
                    # reactions, message actions, image compression, time
  shared/
    components/     # Avatar, Logo, ConfirmDialog
    services/       # Firebase init (auth, db), Sentry init
firestore.rules     # Firestore security rules
```

Each feature folder holds `components/`, `hooks/`, `models/`, `services/` and
`utils/` as it needs them (Layout: By-Feature, declared in `CLAUDE.md`).

## 🚀 Getting Started

```bash
npm ci           # install exactly what package-lock.json pins; also turns on the pre-commit hook
npm run dev      # start the dev server
```

Use `npm ci`, not `npm install`: `npm install` can rewrite the lockfile. CI uses
Node 22 (Vite 8 needs 20.19+ or 22.12+, Vitest 5 and jsdom 31 need 22). The
stack: Firebase 13 (modular API), Vite 8 (Rolldown; vendor chunks come from
`build.rolldownOptions.output.codeSplitting` in `vite.config.ts`), Vitest 5 with
jsdom and React Testing Library 16.

### Formatting and the pre-commit hook

Every file Prettier supports is formatted with Prettier's defaults
(`.prettierrc.json` is `{}`; `.prettierignore` lists what it skips). The dev
tools are pinned exactly in `package.json`: Prettier 3.8.4, Husky 9.1.7 and
lint-staged 15.5.2. Husky's pre-commit hook (`.husky/pre-commit`) runs
lint-staged (`.lintstagedrc.json`: ESLint `--fix` and Prettier on staged files),
then `npm run typecheck` and `npm test`. CI runs `npm run format:check`. Never
commit with `--no-verify`.

Other scripts:

```bash
npm run build         # typecheck + production build (outputs to build/)
npm run lint          # ESLint (max-warnings 0)
npm run typecheck     # tsc --noEmit
npm run format        # Prettier, whole repo
npm run format:check  # what CI runs
npm test              # Vitest
```

### Firebase configuration

The web Firebase config in `src/shared/services/firebase.ts` is safe to commit — access is
controlled by **security rules**, not key secrecy. To run against your own
project, swap the config and publish `firestore.rules`
(Firebase Console → Firestore → Rules), then enable the **Google** and
**Email/Password** sign-in providers under Authentication.

Optional error monitoring: set `VITE_SENTRY_DSN` to enable Sentry.

## 📦 Deployment

Pushing to `master` triggers GitHub Actions, which runs `lint → build` and
deploys to Firebase Hosting. Pull requests get an automatic preview channel.

## 🗺 Roadmap

- Tests against the Firebase emulator (security rules and data paths); unit
  tests with Vitest + React Testing Library already run in CI
- Presence (online/away)
- Moderation (rate limiting / profanity) via Cloud Functions
