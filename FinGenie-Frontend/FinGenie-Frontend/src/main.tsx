// Import our process.env shim first to ensure it's available to all components
import "./process-env-shim";

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { GoogleOAuthProvider } from "@react-oauth/google";

// Use the Google Client ID directly to avoid environment variable issues
const clientId = "597044800108-2pr54mtpn63raddsd2n3s847g4vgmtbm.apps.googleusercontent.com";

createRoot(document.getElementById("root")!).render(
  <GoogleOAuthProvider clientId={clientId}>
    <App />
  </GoogleOAuthProvider>
);

