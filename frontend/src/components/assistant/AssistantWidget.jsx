import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { assistantApi } from '../../services/index.js';
import { getApiError } from '../../services/api.js';
import { ASSISTANT_EVENT } from '../../lib/assistant.js';
import { cn } from '../../lib/utils.js';

const WELCOME_ID = 'urugo-assistant-welcome';
const PROPERTY_LINK_PATTERN =
  /\[([^\]]+)\]\((\/properties\/[^)\s]+)\)|(\/properties\/[a-z0-9-]+)/gi;

function MessageContent({ content, onNavigate, dark = false }) {
  const text = String(content || '');
  const nodes = [];
  const pattern = new RegExp(PROPERTY_LINK_PATTERN.source, 'gi');
  let lastIndex = 0;
  let match = pattern.exec(text);

  while (match) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));

    const path = match[2] || match[3];
    const label = match[1] || path;
    nodes.push(
      <Link
        key={`${path}-${match.index}`}
        to={path}
        onClick={onNavigate}
        className={cn(
          'font-semibold underline decoration-gold/50 underline-offset-2 transition',
          dark ? 'text-gold-light hover:text-gold' : 'text-gold-dark hover:text-forest-800'
        )}
      >
        {label}
      </Link>
    );

    lastIndex = match.index + match[0].length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes.length ? nodes : text;
}

export default function AssistantWidget() {
  const { t, locale } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState(() => [
    { id: WELCOME_ID, role: 'assistant', content: t('assistant.greeting'), welcome: true },
  ]);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    setMessages((current) =>
      current.map((message) =>
        message.welcome ? { ...message, content: t('assistant.greeting') } : message
      )
    );
  }, [locale, t]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    const onOpenAssistant = (event) => {
      setOpen(true);
      const prompt = String(event.detail?.prompt || '').trim();
      if (prompt) setInput(prompt);
    };
    window.addEventListener(ASSISTANT_EVENT, onOpenAssistant);
    return () => window.removeEventListener(ASSISTANT_EVENT, onOpenAssistant);
  }, []);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, sending, open]);

  const send = async (value) => {
    const text = String(value ?? input).trim();
    if (!text || sending) return;

    const userMessage = { id: `user-${Date.now()}`, role: 'user', content: text };
    const nextMessages = [...messages, userMessage];
    const history = messages
      .filter((message) => !message.welcome)
      .map(({ role, content }) => ({ role, content }));

    const requestId = ++requestIdRef.current;
    setInput('');
    setError('');
    setMessages(nextMessages);
    setSending(true);

    try {
      const data = await assistantApi.chat({
        messages: [...history, { role: 'user', content: text }].slice(-10),
        locale,
        page: location.pathname,
      });
      if (requestId !== requestIdRef.current) return;
      setMessages([
        ...nextMessages,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data?.reply || t('assistant.error'),
          listings: Array.isArray(data?.listings) ? data.listings : [],
        },
      ]);
    } catch (requestError) {
      if (requestId !== requestIdRef.current) return;
      const { message } = getApiError(requestError, t('assistant.error'));
      setError(message);
    } finally {
      if (requestId === requestIdRef.current) setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    send();
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  const clearConversation = () => {
    requestIdRef.current += 1;
    setMessages([
      { id: WELCOME_ID, role: 'assistant', content: t('assistant.greeting'), welcome: true },
    ]);
    setInput('');
    setError('');
    setSending(false);
  };

  const showSuggestions = messages.length === 1 && !sending;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('assistant.open')}
          aria-expanded={open}
          aria-controls="urugo-assistant"
          title={t('assistant.open')}
          className="fixed bottom-24 right-4 z-[90] flex h-14 w-14 items-center justify-center rounded-full bg-forest-950 text-cream shadow-card transition hover:-translate-y-0.5 hover:bg-forest-800 sm:bottom-6 sm:right-6"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-forest-950 ring-2 ring-cream">
            <Sparkles className="h-2.5 w-2.5" />
          </span>
        </button>
      )}

      {open && (
        <section
          id="urugo-assistant"
          role="dialog"
          aria-label={t('assistant.title')}
          className="fixed bottom-24 left-3 right-3 z-[100] flex h-[min(34rem,calc(100dvh-7rem))] flex-col overflow-hidden rounded-3xl border border-forest-900/15 bg-cream/95 shadow-card backdrop-blur-xl sm:bottom-6 sm:left-auto sm:right-6 sm:w-[25rem]"
        >
          <header className="flex items-center gap-3 bg-forest-950 px-4 py-3 text-cream">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t('assistant.title')}</p>
              <p className="truncate text-[0.64rem] text-cream/55">{t('assistant.subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={clearConversation}
              aria-label={t('assistant.clear')}
              title={t('assistant.clear')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream/15 text-cream/70 transition hover:bg-cream/10 hover:text-cream"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('assistant.close')}
              title={t('assistant.close')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream/15 text-cream/70 transition hover:bg-cream/10 hover:text-cream"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div
            ref={scrollRef}
            data-no-translate
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((message) => {
              const listings = message.role === 'assistant' ? message.listings || [] : [];

              return (
                <div
                  key={message.id}
                  className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'min-w-0 space-y-2',
                      message.role === 'user' ? 'max-w-[88%]' : 'max-w-[92%]'
                    )}
                  >
                    <div
                      className={cn(
                        'whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.8rem] leading-6',
                        message.role === 'user'
                          ? 'rounded-br-md bg-forest-950 text-cream'
                          : 'rounded-bl-md border border-forest-900/10 bg-white/70 text-charcoal'
                      )}
                    >
                      <MessageContent
                        content={message.content}
                        onNavigate={() => setOpen(false)}
                        dark={message.role === 'user'}
                      />
                    </div>

                    {listings.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="px-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold-dark">
                          {t('assistant.listings')}
                        </p>
                        {listings.map((listing) => (
                          <Link
                            key={listing.slug}
                            to={`/properties/${listing.slug}`}
                            onClick={() => setOpen(false)}
                            className="block rounded-xl border border-forest-900/10 bg-white/60 px-3 py-2 transition hover:border-gold/40 hover:bg-white/80"
                          >
                            <span
                              className="line-clamp-1 block text-[0.7rem] font-semibold text-forest-950"
                              data-no-translate
                            >
                              {listing.title}
                            </span>
                            <span className="mt-0.5 flex items-center justify-between gap-2 text-[0.6rem] text-charcoal/50">
                              <span className="truncate" data-no-translate>
                                {listing.location}
                              </span>
                              <span className="shrink-0 font-semibold text-forest-800">
                                {listing.currency || 'RWF'}{' '}
                                {Number(listing.price || 0).toLocaleString()}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-forest-900/10 bg-white/70 px-3.5 py-2.5 text-[0.8rem] text-charcoal/60">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t('assistant.thinking')}
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="mx-4 mb-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[0.7rem] leading-5 text-red-700">
              {error}
            </p>
          )}

          {showSuggestions && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-2">
              {[1, 2, 3].map((index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => send(t(`assistant.suggestion${index}`))}
                  className="rounded-full border border-forest-900/10 bg-white/60 px-3 py-1.5 text-left text-[0.66rem] font-semibold text-forest-900 transition hover:border-gold/50 hover:text-forest-950"
                >
                  {t(`assistant.suggestion${index}`)}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="border-t border-forest-900/10 p-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={t('assistant.placeholder')}
                aria-label={t('assistant.placeholder')}
                autoComplete="off"
                maxLength={1000}
                className="field h-11 min-w-0 flex-1 rounded-full px-4 text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                aria-label={t('assistant.send')}
                title={t('assistant.send')}
                className="btn-primary h-11 w-11 shrink-0 rounded-full p-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[0.6rem] leading-4 text-charcoal/45">
              {t('assistant.disclaimer')}
            </p>
          </form>
        </section>
      )}
    </>
  );
}
