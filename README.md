# Story Submission Backend

Storefront visitors submit a story (quote + location + photo) → this backend
creates it in Shopify Admin as an unpublished draft article in the **Stories**
blog (`published: false`) → your team reviews and publishes it manually from
Shopify Admin → Content → Blog posts.

## 1. Prerequisites (already done for this store)

- A blog named **Stories** exists in Shopify Admin → Content → Blog posts →
  Manage blogs.
- A Dev Dashboard app ("Story Submission App") with `write_content` +
  `read_content` scopes, installed on the store. Client ID/Secret come from
  that app's **Settings** tab.

## 2. Local setup

```bash
npm install
cp .env.example .env
# fill in .env with your real values (see below)
npm start
```

## 3. Environment variables

| Variable | Description |
|---|---|
| `SHOP` | The store's `xxxx.myshopify.com` domain (Admin API domain, not the storefront custom domain) |
| `CLIENT_ID` | From the Dev Dashboard app's Settings tab |
| `CLIENT_SECRET` | From the Dev Dashboard app's Settings tab |
| `API_VERSION` | Shopify Admin API version, e.g. `2024-10` |
| `STORIES_BLOG_ID` | The numeric ID of the "Stories" blog (from its Admin URL) |
| `PORT` | Port the server listens on |
| `ALLOWED_ORIGIN` | The storefront domain allowed to call this API (CORS) |
| `MAX_IMAGE_MB` | Max upload size for the story photo |

## 4. API

**POST** `/api/story-submit`

```json
{
  "quote": "The first piece I bought after moving away from home...",
  "location": "Lagos",
  "image": "data:image/jpeg;base64,....",
  "imageFilename": "photo.jpg"
}
```

- `quote` is required.
- `location`, `image`, `imageFilename` are optional.
- Image must be a full data URL (jpeg/png/webp/gif), under `MAX_IMAGE_MB`.

Success response (200):
```json
{ "success": true, "articleId": 123456789, "status": "draft" }
```

Error responses: `400` (validation), `502` (something went wrong upstream).
