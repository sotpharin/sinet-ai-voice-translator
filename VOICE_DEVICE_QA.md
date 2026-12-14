# SINET AI Voice Agent — Device QA and Release Gate

This checklist is required before approving production deployment. CI passing alone does not approve release.

## Test environments

| Environment | Required checks |
| --- | --- |
| iPhone Safari (current iOS) | HTTPS, microphone permission, speaker playback, background/foreground, stop and restart |
| Telegram Mini App on iPhone | Telegram launch, microphone permission, audio playback, return to chat, reopen session |
| Android Chrome | Microphone, speaker, reconnect, mute and stop |
| Telegram Mini App on Android | Launch, microphone, playback, reconnect and return to chat |
| Desktop Chrome / Edge | Baseline WebRTC behavior and transcript updates |

Record exact device model, OS version, browser/Telegram version, test date and tester for each run.

## Voice test cases

For each supported output language, run at least one live session:
- Khmer (km)
- English (en)
- Chinese (zh)
- Vietnamese (vi)
- Thai (th)
- Indonesian (id)

For each language pair:
1. Open the app through HTTPS.
2. Select the source and target languages.
3. Grant microphone permission.
4. Start a session and wait for the LIVE status.
5. Speak a natural 10–20 second phrase in a quiet environment.
6. Confirm translated audio plays from the remote audio element.
7. Confirm source and translated transcript areas update.
8. Test mute, unmute, stop, and start again.
9. Reverse the language direction and repeat.
10. Record latency, translation quality, audio quality and any errors.

## iOS and Telegram-specific checks

- Verify microphone permission is granted to Safari or Telegram.
- Confirm the app is opened over HTTPS; microphone access is not expected on an insecure origin.
- Confirm audio playback starts after the user gesture and is audible.
- Test with headphones and without headphones.
- Lock/unlock the phone and switch away from and back to the app.
- Confirm an ended or interrupted session can be restarted cleanly.
- Test the Mini App inside Telegram, not only in an external browser.
- Before production authentication, verify Telegram `initData` server-side. A Telegram launch URL alone is not proof of identity.

## Defect severity

- **P0:** API key exposed, unauthorized session creation, or user data disclosed. Stop release.
- **P1:** Microphone cannot start, translated audio does not play, or sessions cannot reliably end/restart. Stop release.
- **P2:** Incorrect language, missing transcript, or unstable reconnect on a supported device. Fix or formally accept before release.
- **P3:** Cosmetic layout or minor wording issue. May be scheduled after pilot.

## Evidence required for approval

Attach test results or screen recordings (with participant consent), device/browser versions, language pair, pass/fail, observed latency, and defect references. Do not record private conversations without explicit consent.

## Production approval gate

All items must be checked by an authorized reviewer:
- [ ] CI backend tests pass.
- [ ] CI frontend production build passes.
- [ ] iPhone Safari voice tests pass.
- [ ] iPhone Telegram Mini App voice tests pass.
- [ ] Android Chrome and Telegram Mini App tests pass.
- [ ] All six target languages have been tested.
- [ ] Long-lived `OPENAI_API_KEY` is only in server-side secret storage.
- [ ] Production CORS origins are restricted.
- [ ] Authentication, quotas, rate limiting and cost alerts are ready.
- [ ] Privacy notice, consent and retention policy are approved.
- [ ] Explicit human approval is recorded before deployment.

## Current status

Not yet device-validated. This document is a test plan, not evidence that hardware tests have passed. No production deployment is authorized by this PR.
