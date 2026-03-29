import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { askChatAgent } from '@/agents/chatAgent';
import { MessageSquare, X, Send, Loader2, ChevronDown } from 'lucide-react';
import type { CandidateRanking, Role } from '@/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}

interface CandidateChatProps {
  rankings: CandidateRanking[];
  role: Role | null;
}

function buildSuggestedQuestions(rankings: CandidateRanking[]): string[] {
  const sorted = [...rankings].sort((a, b) => b.overallScore - a.overallScore);
  const top1 = sorted[0]?.candidateName ?? 'the top candidate';
  const top2 = sorted[1]?.candidateName;

  const suggestions = [
    `Why is ${top1} ranked first?`,
    'What are the biggest risks in this shortlist?',
    'Which candidate is best for EV Transition?',
  ];

  if (top2) {
    suggestions.push(`Compare ${top1} and ${top2}`);
  }

  suggestions.push('Which candidate has the strongest leadership profile?');

  return suggestions;
}

export function CandidateChat({ rankings, role }: CandidateChatProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestedQuestions = useMemo(() => buildSuggestedQuestions(rankings), [rankings]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
    };

    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      streaming: true,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setIsLoading(true);

    try {
      await askChatAgent(
        text.trim(),
        rankings,
        role,
        (_delta, accumulated) => {
          // Try to extract partial answer from streaming JSON
          let displayText = accumulated;
          try {
            // If we can parse it already, show the answer
            const parsed = JSON.parse(accumulated);
            if (parsed.answer) displayText = parsed.answer;
          } catch {
            // Still streaming — strip JSON wrapper noise for display
            displayText = accumulated
              .replace(/^\s*\{?\s*"answer"\s*:\s*"?/, '')
              .replace(/"?\s*\}?\s*$/, '');
          }

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: displayText, streaming: true }
                : m
            )
          );
        }
      ).then((finalAnswer) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: finalAnswer, streaming: false }
              : m
          )
        );
      });
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: 'Sorry, I encountered an error. Please try again.', streaming: false }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, rankings, role]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  }, [input, sendMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }, [input, sendMessage]);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full shadow-lg transition-all',
          'bg-primary text-primary-foreground hover:bg-primary/90',
          open && 'bg-primary/80'
        )}
        title="Ask AI about candidates"
      >
        {open ? <X className="size-4" /> : <MessageSquare className="size-4" />}
        <span className="text-sm font-medium">{open ? 'Close' : 'Ask AI'}</span>
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-6 z-50 w-[400px] max-w-[calc(100vw-3rem)] flex flex-col bg-card border border-border rounded-xl shadow-2xl shadow-black/20 overflow-hidden"
          style={{ maxHeight: 'calc(100vh - 160px)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <MessageSquare className="size-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">Hiring Advisor</span>
              <span className="text-[0.6rem] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">AI</span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted"
            >
              <ChevronDown className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0" style={{ maxHeight: '400px' }}>
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground text-center">
                  Ask me anything about the candidates or rankings
                </p>
                <div className="space-y-2">
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q)}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors border border-border/50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex',
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div className={cn(
                      'max-w-[85%] text-xs rounded-xl px-3 py-2 leading-relaxed',
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-tr-sm'
                        : 'bg-muted text-foreground rounded-tl-sm'
                    )}>
                      {msg.content || (msg.streaming && (
                        <span className="inline-flex items-center gap-1">
                          <span className="size-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="size-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="size-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '300ms' }} />
                        </span>
                      ))}
                      {msg.streaming && msg.content && (
                        <span className="inline-block w-0.5 h-3 bg-current ml-0.5 animate-pulse align-middle" />
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Suggested questions (shown after first message) */}
          {messages.length > 0 && !isLoading && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {suggestedQuestions.slice(0, 3).map((q, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(q)}
                  className="text-[0.6rem] px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors border border-border/50 truncate max-w-[180px]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-border p-3 flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about candidates..."
              className="flex-1 resize-none text-xs bg-background border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 min-h-[36px] max-h-[120px]"
              rows={1}
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!input.trim() || isLoading}
              className="shrink-0 h-9 w-9 p-0"
            >
              {isLoading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
