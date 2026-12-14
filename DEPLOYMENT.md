# SINET V3 Deployment Plan

1. **Backend:** Google Cloud Run, 1–2 min instances initially, scale based on concurrent sessions.
2. **Secrets:** Google Secret Manager for `OPENAI_API_KEY`; inject at runtime.
3. **Frontend:** HTTPS static host; build with `VITE_API_BASE_URL`.
4. **Telegram:** Configure the deployed HTTPS URL as the Mini App URL. Add Telegram `initData` verification before production login.
5. **Observability:** Cloud Logging and Monitoring; track session creation errors, latency, active sessions and usage.
6. **Pilot:** Start with 10–20 internal users; test each language pair, mobile Safari, Android Chrome and Telegram in-app browser.
7. **Production hardening:** Authentication, quotas, rate limiting, consent, privacy policy, retention policy and cost alerts.

The API key must never be included in frontend code. The browser should receive only the temporary client secret returned by the backend.
