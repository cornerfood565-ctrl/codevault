# CodeVault

A cloud-based source code library for teams. Upload complete project archives, browse files, and retain immutable project versions. This project intentionally does **not** include Git hosting.

## Stack

- Next.js + TypeScript
- Supabase PostgreSQL, Auth and Storage
- Tailwind CSS
- Shiki-ready code viewer architecture

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Supabase setup

1. Create a Supabase project.
2. Run the SQL migration in `supabase/migrations/0001_initial_schema.sql`.
3. Create a private Storage bucket named `codevault-projects`.
4. Copy `.env.example` to `.env.local` and add the project URL and anon key.
5. Configure the server-side upload worker before enabling archive extraction in production.

The initial dashboard is a UI preview with sample data. Persistent authentication, uploads and version management are not enabled until Supabase is connected and the backend workflows are implemented.

## Security

Never expose the Supabase service-role key in browser code. Keep project buckets private and enforce organization/project authorization with RLS and server-side validation.
