# SHEild — Your everyday safety

A responsive women’s safety website and installable mobile PWA. Built with TanStack Start, React, Leaflet and a shared cream/blush/burgundy design system.

## Run locally

```sh
bun install
bun run dev
bun run test
```

Use HTTPS on a real phone for geolocation, microphone, motion and installation. Publish through Lovable for the generated offline worker. The worker intentionally never runs in development or editor previews. On a published site, visit pages online once before testing offline reopening. Only visited map tiles are cached (no bulk tile downloads).

## Included flows

- Set a duration or destination label and check-in time; GPS permission is required to start.
- Save trusted contacts, English/Hindi preference, secret PIN and high contrast on this device in IndexedDB.
- Timer expiry or experimental foreground fall/shake detection opens a 15-second cancel window.
- Activate local alert mode, call emergency numbers or open an SMS draft with last GPS and battery. The user must send the message.
- Calculator disguise: enter the configured PIN then `=` to exit; tap the calculator title five times rapidly to trigger SOS.
- Simulated incoming call, supported browser voice commands and explicit-permission encrypted local audio recording.

## Safety limitations and unfinished integrations

This is not a certified emergency service. Browser timers, sensors and GPS may stop when backgrounded or locked. Power-button interception, automatic SMS without confirmation and always-on background capture require a native Android implementation. No remote SMS provider, police dispatch, evidence upload, live routing or verified centre/safe-spot dataset is connected. Offline speech varies by browser. Airplane mode cannot send SMS. Evidence encryption keys are stored on the same device and do not protect against someone controlling that browser.

Offline reopening is only available in a published production app after the worker controls visited pages. Development tests cover connection-loss behavior, not production worker installation or real airplane-mode cellular behavior. A verified district dataset is required before local support pins can be shown.

## QA checklist for a real phone

1. Grant GPS, save a contact and PIN, start a commute, and check in safely.
2. Trigger SOS and cancel within 15 seconds using the button, PIN or supported speech.
3. Let the countdown expire; inspect the SMS draft and explicitly send only to a consenting test contact.
4. Open calculator, verify arithmetic and secret PIN exit; test simulated call.
5. Visit the published app online, then disconnect and reopen previously visited pages; inspect saved contacts, timer and visited map tiles.
6. Test airplane mode: verify no claim of delivered SMS and resume cellular service before sending.
7. Test 360px and 390px phone widths, high contrast, sensor permission denial and location denial.

---

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
