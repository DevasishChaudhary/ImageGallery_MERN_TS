// a .d.ts file holds only types, no code that runs

// loads Vite's own types (for import.meta.env, and for importing .css files)
/// <reference types="vite/client" />

// the names we use from the frontend .env file.
// Vite only shows variables that start with VITE_ to the browser, so never put secrets there
interface ImportMetaEnv {
  readonly VITE_API_URL: string;      // the backend's API address, used by axios
  readonly VITE_SERVER_URL: string;   // the backend's address, used to show uploaded pictures
}
