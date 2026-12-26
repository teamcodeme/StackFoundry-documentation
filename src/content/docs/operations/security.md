---
title: Security
description: What is protected by default, what stays your job, and how to go live.
---

Every project is generated at `security.level: high`. The generated `security/` folder holds the project's own baseline, threat model and runbooks.

## On by default

| Area | What you get |
|---|---|
| Access | everything is denied unless a policy allows it |
| Tokens | signature, issuer, audience and expiry are checked on every request |
| Input | unknown properties are refused; all values are validated |
| Abuse | rate limits, size limits and page limits |
| Audit | an append-only log of data changes and security events |
| Database | the API's role owns nothing and cannot change tables |
| Transport | TLS is required in production for the database and every other service |
| Containers | non-root, read-only file system, no extra privileges |
| Backups | always encrypted |

The generated Security workflow also runs SonarQube when you set the repository variable `SONAR_HOST_URL` and the secret `SONAR_TOKEN`. Settings are in `sonar-project.properties`. It does not run for pull requests from forks.

In production the API refuses to start with an unsafe setting, such as a short JWT secret or a database connection without TLS. The error names the variable.

## Before you go live

- Set `NODE_ENV=production`.
- Keep secrets in a secret store. Never put them in the config or the schema.
- Create the `age` key pair for backups on another machine, and keep the private key offline.
- Set `CORS_ORIGINS` only if a browser app on another address calls the API.
- Set `TRUST_PROXY=true` only behind a proxy you control. Otherwise callers can fake their address.
- Read every `open` line in your schema. Those actions are public.
- Fill in the contacts in `disaster-recovery/dr-plan.md` and run a restore drill.
- Remove any development token script.

`*_EXEMPT_PRIVATE_NETWORK=true` variables switch off a TLS or token check. They exist for traffic that never leaves a private network, such as between containers. Do not use them to silence an error.

## Lower the level

If you must, both lines are needed:

```yaml
security:
  level: standard
  acceptReducedSecurity: true
  rateLimiting: false
```

Without them, a weaker setting gives `NK5002`. The regeneration plan also lists what became weaker.

## What StackFoundry does not do

- It does not review the code you add.
- It does not erase soft-deleted records or decide how long to keep personal data.
- Generated tests and a checklist are not an independent security audit. Get one before you handle sensitive data.

Report a vulnerability in StackFoundry itself privately to its maintainers, not in a public issue. See the repository's [security policy](https://github.com/teamcodeme/StackFoundry/blob/development/SECURITY.md).
