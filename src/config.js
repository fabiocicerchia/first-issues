// The OAuth client id is public — it is in the authorize URL every user's
// browser is sent to — so it is a normal build-time value. Vite only exposes
// variables prefixed VITE_ to client code.
//
// There is deliberately no client secret here. It belongs to github.js alone
// (see secrets.cjs); anything under src/ ends up in the browser bundle.
export const githubClientId = import.meta.env.VITE_GITHUB_CLIENT_ID || "";
