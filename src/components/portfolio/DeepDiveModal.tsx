'use client';

import { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  Copy,
  Check,
  AlertTriangle,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { renderBidiInline } from '@/lib/bidi';

export interface DeepDiveTable {
  title?: string;
  headers: string[];
  rows: string[][];
  highlightLastRow?: boolean;
}

export type DeepDiveItem =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; code: string; language?: string; label?: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'callout'; tone: 'info' | 'warning' | 'danger' | 'success'; title?: string; text: string }
  | { kind: 'merge_tables'; tables: DeepDiveTable[] };

export interface DeepDiveSection {
  title: string;
  items: DeepDiveItem[];
}

export interface DeepDiveQuiz {
  title?: string;
  question: string;
  code?: string;
  language?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DeepDiveData {
  badge?: string;
  buttonLabel: string;
  buttonHint?: string;
  title: string;
  expression?: string;
  intro: string;
  sections: DeepDiveSection[];
  quiz?: DeepDiveQuiz;
}

interface DeepDiveBlockProps {
  data: DeepDiveData;
  primaryColor: string;
}

function CodeBlock({ code, language = 'sql', label }: { code: string; language?: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div dir="ltr" className="my-3 rounded-lg overflow-hidden border border-[#2d2d2d] bg-[#0e0e0e]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#191919] border-b border-[#2a2a2a]">
        <span className="text-[10px] font-mono text-[#777] uppercase tracking-wider">
          {label || language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[10px] font-mono text-[#777] hover:text-white transition-colors"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? 'تم النسخ' : 'نسخ'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: '12px 14px',
          background: '#0e0e0e',
          fontSize: '13px',
          lineHeight: '1.6',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

function StyledTable({ table }: { table: DeepDiveTable }) {
  return (
    <div className="rounded-lg overflow-hidden border border-[#2b2b2b] bg-[#121212]">
      {table.title && (
        <div className="px-3 py-2 text-xs font-bold text-[#ddd] bg-[#1a1a1a] border-b border-[#2b2b2b]">
          {renderBidiInline(table.title)}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-right border-collapse">
          <thead>
            <tr className="bg-[#181818] border-b border-[#2a2a2a]">
              {table.headers.map((h, i) => (
                <th key={i} className="px-3 py-2 font-mono font-bold text-[#e5e5e5] whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => {
              const isHighlighted = table.highlightLastRow && rIdx === table.rows.length - 1;
              return (
                <tr
                  key={rIdx}
                  className={`border-b border-[#222] last:border-b-0 ${
                    isHighlighted ? 'bg-emerald-500/10 text-emerald-300 font-semibold' : 'text-[#ccc]'
                  }`}
                >
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 leading-7">
                      {renderBidiInline(cell)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CalloutBox({
  tone,
  title,
  text,
}: {
  tone: 'info' | 'warning' | 'danger' | 'success';
  title?: string;
  text: string;
}) {
  const styles = {
    info: {
      bg: 'rgba(59, 130, 246, 0.08)',
      border: 'rgba(59, 130, 246, 0.25)',
      iconColor: '#60a5fa',
      Icon: Info,
    },
    warning: {
      bg: 'rgba(245, 158, 11, 0.08)',
      border: 'rgba(245, 158, 11, 0.28)',
      iconColor: '#fbbf24',
      Icon: AlertTriangle,
    },
    danger: {
      bg: 'rgba(239, 68, 68, 0.1)',
      border: 'rgba(239, 68, 68, 0.3)',
      iconColor: '#f87171',
      Icon: XCircle,
    },
    success: {
      bg: 'rgba(34, 197, 94, 0.08)',
      border: 'rgba(34, 197, 94, 0.28)',
      iconColor: '#4ade80',
      Icon: CheckCircle2,
    },
  }[tone];

  const Icon = styles.Icon;

  return (
    <div
      className="my-3 flex gap-3 p-3.5 rounded-lg text-xs sm:text-sm leading-relaxed"
      style={{ backgroundColor: styles.bg, border: `1px solid ${styles.border}` }}
    >
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: styles.iconColor }} />
      <div className="space-y-1 flex-1 min-w-0">
        {title && <p className="font-bold text-white text-sm">{renderBidiInline(title)}</p>}
        <p className="text-[#d4d4d4] leading-7">{renderBidiInline(text)}</p>
      </div>
    </div>
  );
}

function QuizSection({ quiz, primaryColor }: { quiz: DeepDiveQuiz; primaryColor: string }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const isCorrect = checked && selected === quiz.correctIndex;

  return (
    <div className="mt-6 pt-5 border-t border-[#262626]">
      <div className="flex items-center gap-2 mb-3">
        <HelpCircle className="w-4 h-4" style={{ color: primaryColor }} />
        <h4 className="text-sm sm:text-base font-bold text-white">
          {quiz.title || 'اختبر فهمك'}
        </h4>
      </div>

      <p className="text-sm text-[#ddd] leading-8 mb-2">{renderBidiInline(quiz.question)}</p>

      {quiz.code && <CodeBlock code={quiz.code} language={quiz.language || 'sql'} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-4">
        {quiz.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isRightOption = idx === quiz.correctIndex;

          let borderColor = '#2e2e2e';
          let bgColor = '#141414';
          let textColor = '#d4d4d4';

          if (!checked && isPicked) {
            borderColor = primaryColor;
            bgColor = `${primaryColor}18`;
            textColor = '#fff';
          } else if (checked && isRightOption) {
            borderColor = '#22c55e';
            bgColor = 'rgba(34, 197, 94, 0.14)';
            textColor = '#86efac';
          } else if (checked && isPicked && !isRightOption) {
            borderColor = '#ef4444';
            bgColor = 'rgba(239, 68, 68, 0.14)';
            textColor = '#fca5a5';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelected(idx);
                setChecked(false);
              }}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-right text-sm transition-all"
              style={{ borderColor, backgroundColor: bgColor, color: textColor }}
            >
              <span>{opt}</span>
              {checked && isRightOption && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              {checked && isPicked && !isRightOption && <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={selected === null}
          onClick={() => setChecked(true)}
          className="px-5 py-2 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110"
          style={{ backgroundColor: primaryColor }}
        >
          تحقق
        </button>

        {checked && (
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              setChecked(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-[#999] hover:text-white border border-[#2d2d2d] hover:bg-[#1a1a1a] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            إعادة المحاولة
          </button>
        )}
      </div>

      {checked && (
        <div
          className="mt-4 flex items-start gap-2.5 p-3.5 rounded-lg text-sm leading-relaxed"
          style={{
            backgroundColor: isCorrect ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${isCorrect ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
          }}
        >
          {isCorrect ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          )}
          <div>
            <p className={`font-bold mb-1 ${isCorrect ? 'text-emerald-300' : 'text-red-300'}`}>
              {isCorrect ? 'إجابة صحيحة! ممتاز 👏' : 'ليست الإجابة الصحيحة، جرّب مجدداً'}
            </p>
            <p className="text-[#d4d4d4] text-xs sm:text-sm leading-7">{renderBidiInline(quiz.explanation)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DeepDiveBlock({ data, primaryColor }: DeepDiveBlockProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      {/* Sleek floating-style trigger card inside the lesson */}
      <div className="my-4" dir="rtl">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group w-full sm:w-auto flex items-center justify-between gap-4 px-4 py-3 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 text-right"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}14 0%, #141414 70%)`,
            borderColor: `${primaryColor}45`,
            boxShadow: `0 4px 20px ${primaryColor}12`,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
              style={{ backgroundColor: `${primaryColor}22`, color: primaryColor }}
            >
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-white">{renderBidiInline(data.buttonLabel)}</span>
                {data.badge && (
                  <span
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold"
                    style={{ backgroundColor: `${primaryColor}25`, color: primaryColor }}
                  >
                    {data.badge}
                  </span>
                )}
              </div>
              {data.buttonHint && (
                <p className="text-xs text-[#9a9a9a] mt-0.5 truncate sm:whitespace-normal">
                  {renderBidiInline(data.buttonHint)}
                </p>
              )}
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1 text-xs font-bold flex-shrink-0 px-2.5 py-1 rounded-lg transition-colors"
            style={{ backgroundColor: `${primaryColor}1a`, color: primaryColor }}
          >
            افتح
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          </span>
        </button>
      </div>

      {/* Floating Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setOpen(false)}
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label={data.title}
        >
          <div
            className="relative w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl overflow-hidden border shadow-2xl"
            style={{
              backgroundColor: '#111111',
              borderColor: `${primaryColor}45`,
              boxShadow: `0 25px 60px rgba(0,0,0,0.65), 0 0 0 1px ${primaryColor}20`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#252525] flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}18 0%, #161616 70%)`,
              }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 flex-shrink-0" style={{ color: primaryColor }} />
                  <span className="text-[11px] font-mono font-bold tracking-wider uppercase" style={{ color: primaryColor }}>
                    {data.badge || 'شرح تفاعلي مفصل'}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {renderBidiInline(data.title)}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#888] hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 py-5 space-y-5 flex-1">
              {data.expression && (
                <CodeBlock code={data.expression} language="sql" label="PAYLOAD / EXPRESSION" />
              )}

              <p className="text-sm text-[#d4d4d4] leading-8">{renderBidiInline(data.intro)}</p>

              {data.sections.map((section, sIdx) => (
                <div key={sIdx} className="space-y-2.5 pt-2">
                  <h4
                    className="text-sm sm:text-base font-bold text-white"
                    style={{ borderInlineStart: `3px solid ${primaryColor}`, paddingInlineStart: '10px' }}
                  >
                    {renderBidiInline(section.title)}
                  </h4>

                  {section.items.map((item, iIdx) => {
                    switch (item.kind) {
                      case 'text':
                        return (
                          <p key={iIdx} className="text-xs sm:text-sm text-[#d4d4d4] leading-8">
                            {renderBidiInline(item.text)}
                          </p>
                        );

                      case 'list':
                        return (
                          <ul key={iIdx} className="space-y-1.5 pr-4 list-disc text-xs sm:text-sm text-[#d4d4d4]">
                            {item.items.map((li, liIdx) => (
                              <li key={liIdx} className="leading-7">
                                {renderBidiInline(li)}
                              </li>
                            ))}
                          </ul>
                        );

                      case 'code':
                        return <CodeBlock key={iIdx} code={item.code} language={item.language} label={item.label} />;

                      case 'table':
                        return <StyledTable key={iIdx} table={{ headers: item.headers, rows: item.rows }} />;

                      case 'callout':
                        return (
                          <CalloutBox
                            key={iIdx}
                            tone={item.tone}
                            title={item.title}
                            text={item.text}
                          />
                        );

                      case 'merge_tables':
                        return (
                          <div key={iIdx} className="grid grid-cols-1 md:grid-cols-3 gap-3 my-3">
                            {item.tables.map((t, tIdx) => (
                              <StyledTable key={tIdx} table={t} />
                            ))}
                          </div>
                        );

                      default:
                        return null;
                    }
                  })}
                </div>
              ))}

              {data.quiz && <QuizSection quiz={data.quiz} primaryColor={primaryColor} />}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[#222] bg-[#141414] flex items-center justify-between flex-shrink-0">
              <span className="text-[11px] text-[#666]">اضغط ESC أو خارج النافذة للإغلاق</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[#242424] hover:bg-[#303030] transition-colors"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
