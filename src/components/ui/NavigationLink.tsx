"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & {
  href: string;
};

/** Hidden menus must not prefetch the whole catalogue. Warm a chosen route. */
export function NavigationLink({
  href,
  onPointerEnter,
  onFocus,
  onTouchStart,
  ...props
}: Props) {
  const [warmedHref, setWarmedHref] = useState<string | null>(null);
  const warm = () => setWarmedHref(href);

  return (
    <Link
      {...props}
      href={href}
      prefetch={warmedHref === href}
      onPointerEnter={(event) => {
        warm();
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        warm();
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        warm();
        onTouchStart?.(event);
      }}
    />
  );
}
