## Purpose & direction

**For:** anyone who opens the live demo (chatappdemo-e1b26.web.app), and reviewers of Jazz's portfolio. It stays a demo: no real users to grow.
**Job:** real-time chat that just works: public Channels and private Direct messages, with typing, reactions, edits and
images, kept safe by `firestore.rules`.
**Direction:** the README's Roadmap: tests against the Firebase emulator (rules and data paths; Vitest and React Testing
Library unit tests already exist), presence (online/away), moderation (rate limiting, profanity) via Cloud Functions.
**Never:** a paid backend by default (images stay data URLs, no Firebase Storage); secrets in the client (the Firebase web
config is public by design; access lives in the rules); Guests writing.
**Constraints:** Firebase's free tier (Auth, Firestore, Hosting); a static Vite build in `build/`; deploys from `master`
through GitHub Actions; Firestore documents under 1 MB.

Layout: By-Feature (Areas: `auth`, `conversations`, `messages`; see `GLOSSARY.md`)

## Agent skills

Matt Pocock's skills come from the `mattpocock-skills` plugin (`claude-plugins-official`), turned on for every Claude Code session in this repo by `.claude/settings.json`; it updates itself.

### Issue tracker

Issues and specs live in this repo's GitHub Issues (gh CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See
`docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root, created only when a term or decision gets settled. See
`docs/agents/domain.md`.
