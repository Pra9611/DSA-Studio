# DSA Studio · Self-hosted edition

Is folder ko VS Code mein open karo. Is version mein email OTP se signup aur login hota hai. Photo aur password ki zarurat nahi hai. Server Node.js 24 aur SQLite use karta hai. Python questions browser ke andar run hote hain. Python alag se install karne ki zarurat nahi hai.

## Windows par local test

1. Node.js 24 install karo. ZIP extract karne ke baad wahi folder kholo jisme package.json hai.
2. VS Code mein Terminal → New Terminal kholo. PowerShell mein ye commands chalao.

```powershell
node --version
npm.cmd ci
npm.cmd test
npm.cmd run dev
```

3. [Local DSA Studio](http://127.0.0.1:3000) kholo. Sign up chuno aur test name aur test email, jaise learner@example.org, daalo.
4. **Local test mein OTP terminal mein dikhega**. Browser mein code enter karo. Dev mode email nahi bhejta. Dev server ko public internet par expose mat karo.
5. Language menu se English, हिन्दी, ಕನ್ನಡ, తెలుగు ya original Hinglish chuno. Naya account Day 1 se shuru hota hai. Change day se kisi bhi din par ja sakte ho.
6. Profile initials par click karne se logout, export aur import milenge. Dobara login ke liye fresh code lo. Ek email par do codes ke beech kam se kam 60 seconds rukna hoga.

## Purana progress kaise laayein

Purani website usi browser mein kholo jahan tum padh rahe the. Profile mein Export se JSON backup download karo. Naye server par signup karo. Apne initials dabao, Import chuno aur apna JSON select karo. Import current progress replace karta hai, isliye pehle uska bhi backup le lo. Alag accounts ke progress merge nahi hote. Sirf apna trusted backup use karo, kyunki usme Python drafts bhi hote hain.

## Production deployment

Choose a Node.js 24 web service or a Docker host with a persistent writable volume. Use one app instance with one local SQLite volume. Static file hosting cannot run this backend. Serve this application at the root of its own HTTPS domain. Keep the database, logs and secret values outside the public folder. Serve only through the Node app.

1. Set the installation command to `npm ci --omit=dev`. Start with `npm start`. Set the environment variables in your hosting provider's secret settings. On a private server you can copy .env.example to .env. Never commit a filled .env.
2. Generate an independent secret on your machine. Copy only the output into AUTH_SECRET.

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

| Setting | What to enter |
| --- | --- |
| NODE_ENV | production |
| APP_ORIGIN | Exact external HTTPS origin, e.g. https://dsa.example.com with no trailing slash |
| PORT | Host-provided port, default 3000 |
| AUTH_SECRET | Newly generated value above |
| SMTP_HOST | SMTP server hostname supplied by your email service |
| SMTP_PORT | 587 with STARTTLS or 465 with TLS |
| SMTP_USER | SMTP username |
| SMTP_PASS | SMTP credential from your mail provider. Quote special characters in .env |
| SMTP_FROM | One sender address verified by your provider, without a display name |
| DATA_DIR | Writable persistent directory outside public, e.g. /var/data/dsa |
| PROXY_HOPS | Exact trusted reverse-proxy hop count. Keep 0 for direct access. Use 1 only with one trusted proxy that sets forwarded headers and blocks direct connections |

3. Set up the permitted sender address and domain in your mail provider. Ensure your host allows outbound SMTP to that provider. Production requires a working SMTP account. No email credentials are bundled.
4. Route HTTPS traffic to the application with the original Origin header and cookies intact. Do not cache authenticated pages or API responses in a proxy or CDN. Use /health as the process health check. This route does not test email delivery.
5. Visit /signup using an inbox you control. Verify receipt and complete signup. Change the language, save a note and log out. Log in from another browser and confirm the note reappears. Check that /learn redirects to /login when signed out. If the code does not arrive, inspect the sender domain, spam folder, outbound SMTP permissions and provider delivery logs. A rejected request can also mean APP_ORIGIN does not match the browser's exact origin.

## Docker option

On a Docker server with Compose, create .env from the sample, fill it in, then run:

```sh
docker compose up -d --build
docker compose ps
```

The supplied Compose file exposes 127.0.0.1:3000 on the server for an HTTPS reverse proxy and mounts a named volume at /app/data. Keep this volume when updating. For hosts using the Dockerfile alone, mount storage writable by the node user at /app/data or configure DATA_DIR accordingly.

## How it works

- Each OTP expires after 10 minutes. A new code replaces the previous one. Each code permits five incorrect attempts, and the app applies send and verification limits. A verified signup for an existing email opens its existing account without replacing the saved name or progress.
- The production session cookie uses HttpOnly, Secure and SameSite=Lax. Sessions last seven days or until logout. OTP digests and session records live in SQLite. The database stores names, emails, language choice, answer drafts, notes and progress. Protect database access and back it up using a SQLite-aware backup or stop the app before copying the entire data directory. The local and production databases are separate.
- Open one editing tab per account. If another tab has saved a newer revision, export your changes and reload to avoid overwriting it. Progress requests are limited to 1,200 KB. Keep large files and secrets out of notes and drafts.
- The language menu changes the main controls, concepts, prompts and hint labels. Algorithm names, code, examples, formulas and some technical messages use English. The original longer Hinglish wording remains available. Each question retains three cases and its Python solution. Use the revision tab to complete or reopen a day.
- Python runs in a browser worker with a five-second execution limit after loading. Run only your own or trusted code. Passing the examples is a study aid, not an exam-grade judge.
- Keep SMTP credentials and AUTH_SECRET private. For a public launch, configure abuse controls on the host, keep dependencies updated, and provide your users with your data retention and deletion policy.

## Files

- server.mjs contains the OTP, session, progress and content routes.
- auth.html and public/auth.js contain signup and login.
- dashboard.html, public/app.js and public/study.js contain the original learning interface, language selection and sync logic.
- course.js is the original course. lessons.json contains the four additional language versions in English, Hindi, Kannada and Telugu order. public/languages.js contains sign-in labels.
- public/python contains the local Python runtime and notices. Font and icon licenses are in public.
- smoke.test.mjs checks signup, OTP reuse, rate limits, logout, account separation, progress conflicts, and the translated curriculum structure. These tests use a temporary database and do not send mail.
