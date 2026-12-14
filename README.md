# VerityTrail

Evidence-first comparison for selected source-document versions and uploaded
materials. The repository includes a deterministic demo workflow that can be
run without a worker or model provider.

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

The demo workspace supports source and material registration, upload validation,
comparison preflight, an Inbox, evidence inspection, human review decisions,
and HTML/CSV/JSON Evidence Pack export. State is stored in browser local
storage; use the workspace menu to reset the demo.

See [docs/PROGRESS.md](docs/PROGRESS.md) for the current implementation
boundary and [docs/TRACEABILITY.md](docs/TRACEABILITY.md) for requirement
coverage. The production Supabase/Auth/RLS and worker integrations remain
explicit follow-up work.
