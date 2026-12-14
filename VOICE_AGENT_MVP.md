# SINET AI Voice Translation Agent — MVP

## Current voice-first implementation

The repository already contains the first live voice-to-voice flow:

- React + Vite browser client.
- FastAPI session endpoint at `POST /api/live/session`.
- OpenAI Realtime Translation session creation on the server.
- Browser microphone capture and WebRTC audio transport.
- Temporary client secret delivered to the browser; the long-lived API key remains server-side.
- Six language codes: Khmer (`km`), English (`en`), Chinese (`zh`), Vietnamese (`vi`), Thai (`th`) and Indonesian (`id`).
- Live transcript areas, mute, stop and direction reversal.

## MVP acceptance checklist

1. Open the app over HTTPS and grant microphone permission.
2. Start Khmer → English; speak a short phrase and confirm translated audio plays.
3. Reverse direction and test English → Khmer.
4. Repeat with Chinese, Vietnamese, Thai and Indonesian.
5. Verify transcript updates, mute, stop and reconnect behavior.
6. Test on iOS Safari, Android Chrome and Telegram in-app browser.
7. Confirm the browser bundle and network responses never contain the long-lived `OPENAI_API_KEY`.

## Security and production release gates

- Store `OPENAI_API_KEY` in Google Secret Manager and inject it only into the backend runtime.
- Set `CORS_ORIGINS` to the exact production frontend origins; do not use wildcard origins with credentials.
- Add authenticated user identity, per-user quotas and server-side rate limiting before public launch.
- Add consent, privacy notice, retention controls and cost/usage alerts.
- Verify Telegram `initData` server-side before treating a Mini App user as authenticated.
- Keep deployment manual and require an authorized human approval. CI may test and build, but must not deploy.

## Verification added in this branch

- Backend API tests cover health, unsupported language codes, missing server API key and all supported language codes at the validation/configuration boundary.
- GitHub Actions runs backend tests and a frontend production build on pull requests and pushes to `main`.

## Important scope note

This PR adds test coverage and a CI quality gate around the existing voice-first MVP. It does not change production credentials, deploy infrastructure, or enable automatic merges/deployments. Real audio end-to-end tests still require a configured backend key, HTTPS, a microphone and manual device testing.
