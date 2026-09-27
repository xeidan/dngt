DNGT AUTH + PURCHASE GATE REWRITE

Replace these files from the project root:

src/app/application/page.tsx
src/app/login/page.tsx
src/app/signup/page.tsx
src/app/api/purchases/quote/route.ts
src/app/api/purchases/payment/route.ts
src/app/api/purchases/payment/verify/route.ts

Behavior:
- Wallet connection remains open to everyone.
- Buying requires a Supabase account.
- Buying requires verified email.
- Quote creation requires authenticated + verified user.
- Payment session requires authenticated + verified user and quote ownership.
- Payment verification requires authenticated + verified user and payment/quote ownership.
- Login respects ?next= instead of always sending users to /dashboard.
- Unverified sessions are signed out and blocked.
