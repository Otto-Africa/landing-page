import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./DocsLayout.css";
import { getMerchantPortalUrl } from "../utils/getMerchantPortalUrl";
import { showInternalDocs } from "../config/env";
import scanLockup from "../assets/brand/scan-horizontal-ink.svg";
import scanSymbol from "../assets/brand/scan-symbol-small-ink.svg";

/**
 * Sidenav, laid out like the admin: groups, sections with an icon, and the
 * section's pages underneath while it is open.
 */
const DOCS_NAV = [
  {
    sections: [
      {
        title: "Get started",
        icon: "start",
        items: [
          { path: "/docs", label: "Overview" },
          { path: "/docs/getting-started", label: "Quickstart" },
          { path: "/docs/testing", label: "Testing" },
        ],
      },
    ],
  },
  {
    label: "Products",
    sections: [
      {
        title: "Payments",
        icon: "payments",
        items: [
          { path: "/docs/payments", label: "Collect and payout" },
          { path: "/docs/transfers", label: "Transfers" },
          { path: "/docs/bill-splits", label: "Bill splits" },
          { path: "/docs/escrow", label: "Escrow" },
          { path: "/docs/funding-flows", label: "Funding flows" },
          { path: "/docs/transactions", label: "Transactions" },
          { path: "/docs/qr-codes", label: "QR codes" },
          { path: "/docs/settlements", label: "Settlements" },
          { path: "/docs/webhooks", label: "Webhooks" },
        ],
      },
      {
        title: "Identity",
        icon: "identity",
        items: [
          { path: "/docs/identity", label: "Overview" },
          { path: "/docs/authentication", label: "Authentication" },
          { path: "/docs/channel-api", label: "Channel API" },
          { path: "/docs/pin", label: "Transaction PIN" },
          { path: "/docs/user-management", label: "User management" },
        ],
      },
      {
        title: "Loyalty",
        icon: "loyalty",
        items: [
          { path: "/docs/loyalty", label: "Loyalty programs" },
          { path: "/docs/promotions", label: "Promotions" },
          { path: "/docs/gift-cards", label: "Gift cards" },
        ],
      },
      {
        title: "Accounting",
        icon: "accounting",
        items: [{ path: "/docs/accounting", label: "Merchant accounting" }],
      },
      {
        title: "Investments",
        icon: "invest",
        items: [{ path: "/docs/investment-certificates", label: "Investment certificates" }],
      },
      {
        title: "CosmoLLM",
        icon: "llm",
        items: [{ path: "/docs/llm", label: "CosmoLLM" }],
      },
    ],
  },
  {
    label: "Reference",
    sections: [
      {
        title: "Guides",
        icon: "guides",
        items: [
          { path: "/docs/error-handling", label: "Error handling" },
          { path: "/docs/rate-limits", label: "Rate limits" },
        ],
      },
      {
        title: "SDKs",
        icon: "tools",
        items: [{ path: "/docs/sdks", label: "SDKs and libraries" }],
      },
      {
        title: "Support",
        icon: "support",
        items: [{ path: "/docs/support", label: "Support" }],
      },
    ],
  },
];

const FCL_NAV = [
  {
    sections: [
      {
        title: "Get started",
        icon: "start",
        items: [
          { path: "/fcl", label: "Overview" },
          { path: "/fcl/architecture", label: "Architecture" },
        ],
      },
    ],
  },
  {
    label: "Provider",
    sections: [
      {
        title: "Payment Gateway",
        icon: "payments",
        items: [
          { path: "/fcl/gateway", label: "Overview" },
          { path: "/fcl/gateway-quickstart", label: "Quickstart" },
          { path: "/fcl/gateway-authentication", label: "Authentication" },
          { path: "/fcl/gateway-webhooks", label: "Webhooks" },
          { path: "/fcl/gateway-errors", label: "Errors" },
          { path: "/fcl/gateway-reference", label: "Endpoints" },
        ],
      },
      {
        title: "Unified Channels",
        icon: "channels",
        items: [
          { path: "/fcl/unified", label: "Overview" },
          { path: "/fcl/pin-management", label: "PIN management" },
          { path: "/fcl/unified-reference", label: "Endpoints" },
        ],
      },
      {
        title: "Core Banking",
        icon: "accounting",
        items: [{ path: "/fcl/core-banking", label: "Core Banking" }],
      },
    ],
  },
];

const COLLAPSE_KEY = "scan-docs-sidebar-collapsed";

function isPageActive(itemPath, currentPage) {
  if (currentPage === itemPath) return true;
  if (itemPath === "/docs" || itemPath === "/fcl") return false;
  if (itemPath === "/fcl/gateway-reference") return currentPage.startsWith("/fcl/gateway/api/");
  return currentPage.startsWith(`${itemPath}/`);
}

function Icon({ name, size = 16 }) {
  const paths = {
    start: "M5 12h14M13 6l6 6-6 6",
    payments: "M3.5 6.5h17v11h-17zM3.5 10.5h17M7 14.5h3",
    identity: "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0",
    loyalty: "M12 3.5l2.4 4.9 5.4.8-3.9 3.8.9 5.3L12 15.8l-4.8 2.5.9-5.3-3.9-3.8 5.4-.8z",
    llm: "M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2z",
    accounting: "M6.5 3.5h8l3 3v14h-11zM14.5 3.5v3h3M9 12h6M9 16h4",
    invest: "M4 18l5-5 4 3 7-8M15 8h5v5",
    guides: "M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h10.5",
    tools: "M8.5 8l-4 4 4 4M15.5 8l4 4-4 4M13.5 5l-3 14",
    support: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM9.6 9.4a2.5 2.5 0 0 1 4.8 1c0 1.6-2.4 2.1-2.4 3.6M12 17h.01",
    channels: "M4 7h16M4 12h16M4 17h16",
    search: "M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.5 20.5l-5-5",
    menu: "M4 7h16M4 12h16M4 17h16",
    chevronRight: "M9.5 6.5l5.5 5.5-5.5 5.5",
    chevronDown: "M6.5 9.5l5.5 5.5 5.5-5.5",
    external: "M14 4.5h5.5V10M19.5 4.5l-8 8M17.5 13.5v6h-13v-13h6",
    pane: "",
  };
  if (name === "pane") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.25" y="4.25" width="17.5" height="15.5" rx="2.75" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8.75 4.25v15.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12.25 9.25 15.75 12l-3.5 2.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="docs-icon">
      <path d={paths[name] || paths.channels} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SubNav({ section, currentPage, onNavigate }) {
  return (
    <ul className="docs-subnav" aria-label={`${section.title} pages`}>
      {section.items.map((item) => (
        <li key={item.path}>
          <Link
            to={item.path}
            className="docs-subnav__link"
            aria-current={isPageActive(item.path, currentPage) ? "page" : undefined}
            onClick={onNavigate}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function NavEntry({ section, open, collapsed, currentPage, onNavigate }) {
  const hasSub = section.items.length > 1;
  return (
    <li className="docs-nav-entry">
      <Link
        to={section.items[0].path}
        className={`docs-nav-link${open ? " is-open" : ""}`}
        aria-current={open && !hasSub ? "page" : undefined}
        aria-expanded={hasSub && !collapsed ? open : undefined}
        title={collapsed ? section.title : undefined}
        onClick={onNavigate}
      >
        <span className="docs-nav-link__label">
          <Icon name={section.icon} />
          {collapsed ? null : <span className="docs-nav-link__text">{section.title}</span>}
        </span>
        {!collapsed && hasSub ? (
          <span className="docs-nav-link__chevron">
            <Icon name={open ? "chevronDown" : "chevronRight"} size={14} />
          </span>
        ) : null}
      </Link>
      {!collapsed && open && hasSub ? (
        <SubNav section={section} currentPage={currentPage} onNavigate={onNavigate} />
      ) : null}
      {collapsed && hasSub ? (
        <div className="docs-flyout">
          <p className="docs-flyout__title">{section.title}</p>
          <SubNav section={section} currentPage={currentPage} onNavigate={onNavigate} />
        </div>
      ) : null}
    </li>
  );
}

/** Finds a page by its name or its section's name. Enter opens the first match. */
function DocsSearch({ nav }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  const pages = useMemo(
    () =>
      nav.flatMap((group) =>
        group.sections.flatMap((section) =>
          section.items.map((item) => ({ ...item, section: section.title })),
        ),
      ),
    [nav],
  );

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length
    ? pages
        .filter((page) => {
          const text = `${page.label} ${page.section} ${page.path.replace(/[/-]/g, " ")}`.toLowerCase();
          return words.every((word) => text.includes(word));
        })
        .slice(0, 8)
    : [];

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "/" && document.activeElement?.tagName !== "INPUT") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    const onClick = (event) => {
      if (!boxRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const go = (page) => {
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
    navigate(page.path);
  };

  return (
    <div className="docs-search" ref={boxRef}>
      <span className="docs-search__icon">
        <Icon name="search" />
      </span>
      <input
        ref={inputRef}
        type="search"
        className="docs-search__input"
        placeholder="Search the docs"
        aria-label="Search the docs"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((value) => Math.min(value + 1, results.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((value) => Math.max(value - 1, 0));
          } else if (event.key === "Enter" && results[active]) {
            go(results[active]);
          } else if (event.key === "Escape") {
            setOpen(false);
            inputRef.current?.blur();
          }
        }}
      />
      <kbd className="docs-search__key">/</kbd>
      {open && words.length > 0 ? (
        <div className="docs-search__results" role="listbox">
          {results.length === 0 ? (
            <p className="docs-search__empty">No page matches “{query.trim()}”.</p>
          ) : (
            results.map((page, index) => (
              <button
                key={page.path}
                type="button"
                role="option"
                aria-selected={index === active}
                className="docs-search__result"
                onMouseEnter={() => setActive(index)}
                onClick={() => go(page)}
              >
                <span className="docs-search__result-title">{page.label}</span>
                <span className="docs-search__result-section">{page.section}</span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Docs layout. Public docs live under /docs, internal provider docs under /fcl.
 * Same frame as the admin: full-height sidenav on the left, a slim top bar,
 * then the page in a readable column with "On this page" beside it.
 */
const DocsLayout = ({ children, currentPage, onThisPageItems = [] }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedPref, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 768px)").matches);
  // On a phone the sidenav is a drawer, always shown in full.
  const collapsed = collapsedPref && !narrow;
  const isFclSite = currentPage === "/fcl" || currentPage.startsWith("/fcl/");
  const nav = isFclSite ? FCL_NAV : DOCS_NAV;
  const showFclNav = showInternalDocs();
  const merchantPortalUrl = getMerchantPortalUrl();

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsedPref ? "1" : "0");
  }, [collapsedPref]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 768px)");
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // The docs are drawn in the light theme only.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-theme");
    root.setAttribute("data-theme", "light");
    return () => {
      if (previous) root.setAttribute("data-theme", previous);
      else root.removeAttribute("data-theme");
    };
  }, []);

  const sections = nav.flatMap((group) => group.sections);
  const openSection = sections.find((section) =>
    section.items.some((item) => isPageActive(item.path, currentPage)),
  );
  const openPage = openSection?.items.find((item) => isPageActive(item.path, currentPage));
  const closeMobile = () => setMobileOpen(false);

  return (
    <div className={`docs-layout${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`}>
      <aside className="docs-sidebar">
        <div className="docs-sidebar__brand">
          <Link to={isFclSite ? "/fcl" : "/docs"} className="docs-sidebar__logo" onClick={closeMobile}>
            <img src={collapsed ? scanSymbol : scanLockup} alt="Scan" className={collapsed ? "is-symbol" : undefined} />
            {collapsed ? null : <span className="docs-sidebar__product">{isFclSite ? "FCL" : "Docs"}</span>}
          </Link>
          <button
            type="button"
            className="docs-icon-btn docs-sidebar__collapse"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            <Icon name="pane" />
          </button>
        </div>

        <nav className="docs-sidebar__nav" aria-label="Documentation">
          {nav.map((group, index) => (
            <div key={group.label || "home"} className={index > 0 && collapsed ? "docs-nav-group is-divided" : "docs-nav-group"}>
              {!collapsed && group.label ? <p className="docs-nav-group__label">{group.label}</p> : null}
              <ul className="docs-nav-list">
                {group.sections.map((section) => (
                  <NavEntry
                    key={section.title}
                    section={section}
                    open={section === openSection}
                    collapsed={collapsed}
                    currentPage={currentPage}
                    onNavigate={closeMobile}
                  />
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {showFclNav && !collapsed ? (
          <div className="docs-sidebar__footer">
            <div className="docs-segmented" role="group" aria-label="Documentation set">
              <Link to="/docs" aria-current={!isFclSite ? "page" : undefined}>
                Scan API
              </Link>
              <Link to="/fcl" aria-current={isFclSite ? "page" : undefined}>
                FCL
              </Link>
            </div>
          </div>
        ) : null}
      </aside>

      <div className="docs-main">
        <header className="docs-topbar">
          <button type="button" className="docs-icon-btn docs-topbar__menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Icon name="menu" size={18} />
          </button>
          <nav className="docs-crumbs" aria-label="Breadcrumb">
            <span>{openSection?.title || "Docs"}</span>
            {openPage && openSection && openSection.items.length > 1 ? (
              <>
                <Icon name="chevronRight" size={14} />
                <span className="docs-crumbs__current">{openPage.label}</span>
              </>
            ) : null}
          </nav>
          <DocsSearch nav={nav} />
          <div className="docs-topbar__actions">
            <a href="https://api.ottoafrica.com/api/health" target="_blank" rel="noopener noreferrer" className="docs-btn docs-btn--ghost">
              API status
            </a>
            <a href={merchantPortalUrl} className="docs-btn docs-btn--primary">
              Sign in
            </a>
          </div>
        </header>

        <div className="docs-scroll">
          <div className={`docs-page${onThisPageItems.length > 0 ? " has-toc" : ""}`}>
            <main className="docs-article">{children}</main>
            {onThisPageItems.length > 0 ? (
              <aside className="docs-toc" aria-label="On this page">
                <p className="docs-toc__title">On this page</p>
                <nav>
                  {onThisPageItems.map((item) => (
                    <a key={item.href} href={item.href} className={`docs-toc__link${item.depth === 2 ? " is-sub" : ""}`}>
                      {item.label}
                    </a>
                  ))}
                </nav>
              </aside>
            ) : null}
          </div>
        </div>
      </div>

      {mobileOpen ? <div className="docs-overlay" onClick={closeMobile} /> : null}
    </div>
  );
};

export default DocsLayout;
