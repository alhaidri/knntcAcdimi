import React from 'react';

const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

export function hasArabic(text: string | null | undefined): boolean {
  return !!text && ARABIC_REGEX.test(text);
}

export function getTextDir(text: string | null | undefined): 'rtl' | 'ltr' {
  return hasArabic(text) ? 'rtl' : 'ltr';
}

/**
 * Renders mixed Arabic + English/CLI text cleanly without bidi scrambling:
 * - Text wrapped in backticks (`--dbs`, `LIMIT 1`, etc.) renders as a crisp LTR-isolated inline code pill.
 * - Unquoted technical runs (--flags, URLs, paths, Latin words/expressions with symbols) are wrapped in <bdi dir="ltr">.
 */
export function renderBidiInline(text: string): React.ReactNode {
  if (!text) return null;

  // First split by explicit backtick code spans
  const backtickParts = text.split(/(`[^`]+`)/g);

  return backtickParts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const codeText = part.slice(1, -1);
      return (
        <code
          key={`c-${idx}`}
          dir="ltr"
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-[#1f1f1f] border border-[#333] text-[#f3f4f6] font-mono text-[0.88em] leading-snug align-baseline"
          style={{ unicodeBidi: 'isolate' }}
        >
          {codeText}
        </code>
      );
    }

    // Outside backticks: if there's no Arabic, render plainly
    if (!hasArabic(part)) {
      return <React.Fragment key={`t-${idx}`}>{part}</React.Fragment>;
    }

    // Isolate CLI flags, URLs, file paths, or English/code chunks inside Arabic prose
    const techRegex = /(https?:\/\/[^\s)»«،؛]+|--[A-Za-z0-9_-]+(?:=[^\s)»«،؛]+)?|\/[A-Za-z0-9._\-\/]+|[A-Za-z][A-Za-z0-9_.:/\-+'=]*)/g;
    const segments = part.split(techRegex);

    return (
      <React.Fragment key={`t-${idx}`}>
        {segments.map((seg, sIdx) => {
          if (!seg) return null;
          if (sIdx % 2 === 1) {
            // Matched technical/Latin token -> isolate LTR
            return (
              <bdi key={`b-${idx}-${sIdx}`} dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                {seg}
              </bdi>
            );
          }
          return <React.Fragment key={`p-${idx}-${sIdx}`}>{seg}</React.Fragment>;
        })}
      </React.Fragment>
    );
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
