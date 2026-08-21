# Nova AI — Production Web Application

Nova AI is a production-ready AI assistant built with Next.js, React, TypeScript, and the OpenAI API. It streams AI responses through a server-side API route and includes input limits, token limits, and rate limiting to reduce trivial API abuse.

## Features
- Responsive AI assistant interface
- Streaming AI responses
- Server-side OpenAI integration
- API key kept out of client-side code
- 2,000-character input cap
- 800-token output cap
- In-memory rate limiting
- 30-second streaming handler duration
- Vercel deployment configuration
- Mobile-friendly layout

## Architecture
```text
Browser -> POST /api/chat -> Next.js API Route -> Validation -> Rate Limit -> OpenAI -> Stream -> Browser
```

## Tech stack
- Next.js 15
- React 19
- TypeScript
- OpenAI API
- CSS
- Vercel

## Requirements
- Node.js 18.18+
- npm
- OpenAI API key

## Installation
```bash
npm install
```

Create `.env.local` in the project root:
```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
RATE_LIMIT_MAX=10
RATE_LIMIT_WINDOW_MS=60000
```

Run:
```bash
npm run dev
```

Open `http://localhost:3000`.

## Production build
```bash
npm run build
npm start
```

## Environment variables
| Variable | Required | Default | Purpose |
|---|---|---|---|
| `OPENAI_API_KEY` | Yes | — | Server-side OpenAI secret |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | Model used for responses |
| `RATE_LIMIT_MAX` | No | `10` | Requests allowed per window |
| `RATE_LIMIT_WINDOW_MS` | No | `60000` | Rate-limit window |

Never commit `.env.local` or an API key.

## Production deployment on Vercel
1. Push the repository to GitHub.
2. Import it into Vercel.
3. Add the environment variables.
4. Deploy.
5. Test the production URL.

## Abuse protection
- 2,000-character input limit
- 800-token output limit
- IP-based in-memory rate limiting
- `maxDuration = 30`
- Server-side API key
- Validation for JSON and empty input
- HTTP 429 for excessive requests

For a high-traffic multi-instance deployment, replace the in-memory limiter with a distributed store.

## Browser testing
Test Chrome, Firefox, Safari, mobile Safari, and mobile Chrome. Verify loading, composing, streaming, validation, rate limiting, and responsive layout.

## Screenshots
Add production screenshots to `docs/`, such as `desktop.png` and `mobile.png`.

## Git history
Use Conventional Commit messages such as:
```text
feat: add streaming AI chat
feat: add API rate limiting
style: polish responsive assistant UI
docs: add production README
chore: configure Vercel deployment
```

## AI tools disclosure
AI coding tools were used for scaffolding, component drafting, CSS styling, API-route structure, validation/rate limiting, README drafting, debugging, and refactoring. The generated code was reviewed, adapted, and tested locally.

## Design decisions
The OpenAI key stays server-side. Streaming improves perceived responsiveness. Input/output caps reduce accidental credit consumption. A lightweight in-memory limiter keeps the project dependency-light. CSS media queries support desktop and mobile.

## Checkpoint 2
- Public production URL
- Final README
- Working end-to-end AI flow
- Protected AI route
- Browser verification
- Screenshots

## Final submission checklist
- [ ] `npm install` succeeds
- [ ] `npm run build` succeeds
- [ ] Local AI flow works
- [ ] Production URL works
- [ ] Vercel environment variables configured
- [ ] API key not committed
- [ ] Rate limiting enabled
- [ ] Input/output limits enabled
- [ ] `maxDuration` configured
- [ ] README complete
- [ ] Screenshots added
- [ ] Git history reviewed
