"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Boot = { booted: boolean; markBooted: () => void };

const BootContext = createContext<Boot>({ booted: false, markBooted: () => {} });

/** `booted` flips to true when the boot screen hands over (or straight away when it's skipped). */
export const useBoot = () => useContext(BootContext);

export function Providers({ children }: { children: ReactNode }) {
  const [booted, setBooted] = useState(false);
  const markBooted = useCallback(() => setBooted(true), []);
  const boot = useMemo(() => ({ booted, markBooted }), [booted, markBooted]);
  return <BootContext value={boot}>{children}</BootContext>;
}
