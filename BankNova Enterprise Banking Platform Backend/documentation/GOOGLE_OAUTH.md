# Google OAuth 2.0 / Sign in with Google

BankNova supports **two** Google login flows. Use **Flow A** for a SPA frontend button.

## What you must do in Google Cloud Console

### 1. Create / select a project

1. Open [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project (e.g. `BankNova`) or select an existing one

### 2. Configure the OAuth consent screen

1. **APIs & Services → OAuth consent screen**
2. User type: **External** (for personal Gmail testing) or Internal (Workspace only)
3. App name: `BankNova`
4. Support email: your email
5. Add scopes: `email`, `profile`, `openid` (default for Google sign-in)
6. Add **Test users** (your Gmail) while the app is in Testing mode
7. Save

### 3. Create OAuth 2.0 credentials

1. **APIs & Services → Credentials → Create credentials → OAuth client ID**
2. Application type: **Web application**
3. Name: `BankNova Web`

**Authorized JavaScript origins** (for GIS button / Flow A):

```
http://localhost:5173
http://localhost:3000
http://localhost:8080
```

BankNova React app defaults to **http://localhost:5173** (`frontend/`).

(Add your real frontend origin later.)

**Authorized redirect URIs** (for Flow B — server redirect):

```
http://localhost:8081/login/oauth2/code/google
http://localhost:8080/login/oauth2/code/google
```

(`8081` = auth-service direct; `8080` = via API Gateway — prefer gateway in production.)

4. Click **Create**
5. Copy:
   - **Client ID** → `GOOGLE_CLIENT_ID`
   - **Client Secret** → `GOOGLE_CLIENT_SECRET`

### 4. Configure BankNova auth-service

**Preferred (auto-loaded):** edit `auth-service/.env` (dummy file is already there; `.env` is gitignored).

```env
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_OAUTH_ENABLED=false
OAUTH2_FRONTEND_REDIRECT=http://localhost:3000/oauth/callback
```

On startup, `DotEnvBootstrap` loads that file into system properties so `${GOOGLE_CLIENT_ID}` in `application.yml` resolves. Real OS env vars still win if set.

Template without secrets: `auth-service/.env.example`.

Or set env vars manually (PowerShell):

```powershell
$env:GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET="your-client-secret"
# Optional — enable browser redirect flow (Flow B)
$env:GOOGLE_OAUTH_ENABLED="true"
$env:OAUTH2_FRONTEND_REDIRECT="http://localhost:3000/oauth/callback"

mvn -pl auth-service spring-boot:run
```

| Property | Required for | Purpose |
|----------|--------------|---------|
| `GOOGLE_CLIENT_ID` | Flow A + B | Verify Google ID tokens / OAuth client |
| `GOOGLE_CLIENT_SECRET` | Flow B only | Authorization-code exchange |
| `GOOGLE_OAUTH_ENABLED=true` | Flow B only | Enables `/oauth2/authorization/google` |
| `OAUTH2_FRONTEND_REDIRECT` | Flow B | Where to send JWTs after Google redirect |

---

## Flow A — Recommended for frontend “Sign in with Google” button

1. Frontend loads [Google Identity Services](https://developers.google.com/identity/gsi/web)
2. User clicks Google button → GIS returns an **ID token** (`credential`)
3. Frontend calls BankNova:

```http
POST http://localhost:8080/api/v1/auth/google
Content-Type: application/json

{ "idToken": "<credential from Google>" }
```

4. Response (same as password login):

```json
{
  "success": true,
  "message": "Google Sign-In successful",
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "tokenType": "Bearer",
    "expiresIn": 900
  }
}
```

5. Store tokens and call APIs with `Authorization: Bearer <accessToken>`

### Minimal frontend sketch (React)

```tsx
// Load https://accounts.google.com/gsi/client in index.html

window.google.accounts.id.initialize({
  client_id: "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
  callback: async (response) => {
    const res = await fetch("http://localhost:8080/api/v1/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: response.credential }),
    });
    const body = await res.json();
    localStorage.setItem("accessToken", body.data.accessToken);
    localStorage.setItem("refreshToken", body.data.refreshToken);
  },
});

window.google.accounts.id.renderButton(
  document.getElementById("googleBtn"),
  { theme: "outline", size: "large", text: "signin_with" }
);
```

Use the **same** Client ID in the frontend GIS config and in `GOOGLE_CLIENT_ID` on the server.

---

## Flow B — OAuth 2.0 authorization-code redirect

1. Set `GOOGLE_OAUTH_ENABLED=true` + client id/secret
2. Frontend button:

```ts
window.location.href = "http://localhost:8080/oauth2/authorization/google";
```

3. User signs in at Google → callback to auth-service → redirect to:

`http://localhost:3000/oauth/callback?accessToken=...&refreshToken=...&tokenType=Bearer&expiresIn=900`

4. Frontend callback page reads query params and stores tokens

---

## Behaviour notes

- New Google users are created as `CUSTOMER` with `provider=GOOGLE`
- If email already exists (password registration), Google is **linked** via `google_sub`
- Pure Google accounts should use Google Sign-In (password login returns a clear error)
- JWT issued is the same BankNova JWT used everywhere else

## Swagger

`POST /api/v1/auth/google` appears in unified Swagger at http://localhost:8080/swagger-ui.html  
(You still need a real Google ID token from the GIS button to try it.)
