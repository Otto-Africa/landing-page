import React, { useState } from "react";
import CodeBlock from "./CodeBlock";

/**
 * A list of fields: name, type, Required, and one or two plain sentences.
 * Each field is { name, type, required, description }.
 */
export function FieldList({ title, fields }) {
  if (!fields || fields.length === 0) return null;
  return (
    <div className="field-list">
      {title ? <p className="field-list__title">{title}</p> : null}
      <ul>
        {fields.map((field) => (
          <li key={field.name} className="field-list__item">
            <div className="field-list__head">
              <code className="field-list__name">{field.name}</code>
              {field.type ? <span className="field-list__type">{field.type}</span> : null}
              {field.required ? <span className="field-list__required">Required</span> : null}
            </div>
            {field.description ? <div className="field-list__desc">{field.description}</div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * One call. The reader sees, in this order: what the call does, what to send
 * (headers, path, query, body), what comes back, an example, and every state.
 */
const EndpointRef = ({
  id,
  method,
  path,
  summary,
  headers,
  pathParams,
  query,
  body,
  returns,
  request,
  requestNote,
  response,
  responseNote,
  states = [],
}) => {
  const tabs = [
    request ? { key: "request", label: "Example request", code: request, note: requestNote } : null,
    response ? { key: "response", label: "Example response", code: response, note: responseNote } : null,
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0]?.key);
  const active = tabs.find((entry) => entry.key === tab) || tabs[0];
  const hasFields = [headers, pathParams, query, body, returns].some((list) => list && list.length > 0);

  return (
    <article className="endpoint-ref" id={id}>
      <header className="endpoint-ref__head">
        <span className={`docs-method docs-method--${method.toLowerCase()}`}>{method}</span>
        <code className="endpoint-ref__path">{path}</code>
      </header>
      {summary ? <div className="endpoint-ref__summary">{summary}</div> : <div style={{ height: 14 }} />}

      {hasFields ? (
        <div className="endpoint-ref__fields">
          <FieldList title="Headers" fields={headers} />
          <FieldList title="Path" fields={pathParams} />
          <FieldList title="Query" fields={query} />
          <FieldList title="Body" fields={body} />
          <FieldList title="Returns" fields={returns} />
        </div>
      ) : null}

      {tabs.length > 0 ? (
        <>
          <div className="endpoint-ref__tabs" role="tablist" aria-label={`${method} ${path}`}>
            {tabs.map((entry) => (
              <button
                key={entry.key}
                type="button"
                role="tab"
                aria-selected={entry.key === active.key}
                className="endpoint-ref__tab"
                onClick={() => setTab(entry.key)}
              >
                {entry.label}
              </button>
            ))}
          </div>
          {active.note ? <p className="endpoint-ref__note">{active.note}</p> : null}
          <CodeBlock language="json" code={active.code} />
        </>
      ) : null}

      {states.length > 0 ? (
        <div className="endpoint-ref__states">
          <p className="field-list__title">States</p>
          <ul className="endpoint-states" aria-label="States">
            {states.map((state) => (
              <li key={`${state.code}-${state.detail}`}>
                <span className={`endpoint-state endpoint-state--${state.tone || "pending"}`}>{state.code}</span>
                <span>{state.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
};

export function EndpointList({ items }) {
  return items.map((item) => <EndpointRef key={`${item.method} ${item.path}`} {...item} />);
}

export default EndpointRef;
