// External dependencies
import * as React from "react";
import { Panel, PanelType } from "@fluentui/react/lib/Panel";
import { Pivot, PivotItem } from "@fluentui/react/lib/Pivot";

// Internal components
import { SitesList } from "../SitesList/SitesList";
import { SettingsContent } from "./SettingsContent";
import { AboutContent } from "./AboutContent";

// Types
import { ISitesPanelProps } from "../../types/ComponentProps";

// Constants
import { UI_MESSAGES } from "../../utils/constants";

// Styles
import {
  pivotStyles,
  pivotItemContentStyles,
  srOnlyStyles,
} from "../../utils/styles";

// Focus the search input when the panel opens (Fluent UI falls back to the first
// focusable element while the sites are still loading)
const FOCUS_TRAP_ZONE_PROPS = {
  firstFocusableTarget: '[role="searchbox"]',
} as const;

/**
 * SitesPanel component - displays a panel with tabs for Sites, Settings, and About
 *
 * This component renders a side panel that slides in from the left, containing three tabs:
 * - Sites: Displays the searchable sites list with favorites, search, and refresh functionality
 * - Settings: Displays user preference settings for customizing the site explorer
 * - About: Displays app description, contact, links, version and build date
 *
 * Accessibility features:
 * - Focus management when panel opens/closes
 * - Keyboard navigation support
 * - ARIA labels and descriptions
 * - Screen reader announcements
 *
 * @component
 * @param props - Component props containing sites data, callbacks, and settings
 *
 * @example
 * ```tsx
 * <SitesPanel
 *   isOpen={isPanelOpen}
 *   onDismiss={handleClosePanel}
 *   sites={sites}
 *   totalSites={totalSites}
 *   selectedSite={selectedSite}
 *   onSiteSelect={handleSiteSelect}
 *   favoriteSites={favoriteSites}
 *   onToggleFavorite={handleToggleFavorite}
 *   settings={settings}
 *   onSettingsChange={handleSettingsChange}
 * />
 * ```
 */
export const SitesPanel: React.FC<ISitesPanelProps> = React.memo(
  ({
    isOpen,
    onDismiss,
    sites,
    totalSites,
    selectedSite,
    onSiteSelect,
    isLoading,
    error,
    favoriteSites = new Set<string>(),
    onToggleFavorite,
    settings,
    onSettingsChange,
    showFullUrl = true,
    showPartialUrl = false,
    showDescription = true,
    onRefresh,
  }) => {
    const [selectedKey, setSelectedKey] = React.useState<string>(
      UI_MESSAGES.SITES_TAB
    );

    const handleLinkClick = React.useCallback((item?: PivotItem): void => {
      if (item?.props.headerText) {
        setSelectedKey(item.props.headerText);
      }
    }, []); // Empty dependency array is intentional - this handler doesn't depend on any props or state

    return (
      <Panel
        isOpen={isOpen}
        onDismiss={onDismiss}
        focusTrapZoneProps={FOCUS_TRAP_ZONE_PROPS}
        headerText={UI_MESSAGES.SITES_YOU_HAVE_ACCESS_TO}
        closeButtonAriaLabel={UI_MESSAGES.CLOSE_PANEL}
        type={PanelType.medium}
        isLightDismiss={true}
        className="helvety-spo-sites-panel"
        id="helvety-spo-sites-panel"
        aria-label={UI_MESSAGES.SITES_PANEL}
        aria-describedby="sites-panel-description"
        aria-expanded={isOpen}
        styles={{
          root: {
            left: 0,
            right: "auto",
          },
          main: {
            left: 0,
            right: "auto",
          },
        }}
      >
        <span id="sites-panel-description" style={srOnlyStyles}>
          {UI_MESSAGES.ARIA_SITES_PANEL_DESCRIPTION}
        </span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            minHeight: 0,
            overflow: "hidden",
          }}
        >
          <div>
            <Pivot
              styles={pivotStyles}
              onLinkClick={handleLinkClick}
              selectedKey={selectedKey}
              aria-label={UI_MESSAGES.ARIA_SITES_PANEL_NAVIGATION}
            >
              <PivotItem
                headerText={UI_MESSAGES.SITES_TAB}
                itemKey={UI_MESSAGES.SITES_TAB}
              >
                <div style={pivotItemContentStyles}>
                  <SitesList
                    sites={sites}
                    totalSites={totalSites}
                    selectedSite={selectedSite}
                    onSiteSelect={onSiteSelect}
                    isLoading={isLoading}
                    error={error}
                    favoriteSites={favoriteSites}
                    onToggleFavorite={onToggleFavorite}
                    showFullUrl={showFullUrl}
                    showPartialUrl={showPartialUrl}
                    showDescription={showDescription}
                    onRefresh={onRefresh}
                  />
                </div>
              </PivotItem>
              <PivotItem
                headerText={UI_MESSAGES.SETTINGS_TAB}
                itemKey={UI_MESSAGES.SETTINGS_TAB}
              >
                <SettingsContent
                  settings={settings}
                  onSettingsChange={onSettingsChange}
                />
              </PivotItem>
              <PivotItem
                headerText={UI_MESSAGES.ABOUT_TAB}
                itemKey={UI_MESSAGES.ABOUT_TAB}
              >
                <AboutContent />
              </PivotItem>
            </Pivot>
          </div>
        </div>
      </Panel>
    );
  }
);

SitesPanel.displayName = "SitesPanel";
