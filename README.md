# The Daily News

A full-stack news outlet built with Next.js. Authors can register, log in, and publish articles from a dashboard, and anyone can read them without an account.

**Live demo:** _add your deployed link here_

![Screenshot of the home page](./docs/screenshot/image.png)

## Features

**For readers (no login needed)**

- Home page with a featured story and the latest articles
- Article pages with author, category, and publish date
- Category pages with sub-category chips
- Shared header with category navigation

**For authors (login required)**

- Register and log in with email and password
- Dashboard to write, publish, and delete your own articles (draft or published)
- Profile page to edit name and bio
- Ownership checks, so you can only change your own articles

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js (App Router, Cache Components) |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma with the `pg` driver adapter |
| Auth | Firebase Authentication + Firebase Admin (session cookies) |
| Styling | Tailwind CSS |

## Database design

```
authors 1 ────< articles >──── 1 categories (self-referencing: parent_id)
                   │
                   │ many-to-many
                   │
              article_tags
                   │
                 tags
```

![ER diagram](./docs/diagram/er-diagram.png)

| Table | Purpose |
|---|---|
| `authors` | Writers, matched to Firebase users by email |
| `categories` | Sections such as Politics; `parent_id` allows sub-sections |
| `tags` | Free-form labels |
| `articles` | Headline, body, `slug`, `status` (draft / published), `postdate` |
| `article_tags` | Join table between articles and tags |

## Design decisions

**Join table instead of a `TEXT[]` for tags.** An array can't enforce that tags exist, makes renaming painful, and is awkward to query. A `tags` table with `article_tags` keeps data consistent and makes "all articles with tag X" a simple join.

**Session cookies instead of bearer tokens.** The client signs in with Firebase, then sends the ID token once to `/api/session`, which exchanges it for an `httpOnly` session cookie. This lets server components and API routes verify the user without the client attaching a header to every request, and keeps the token out of JavaScript.

**Server is the only authority on access.** Protected pages are guarded by a server layout that checks the session cookie, and every API route verifies the session itself. Client-side checks are only for UI.

**Ownership enforced in the query.** Updates and deletes filter by `author_id` from the session (`deleteMany({ where: { id, author_id } })`), so a user can't touch another author's article even by guessing an ID.

**Registration rollback.** If the Firebase account is created but saving the profile to Postgres fails, the client deletes the Firebase account. Because client-side cleanup is best-effort, the profile endpoint is designed to tolerate a half-finished signup.

**Direct database reads in server components.** Public pages query Prisma directly instead of going through an API route, which removes a network hop and keeps data fetching next to where it is rendered. API routes are used for mutations and for things the browser triggers.

**Caching with tags.** Public queries use `"use cache"` with `cacheLife` and `cacheTag("articles")`. Creating or deleting an article calls `revalidateTag`, so the home, category, and article pages refresh immediately instead of waiting for the timer.

## Project structure

```
app/
  (public)/            Home, article, and category pages with shared header
  (auth)/              Login and register (redirects if already logged in)
  (protected)/         Dashboard and profile (requires a session)
  api/
    session/           Create and delete the session cookie
    account/           Register and update profile
    database/articles/ List, create, and delete articles
  components/          SiteHeader, AuthProvider, and others
lib/
  prisma.ts            Prisma client singleton
  session-verifier.ts  Reads and verifies the session cookie
  auth-server.ts       Finds the current author
prisma/
  schema.prisma
```

## Getting started

### Prerequisites

- Node.js 20 or later
- A PostgreSQL database
- A Firebase project with Email/Password sign-in enabled and a service account key

### Setup

```bash
git clone <your-repo-url>
cd <your-project>
npm install
```

Create a `.env` file:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/dailynews"

# Firebase client (public)
NEXT_PUBLIC_FIREBASE_API_KEY=""
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=""
NEXT_PUBLIC_FIREBASE_PROJECT_ID=""
NEXT_PUBLIC_FIREBASE_APP_ID=""

# Firebase Admin (server only)
FIREBASE_PROJECT_ID=""
FIREBASE_CLIENT_EMAIL=""
FIREBASE_PRIVATE_KEY=""
```

> Adjust the variable names to match your own code. If you store the private key in `.env`, replace `\n` with real newlines when you pass it to `cert()`.

Create the tables and generate the Prisma client:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Sample data

Authors, categories, and tags must exist before articles do. Add sample rows with your seed script, then register an account through `/register` to start writing from the dashboard.

## Roadmap

- [x] Home, article, and category pages
- [x] Register, login, and session cookies
- [x] Author dashboard (create and delete)
- [x] Profile page
- [x] Edit article
- [x] Tags in the article form and a tag page
- [x] Search and pagination
- [x] Cover image upload
- [x] Roles and an editor approval flow
- [x] SEO metadata, sitemap, and RSS feed

## License

MIT
