import { Suspense, type ReactNode } from "react";
import { CatalogueErrorBoundary } from "./CatalogueErrorBoundary";

/** Server-owned Suspense lets navigation stream the page before its data. */
export function CatalogueBoundary({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <CatalogueErrorBoundary label={label}>
      <Suspense
        fallback={
          <div role="status" className="text-ivory/60 px-6 py-16 text-center">
            Loading {label.toLowerCase()}...
          </div>
        }
      >
        {children}
      </Suspense>
    </CatalogueErrorBoundary>
  );
}
