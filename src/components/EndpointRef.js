import React from "react";
import CodeBlock from "./CodeBlock";

/**
 * One registered call: the request, the success body, and the states it can return.
 */
const EndpointRef = ({
  id,
  method,
  path,
  summary,
  request,
  requestNote,
  response,
  responseNote,
  states = [],
}) => {
  return (
    <article className="endpoint-ref" id={id}>
      <header className="endpoint-ref__head">
        <span className={`endpoint-ref__method endpoint-ref__method--${method.toLowerCase()}`}>
          {method}
        </span>
        <code className="endpoint-ref__path">{path}</code>
      </header>
      {summary ? <p className="endpoint-ref__summary">{summary}</p> : null}

      {request ? (
        <div className="endpoint-ref__block">
          <h3>Request</h3>
          {requestNote ? <p>{requestNote}</p> : null}
          <CodeBlock language="json" code={request} />
        </div>
      ) : null}

      {response ? (
        <div className="endpoint-ref__block">
          <h3>Response</h3>
          {responseNote ? <p>{responseNote}</p> : null}
          <CodeBlock language="json" code={response} />
        </div>
      ) : null}

      {states.length > 0 ? (
        <div className="endpoint-ref__block">
          <h3>States</h3>
          <ul className="endpoint-states">
            {states.map((state) => (
              <li key={`${state.code}-${state.detail}`}>
                <span className={`endpoint-state endpoint-state--${state.tone || "pending"}`}>
                  {state.code}
                </span>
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
  return items.map((item) => (
    <EndpointRef key={`${item.method} ${item.path}`} {...item} />
  ));
}

export default EndpointRef;
