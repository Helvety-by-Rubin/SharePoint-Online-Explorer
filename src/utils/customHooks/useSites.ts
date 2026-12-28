import * as React from "react";
import { ApplicationCustomizerContext } from "@microsoft/sp-application-base";
import { SiteService } from "../../services/SiteService";
import { ISite } from "../../types/Site";
import { logError, extractErrorMessage } from "../errorUtils";
import { navigateToSite as navigateToSiteUtil } from "../navigationUtils";
import { isValidSite, isNonEmptyString } from "../validationUtils";
import { AppError } from "../errors";
import { ERROR_MESSAGES } from "../constants";

const LOG_SOURCE = "useSites";

/**
 * Return type for useSites hook
 */
interface IUseSitesReturn {
  /** Array of sites */
  sites: ISite[];
  /** Total number of sites found by the search */
  totalSites: number;
  /** Currently selected site */
  selectedSite: ISite | undefined;
  /** Loading state */
  isLoading: boolean;
  /** Error message if any */
  error: string | undefined;
  /** Function to refresh sites */
  refresh: () => void;
  /** Function to select a site */
  selectSite: (site: ISite) => void;
  /** Function to navigate to a site */
  navigateToSite: (url: string, openInNewTab?: boolean) => void;
}

/**
 * Custom hook for managing site fetching and selection
 *
 * This hook encapsulates all site-related logic including:
 * - Fetching sites from the API
 * - Managing loading and error states
 * - Selecting the current site
 * - Refreshing sites
 *
 * @param context - SharePoint application customizer context
 * @returns Object containing sites, selectedSite, loading state, error, and handlers
 *
 * @example
 * ```typescript
 * const { sites, selectedSite, isLoading, error, refresh, selectSite } = useSites(context);
 * ```
 */
export function useSites(
  context: ApplicationCustomizerContext
): IUseSitesReturn {
  const [sites, setSites] = React.useState<ISite[]>([]);
  const [totalSites, setTotalSites] = React.useState<number>(0);
  const [selectedSite, setSelectedSite] = React.useState<ISite | undefined>();
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | undefined>();
  const siteServiceRef = React.useRef<SiteService | null>(null);

  // Store context in ref to avoid dependency on context object (which may change reference)
  const contextRef = React.useRef<ApplicationCustomizerContext>(context);
  React.useEffect((): void => {
    contextRef.current = context;
  }, [context]);

  // Initialize site service
  // Use contextRef to track context changes and reinitialize service if needed
  React.useEffect((): void => {
    try {
      siteServiceRef.current = new SiteService(contextRef.current);
    } catch (err: unknown) {
      logError(
        LOG_SOURCE,
        err,
        "Error initializing SiteService - sites will not be available"
      );
      // Set error state so UI can handle gracefully
      setError(ERROR_MESSAGES.FETCH_SITES_FAILED);
      setIsLoading(false);
    }
  }, [context]); // Keep context dependency to reinitialize if context changes

  // Fetch sites function - reusable for both initial load and refresh
  // Use contextRef to avoid dependency on context object
  const fetchSites = React.useCallback(
    async (forceRefresh: boolean = false): Promise<void> => {
      if (!siteServiceRef.current) {
        return;
      }

      setIsLoading(true);
      setError(undefined);

      try {
        const result = await siteServiceRef.current.getSites(forceRefresh);

        const currentWebUrl: string =
          contextRef.current.pageContext.web.absoluteUrl.toLowerCase();
        const currentSite: ISite | undefined = result.sites.find(
          (site: ISite): boolean => site.url.toLowerCase() === currentWebUrl
        );

        setSites(result.sites);
        setTotalSites(result.totalRows);
        // Keep previous selection if current site not found
        setSelectedSite(
          (prevSelected: ISite | undefined): ISite | undefined =>
            currentSite ?? prevSelected
        );
      } catch (err: unknown) {
        const cause: string =
          err instanceof AppError && err.originalError
            ? ` (${extractErrorMessage(err.originalError)})`
            : "";
        logError(LOG_SOURCE, err, `Error fetching sites from API${cause}`);
        setError(
          err instanceof AppError
            ? err.message
            : ERROR_MESSAGES.FETCH_SITES_FAILED
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Fetch sites on mount - delay significantly to ensure page is fully loaded and not blocking
  React.useEffect((): (() => void) => {
    // Delay API call significantly to prevent blocking page load
    // Wait for page to be fully interactive before making API calls
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const startFetch = (): void => {
      timeoutId = setTimeout((): void => {
        // eslint-disable-next-line no-void -- fetchSites handles its own errors
        void fetchSites();
      }, 100); // Delay to ensure page is fully loaded and interactive
    };

    // Wait for document to be ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startFetch, { once: true });
    } else {
      startFetch();
    }

    // Cleanup timeout if component unmounts
    return (): void => {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    };
  }, [fetchSites]);

  // Refresh function that bypasses the cached sites
  const refresh = React.useCallback((): void => {
    // eslint-disable-next-line no-void -- fetchSites handles its own errors
    void fetchSites(true);
  }, [fetchSites]);

  // Select site function - optimized to avoid unnecessary updates
  const selectSite = React.useCallback((site: ISite): void => {
    // Validate site parameter using validation utility
    if (!isValidSite(site)) {
      logError(
        LOG_SOURCE,
        new Error("Invalid site provided to selectSite"),
        `Site: ${JSON.stringify(site)}`
      );
      return;
    }

    setSelectedSite((prevSelected: ISite | undefined): ISite | undefined => {
      // Only update if selection actually changed
      return prevSelected?.id === site.id ? prevSelected : site;
    });
  }, []);

  // Navigate to site function
  const navigateToSite = React.useCallback(
    (url: string, openInNewTab?: boolean): void => {
      // Validate URL parameter using validation utility
      if (!isNonEmptyString(url)) {
        logError(
          LOG_SOURCE,
          new Error("Invalid URL provided to navigateToSite"),
          `URL: ${String(url)}`
        );
        return;
      }

      navigateToSiteUtil(url, openInNewTab);
    },
    []
  );

  return {
    sites,
    totalSites,
    selectedSite,
    isLoading,
    error,
    refresh,
    selectSite,
    navigateToSite,
  };
}
