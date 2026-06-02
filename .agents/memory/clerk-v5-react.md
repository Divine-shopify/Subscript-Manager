---
name: Clerk v5 React API
description: Key API differences in @clerk/react v5 that differ from older versions / docs
---

## Conditional rendering

Use `<Show when="signed-in">` and `<Show when="signed-out">` — NOT `<SignedIn>` or `<SignedOut>`:

```tsx
import { Show } from "@clerk/react";
<Show when="signed-in"><Dashboard /></Show>
<Show when="signed-out"><Redirect to="/sign-in" /></Show>
```

`SignedIn` and `SignedOut` are NOT exported from `@clerk/react` v5.

## Auth guards in Express routes

`requireAuth()` from `@clerk/express` is deprecated in v5. Use `clerkMiddleware()` (already on all routes via app.ts) + `getAuth(req)` in each handler:

```ts
import { getAuth } from "@clerk/express";
router.get("/resource", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  // ...
});
```

**Why:** `requireAuth()` causes 302 redirects for API routes instead of 401 JSON, which breaks fetch-based frontends.

## How to apply

- Every new route handler: use `getAuth(req)` check → 401 JSON, never `requireAuth()`.
- Every new conditional render: use `<Show when="signed-in/out">`.
