# VerityTrail Decisions

## D1 - Package manager

**Decision:** Use npm for the current repository.

**Reason:** The repository already contains `package-lock.json`. The lockfile
is the install contract until an explicit migration is approved.

## D2 - AI default

**Decision:** AI is disabled by default for real workspaces.

**Reason:** Provider retention, hosting, and spend controls must be documented
before sending workspace content to a model provider. The seeded demo may turn
AI on to exercise UI states.

## D3 - Demo fallback

**Decision:** Keep a deterministic seeded demo path independent of the worker.

**Reason:** The comparison experience must remain demonstrable when extraction,
retrieval, or AI services are unavailable.
