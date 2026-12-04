# Curl Crush ♡

Curl Crush is a responsive curly-hair product directory built with Next.js, React, and Prisma. It ships with the first 100 distinct curl-care formulas in the [Curl Warehouse bestseller collection](https://curlwarehouse.com/collections/all?sort_by=best-selling) on December 3, 2026. The snapshot skips accessories, kits and repeat sizes. Separately listed fragrance-free formulas are included. Product facts and ingredient lists come from the linked retailer listings. Unspecified hair traits stay empty, and ratings come from local reviews. Older demo records remain accessible by their original links. Search by brand or product name and combine filters for product type, curl pattern, porosity, density, and tags.

## Run locally

Choose **Run → Curl Crush** in Gumbo. The action initializes SQLite, builds the app, and opens the workspace port.

For development, use Node.js 22.12+ and npm:

```sh
npm ci
npm run setup
npm run dev
```

Open http://localhost:3000. For the production build, run `npm run build` followed by `npm start`.

## Data and profiles

Setup creates a local `.env` and applies checked-in migrations. The default database is `prisma/curl-crush.db`. Repeating setup preserves user profiles and reviews. Back up this database to retain local data.

An HTTP-only cookie identifies each browser's profile. A reviewer can edit their review of each product. Reviews store the hair traits supplied at posting time. Similar-curl ratings use reviews that match at least two of the viewer's three traits. Clearing the cookie removes access to that browser profile. Set `COOKIE_SECURE=true` when serving over HTTPS.
