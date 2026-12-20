/// <reference types="vite/client" />

/**
 * Optional frontend environment variables for FastAPI backend integration.
 * The homepage and authentication UI render cleanly even when unset.
 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
