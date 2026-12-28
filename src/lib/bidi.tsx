import React from 'react';

const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

export function hasArabic(text: string | null | undefined): boolean {
  return !!text && ARABIC_REGEX.test(text);
}

export function getTextDir(text: string | null | undefined): 'rtl' | 'ltr' {
  return hasArabic(text) ? 'rtl' : 'ltr';
}

// Matches a contiguous English/CLI/code run inside Arabic text:
// e.g. "--tables -D dvwa", "SQL Injection", "LIMIT 1", "1' UNION SELECT 1,2-- -", "http://localhost/dvwa"
// Deliberately does NOT swallow standalone Arabic list numbers like "1. " or "2. ".
const TECH_TOKEN =
  '(?:https?:\\/\\/[^\\s)»«،؛]+|--[A-Za-z0-9_-]+(?:=[^\\s)»«،؛]+)?|\\/[A-Za-z0-9._\\-\\/]+|-[A-Za-z](?=\\s|$|[)،؛.])|[0-9]+\'[A-Za-z0-9_\\s=\'-]*|[A-Za-z][A-Za-z0-9_.:/\\-+\'=,*]*|\\$[A-Za-z_][A-Za-z0-9_]*|\'[^\']*\'|"[\\x21-\\x7E]+"|\\/\\*\\*\\/|[><=]+)';
const FOLLOW_TOKEN =
  '(?:https?:\\/\\/[^\\s)»«،؛]+|--[A-Za-z0-9_-]+(?:=[^\\s)»«،؛]+)?|\\/[A-Za-z0-9._\\-\\/]+|-[A-Za-z](?=\\s|$|[)،؛.])|[A-Za-z0-9_.:/\\-+\'=,*<>]+)';
const TECH_RUN_REGEX = new RegExp(`(${TECH_TOKEN}(?:\\s+${FOLLOW_TOKEN})*)`, 'g');

function isolateTechRuns(segment: string, keyPrefix: string): React.ReactNode {
  if (!hasArabic(segment)) {
    return <React.Fragment key={keyPrefix}>{segment}</React.Fragment>;
  }

  const parts = segment.split(TECH_RUN_REGEX);
  return (
    <React.Fragment key={keyPrefix}>
      {parts.map((part, i) => {
        if (!part) return null;
        if (i % 2 === 1) {
          // Only style as subtle inline code when it actually looks like a flag/command/path/symbol;
          // otherwise just isolate LTR cleanly with <bdi dir="ltr"> so reading feels natural!
          const looksLikeCode =
            /^(--|-[A-Za-z](?:\s|$)|\/|\$|'|")/.test(part) ||
            /[_`$(){}[\]=<>]/.test(part);

          if (looksLikeCode) {
            return (
              <code
                key={`${keyPrefix}-${i}`}
                dir="ltr"
                className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-[#1d1d1d] border border-[#303030] text-[#f3f4f6] font-mono text-[0.87em] leading-snug align-baseline"
                style={{ unicodeBidi: 'isolate' }}
              >
                {part}
              </code>
            );
          }

          return (
            <bdi
              key={`${keyPrefix}-${i}`}
              dir="ltr"
              className="font-medium text-[#f0f0f0]"
              style={{ unicodeBidi: 'isolate' }}
            >
              {part}
            </bdi>
          );
        }
        return <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>;
      })}
    </React.Fragment>
  );
}

/**
 * Renders mixed Arabic + English/CLI text cleanly without bidi scrambling
 * and without requiring visible backticks in the stored text.
 */
export function renderBidiInline(text: string): React.ReactNode {
  if (!text) return null;

  // Still cleanly handle optional backticks if present, stripping the ` characters
  const backtickParts = text.split(/(`[^`]+`)/g);

  return backtickParts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const codeText = part.slice(1, -1);
      return (
        <code
          key={`c-${idx}`}
          dir="ltr"
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-[#1d1d1d] border border-[#303030] text-[#f3f4f6] font-mono text-[0.87em] leading-snug align-baseline"
          style={{ unicodeBidi: 'isolate' }}
        >
          {codeText}
        </code>
      );
    }

    return isolateTechRuns(part, `t-${idx}`);
  });
}

export function BidiText({ text, className }: { text: string; className?: string }) {
  const dir = getTextDir(text);
  return (
    <span dir={dir} className={className} style={{ unicodeBidi: 'plaintext' }}>
      {renderBidiInline(text)}
    </span>
  );
}
