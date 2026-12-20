import {createContext, type ReactNode, useContext, useMemo} from 'react';

export interface PreviewModeContextValue {
  /** Strictly true only inside dev-only /preview/* routes. Never grants auth access. */
  isPreviewMode: boolean;
  /** Route prefix used for workspace links inside the current shell. */
  workspacePrefix: '/app' | '/preview';
}

const DEFAULT_PREVIEW_CONTEXT: PreviewModeContextValue = {
  isPreviewMode: false,
  workspacePrefix: '/app',
};

export const PreviewModeContext = createContext<PreviewModeContextValue>(DEFAULT_PREVIEW_CONTEXT);

interface PreviewModeProviderProps {
  children: ReactNode;
  isPreviewMode: boolean;
}

/**
 * Marks dev-only UI preview trees without creating fake JWT tokens,
 * fake login sessions, or fake authenticated users.
 */
export function PreviewModeProvider({children, isPreviewMode}: PreviewModeProviderProps) {
  const value = useMemo<PreviewModeContextValue>(
    () => ({
      isPreviewMode,
      workspacePrefix: isPreviewMode ? '/preview' : '/app',
    }),
    [isPreviewMode],
  );

  return <PreviewModeContext.Provider value={value}>{children}</PreviewModeContext.Provider>;
}

/**
 * Reads whether the current UI component is rendered inside dev-only preview mode.
 */
export function usePreviewMode(): PreviewModeContextValue {
  return useContext(PreviewModeContext);
}

/**
 * Maps a canonical /app/* path to /preview/* when rendered in preview mode.
 */
export function resolveWorkspacePath(path: string, isPreviewMode: boolean): string {
  if (!isPreviewMode) {
    return path;
  }
  if (path === '/app') {
    return '/preview';
  }
  if (path.startsWith('/app/')) {
    return `/preview/${path.slice('/app/'.length)}`;
  }
  return path;
}
