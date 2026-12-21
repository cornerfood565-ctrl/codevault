# CodeVault

A cloud-based source-code library for teams. Upload complete project archives, browse files, inspect source code, and retain immutable project versions. CodeVault is **upload-based and intentionally does not include Git hosting**: no branches, commits, clone, push, or pull.

## Product direction

**Visual identity:** Dark Titanium + Electric Green.

**Core experience:** create a project → upload a ZIP or source files → safely extract and index → browse files and view code → create retained versions → compare or restore versions → collaborate with invited team members.

## Planned feature set

### Project and file management
- Public and private projects with access controls
- ZIP and individual file/folder uploads
- Safe server-side archive extraction and indexing
- Folder tree, file browser, file preview and syntax highlighting
- Create folders, rename and delete files where permitted
- Individual file and full-version downloads
- Upload progress, cancellation, size limits and quotas
- Duplicate detection and SHA-256 file checksums

### Version management
- Immutable numbered uploads; never overwrite an older version
- Version descriptions, release notes and stable-version labels
- Version history and upload activity
- Compare two versions with a code diff viewer
- Restore an earlier version as a new version

### Collaboration
- Organization workspaces and team invitations
- Owner, Admin, Editor and Viewer permissions
- Project-level member access
- Comments and discussions
- Activity feed and audit history
- Public read-only sharing and private project access

### Search and insights
- Search projects and filenames
- Full-text source-code search with permission filtering
- README Markdown preview
- Project analytics: languages, file counts, storage, version trends
- Starred projects and recently opened projects

### Security and reliability
- Supabase authentication and email verification
- Optional two-factor authentication
- Row-level security and private object storage
- Server-side authorization for every upload/download
- ZIP path traversal, symlink and decompression-bomb defenses
- File type and archive size limits
- Backups, restore procedures, quotas and audit logs

### API and integrations
- Optional scoped API keys for trusted integrations
- Upload and download endpoints with rate limits
- API key revocation and usage logs

## Delivery plan

1. **Foundation:** theme, responsive navigation, authentication, workspace and project CRUD.
2. **Storage MVP:** safe ZIP/file upload, private object storage, extraction worker, file browser and downloads.
3. **Versioning:** immutable versions, history, release notes, diff and restore.
4. **Collaboration:** invitations, roles, project permissions, comments and activity logs.
5. **Developer tools:** syntax highlighting, README preview, source search and analytics.
6. **Hardening and integrations:** backups, quotas, API keys, rate limits, monitoring and security testing.

Features in this roadmap are planned; they are not all active merely because they are listed here. Each phase must be implemented and tested before being described as production-ready.

## Stack

- Next.js + TypeScript
- Supabase PostgreSQL, Auth and Storage
- Tailwind CSS
- A separate trusted worker for archive extraction and indexing

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Supabase setup

Apply the database migrations to the Supabase project in this exact order. Files committed to GitHub do not execute automatically in the hosted database.

1. Open the Supabase project → SQL Editor → New query.
2. Copy and run the complete contents of `supabase/migrations/0001_initial_schema.sql`.
3. In a new SQL Editor query, copy and run `supabase/migrations/0002_working_mvp.sql`.
4. Before running `supabase/migrations/0003_invite_only_allowlist.sql`, replace its `REPLACE-WITH-OWNER-EMAIL@example.com` placeholder with the owner's exact email address. Run the complete migration. This creates `public.codevault_email_allowlist` and seeds the owner account.
5. Add each additional approved email to `public.codevault_email_allowlist` with role `member`. For example:
   ```sql
   insert into public.codevault_email_allowlist(email, access_role)
   values ('approved-person@example.com', 'member')
   on conflict (email) do nothing;
   ```
6. Copy `.env.example` to `.env.local` and add the project URL and publishable/anon key. Set the same two values in Vercel Project Settings → Environment Variables for Production, Preview and Development, then redeploy.
7. For Google sign-in, enable Google under Authentication → Sign In / Providers and configure the Google OAuth Client ID and Client Secret there. Add the deployed app callback URL to Supabase Authentication → URL Configuration. The Google OAuth redirect URI shown by Supabase must be registered in Google Cloud Console.
8. Configure the trusted upload/extraction worker before enabling archive extraction in production.

**Important:** The migrations in this repository are source files only. They must be executed against your Supabase project (or deployed with the Supabase CLI) before the app can use their tables, policies and triggers. See the [Supabase migration guide](https://supabase.com/docs/guides/deployment/database-migrations).

The dashboard now includes Supabase email/password authentication, personal workspace provisioning, persistent project creation, project status/metadata, and direct private-bucket uploads for individual files and folders. Apply every migration before using it. ZIP files are currently stored as archive objects; safe extraction and indexed ZIP browsing require the separate worker and are not yet implemented. Project detail/file browsing, download UI, team invitations, trash and activity history remain future milestones.

## Security

Never expose the Supabase service-role key in browser code. Keep project buckets private and enforce organization/project authorization with RLS and server-side validation. Never extract untrusted archives directly in a browser or trust archive-provided paths.
