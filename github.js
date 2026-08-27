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

app.post("/authenticate", (req, res) => {
  const { redirect_uri, code } = req.body;

  const data = new FormData();
  data.append("client_id",     secrets.ghClientId);
  data.append("client_secret", secrets.ghClientSecret);
  data.append("code",          code);
  data.append("redirect_uri",  redirect_uri);

  // Request to exchange code for an access token
  fetch(`https://github.com/login/oauth/access_token`, {
    method:  "POST",
    body:    data,
    headers: { "Accept": "application/json" },
  })
  .then(response => {
    return response.json()
  })
  .then(response => {
    let params = new URLSearchParams(response);
    let respData = {
      at: params.get("access_token"),
      rt: params.get("refresh_token")
    }

    return res.status(200).json(respData);
  });
});

const PORT = process.env.SERVER_PORT || 5000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
