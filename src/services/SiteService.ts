// External dependencies
import { Text } from "@microsoft/sp-core-library";
import { SPHttpClient, SPHttpClientResponse } from "@microsoft/sp-http";
import { ApplicationCustomizerContext } from "@microsoft/sp-application-base";

// Types
import { ISite, ISiteSearchResultRow, ISitesResult } from "../types/Site";

// Utils
import { logError, logInfo, logWarning } from "../utils/errorUtils";
import { AppError } from "../utils/errors";
import { withTimeout } from "../utils/errorRetryUtils";
import {
  isPlainObject,
  isValidSitesArray,
  createSiteId,
} from "../utils/validationUtils";
import { generateStorageKey, normalizeUserId } from "../utils/serviceUtils";
import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
} from "../utils/storageUtils";
import { validateAndNormalizeUrl } from "../utils/urlUtils";
import { normalizeAndFilterNavigableSites } from "../utils/siteFilteringUtils";

// Constants
import {
  CACHE_CONFIG,
  STORAGE_KEYS,
  API_ENDPOINTS,
  SEARCH_QUERY_PARAMS,
  DEFAULT_SITE_TITLE,
  ERROR_MESSAGES,
} from "../utils/constants";

const LOG_SOURCE = "SiteService";

interface ISearchRequest {
  Querytext: string;
  SelectProperties: readonly string[];
  RowLimit: number;
  TrimDuplicates: boolean;
}

interface ISearchApiResponse {
  PrimaryQueryResult?: {
    RelevantResults?: {
      TotalRows?: number;
      Table?: {
        Rows?: readonly ISiteSearchResultRow[];
      };
    };
  };
}

interface IStoredSitesRecord {
  updatedAt: number;
  data: ISitesResult;
}

/**
 * Service for fetching SharePoint sites using SharePoint Search API
 *
 * Fetches the sites the current user has access to with a single SharePoint Search API
 * request capped at 500 rows. Results are kept in sessionStorage for 5 minutes, so page
 * loads in the same tab don't repeat the search.
 *
 * @example
 * ```typescript
 * const siteService = new SiteService(context);
 * const { sites, totalRows } = await siteService.getSites();
 *
 * // Skip the cached sites
 * await siteService.getSites(true);
 * ```
 */
export class SiteService {
  private context: ApplicationCustomizerContext;
  private storageKey: string | undefined;

  /**
   * Creates a new instance of SiteService
   * @param context - The SharePoint application customizer context
   */
  constructor(context: ApplicationCustomizerContext) {
    this.context = context;
    this.storageKey = generateStorageKey(
      STORAGE_KEYS.SITES_PREFIX,
      normalizeUserId(context.pageContext.user.loginName, LOG_SOURCE)
    );
  }

  /**
   * Get up to 500 sites the current user has access to
   *
   * @param forceRefresh - Skip the cached sites and always query SharePoint
   * @returns The sites and the total number of sites the search found
   * @throws AppError with a user-friendly message if the request fails
   */
  public async getSites(forceRefresh: boolean = false): Promise<ISitesResult> {
    const cached = forceRefresh ? undefined : this.getCachedSites();
    if (cached) {
      return cached;
    }

    if (this.storageKey) removeStorageItem(this.storageKey, "sessionStorage");
    const result: ISitesResult = await withTimeout(
      this.getSitesFromSearch(),
      ERROR_MESSAGES.FETCH_SITES_NETWORK
    );
    const record: IStoredSitesRecord = { updatedAt: Date.now(), data: result };
    if (this.storageKey)
      setStorageItem(this.storageKey, record, "sessionStorage");
    return result;
  }

  /**
   * Reads the cached sites, or undefined if they are missing, expired, or invalid
   */
  private getCachedSites(): ISitesResult | undefined {
    if (!this.storageKey) return undefined;
    const stored = getStorageItem<unknown>(this.storageKey, "sessionStorage");
    if (!isPlainObject(stored) || !isPlainObject(stored.data)) {
      return undefined;
    }

    const { sites, totalRows } = stored.data;
    const age = Date.now() - Number(stored.updatedAt);
    if (
      !(age >= 0 && age < CACHE_CONFIG.DURATION_MS) ||
      typeof totalRows !== "number" ||
      !isValidSitesArray(sites)
    ) {
      return undefined;
    }

    return { sites: normalizeAndFilterNavigableSites(sites), totalRows };
  }

  /**
   * Creates the error for a failed response, with a user-friendly message
   */
  private createResponseError(response: SPHttpClientResponse): AppError {
    const cause: string = `HTTP ${response.status}`;

    if (response.status === 401 || response.status === 403) {
      return new AppError(ERROR_MESSAGES.FETCH_SITES_PERMISSIONS, cause);
    }

    if (response.status === 429 || response.status === 503) {
      const retryAfter: number = Number(response.headers.get("Retry-After"));
      return new AppError(
        retryAfter > 0
          ? Text.format(ERROR_MESSAGES.FETCH_SITES_BUSY_RETRY_AFTER, retryAfter)
          : ERROR_MESSAGES.FETCH_SITES_BUSY,
        cause
      );
    }

    return new AppError(ERROR_MESSAGES.FETCH_SITES_FAILED, cause);
  }

  /**
   * Filters search result rows to only include valid rows with required structure
   *
   * @param rows - Raw search result rows from SharePoint Search API
   * @returns Array of valid search result rows
   */
  private filterValidSearchResults(
    rows: readonly ISiteSearchResultRow[]
  ): ISiteSearchResultRow[] {
    return rows.filter((row: ISiteSearchResultRow): boolean => {
      return this.isValidSearchResult(row);
    });
  }

  /**
   * Maps search result rows to ISite objects
   *
   * @param validRows - Validated search result rows
   * @returns Array of ISite objects
   */
  private mapSearchResultsToSites(
    validRows: readonly ISiteSearchResultRow[]
  ): ISite[] {
    return validRows.map((row: ISiteSearchResultRow): ISite =>
      this.mapSearchResultToSite(row)
    );
  }

  /**
   * Filters sites to only include those with valid URL and ID
   *
   * @param sites - Sites to validate
   * @returns Array of fully valid sites
   */
  private filterValidSites(sites: readonly ISite[]): ISite[] {
    const filteredSites = normalizeAndFilterNavigableSites(sites);
    if (filteredSites.length < sites.length) {
      logWarning(
        LOG_SOURCE,
        "One or more sites were removed by URL/id trust boundary filtering",
        `from ${sites.length} input sites to ${filteredSites.length} trusted sites`
      );
    }
    return filteredSites;
  }

  /**
   * Logs processing summary statistics for debugging and monitoring
   *
   * @param rawCount - Original count of rows from API
   * @param finalCount - Final count of valid sites after processing
   */
  private logProcessingSummary(rawCount: number, finalCount: number): void {
    // Alert if all sites were filtered (indicates potential API or validation issue)
    if (finalCount === 0 && rawCount > 0) {
      const warningDetails: string = `All ${rawCount} sites from API were filtered out. Check validation logic.`;
      logError(
        LOG_SOURCE,
        new Error(warningDetails),
        "getSitesFromSearch - all sites filtered out"
      );
    } else if (finalCount < rawCount) {
      // Log when some sites were filtered (normal if API returns invalid data)
      const filteredCount: number = rawCount - finalCount;
      logWarning(
        LOG_SOURCE,
        `${filteredCount} sites were filtered out during processing`,
        `from ${rawCount} total to ${finalCount} valid`
      );
    }
  }

  /**
   * Processes and validates search results through multiple stages
   *
   * Implements a three-stage validation and transformation pipeline:
   * 1. Filters rows by isValidSearchResult (validates required properties exist)
   * 2. Maps valid rows to ISite format using mapSearchResultToSite
   * 3. Final validation filter for sites with valid URL and ID
   *
   * Logs progress at each stage and provides summary statistics for debugging.
   *
   * @param rows - Raw search result rows from SharePoint Search API
   * @returns Validated and mapped sites array, ready for use in the application
   *
   * @example
   * ```typescript
   * const rows = data.PrimaryQueryResult?.RelevantResults?.Table?.Rows || [];
   * const sites = this.processSearchResults(rows);
   * // Returns: ISite[] with validated sites
   * ```
   */
  private processSearchResults(rows: readonly ISiteSearchResultRow[]): ISite[] {
    const rawSiteCount: number = rows.length;

    // Stage 1: Filter by isValidSearchResult
    // This stage validates that each row has the required structure (Cells array with Path and Title)
    // We filter early to avoid processing invalid rows in subsequent stages
    const validSearchResults: ISiteSearchResultRow[] =
      this.filterValidSearchResults(rows);
    logInfo(
      LOG_SOURCE,
      `${validSearchResults.length} sites passed isValidSearchResult validation`,
      `out of ${rawSiteCount} total`
    );

    // Stage 2: Map to ISite format
    // Transform valid search result rows into ISite objects by extracting values from Cells array
    // Each row's Cells array contains key-value pairs (e.g., {Key: 'Path', Value: 'https://...'})
    const mappedSites: ISite[] =
      this.mapSearchResultsToSites(validSearchResults);
    logInfo(
      LOG_SOURCE,
      `${mappedSites.length} sites mapped to ISite format`,
      ""
    );

    // Stage 3: Final filter for sites with valid url and id
    // Even after mapping, we need to ensure the resulting ISite objects have required properties
    // This catches cases where mapping might have produced incomplete objects (e.g., empty URLs)
    const finalSites: ISite[] = this.filterValidSites(mappedSites);
    logInfo(
      LOG_SOURCE,
      `${finalSites.length} sites passed final validation`,
      `out of ${mappedSites.length} mapped sites`
    );

    // Log summary for debugging and monitoring
    this.logProcessingSummary(rawSiteCount, finalSites.length);

    return finalSites;
  }

  /**
   * Builds request payload for SharePoint Search API
   */
  private createSearchRequestPayload(queryText: string): {
    request: ISearchRequest;
  } {
    return {
      request: {
        Querytext: queryText,
        SelectProperties: SEARCH_QUERY_PARAMS.SELECT_PROPERTIES,
        RowLimit: SEARCH_QUERY_PARAMS.ROW_LIMIT,
        TrimDuplicates: SEARCH_QUERY_PARAMS.TRIM_DUPLICATES,
      },
    };
  }

  /**
   * Type guard for SharePoint Search API response structure
   */
  private isSearchApiResponse(obj: unknown): obj is ISearchApiResponse {
    if (!obj || typeof obj !== "object") {
      return false;
    }

    const response = obj as Record<string, unknown>;
    if (
      !("PrimaryQueryResult" in response) ||
      typeof response.PrimaryQueryResult !== "object" ||
      response.PrimaryQueryResult === null
    ) {
      return false;
    }

    const primaryResult = response.PrimaryQueryResult as Record<
      string,
      unknown
    >;
    if (
      !("RelevantResults" in primaryResult) ||
      typeof primaryResult.RelevantResults !== "object" ||
      primaryResult.RelevantResults === null
    ) {
      return false;
    }

    const relevantResults = primaryResult.RelevantResults as Record<
      string,
      unknown
    >;
    if (
      !("Table" in relevantResults) ||
      typeof relevantResults.Table !== "object" ||
      relevantResults.Table === null
    ) {
      return false;
    }

    const table = relevantResults.Table as Record<string, unknown>;
    return "Rows" in table && Array.isArray(table.Rows);
  }

  /**
   * Executes a Search API request and validates response structure
   */
  private async executeSearchRequest(
    searchUrl: string,
    requestBody: { request: ISearchRequest }
  ): Promise<ISearchApiResponse> {
    let response: SPHttpClientResponse;
    try {
      response = await this.context.spHttpClient.post(
        searchUrl,
        SPHttpClient.configurations.v1,
        {
          headers: {
            Accept: "application/json;odata.metadata=none",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );
    } catch {
      throw new AppError(ERROR_MESSAGES.FETCH_SITES_NETWORK);
    }

    if (!response.ok) {
      throw this.createResponseError(response);
    }

    const responseData = await response.json();
    // OData metadata=none format returns direct response (no 'd' wrapper)
    // Fallback to 'd' property for compatibility with verbose format if needed
    const data: unknown = (responseData as { d?: unknown }).d || responseData;

    if (!this.isSearchApiResponse(data)) {
      throw new AppError(
        ERROR_MESSAGES.FETCH_SITES_FAILED,
        "Invalid SharePoint Search API response structure. Expected PrimaryQueryResult.RelevantResults.Table.Rows."
      );
    }

    return data;
  }

  /**
   * Fetch sites using SharePoint Search API
   *
   * Uses the SharePoint Search API /_api/search/postquery endpoint to retrieve
   * up to SEARCH_QUERY_PARAMS.ROW_LIMIT sites the current user has access to.
   * Search API returns results in a table format with cells containing key-value pairs.
   *
   * @returns The sites and the total number of sites the search found
   * @throws {AppError} If the request fails or the response has an invalid structure
   */
  private async getSitesFromSearch(): Promise<ISitesResult> {
    // Build Search API URL
    const searchUrl: string = `${this.context.pageContext.web.absoluteUrl}${API_ENDPOINTS.SEARCH_POSTQUERY}`;
    const requestBody = this.createSearchRequestPayload(
      SEARCH_QUERY_PARAMS.QUERY_TEXT
    );
    const data: ISearchApiResponse = await this.executeSearchRequest(
      searchUrl,
      requestBody
    );
    const relevantResults = data.PrimaryQueryResult?.RelevantResults;
    const rows: readonly ISiteSearchResultRow[] =
      relevantResults?.Table?.Rows || [];
    const totalRows: number | undefined = relevantResults?.TotalRows;

    logInfo(
      LOG_SOURCE,
      `SharePoint Search API returned ${rows.length} raw rows`,
      totalRows !== undefined
        ? `reported total rows: ${totalRows}, fetch cap: ${SEARCH_QUERY_PARAMS.ROW_LIMIT}`
        : `reported total rows: unavailable, fetch cap: ${SEARCH_QUERY_PARAMS.ROW_LIMIT}`
    );

    if (
      typeof totalRows === "number" &&
      totalRows > SEARCH_QUERY_PARAMS.ROW_LIMIT
    ) {
      logWarning(
        LOG_SOURCE,
        `Search returned more than ${SEARCH_QUERY_PARAMS.ROW_LIMIT} total rows (${totalRows}). Only the first ${SEARCH_QUERY_PARAMS.ROW_LIMIT} rows are fetched.`,
        "getSitesFromSearch - capped result set"
      );
    }

    return {
      sites: this.processSearchResults(rows),
      totalRows: totalRows ?? rows.length,
    };
  }

  /**
   * Validates if a Search API result row has required properties
   *
   * Helper method to validate Search API result rows before mapping.
   *
   * @param row - The Search API result row to validate
   * @returns true if the row is valid, false otherwise
   */
  private isValidSearchResult(row: ISiteSearchResultRow): boolean {
    // Validate that row has Cells array
    if (!row.Cells || !Array.isArray(row.Cells) || row.Cells.length === 0) {
      return false;
    }

    // Check for required properties: Path (URL) and Title
    const hasPath: boolean = row.Cells.some(
      (cell) =>
        cell.Key === "Path" &&
        typeof cell.Value === "string" &&
        cell.Value.length > 0
    );
    const hasTitle: boolean = row.Cells.some(
      (cell) => cell.Key === "Title" && typeof cell.Value === "string"
    );

    return hasPath && hasTitle;
  }

  /**
   * Maps a Search API result row to an ISite object
   *
   * Extracts site information from a SharePoint Search API response row.
   * This is a helper method to keep getSitesFromSearch focused.
   *
   * @param row - The Search API result row to map
   * @returns An ISite object with extracted data
   */
  private mapSearchResultToSite(row: ISiteSearchResultRow): ISite {
    // Helper function to get cell value by key
    const getCellValue = (key: string): string => {
      const cell = row.Cells.find((c) => c.Key === key);
      return cell?.Value || "";
    };

    // Extract values from cells
    const path: string = getCellValue("Path");
    const title: string = getCellValue("Title") || DEFAULT_SITE_TITLE;
    const description: string = getCellValue("Description");
    const siteId: string = getCellValue("SiteId");
    const normalizedSiteUrlResult = validateAndNormalizeUrl(path);

    return {
      id: createSiteId(siteId),
      title,
      url: normalizedSiteUrlResult.normalizedUrl,
      description: description || undefined,
    };
  }
}
