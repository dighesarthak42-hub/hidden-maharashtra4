import React, { useEffect, useRef, useState } from 'react';
import {
  MessageCircle,
  X,
  Send,
  RotateCcw,
  Compass,
  Plus,
  Check,
  Eye,
  MapPin,
  Calendar,
  Clock,
  Info,
} from 'lucide-react';
import { DESTINATIONS, type Destination } from '../data/destinations';
import {
  WELCOME_MESSAGE,
  getTravelAssistantReply,
  type AssistantReply,
} from '../utils/travelAssistantEngine';

interface ChatMessage {
  id: number;
  sender: 'assistant' | 'user';
  text: string;
  destinations?: Destination[];
  itinerary?: AssistantReply['itinerary'];
  note?: string;
  followUpSuggestions?: string[];
}

const QUICK_QUESTIONS = [
  { label: 'Forts', query: 'Show me famous forts in Maharashtra.' },
  { label: 'Temples', query: 'Show me famous temples and Jyotirlinga shrines.' },
  { label: 'Beaches', query: 'Show me beaches and coastal destinations.' },
  { label: 'Hill Stations', query: 'Suggest hill stations in Maharashtra.' },
  { label: 'Waterfalls', query: 'I want to visit waterfalls.' },
  { label: 'Wildlife', query: 'Show me wildlife reserves and national parks.' },
  { label: 'Heritage', query: 'Show me heritage sites and caves.' },
];

const STARTER_PROMPTS = [
  'Suggest a 2-day trip near Pune.',
  'Suggest budget-friendly destinations.',
  'Recommend a family trip.',
];

interface TravelAssistantProps {
  tripIds: number[];
  hasActiveModal: boolean;
  onOpenDetails: (destination: Destination) => void;
  onAddToTrip: (destination: Destination) => void;
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 1,
    sender: 'assistant',
    text: WELCOME_MESSAGE,
    followUpSuggestions: STARTER_PROMPTS,
  };
}

export const TravelAssistant: React.FC<TravelAssistantProps> = ({
  tripIds,
  hasActiveModal,
  onOpenDetails,
  onAddToTrip,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [isThinking, setIsThinking] = useState(false);

  const nextIdRef = useRef(2);
  const replyTimerRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isThinking, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !hasActiveModal) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hasActiveModal]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const submitQuery = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: nextIdRef.current++,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    replyTimerRef.current = window.setTimeout(() => {
      const reply = getTravelAssistantReply(trimmed);
      const assistantMsg: ChatMessage = {
        id: nextIdRef.current++,
        sender: 'assistant',
        text: reply.text,
        destinations: reply.destinations,
        itinerary: reply.itinerary,
        note: reply.note,
        followUpSuggestions: reply.followUpSuggestions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsThinking(false);
      replyTimerRef.current = null;
    }, 260);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    submitQuery(input);
  };

  const handleClearChat = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsThinking(false);
    nextIdRef.current = 2;
    setMessages([createWelcomeMessage()]);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <section
          id="travel-assistant-window"
          role="dialog"
          aria-modal="false"
          aria-label="Maharashtra Travel Assistant"
          className="assistant-panel-enter fixed inset-x-3 bottom-20 z-40 flex h-[calc(100svh-6.5rem)] max-h-[610px] flex-col overflow-hidden rounded-2xl border border-[#C6A15B]/55 bg-[#F3EBDD] text-[#252B27] shadow-[0_28px_70px_-18px_rgba(10,25,20,0.75)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[590px] sm:w-[410px] sm:max-w-[calc(100vw-3rem)]"
        >
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#C6A15B]/35 bg-[#142D26] px-4 py-3.5 text-[#F3EBDD]">
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C6A15B]/65 bg-[#214638] text-[#C6A15B]"
              >
                <Compass className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-heading text-xl font-medium leading-tight text-[#F3EBDD]">
                  Maharashtra Travel Assistant
                </h2>
                <p className="truncate text-[11px] text-[#D3C9B7]">
                  Built-in guide · {DESTINATIONS.length} curated destinations
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearChat}
                aria-label="Clear chat"
                title="Clear chat"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#F3EBDD]/20 bg-[#214638]/75 px-2.5 text-[11px] font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close chat"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F3EBDD]/20 bg-[#214638]/75 text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Quick Category Buttons */}
          <div className="shrink-0 border-b border-[#142D26]/12 bg-[#214638] px-3 py-2.5">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {QUICK_QUESTIONS.map(({ label, query }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => submitQuery(query)}
                  className="shrink-0 rounded-md border border-[#C6A15B]/45 bg-[#142D26]/80 px-2.5 py-1.5 text-[11px] font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#142D26] whitespace-nowrap"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Message Feed */}
          <div
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4 [scrollbar-width:thin]"
          >
            {messages.map((message) => {
              const isUser = message.sender === 'user';
              return (
                <div
                  key={message.id}
                  className={`chat-message-enter flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm ${
                      isUser
                        ? 'rounded-br-sm border border-[#C6A15B]/35 bg-[#142D26] text-[#F3EBDD]'
                        : 'rounded-bl-sm border border-[#142D26]/12 bg-[#FFFDF7] text-[#252B27]'
                    }`}
                  >
                    <p>{message.text}</p>

                    {/* Day-Wise Itinerary */}
                    {message.itinerary && message.itinerary.length > 0 && (
                      <div className="mt-3 space-y-2.5 border-t border-[#142D26]/10 pt-3">
                        {message.itinerary.map((dayPlan) => (
                          <div
                            key={dayPlan.day}
                            className="rounded-lg border border-[#C6A15B]/40 bg-[#F3EBDD]/75 p-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-[#142D26] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#D7B574] uppercase">
                                Day {dayPlan.day}
                              </span>
                              <span className="min-w-0 truncate font-heading text-base font-semibold text-[#142D26]">
                                {dayPlan.title}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#4E5650]">
                              {dayPlan.tip}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {message.note && (
                      <p className="mt-2.5 flex items-start gap-1.5 border-t border-[#142D26]/10 pt-2 text-[11px] leading-relaxed text-[#4E5650]">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B6B2E]" />
                        <span>{message.note}</span>
                      </p>
                    )}
                  </div>

                  {/* Destination Cards */}
                  {!isUser && message.destinations && message.destinations.length > 0 && (
                    <div className="mt-2.5 w-full space-y-2.5">
                      {message.destinations.map((destination) => {
                        const inTrip = tripIds.includes(destination.id);
                        return (
                          <article
                            key={`${message.id}-${destination.id}`}
                            className="overflow-hidden rounded-xl border border-[#142D26]/14 bg-[#FFFDF7] shadow-[0_10px_24px_-18px_rgba(20,45,38,0.3)] transition-colors hover:border-[#C6A15B]"
                          >
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#142D26]">
                              <img
                                src={destination.image}
                                alt={`${destination.name} in ${destination.region}`}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover object-center"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/85 via-[#142D26]/18 to-transparent"
                              />
                              <span className="pointer-events-none absolute left-2.5 top-2.5 rounded border border-[#C6A15B]/55 bg-[#142D26]/85 px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.14em] text-[#D7B574] uppercase backdrop-blur-sm">
                                {destination.category}
                              </span>
                              <span className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#F3EBDD]">
                                <MapPin className="h-3 w-3 shrink-0 text-[#C6A15B]" />
                                <span className="truncate">{destination.region}</span>
                              </span>
                            </div>

                            <div className="p-3">
                              <h3 className="font-heading text-xl font-medium leading-tight text-[#142D26]">
                                {destination.name}
                              </h3>
                              <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#4E5650]">
                                {destination.description}
                              </p>

                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4E5650]">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="h-3 w-3 text-[#8B6B2E]" />
                                  {destination.bestTime}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-[#8B6B2E]" />
                                  {destination.duration}
                                </span>
                              </div>

                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenDetails(destination)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md border border-[#C6A15B] bg-[#C6A15B] px-2.5 py-2 text-[11.5px] font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onAddToTrip(destination)}
                                  className={`inline-flex items-center justify-center gap-1 rounded-md border px-2.5 py-2 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                                    inTrip
                                      ? 'border-[#214638] bg-[#214638] text-[#F3EBDD] hover:bg-[#142D26]'
                                      : 'border-[#142D26]/22 bg-transparent text-[#142D26] hover:border-[#C6A15B] hover:bg-[#F3EBDD]'
                                  }`}
                                >
                                  {inTrip ? (
                                    <>
                                      <Check className="h-3.5 w-3.5" />
                                      Added
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="h-3.5 w-3.5" />
                                      Add to Trip
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {/* Follow-up Suggestions */}
                  {!isUser && message.followUpSuggestions && message.followUpSuggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.followUpSuggestions.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => submitQuery(prompt)}
                          className="rounded-md border border-[#142D26]/18 bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-medium text-[#142D26] transition-colors hover:border-[#C6A15B] hover:bg-[#142D26] hover:text-[#F3EBDD]"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isThinking && (
              <div className="chat-message-enter flex items-start">
                <div className="rounded-xl rounded-bl-sm border border-[#142D26]/12 bg-[#FFFDF7] px-3.5 py-2.5 text-xs text-[#4E5650] shadow-sm">
                  Finding matching destinations...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-[#142D26]/14 bg-[#142D26] p-3"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="assistant-chat-input" className="sr-only">
                Ask Maharashtra Travel Assistant
              </label>
              <input
                ref={inputRef}
                id="assistant-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about forts, waterfalls, 2-day trips..."
                className="min-w-0 flex-1 rounded-lg border border-[#F3EBDD]/20 bg-[#FFFDF7] px-3.5 py-2.5 text-sm text-[#252B27] placeholder-[#4E5650]/75 transition-colors focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/50"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#C6A15B] bg-[#C6A15B] text-[#142D26] transition-colors hover:bg-[#D7B574] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10.5px] text-[#D3C9B7]/85">
              Rule-based guide using Hidden Maharashtra&apos;s curated dataset · No API or login required
            </p>
          </form>
        </section>
      )}

      {/* Floating Circular Chat Button */}
      <button
        id="travel-assistant-toggle"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          isOpen ? 'Close Maharashtra Travel Assistant' : 'Open Maharashtra Travel Assistant'
        }
        aria-expanded={isOpen}
        aria-controls="travel-assistant-window"
        title="Maharashtra Travel Assistant"
        className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#C6A15B] bg-[#142D26] text-[#F3EBDD] shadow-[0_14px_34px_-10px_rgba(10,25,20,0.85)] transition-all duration-200 hover:scale-105 hover:bg-[#214638] hover:text-[#D7B574] focus-visible:outline-offset-4 sm:bottom-6 sm:right-6"
      >
        {isOpen ? (
          <X className="h-6 w-6 text-[#C6A15B]" strokeWidth={1.8} />
        ) : (
          <MessageCircle className="h-6 w-6 text-[#C6A15B]" strokeWidth={1.8} />
        )}
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-[#142D26] bg-[#C6A15B]"
          />
        )}
      </button>
    </>
  );
};
