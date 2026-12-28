/**
 * Branded type for Site ID to prevent mixing with other strings
 */
export type SiteId = string & { readonly __brand: "SiteId" };

/**
 * SharePoint site information
 */
export interface ISite {
  /** Site ID */
  id: SiteId;
  /** Site title/name */
  title: string;
  /** Site URL */
  url: string;
  /** Site description */
  description?: string;
}

/**
 * Sites returned by the search and how many the search found in total
 */
export interface ISitesResult {
  sites: ISite[];
  totalRows: number;
}

/**
 * SharePoint search result cell
 */
interface ISearchResultCell {
  Key: string;
  Value: string;
}

/**
 * SharePoint search result row
 *
 * This interface represents a single row from the SharePoint Search API response.
 * The Cells array contains key-value pairs for each property returned by the search query.
 */
export interface ISiteSearchResultRow {
  /** Array of key-value pairs representing the search result properties */
  Cells: readonly ISearchResultCell[];
}
