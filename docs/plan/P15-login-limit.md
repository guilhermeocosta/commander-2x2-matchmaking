# P15 · Admin login limit

## Goal

Stop someone from guessing the admin password by trying many. Follow-up from P05, before the 2027-01-16 event.

## Depends on

P05.

## Read first

- "Identity and security" in [docs/architecture.md](../architecture.md).

## Scope

### In

- At most 10 login attempts per client in 15 minutes, counted in `audit_log`.
- The runbook updated for the 2027-01-16 event.

### Out

- A limit on joining events. Everyone on the store's Wi-Fi can share one address, so it could block real players; the 40-player cap already covers flooding.

## Deliverables

- `src/lib/client-key.ts` and its tests; `allowLoginAttempt` in `src/db/queries.ts`. No schema change.

## Acceptance checks

- `pnpm check` green.
- The 11th attempt in 15 minutes is refused, also when many arrive at once; another client can still log in.

## Log

- 2027-01-02: Built on `step/P15-login-limit`. Tried on a local production build against the development database: 10 wrong passwords answered, then refused; of 30 sent at once, no more than 10 were answered; a second address wasn't affected. Addresses are stored only as a keyed hash.
- 2027-01-02: `next dev` answers 500 to a login form posted without JavaScript ("Received an underlying cookies object…"). It happens on `main` too and not in a production build: a Next.js bug in dev.
