import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Send, User, RotateCcw, Copy, Check, Loader2, MessageSquare, Brain, PenLine } from 'lucide-react';
import { HiveLogo } from './HiveLogo';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

type BotPhase = 'idle' | 'thinking' | 'writing';

/* ═══════════════════════════════════════════════════════════════
   TYPEWRITER HOOK — reveals text character-by-character
   ═══════════════════════════════════════════════════════════════ */
function useTypewriter(fullText: string, enabled: boolean, speed = 12) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled || !fullText) {
      setDisplayed(fullText);
      setDone(true);
      return;
    }

    setDisplayed('');
    setDone(false);
    let index = 0;

    const tick = () => {
      if (index < fullText.length) {
        // Reveal in small chunks for speed (3 chars at a time)
        const chunkSize = Math.min(3, fullText.length - index);
        index += chunkSize;
        setDisplayed(fullText.slice(0, index));
        timer = setTimeout(tick, speed);
      } else {
        setDone(true);
      }
    };

    let timer = setTimeout(tick, speed);
    return () => clearTimeout(timer);
  }, [fullText, enabled, speed]);

  return { displayed, done };
}

/* ═══════════════════════════════════════════════════════════════
   MARKDOWN RENDERER — renders AI responses in a structured way
   ═══════════════════════════════════════════════════════════════ */
function MarkdownBlock({ text, isDark }: { text: string; isDark: boolean }) {
  const parsed = useMemo(() => parseMarkdown(text), [text]);

  return (
    <div className="space-y-2.5">
      {parsed.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return (
              <div key={i} className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {renderInline(block.content, isDark)}
              </div>
            );
          case 'table':
            return <TableBlock key={i} rows={block.rows!} isDark={isDark} />;
          case 'code':
            return (
              <pre key={i} className={`text-xs p-3 rounded-xl overflow-x-auto font-mono leading-relaxed ${
                isDark ? 'bg-[#1a1a20] text-[#c8c8d0] border border-white/[0.06]' : 'bg-gray-50 text-gray-700 border border-gray-200'
              }`}>{block.content}</pre>
            );
          case 'bullet':
            return (
              <div key={i} className="flex gap-2 items-start">
                <span className="text-[#E8604C] mt-0.5 text-xs flex-shrink-0">●</span>
                <span className={`text-sm leading-relaxed ${isDark ? 'text-[#c8c8d0]' : 'text-gray-700'}`}>
                  {renderInline(block.content, isDark)}
                </span>
              </div>
            );
          case 'numbered':
            return (
              <div key={i} className="flex gap-2.5 items-start">
                <span className={`text-xs font-bold mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 bg-[#E8604C]/10 text-[#E8604C]`}>
                  {block.num}
                </span>
                <span className={`text-sm leading-relaxed ${isDark ? 'text-[#c8c8d0]' : 'text-gray-700'}`}>
                  {renderInline(block.content, isDark)}
                </span>
              </div>
            );
          case 'empty':
            return <div key={i} className="h-1" />;
          default:
            return (
              <p key={i} className={`text-sm leading-relaxed ${isDark ? 'text-[#c8c8d0]' : 'text-gray-700'}`}>
                {renderInline(block.content, isDark)}
              </p>
            );
        }
      })}
    </div>
  );
}

/* ── Table component ──────────────────────────────────── */
function TableBlock({ rows, isDark }: { rows: string[][]; isDark: boolean }) {
  if (rows.length === 0) return null;
  const header = rows[0];
  const body = rows.filter((_, i) => i > 0 && !/^[\s-|:]+$/.test(rows[i].join('')));

  return (
    <div className={`rounded-xl border overflow-hidden text-sm ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
      <table className="w-full">
        <thead>
          <tr className={isDark ? 'bg-white/[0.03]' : 'bg-gray-50'}>
            {header.map((h, j) => (
              <th key={j} className={`text-left px-3 py-2 text-xs font-bold ${isDark ? 'text-[#8b8b94]' : 'text-gray-500'}`}>
                {h.trim()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, i) => (
            <tr key={i} className={`border-t ${isDark ? 'border-white/[0.04]' : 'border-gray-100'}`}>
              {row.map((cell, j) => (
                <td key={j} className={`px-3 py-2 text-xs ${isDark ? 'text-[#c8c8d0]' : 'text-gray-700'}`}>
                  {renderInline(cell.trim(), isDark)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Parse markdown into blocks ───────────────────────── */
interface Block {
  type: 'heading' | 'paragraph' | 'bullet' | 'numbered' | 'code' | 'table' | 'empty';
  content: string;
  num?: number;
  rows?: string[][];
}

function parseMarkdown(text: string): Block[] {
  const lines = text.split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { blocks.push({ type: 'empty', content: '' }); i++; continue; }

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) { codeLines.push(lines[i]); i++; }
      blocks.push({ type: 'code', content: codeLines.join('\n') });
      i++;
      continue;
    }

    if (line.startsWith('|') && line.endsWith('|')) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|') && lines[i].endsWith('|')) {
        tableRows.push(lines[i].split('|').slice(1, -1));
        i++;
      }
      blocks.push({ type: 'table', content: '', rows: tableRows });
      continue;
    }

    const headingMatch = line.match(/^#{1,3}\s+(.+)/);
    if (headingMatch) { blocks.push({ type: 'heading', content: headingMatch[1] }); i++; continue; }

    const bulletMatch = line.match(/^\s*[-•*]\s+(.+)/);
    if (bulletMatch) { blocks.push({ type: 'bullet', content: bulletMatch[1] }); i++; continue; }

    const numberedMatch = line.match(/^\s*(\d+)\.\s+(.+)/);
    if (numberedMatch) { blocks.push({ type: 'numbered', content: numberedMatch[2], num: parseInt(numberedMatch[1]) }); i++; continue; }

    blocks.push({ type: 'paragraph', content: line });
    i++;
  }

  return blocks;
}

/* ── Render inline markdown ──────────────────────────── */
function renderInline(text: string, isDark: boolean): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*(.+?)\*\*)|(`(.+?)`)|(\*(.+?)\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[1]) {
      parts.push(<strong key={match.index} className={isDark ? 'text-white font-semibold' : 'text-gray-900 font-semibold'}>{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<code key={match.index} className={`px-1.5 py-0.5 rounded-md text-xs font-mono ${isDark ? 'bg-white/[0.06] text-[#E8604C]' : 'bg-gray-100 text-[#D4503D]'}`}>{match[4]}</code>);
    } else if (match[5]) {
      parts.push(<em key={match.index} className="italic">{match[6]}</em>);
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts.length > 0 ? <>{parts}</> : text;
}


/* ═══════════════════════════════════════════════════════════════
   THINKING INDICATOR — pulsing brain animation
   ═══════════════════════════════════════════════════════════════ */
function ThinkingIndicator({ isDark }: { isDark: boolean }) {
  const [dots, setDots] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDots(d => (d + 1) % 4), 500);
    return () => clearInterval(t);
  }, []);

  const thinkingTexts = [
    'Understanding your question',
    'Analyzing context',
    'Planning response',
    'Organizing thoughts',
  ];
  const [textIdx, setTextIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTextIdx(i => (i + 1) % thinkingTexts.length), 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`rounded-2xl px-5 py-4 border ${
      isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center animate-pulse ${
          isDark ? 'bg-amber-500/10' : 'bg-amber-50'
        }`}>
          <Brain className="w-4 h-4 text-amber-500" />
        </div>
        <div>
          <div className={`text-xs font-bold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
            Thinking{'.'.repeat(dots)}
          </div>
          <div className={`text-[10px] mt-0.5 transition-all duration-500 ${isDark ? 'text-[#55555f]' : 'text-gray-400'}`}>
            {thinkingTexts[textIdx]}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   WRITING INDICATOR — shown above the typing message
   ═══════════════════════════════════════════════════════════════ */
function WritingBadge({ isDark }: { isDark: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-lg mb-2 ${
      isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
    }`}>
      <PenLine className="w-3 h-3 animate-pulse" />
      Writing response...
    </span>
  );
}


/* ═══════════════════════════════════════════════════════════════
   MESSAGE WITH TYPEWRITER — wraps a single AI message
   ═══════════════════════════════════════════════════════════════ */
function TypewriterMessage({ msg, isDark, isLatest }: { msg: Message; isDark: boolean; isLatest: boolean }) {
  const { displayed, done } = useTypewriter(msg.content, isLatest, 8);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const showText = isLatest ? displayed : msg.content;

  return (
    <div className={`group relative rounded-2xl px-4 py-3.5 ${
      isDark
        ? 'bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm'
        : 'bg-white border border-gray-200 shadow-sm'
    }`}>
      {/* Writing badge while typewriting */}
      {isLatest && !done && <WritingBadge isDark={isDark} />}

      <MarkdownBlock text={showText} isDark={isDark} />

      {/* Blinking cursor while writing */}
      {isLatest && !done && (
        <span className={`inline-block w-0.5 h-4 ml-0.5 align-middle animate-pulse ${isDark ? 'bg-[#E8604C]' : 'bg-[#D4503D]'}`} />
      )}

      {/* Copy button — visible after done */}
      {done && (
        <div className={`flex items-center gap-1 mt-3 pt-2 border-t opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
          isDark ? 'border-white/[0.04]' : 'border-gray-100'
        }`}>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${
              isDark ? 'text-[#55555f] hover:text-white hover:bg-white/5' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {copiedId ? <><Check className="w-3 h-3 text-green-500" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
          </button>
        </div>
      )}
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   MAIN CHAT VIEW
   ═══════════════════════════════════════════════════════════════ */
export function ChatView() {
  const isDark = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hey there! 👋 I'm **HiveBot**, your AI assistant for OpenHive.\n\nI can help you manage tasks, analyze your pipeline, review team performance, and much more. What would you like to work on today?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<BotPhase>('idle');
  const [latestBotMsgId, setLatestBotMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, phase, scrollToBottom]);

  // Also scroll during typewriter
  useEffect(() => {
    if (phase === 'writing') {
      const t = setInterval(scrollToBottom, 200);
      return () => clearInterval(t);
    }
  }, [phase, scrollToBottom]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || phase !== 'idle') return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setPhase('thinking');

    if (inputRef.current) inputRef.current.style.height = 'auto';

    try {
      const chatHistory = updatedMessages.map(m => ({ role: m.role, content: m.content }));
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory }),
      });

      const data = await response.json();
      const content = data.error
        ? `⚠️ ${data.error}\n\nI'm having trouble connecting right now. Please try again in a moment.`
        : data.content;

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content,
        timestamp: new Date(),
      };

      setLatestBotMsgId(aiMsg.id);
      setMessages(prev => [...prev, aiMsg]);
      setPhase('writing');

      // Auto-switch to idle after typewriter finishes (estimate: 8ms per 3 chars)
      const duration = Math.ceil(content.length / 3) * 8 + 500;
      setTimeout(() => {
        setPhase('idle');
        setLatestBotMsgId(null);
      }, duration);

    } catch {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "⚠️ I couldn't reach the AI service. Please check your internet connection and try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
      setPhase('idle');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setMessages([{
      id: Date.now().toString(),
      role: 'assistant',
      content: "Fresh start! 🚀 What can I help you with?",
      timestamp: new Date(),
    }]);
    setPhase('idle');
    setLatestBotMsgId(null);
  };

  const suggestions = [
    { icon: "💡", text: "What's the team status?" },
    { icon: "📋", text: "Summarize today's tasks" },
    { icon: "📊", text: "Analyze the content pipeline" },
    { icon: "⚡", text: "Show productivity insights" },
  ];

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-8rem)] animate-in fade-in duration-500">

      {/* ── Messages ────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in slide-in-from-bottom-2 duration-300`}>

              {/* Avatar */}
              {msg.role === 'assistant' ? (
                <div className="flex-shrink-0 w-9 h-9 mt-1">
                  <HiveLogo className="w-9 h-9" />
                </div>
              ) : (
                <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center mt-1 ${
                  isDark ? 'bg-white/[0.06] border border-white/[0.06]' : 'bg-gray-100 border border-gray-200'
                }`}>
                  <User className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-gray-500'}`} />
                </div>
              )}

              {/* Message bubble */}
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-center gap-2 mb-1.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <span className={`text-xs font-bold ${
                    msg.role === 'assistant' ? isDark ? 'text-[#E8604C]' : 'text-[#D4503D]' : isDark ? 'text-slate-400' : 'text-gray-600'
                  }`}>
                    {msg.role === 'assistant' ? 'HiveBot' : 'You'}
                  </span>
                  <span className={`text-[10px] ${isDark ? 'text-slate-700' : 'text-gray-300'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {msg.role === 'assistant' ? (
                  <TypewriterMessage msg={msg} isDark={isDark} isLatest={msg.id === latestBotMsgId} />
                ) : (
                  <div className="bg-gradient-to-br from-[#E8604C] to-[#D4503D] text-white shadow-lg shadow-[#E8604C]/15 rounded-2xl px-4 py-3.5">
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* ── Thinking indicator ──────────────────────── */}
          {phase === 'thinking' && (
            <div className="flex gap-3 animate-in slide-in-from-bottom-2 duration-300">
              <div className="flex-shrink-0 w-9 h-9 mt-1">
                <HiveLogo className="w-9 h-9" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-xs font-bold ${isDark ? 'text-[#E8604C]' : 'text-[#D4503D]'}`}>HiveBot</span>
                </div>
                <ThinkingIndicator isDark={isDark} />
              </div>
            </div>
          )}

          {/* Suggestion chips */}
          {messages.length === 1 && phase === 'idle' && (
            <div className="flex flex-wrap gap-2 mt-6 justify-center">
              {suggestions.map(s => (
                <button
                  key={s.text}
                  onClick={() => { setInput(s.text); setTimeout(() => handleSend(), 50); }}
                  className={`group flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border transition-all hover:-translate-y-0.5 ${
                    isDark
                      ? 'bg-white/[0.02] border-white/[0.06] text-[#8b8b94] hover:text-white hover:border-[#E8604C]/30 hover:bg-[#E8604C]/5'
                      : 'bg-white border-gray-200 text-gray-500 hover:text-gray-800 hover:border-[#E8604C]/30 hover:bg-[#E8604C]/5 shadow-sm hover:shadow-md'
                  }`}
                >
                  <span className="text-sm">{s.icon}</span>{s.text}
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ── Input area ──────────────────────────────────── */}
      <div className={`px-4 py-4 ${isDark ? 'bg-[#0c0c0f]/80 backdrop-blur-xl' : 'bg-white/80 backdrop-blur-xl'}`}>
        <div className="max-w-3xl mx-auto">
          <div className={`relative rounded-2xl border transition-all duration-300 ${
            isDark
              ? 'bg-white/[0.04] border-white/[0.08] focus-within:border-[#E8604C]/40 focus-within:shadow-[0_0_30px_rgba(232,96,76,0.08)] focus-within:bg-white/[0.06]'
              : 'bg-white border-gray-200 shadow-md focus-within:border-[#E8604C]/40 focus-within:shadow-[0_0_30px_rgba(232,96,76,0.1)]'
          }`}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={phase !== 'idle' ? 'HiveBot is responding...' : 'Ask HiveBot anything...'}
              disabled={phase !== 'idle'}
              rows={1}
              className={`w-full resize-none bg-transparent focus:outline-none text-sm leading-relaxed px-5 pt-4 pb-2 max-h-36 disabled:opacity-50 ${
                isDark ? 'text-white placeholder-[#3a3a42]' : 'text-gray-800 placeholder-gray-400'
              }`}
              style={{ minHeight: '28px', height: 'auto', overflow: input.split('\n').length > 4 ? 'auto' : 'hidden' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 144) + 'px';
              }}
            />

            {/* Bottom bar */}
            <div className={`flex items-center justify-between px-3 py-2 border-t ${isDark ? 'border-white/[0.04]' : 'border-gray-100'}`}>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleNewChat}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                    isDark ? 'text-[#55555f] hover:text-white hover:bg-white/5' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> New chat
                </button>
                <div className={`w-px h-4 ${isDark ? 'bg-white/[0.06]' : 'bg-gray-200'}`} />
                {/* Status indicator */}
                {phase === 'thinking' && (
                  <span className={`flex items-center gap-1.5 text-[10px] font-semibold px-2 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                    <Brain className="w-3 h-3 animate-pulse" /> Thinking...
                  </span>
                )}
                {phase === 'writing' && (
                  <span className={`flex items-center gap-1.5 text-[10px] font-semibold px-2 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                    <PenLine className="w-3 h-3 animate-pulse" /> Writing...
                  </span>
                )}
                {phase === 'idle' && (
                  <span className={`text-[10px] px-2 ${isDark ? 'text-[#33333a]' : 'text-gray-300'}`}>
                    <MessageSquare className="w-3 h-3 inline mr-1" />{messages.length} messages
                  </span>
                )}
              </div>

              <button
                onClick={handleSend}
                disabled={!input.trim() || phase !== 'idle'}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  input.trim() && phase === 'idle'
                    ? 'bg-gradient-to-r from-[#E8604C] to-[#D4503D] text-white shadow-lg shadow-[#E8604C]/20 hover:shadow-xl hover:shadow-[#E8604C]/30 hover:-translate-y-0.5'
                    : isDark ? 'bg-white/[0.04] text-[#33333a]' : 'bg-gray-100 text-gray-300'
                }`}
              >
                {phase === 'thinking' ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...</>
                  : phase === 'writing' ? <><PenLine className="w-3.5 h-3.5 animate-pulse" /> Writing...</>
                  : <><Send className="w-3.5 h-3.5" /> Send</>
                }
              </button>
            </div>
          </div>

          <p className={`text-center text-[10px] mt-2 ${isDark ? 'text-[#22222a]' : 'text-gray-300'}`}>
            Powered by AI · Responses may be inaccurate · Verify important information
          </p>
        </div>
      </div>
    </div>
  );
}
