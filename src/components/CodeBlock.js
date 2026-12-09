import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CheckIcon, ClipboardIcon } from '@heroicons/react/24/outline';

const highContrastOneLight = {
    ...oneLight,
    'code[class*="language-"]': {
        ...(oneLight['code[class*="language-"]'] || {}),
        color: '#161A1A',
    },
    'pre[class*="language-"]': {
        ...(oneLight['pre[class*="language-"]'] || {}),
        color: '#161A1A',
    },
    comment: { ...(oneLight.comment || {}), color: '#565E5C' },
    prolog: { ...(oneLight.prolog || {}), color: '#3E4544' },
    doctype: { ...(oneLight.doctype || {}), color: '#3E4544' },
    cdata: { ...(oneLight.cdata || {}), color: '#3E4544' },
    punctuation: { ...(oneLight.punctuation || {}), color: '#161A1A' },
    property: { ...(oneLight.property || {}), color: '#26695E' },
    tag: { ...(oneLight.tag || {}), color: '#26695E' },
    boolean: { ...(oneLight.boolean || {}), color: '#805001' },
    number: { ...(oneLight.number || {}), color: '#805001' },
    selector: { ...(oneLight.selector || {}), color: '#26695E' },
    string: { ...(oneLight.string || {}), color: '#016F37' },
    char: { ...(oneLight.char || {}), color: '#016F37' },
    builtin: { ...(oneLight.builtin || {}), color: '#161A1A' },
    operator: { ...(oneLight.operator || {}), color: '#161A1A' },
    variable: { ...(oneLight.variable || {}), color: '#161A1A' },
    atrule: { ...(oneLight.atrule || {}), color: '#26695E' },
    function: { ...(oneLight.function || {}), color: '#7D55DF' },
    'class-name': { ...(oneLight['class-name'] || {}), color: '#7D55DF' },
    keyword: { ...(oneLight.keyword || {}), color: '#C9420B' },
};

/**
 * Code block in the Scan style: a quiet sunken panel, a small label, and Copy.
 */
const CodeBlock = ({
    code,
    language = 'bash',
    showLineNumbers = false,
    requestMethod,
    requestUrl,
    label,
}) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code.trim());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="docs-code">
            <div className="docs-code__head">
                <div className="docs-code__label">
                    {requestMethod && requestUrl ? (
                        <>
                            <span className={`docs-method docs-method--${requestMethod.toLowerCase()}`}>{requestMethod}</span>
                            <span className="docs-code__url">{requestUrl}</span>
                        </>
                    ) : (
                        <span>{label || language}</span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    className={`docs-code__copy${copied ? ' is-copied' : ''}`}
                    aria-label="Copy code"
                >
                    {copied ? <CheckIcon className="w-4 h-4" /> : <ClipboardIcon className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
            <div className="docs-code__body">
                <SyntaxHighlighter
                    language={language}
                    style={highContrastOneLight}
                    customStyle={{
                        margin: 0,
                        padding: '14px 16px',
                        background: 'transparent',
                        fontFamily: 'var(--scan-font-family-mono)',
                        fontSize: '13px',
                        lineHeight: '1.6',
                    }}
                    codeTagProps={{ style: { fontFamily: 'var(--scan-font-family-mono)' } }}
                    showLineNumbers={showLineNumbers}
                    lineNumberStyle={{
                        minWidth: '2.25em',
                        paddingRight: '1em',
                        color: '#A5AFAD',
                        textAlign: 'right',
                        userSelect: 'none',
                    }}
                >
                    {code.trim()}
                </SyntaxHighlighter>
            </div>
        </div>
    );
};

export default CodeBlock;
