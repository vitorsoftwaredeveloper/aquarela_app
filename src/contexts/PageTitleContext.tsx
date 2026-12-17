"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";

interface PageTitleValue {
  title: string;
  subtitle?: string;
  hideTopbar?: boolean;
  wide?: boolean;
  fixedHeight?: boolean;
}

interface PageTitleStore extends PageTitleValue {
  patchPageTitle: (patch: Partial<PageTitleValue>) => void;
}

const PageTitleContext = createContext<PageTitleStore | null>(null);

export function PageTitleProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [renderedPathname, setRenderedPathname] = useState(pathname);
  const [value, setValue] = useState<PageTitleValue>({ title: "" });

  if (pathname !== renderedPathname) {
    setRenderedPathname(pathname);
    setValue({ title: "" });
  }

  const patchPageTitle = useCallback(
    (patch: Partial<PageTitleValue>) =>
      setValue((prev) => ({ ...prev, ...patch })),
    [],
  );

  const store = useMemo<PageTitleStore>(
    () => ({ ...value, patchPageTitle }),
    [value, patchPageTitle],
  );

  return (
    <PageTitleContext.Provider value={store}>
      {children}
    </PageTitleContext.Provider>
  );
}

export function usePageTitleValue(): PageTitleValue {
  return useContext(PageTitleContext) ?? { title: "" };
}

export function usePageTitle(title: string, subtitle?: string) {
  const patchPageTitle = useContext(PageTitleContext)?.patchPageTitle;

  useEffect(() => {
    patchPageTitle?.({ title, subtitle });
  }, [patchPageTitle, title, subtitle]);
}

function useOpcaoDaPagina(
  opcao: "hideTopbar" | "wide" | "fixedHeight",
  enabled = true,
) {
  const patchPageTitle = useContext(PageTitleContext)?.patchPageTitle;

  useEffect(() => {
    patchPageTitle?.({ [opcao]: enabled });
    return () => patchPageTitle?.({ [opcao]: false });
  }, [patchPageTitle, opcao, enabled]);
}

export const useHideTopbar = (enabled?: boolean) =>
  useOpcaoDaPagina("hideTopbar", enabled);

export const useWideContent = () => useOpcaoDaPagina("wide");

export const useFixedHeightContent = () => useOpcaoDaPagina("fixedHeight");

export function useTelaInterna() {
  useHideTopbar();
  useWideContent();
}
