import React, { useState } from "react";
import CodeBlock from "../CodeBlock";

/**
 * Building blocks for a docs page that reads in two parts:
 * a guide ("what do I do") and a reference ("what does each call contain").
 */

/** Page title, one plain sentence, and where to go when this page is the wrong one. */
export function PageIntro({ eyebrow, title, lead, notFor }) {
  return (
    <header className="docs-intro" id="overview">
      {eyebrow ? <p className="docs-eyebrow">{eyebrow}</p> : null}
      <h1>{title}</h1>
      <p className="docs-intro__lead">{lead}</p>
      {notFor ? <p className="docs-intro__not-for">{notFor}</p> : null}
    </header>
  );
}

/** Facts a developer needs before the first call: base path, sign-in, units. */
export function Facts({ items }) {
  return (
    <dl className="docs-facts">
      {items.map((item) => (
        <div key={item.label} className="docs-facts__item">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A part of the page: "Guide" or "Reference", with a heading and one line. */
export function Part({ id, label, title, children }) {
  return (
    <div className="docs-part" id={id}>
      <p className="docs-eyebrow">{label}</p>
      <h2 className="docs-part__title">{title}</h2>
      {children ? <p className="docs-part__lead">{children}</p> : null}
    </div>
  );
}

/** A numbered list of steps. Each step is one action. */
export function Steps({ children }) {
  return <ol className="docs-steps">{children}</ol>;
}

export function Step({ title, call, optional, children }) {
  return (
    <li className="docs-step">
      <div className="docs-step__head">
        <h3>{title}</h3>
        {optional ? <span className="docs-tag">Optional</span> : null}
      </div>
      {call ? <CallLink {...call} /> : null}
      <div className="docs-step__body">{children}</div>
    </li>
  );
}

/** Method and path that jumps to the call in the reference. */
export function CallLink({ method, path, href }) {
  const content = (
    <>
      <span className={`docs-method docs-method--${method.toLowerCase()}`}>{method}</span>
      <code>{path}</code>
    </>
  );
  return href ? (
    <a className="docs-call" href={href}>
      {content}
      <span className="docs-call__go">Reference</span>
    </a>
  ) : (
    <span className="docs-call">{content}</span>
  );
}

/** One code panel with a chip per example: pick one, read one. */
export function ExampleSwitcher({ examples, language = "json" }) {
  const [active, setActive] = useState(0);
  const current = examples[active] || examples[0];
  return (
    <div className="docs-switcher">
      <div className="docs-switcher__chips" role="tablist">
        {examples.map((example, index) => (
          <button
            key={example.label}
            type="button"
            role="tab"
            aria-selected={index === active}
            className="docs-chip"
            onClick={() => setActive(index)}
          >
            {example.label}
          </button>
        ))}
      </div>
      {current.note ? <p className="docs-switcher__note">{current.note}</p> : null}
      <CodeBlock language={language} code={current.code} label={current.label} />
    </div>
  );
}

/** A small table with a header row. rows are arrays of cells. */
export function SimpleTable({ head, rows }) {
  return (
    <div className="docs-table-wrap">
      <table className="docs-table">
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A short note. tone: info (default) or warning. */
export function Note({ tone = "info", title, children }) {
  return (
    <div className={`docs-note docs-note--${tone}`}>
      {title ? <p className="docs-note__title">{title}</p> : null}
      <div>{children}</div>
    </div>
  );
}
