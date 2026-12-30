import type { ReactNode } from "react";

/** Keep the shared main landmark mounted so Next can reuse route state. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      {children}
    </main>
  );
}
