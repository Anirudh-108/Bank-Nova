// This file creates a bridge between Vite's import.meta.env and process.env
// so that code using process.env variables will still work

// Define a simplified process type for our needs
declare global {
  interface Window {
    process: {
      env: {
        [key: string]: string | undefined;
      };
    };
  }
}

// Create a process.env object if it doesn't exist
if (typeof window !== 'undefined') {
  if (!window.process) {
    // @ts-ignore - Ignoring type errors for simplicity
    window.process = { env: {} };
  }
}

// Map import.meta.env.VITE_REACT_APP_* to process.env.REACT_APP_*
if (import.meta.env.VITE_REACT_APP_API_BASE_URL) {
  window.process.env.REACT_APP_API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL;
}

// Map Google Client ID
if (import.meta.env.VITE_GOOGLE_CLIENT_ID) {
  window.process.env.GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
} else {
  // Fallback to the value from .env if available
  const googleClientId = '597044800108-2pr54mtpn63raddsd2n3s847g4vgmtbm.apps.googleusercontent.com';
  window.process.env.GOOGLE_CLIENT_ID = googleClientId;
}

// Add more environment variables as needed following the same pattern
// if (import.meta.env.VITE_REACT_APP_OTHER_VAR) {
//   window.process.env.REACT_APP_OTHER_VAR = import.meta.env.VITE_REACT_APP_OTHER_VAR;
// }

export {};