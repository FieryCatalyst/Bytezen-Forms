# ByteZen Recruitment Portal

ByteZen Recruitment 2026-27 is a React and TypeScript recruitment portal for the Computer Science & Technology Society at Delhi College of Arts & Commerce.

## Features

- Multi-step applicant form with validation
- Tech and Non-Tech department selection
- Supabase application storage
- Supabase Auth admin login
- Protected admin dashboard with search, filters, statistics, status updates, and Excel export
- Direct admin route at `/admin`

## Local development

Requirements: Node.js 20 or newer.

```bash
npm install
copy .env.example .env
npm run dev
```

Set the Supabase project URL and public publishable/anon key in `.env`. The database schema and RLS policies are in [supabase/schema.sql](supabase/schema.sql).

Useful commands:

```bash
npm run build
npm run lint
npm run preview
```

## GitHub and Vercel deployment

1. Create a new empty GitHub repository.
2. From this project folder, initialize Git and push the code:

```bash
git init
git add .
git commit -m "Prepare ByteZen recruitment portal"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

3. In Vercel, import the GitHub repository and use `npm run build` with output directory `dist`.
4. Add these Vercel environment variables:

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
