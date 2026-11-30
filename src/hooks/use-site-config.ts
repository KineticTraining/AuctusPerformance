import { QueryClientContext, useQuery } from "@tanstack/react-query";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  buildEffectiveExercises,
  EMPTY_SITE_ADMIN_CONFIG,
  getMergedFilterOptions,
  loadLocalSiteConfig,
  mergeSiteConfig,
  SITE_CONFIG_EVENT,
  type SiteAdminConfig,
} from "@/lib/site-config";
import { siteConfigQuery, type SiteConfigPayload } from "@/lib/site-config.functions";
import { TRAINING_EXERCISES } from "@/lib/training";
import { resolveUiLabel, type UiLabelKey } from "@/lib/ui-labels";

export function useSiteConfig() {
  const query = useQuery(siteConfigQuery());
  const [localConfig, setLocalConfig] = useState<SiteAdminConfig | null>(null);

  useEffect(() => {
    setLocalConfig(loadLocalSiteConfig());
    const sync = () => setLocalConfig(loadLocalSiteConfig());
    window.addEventListener(SITE_CONFIG_EVENT, sync);
    return () => window.removeEventListener(SITE_CONFIG_EVENT, sync);
  }, []);

  const config = useMemo(
    () => mergeSiteConfig(query.data?.config, localConfig) ?? EMPTY_SITE_ADMIN_CONFIG,
    [query.data?.config, localConfig],
  );

  const exercises = useMemo(() => buildEffectiveExercises(TRAINING_EXERCISES, config), [config]);

  const filterOptions = useMemo(() => getMergedFilterOptions(config), [config]);

  const label = useCallback(
    (key: UiLabelKey) => resolveUiLabel(config.uiLabels, key),
    [config.uiLabels],
  );

  return {
    config,
    storageBackend: query.data?.storageBackend ?? "local",
    isLoading: query.isLoading,
    exercises,
    filterOptions,
    labels: config.uiLabels,
    label,
  };
}

/**
 * Safe lightweight hook for header/navigation/shared tabs that may also render
 * inside unit tests without a QueryClientProvider wrapper.
 */
export function useUiLabels(explicitOverrides?: Record<string, string>) {
  const queryClient = useContext(QueryClientContext);
  const [localConfig, setLocalConfig] = useState<SiteAdminConfig | null>(null);
  const [cachedServerConfig, setCachedServerConfig] = useState<SiteAdminConfig | undefined>(
    () => queryClient?.getQueryData<SiteConfigPayload>(["site-admin-config"])?.config,
  );

  useEffect(() => {
    setLocalConfig(loadLocalSiteConfig());
    const syncLocal = () => setLocalConfig(loadLocalSiteConfig());
    window.addEventListener(SITE_CONFIG_EVENT, syncLocal);

    let unsubscribeQuery: (() => void) | undefined;
    if (queryClient) {
      const readCached = () =>
        queryClient.getQueryData<SiteConfigPayload>(["site-admin-config"])?.config;
      const initialCached = readCached();
      setCachedServerConfig((prev) => (prev === initialCached ? prev : initialCached));
      unsubscribeQuery = queryClient.getQueryCache().subscribe((event) => {
        if (event?.query?.queryKey?.[0] !== "site-admin-config") return;
        if (event.type !== "updated") return;
        queueMicrotask(() => {
          const next = readCached();
          setCachedServerConfig((prev) => (prev === next ? prev : next));
        });
      });
    }

    return () => {
      window.removeEventListener(SITE_CONFIG_EVENT, syncLocal);
      unsubscribeQuery?.();
    };
  }, [queryClient]);

  const mergedConfig = useMemo(
    () => mergeSiteConfig(cachedServerConfig, localConfig),
    [cachedServerConfig, localConfig],
  );

  const overrides = explicitOverrides ?? mergedConfig.uiLabels;

  const label = useCallback((key: UiLabelKey) => resolveUiLabel(overrides, key), [overrides]);

  return { labels: overrides, label };
}
