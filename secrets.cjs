// GitHub OAuth app credentials — BACKEND ONLY.
//
// This file lives at the repo root, outside src/, on purpose: the client
// secret must never reach the browser bundle. It used to sit in src/ and be
// imported by src/config.js, which re-exported it to the frontend — with the
// placeholders below that was harmless, but a filled-in deployment would have
// shipped the OAuth client secret in public JavaScript.
//
// Only github.js reads this. The frontend gets the client *id* (which is
// public — it appears in the authorize URL) from VITE_GITHUB_CLIENT_ID.
//
// CommonJS, and named .cjs, because github.js is CommonJS.
const ghClientId = "";
const ghClientSecret = "";

module.exports = {
  ghClientId: ghClientId,
  ghClientSecret: ghClientSecret,
};
