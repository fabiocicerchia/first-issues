const express    = require("express"),
      cors       = require("cors"),
      bodyParser = require("body-parser"),
      FormData   = require("form-data"),
      fetch      = require("node-fetch")
;
const app = express();

const secrets = require("./src/secrets.js");

app.use(bodyParser.json());
app.use(bodyParser.json({ type: "text/*" }));
app.use(bodyParser.urlencoded({ extended: false }));

// This endpoint holds the OAuth client secret and will exchange any code it is
// given for an access token, so it must not answer to arbitrary origins. Set
// CORS_ORIGINS to a comma-separated list to override; the default is the app's
// own GitHub Pages host plus the local dev server.
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS ||
  "https://fabiocicerchia.github.io,http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

var corsOptions = {
  origin: function (origin, callback) {
    // A missing Origin is a non-browser client (curl, a server) — CORS has
    // nothing to say about those, so let them through unlabelled.
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  }
}
app.use(cors(corsOptions))

// GitHub answers the token exchange with 200 and an `error` field rather than
// an HTTP error status, so the body has to be inspected either way.
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const EXCHANGE_TIMEOUT_MS = Number(process.env.EXCHANGE_TIMEOUT_MS || 10000);

app.post("/authenticate", async (req, res) => {
  const { redirect_uri, code } = req.body || {};

  if (typeof code !== "string" || code === "") {
    return res.status(400).json({ error: "missing_code" });
  }

  const data = new FormData();
  data.append("client_id",     secrets.ghClientId);
  data.append("client_secret", secrets.ghClientSecret);
  data.append("code",          code);
  if (typeof redirect_uri === "string" && redirect_uri !== "") {
    data.append("redirect_uri", redirect_uri);
  }

  // Without a timeout a hung connection to GitHub pins a request forever.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), EXCHANGE_TIMEOUT_MS);

  try {
    // Request to exchange code for an access token
    const response = await fetch(GITHUB_TOKEN_URL, {
      method:  "POST",
      body:    data,
      headers: { "Accept": "application/json" },
      signal:  abort.signal,
    });
    const body = await response.json();

    // Never echo GitHub's error text back: it can quote the code and the
    // client_id. The caller only needs to know the exchange failed.
    if (!response.ok || body.error) {
      return res.status(502).json({ error: "exchange_failed" });
    }

    const params = new URLSearchParams(body);

    return res.status(200).json({
      at: params.get("access_token"),
      rt: params.get("refresh_token"),
    });
  } catch (err) {
    // Previously this promise had no rejection handler at all, so a network
    // blip took the whole process down with an unhandled rejection.
    console.error("token exchange failed:", err.name);

    return res.status(502).json({ error: "exchange_failed" });
  } finally {
    clearTimeout(timer);
  }
});

const PORT = process.env.SERVER_PORT || 5000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
