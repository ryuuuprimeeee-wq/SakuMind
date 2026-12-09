import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type Block =
  | { type: "text"; content: string }
  | { type: "code"; content: string; language: string };

function normalizeLanguage(raw: string) {
  const lang = raw.trim().toLowerCase();
  if (!lang) return "";
  const map: Record<string, string> = {
    js: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    py: "python",
    sh: "bash",
    shell: "bash",
    yml: "yaml",
    md: "markdown",
    html: "html",
    css: "css",
    php: "php",
    json: "json",
    sql: "sql",
  };
  return map[lang] ?? lang;
}

function parseBlocks(markdown: string): Block[] {
  const source = markdown.replace(/\r\n/g, "\n");
  const lines = source.split("\n");
  const blocks: Block[] = [];
  let textLines: string[] = [];
  let codeLines: string[] | null = null;
  let language = "";

  const flushText = () => {
    if (textLines.length === 0) return;
    const content = textLines.join("\n").replace(/^\n+/, "").replace(/\n+$/, "");
    if (content) blocks.push({ type: "text", content });
    textLines = [];
  };

  for (const line of lines) {
    const fence = line.match(/^```([\w#+-]*)\s*$/);
    if (fence) {
      if (codeLines === null) {
        flushText();
        codeLines = [];
        language = normalizeLanguage(fence[1] ?? "");
      } else {
        blocks.push({ type: "code", content: codeLines.join("\n"), language });
        codeLines = null;
        language = "";
      }
      continue;
    }

    if (codeLines !== null) {
      codeLines.push(line);
    } else {
      textLines.push(line);
    }
  }

  if (codeLines !== null) {
    blocks.push({ type: "code", content: codeLines.join("\n"), language });
  } else {
    flushText();
  }

  if (blocks.length === 0 && source.trim()) {
    blocks.push({ type: "text", content: source.trim() });
  }

  return blocks;
}

function renderInline(text: string, keyPrefix: string) {
  const nodes: Array<string | ReactNode> = [];
  const pattern =
    /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(\[[^\]]+\]\((https?:\/\/[^\s)]+)\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (match[1]) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${index}`}
          className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.92em] text-violet-100/90"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (match[2]) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${index}`} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (match[3]) {
      nodes.push(
        <em key={`${keyPrefix}-i-${index}`} className="text-ink/90">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (match[4]) {
      const label = token.slice(1, token.indexOf("]("));
      nodes.push(
        <a
          key={`${keyPrefix}-l-${index}`}
          href={match[4]}
          target="_blank"
          rel="noreferrer noopener"
          className="text-violet-soft underline decoration-violet-soft/40 underline-offset-2 hover:decoration-violet-soft"
        >
          {label}
        </a>,
      );
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
    index += 1;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes.length > 0 ? nodes : text;
}

function TextBlock({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: ReactNode[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  let paragraph: string[] = [];
  let key = 0;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join("\n").trim();
    if (text) {
      elements.push(
        <p key={`p-${key++}`} className="whitespace-pre-wrap leading-[1.75] text-ink/88">
          {renderInline(text, `p-${key}`)}
        </p>,
      );
    }
    paragraph = [];
  };

  const flushList = () => {
    if (!list || list.items.length === 0) {
      list = null;
      return;
    }
    const Tag = list.type === "ul" ? "ul" : "ol";
    elements.push(
      <Tag
        key={`l-${key++}`}
        className={cn(
          "space-y-1.5 pl-5 leading-[1.75] text-ink/88",
          list.type === "ul" ? "list-disc" : "list-decimal",
        )}
      >
        {list.items.map((item, itemIndex) => (
          <li key={itemIndex} className="whitespace-pre-wrap">
            {renderInline(item, `li-${key}-${itemIndex}`)}
          </li>
        ))}
      </Tag>,
    );
    list = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, "");
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      const className =
        level === 1
          ? "text-[15px] font-semibold tracking-tight text-ink"
          : level === 2
            ? "text-[14px] font-semibold tracking-tight text-ink"
            : "text-[13px] font-semibold text-ink";
      elements.push(
        <p key={`h-${key++}`} className={className}>
          {renderInline(heading[2], `h-${key}`)}
        </p>,
      );
      continue;
    }

    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    if (ul) {
      flushParagraph();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(ul[1]);
      continue;
    }

    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ol) {
      flushParagraph();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(ol[1]);
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();

  return <div className="space-y-3">{elements}</div>;
}

const KEYWORDS = new Set([
  "const","let","var","function","return","if","else","for","while","do","switch","case","break","continue",
  "try","catch","finally","throw","new","class","extends","import","from","export","default","async","await",
  "type","interface","implements","public","private","protected","static","readonly","enum","as","in","of",
  "true","false","null","undefined","this","super","typeof","instanceof","void","delete","yield",
  "def","elif","except","lambda","pass","with","print","None","True","False","self",
  "echo","fn","fun","end","then","elseif","require","include","use","namespace",
  "SELECT","FROM","WHERE","INSERT","UPDATE","DELETE","CREATE","TABLE","VALUES","JOIN","LEFT","RIGHT","ON","AND","OR","NOT","NULL",
]);

function highlightCode(code: string, language: string) {
  const lang = language.toLowerCase();
  const parts: Array<string | ReactNode> = [];
  const tokenRe =
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|<!--[\s\S]*?-->)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;
  let last = 0;
  let i = 0;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(code)) !== null) {
    if (m.index > last) parts.push(code.slice(last, m.index));
    const [token, comment, str, num, ident] = m;
    if (comment) {
      parts.push(<span key={i++} className="text-emerald-300/70">{token}</span>);
    } else if (str) {
      parts.push(<span key={i++} className="text-amber-200/90">{token}</span>);
    } else if (num) {
      parts.push(<span key={i++} className="text-sky-200/90">{token}</span>);
    } else if (ident) {
      const isKeyword = KEYWORDS.has(ident) || (lang === "sql" && KEYWORDS.has(ident.toUpperCase()));
      const isType = /^[A-Z][A-Za-z0-9_]*$/.test(ident) && !/^[A-Z_]+$/.test(ident);
      if (isKeyword) {
        parts.push(<span key={i++} className="text-violet-300">{token}</span>);
      } else if (isType) {
        parts.push(<span key={i++} className="text-cyan-200/90">{token}</span>);
      } else {
        parts.push(token);
      }
    } else {
      parts.push(token);
    }
    last = m.index + token.length;
  }
  if (last < code.length) parts.push(code.slice(last));
  return parts.length > 0 ? parts : code;
}

function CodeBlock({ content, language }: { content: string; language: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c0c14]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.025] px-3 py-2">
        <span className="font-mono text-[10px] tracking-wide text-faint uppercase">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] text-faint transition-colors hover:bg-white/[0.05] hover:text-muted"
        >
          {copied ? <Check className="size-3 text-emerald-300" /> : <Copy className="size-3" />}
          {copied ? "Tersalin" : "Salin kode"}
        </button>
      </div>
      <div className="overflow-x-auto">
        <pre className="min-w-full p-3.5 text-[12px] leading-[1.7] text-ink/90">
          <code className="font-mono whitespace-pre">{highlightCode(content, language)}</code>
        </pre>
      </div>
    </div>
  );
}

export function MarkdownMessage({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const blocks = parseBlocks(content);

  return (
    <div className={cn("space-y-3 text-[13px]", className)}>
      {blocks.map((block, index) =>
        block.type === "code" ? (
          <CodeBlock key={index} content={block.content} language={block.language} />
        ) : (
          <TextBlock key={index} content={block.content} />
        ),
      )}
    </div>
  );
}
