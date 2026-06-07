# Supabase CLI Setup

Use the Supabase CLI to apply migrations to your remote project (or run a local Supabase stack).

## Prerequisites

1. [Install the Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) (v2+)
2. Create a new project at [supabase.com/dashboard](https://supabase.com/dashboard)
3. Copy API keys into `.env.local` (see `env.example`)

## One-time setup

### 1. Log in

```bash
supabase login
```

Opens a browser to authenticate with your Supabase account.

### 2. Link your project

Find your **project ref** in the dashboard URL:

```
https://supabase.com/dashboard/project/YOUR_PROJECT_REF
```

Then link:

```bash
cd classroomly_mvp
supabase link --project-ref YOUR_PROJECT_REF
```

Enter your database password when prompted.

### 3. Push migrations to the remote database

```bash
npm run db:push
```

This runs every file in `supabase/migrations/` in order (001 → 021 → 999).

**Fresh project only:** `001_initial_schema.sql` drops existing public tables if re-run. Use only on a new/empty database.

### 4. Create storage buckets (manual)

The CLI does not create Storage buckets. In the Supabase dashboard:

1. **Storage** → **New bucket** → `avatars` (public, 5MB, `image/*`)
2. **Storage** → **New bucket** → `materials` (private, 10MB)

**Important:** The bucket name must be `avatars` (plural), not `avatar`.

Storage RLS policies for both buckets are applied by migration **`021_storage_policies.sql`**. Legacy avatar policies are in `999_fix_avatars_rls.sql`.

Uploads are handled server-side via `/api/upload/avatar` and `/api/upload/material` using `SUPABASE_SERVICE_ROLE_KEY`.

### 5. Configure Auth redirect URLs

**Authentication → URL Configuration**

| Environment | Site URL | Redirect URLs |
|-------------|----------|---------------|
| Local | `http://localhost:3000` | `http://localhost:3000/auth/callback` |
| Local (alt port) | — | `http://localhost:3001/auth/callback` |
| Production | `https://your-domain.com` | `https://your-domain.com/auth/callback` |

### 6. Update `.env.local`

From **Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Restart the dev server after changing env vars.

---

## Common commands

| Command | Description |
|---------|-------------|
| `npm run db:push` | Apply pending migrations to linked remote project |
| `npm run db:pull` | Pull remote schema diff (inspect drift) |
| `npm run db:reset` | Reset **local** DB and re-run all migrations + seed |
| `npm run supabase:start` | Start local Supabase (Docker required) |
| `npm run supabase:stop` | Stop local Supabase |
| `npm run supabase:status` | Show local URLs and keys |

---

## Local development (optional)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
npm run supabase:start
npm run db:reset
```

After `supabase start`, run `supabase status` for local API URL and anon key. Point `.env.local` at those values for fully local auth/database testing.

Stop when done:

```bash
npm run supabase:stop
```

---

## Verify migrations applied

```bash
supabase migration list
```

Or in the dashboard: **Database → Migrations**.

---

## Troubleshooting

### `relation already exists`

Migrations were partially applied manually. On a **new** project, reset the database in **Project Settings → General → Reset database**, then run `npm run db:push` again.

### Signup returns 500 / "Database error saving new user"

Ensure `017_fix_tutor_profile_creation.sql` ran successfully. See [DEBUG_SIGNUP.md](../../development/DEBUG_SIGNUP.md).

### `Cannot find project ref`

Run `supabase link --project-ref YOUR_PROJECT_REF` again from the project root.

### Storage upload fails

1. Confirm buckets exist: `avatars` (public) and `materials` (private) — exact names matter
2. Run `npm run db:push` to apply `021_storage_policies.sql`
3. Set `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` and restart the dev server
4. See [AVATARS_BUCKET_SETUP.md](./AVATARS_BUCKET_SETUP.md) and [MATERIALS_SETUP.md](./MATERIALS_SETUP.md)

---

## Migration files

All migrations live in `supabase/migrations/`:

```
001_initial_schema.sql
005_fix_booking_rls.sql
…
020_tutor_onboarding_preferences.sql
021_storage_policies.sql      ← avatars + materials storage RLS
999_fix_avatars_rls.sql
```

Add new migrations with:

```bash
supabase migration new your_migration_name
```

Edit the generated file, then `npm run db:push`.
