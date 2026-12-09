import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./DocsLayout.css";
import { getMerchantPortalUrl } from "../utils/getMerchantPortalUrl";
import { showInternalDocs } from "../config/env";

const DOCS_SIDEBAR_ITEMS = [
  {
    title: "Get started",
    items: [
      { path: "/docs", label: "Overview" },
      { path: "/docs/getting-started", label: "Quickstart" },
      { path: "/docs/testing", label: "Testing" },
    ],
  },
  {
    title: "Payments",
    items: [
      { path: "/docs/payments", label: "Collect and payout" },
      { path: "/docs/transfers", label: "Transfers" },
      { path: "/docs/bill-splits", label: "Bill splits" },
      { path: "/docs/escrow", label: "Escrow" },
      { path: "/docs/funding-flows", label: "Funding flows" },
      { path: "/docs/webhooks", label: "Webhooks" },
      { path: "/docs/transactions", label: "Transactions" },
      { path: "/docs/qr-codes", label: "QR Codes" },
      { path: "/docs/settlements", label: "Settlements" },
    ],
  },
  {
    title: "Identity",
    items: [
      { path: "/docs/identity", label: "Identity overview" },
      { path: "/docs/authentication", label: "Authentication" },
      { path: "/docs/pin", label: "Transaction PIN" },
      { path: "/docs/user-management", label: "User Management" },
    ],
  },
  {
    title: "Loyalty Management",
    items: [
      { path: "/docs/loyalty", label: "Loyalty programs" },
      { path: "/docs/promotions", label: "Promotions" },
      { path: "/docs/gift-cards", label: "Gift Cards" },
    ],
  },
  {
    title: "LLM Conversations",
    items: [{ path: "/docs/llm", label: "CosmoLLM" }],
  },
  {
    title: "Accounting",
    items: [{ path: "/docs/accounting", label: "Merchant accounting" }],
  },
  {
    title: "More products",
    items: [
      {
        path: "/docs/investment-certificates",
        label: "Investment Certificates",
      },
    ],
  },
  {
    title: "Guides",
    items: [
      { path: "/docs/error-handling", label: "Error Handling" },
      { path: "/docs/rate-limits", label: "Rate Limits" },
    ],
  },
  {
    title: "Tools",
    items: [
      { path: "/docs/sdks", label: "SDKs & Libraries" },
      { path: "/docs/support", label: "Support" },
    ],
  },
];

const FCL_SIDEBAR_ITEMS = [
  {
    title: "Get started",
    items: [
      { path: "/fcl", label: "Overview" },
      { path: "/fcl/architecture", label: "Architecture" },
    ],
  },
  {
    title: "Payment Gateway",
    items: [
      { path: "/fcl/gateway", label: "Gateway overview" },
      { path: "/fcl/gateway-quickstart", label: "Quickstart" },
      { path: "/fcl/gateway-authentication", label: "Authentication" },
      { path: "/fcl/gateway-webhooks", label: "Webhooks" },
      { path: "/fcl/gateway-errors", label: "Errors" },
      { path: "/fcl/gateway-reference", label: "Endpoints" },
    ],
  },
  {
    title: "Unified Channels",
    items: [
      { path: "/fcl/unified", label: "Overview" },
      { path: "/fcl/pin-management", label: "PIN Management" },
      { path: "/fcl/unified-reference", label: "Endpoints" },
    ],
  },
  {
    title: "Core Banking",
    items: [{ path: "/fcl/core-banking", label: "Core Banking" }],
  },
];

function sectionContainsPage(section, currentPage) {
  return section.items.some(
    (item) =>
      currentPage === item.path ||
      (item.path !== "/docs" &&
        item.path !== "/fcl" &&
        currentPage.startsWith(`${item.path}/`)) ||
      (item.path === "/fcl/gateway-reference" &&
        currentPage.startsWith("/fcl/gateway/api/")) ||
      (item.path === "/fcl/core-banking" &&
        currentPage.startsWith("/fcl/core-banking/")),
  );
}

const COLLAPSE_KEY = "scan-docs-sidebar-collapsed";

function SidenavPaneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.25" y="4.25" width="17.5" height="15.5" rx="2.75" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.75 4.25v15.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12.25 9.25 15.75 12l-3.5 2.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SectionIcon({ name }) {
  const paths = {
    start: "M4 6h16M4 12h10M4 18h16",
    payments: "M3 7h18v10H3zM3 11h18",
    identity: "M12 12a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-7 8a7 7 0 0 1 14 0",
    loyalty: "M12 3l2.2 4.6L19 8.2l-3.5 3.4.8 4.9L12 14.8 7.7 16.5l.8-4.9L5 8.2l4.8-.6z",
    llm: "M5 6h14v9H8l-3 3z",
    accounting: "M6 4h9l3 3v13H6zM15 4v3h3M8 12h8M8 16h5",
    more: "M5 7h14M5 12h14M5 17h14",
    guides: "M6 4h9a3 3 0 0 1 3 3v13H9a3 3 0 0 0-3 3zM6 4v16",
    tools: "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4L15 9l-1-1z",
  };
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="docs-sidenav-icon">
      <path d={paths[name] || paths.more} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const SECTION_ICONS = {
  "Get started": "start",
  Payments: "payments",
  Identity: "identity",
  "Loyalty Management": "loyalty",
  "LLM Conversations": "llm",
  Accounting: "accounting",
  "More products": "more",
  Guides: "guides",
  Tools: "tools",
  "Payment Gateway": "payments",
  "Unified Channels": "more",
  "Core Banking": "accounting",
};

function isNavItemActive(itemPath, currentPage) {
  if (currentPage === itemPath) return true;
  if (itemPath === "/docs" || itemPath === "/fcl") return false;
  if (itemPath === "/fcl/gateway-reference") {
    return currentPage.startsWith("/fcl/gateway/api/");
  }
  if (itemPath === "/fcl/core-banking") {
    return currentPage.startsWith("/fcl/core-banking/");
  }
  return currentPage.startsWith(`${itemPath}/`);
}

/**
 * Docs Layout.
 * Public docs use /docs. Internal provider docs use /fcl.
 */
const DocsLayout = ({
  children,
  currentPage,
  onThisPageItems = [],
  nutshell = "",
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSE_KEY) === "1",
  );
  const isFclSite = currentPage === "/fcl" || currentPage.startsWith("/fcl/");
  const sidebarItems = isFclSite ? FCL_SIDEBAR_ITEMS : DOCS_SIDEBAR_ITEMS;
  const showFclNav = showInternalDocs();

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  const groupFor = {
    Payments: "Products",
    Identity: "Products",
    "Loyalty Management": "Products",
    "LLM Conversations": "Products",
    Accounting: "Products",
    "More products": "Products",
    Guides: "Reference",
    Tools: "Reference",
    "Payment Gateway": "Provider",
    "Unified Channels": "Provider",
    "Core Banking": "Provider",
  };
  let previousGroup;
  const navSections = sidebarItems.map((section) => {
    const group = groupFor[section.title];
    const showGroup = Boolean(group) && group !== previousGroup;
    if (group) previousGroup = group;
    return { section, group, showGroup };
  });

  const merchantPortalUrl = getMerchantPortalUrl();
  const homePath = isFclSite ? "/fcl" : "/docs";
  const homeLabel = isFclSite ? "fcl" : "docs";

  return (
    <div className={`docs-layout${collapsed ? " is-collapsed" : ""}`}>
      <header className="docs-header">
        <div className="docs-header-container">
          <div className="docs-header-left">
            <button
              className="docs-menu-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <Link to={homePath} className="docs-logo">
              <span className="docs-logo-icon">📚</span>
              <span className="docs-logo-text">{homeLabel}</span>
            </Link>
            <div className="docs-search">
              <svg
                className="docs-search-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search Documentation"
                className="docs-search-input"
              />
            </div>
          </div>
          <div className="docs-header-right">
            <Link
              to="/docs"
              className={`docs-nav-link ${!isFclSite ? "active" : ""}`}
            >
              Docs
            </Link>
            {showFclNav ? (
              <Link
                to="/fcl"
                className={`docs-nav-link ${isFclSite ? "active" : ""}`}
              >
                FCL
              </Link>
            ) : null}
            <a
              href="https://api.ottoafrica.com/api/health"
              target="_blank"
              rel="noopener noreferrer"
              className="docs-nav-link"
            >
              Health
            </a>
            <a href={merchantPortalUrl} className="docs-signup-btn">
              Sign In
            </a>
          </div>
        </div>
      </header>

      <div className="docs-body">
        <aside className={`docs-sidebar ${isSidebarOpen ? "open" : ""}`}>
          <div className="docs-sidenav-brand">
            <Link to={homePath} className="docs-sidenav-wordmark">
              {collapsed ? homeLabel.slice(0, 1).toUpperCase() : homeLabel}
            </Link>
            <button
              type="button"
              className="docs-sidenav-collapse"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((value) => !value)}
            >
              <SidenavPaneIcon />
            </button>
          </div>
          <nav className="docs-sidebar-nav" aria-label="Documentation">
            {navSections.map(({ section, group, showGroup }) => {
              const open = sectionContainsPage(section, currentPage);
              const first = section.items[0];
              const hasSub = section.items.length > 1;
              return (
                <div key={section.title}>
                  {!collapsed && showGroup ? (
                    <p className="docs-sidenav-label">{group}</p>
                  ) : null}
                  <ul className="docs-sidenav-list">
                    <li className="docs-sidenav-entry">
                      <Link
                        to={first.path}
                        className={`docs-sidenav-link${open ? " is-open" : ""}`}
                        aria-current={
                          open && !hasSub ? "page" : undefined
                        }
                        aria-expanded={hasSub ? open : undefined}
                        title={collapsed ? section.title : undefined}
                        onClick={() => setIsSidebarOpen(false)}
                      >
                        <span className="docs-sidenav-link__label">
                          <SectionIcon name={SECTION_ICONS[section.title]} />
                          {collapsed ? null : (
                            <span className="docs-sidenav-link__text">
                              {section.title}
                            </span>
                          )}
                        </span>
                        {!collapsed && hasSub ? (
                          <svg className="docs-sidenav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d={open ? "M6 9l6 6 6-6" : "M9 6l6 6-6 6"}
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : null}
                      </Link>
                      {!collapsed && open && hasSub ? (
                        <ul className="docs-subnav" aria-label={`${section.title} pages`}>
                          {section.items.map((item) => (
                            <li key={item.path}>
                              <Link
                                to={item.path}
                                className="docs-subnav__link"
                                aria-current={
                                  isNavItemActive(item.path, currentPage)
                                    ? "page"
                                    : undefined
                                }
                                onClick={() => setIsSidebarOpen(false)}
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {collapsed && hasSub ? (
                        <div className="docs-flyout">
                          <p className="docs-flyout__title">{section.title}</p>
                          <ul className="docs-subnav">
                            {section.items.map((item) => (
                              <li key={item.path}>
                                <Link
                                  to={item.path}
                                  className="docs-subnav__link"
                                  aria-current={
                                    isNavItemActive(item.path, currentPage)
                                      ? "page"
                                      : undefined
                                  }
                                  onClick={() => setIsSidebarOpen(false)}
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </li>
                  </ul>
                </div>
              );
            })}
          </nav>
        </aside>

        <main
          className={`docs-main ${
            onThisPageItems.length > 0 ? "has-right-sidebar" : ""
          }`}
        >
          <div className="docs-content-wrapper">{children}</div>
        </main>

        {onThisPageItems.length > 0 && (
          <aside className="docs-right-sidebar">
            <div className="docs-on-this-page">
              <h3 className="docs-on-this-page-title">On This Page</h3>
              <nav className="docs-on-this-page-nav">
                {onThisPageItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="docs-on-this-page-link"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>
            {nutshell && (
              <div className="docs-right-summary">
                <strong>In a nutshell:</strong> {nutshell}
              </div>
            )}
          </aside>
        )}
      </div>

      {isSidebarOpen && (
        <div className="docs-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}
    </div>
  );
};

export default DocsLayout;
