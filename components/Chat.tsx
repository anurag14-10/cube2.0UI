"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChartLine,
  Check,
  Compass,
  Copy,
  FileText,
  MessagesSquare,
  Mic,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import { sourceLabel, visibleWhileStreaming } from "@/lib/answer";
import { t, type Lang } from "@/lib/i18n";
import { chatStore, OPEN_EVENT } from "./chat-store";
import { CompanionAvatar, cx } from "./ui";

export type ChatJob = { id: string; label: string; starter: string };
type Model = { id: string; label: string; available: boolean; reason: string | null };
type Health = { models: Model[]; default_model: string | null; reason: string | null };
type Msg = {
  key: string;
  role: "user" | "assistant" | "error";
  text: string;
  sources?: string[];
  next?: string[];
  activity?: string;
  streaming?: boolean;
  stopped?: boolean;
  /** For an error: the question to send again. */
  retry?: { text: string; job: string | null };
};

export const JOB_EVENT = "cube:job";

const JOB_ICONS: Record<string, LucideIcon> = {
  "understand-the-package": BookOpen,
  "prepare-a-case": FileText,
  "prepare-for-a-conversation": MessagesSquare,
  "get-clarity-on-execution": Compass,
  "analyse-usage-update-the-package": ChartLine,
};

/** Ask a Chat on the page to run a job (used by job buttons outside the chat). */
export function runJob(job: ChatJob) {
  window.dispatchEvent(new CustomEvent(JOB_EVENT, { detail: job }));
}

type Speech = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: () => void;
  start: () => void;
  stop: () => void;
};

let keySeq = 0;
const key = () => `m${++keySeq}`;
const NEAR_BOTTOM = 96;

function urlConversation(): string | null {
  const c = new URLSearchParams(window.location.search).get("c");
  return c && /^[A-Za-z0-9-]{8,64}$/.test(c) ? c : null;
}

/** Keeps the open conversation in the address bar (?c=…) without a server round trip. */
function setUrlConversation(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("c", id);
  else url.searchParams.delete("c");
  window.history.replaceState(window.history.state, "", url);
}

export default function Chat({
  companion,
  persona,
  lang,
  jobs = [],
  variant = "web",
  autoStart,
  intro,
  persist = true,
}: {
  companion: { slug: string; name: string; letter: string; color: "sage" | "clay" | "ink" };
  persona: string;
  lang: Lang;
  jobs?: ChatJob[];
  variant?: "web" | "phone" | "decision";
  /** Sent once when the chat is ready (the decision card). */
  autoStart?: ChatJob;
  /** Shown at the top of the conversation (a greeting, the source of a card). */
  intro?: ReactNode;
  /** Keep the conversation in the URL so a reload reopens it. */
  persist?: boolean;
}) {
  const s = t(lang);
  const phone = variant === "phone";
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);
  const [offReason, setOffReason] = useState<string | null>(null);
  const [model, setModel] = useState("");
  const [lockedModel, setLockedModel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const conversation = useRef<{ id: string | null; job: string | null }>({ id: null, job: null });
  const abort = useRef<AbortController | null>(null);
  const recog = useRef<Speech | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);
  const started = useRef(false);
  const busyRef = useRef(false);

  const ready = health !== null && !offReason;

  // --- health, voice, the conversation in the URL -----------------------------------------
  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((h: Health) => {
        setHealth(h);
        setModel((m) => m || h.default_model || "");
        setOffReason(h.reason);
      })
      .catch(() => {
        setHealth({ models: [], default_model: null, reason: s.apiDown });
        setOffReason(s.apiDown);
      });
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setCanSpeak(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, [s.apiDown]);

  const reset = useCallback(() => {
    abort.current?.abort();
    conversation.current = { id: null, job: null };
    setMessages([]);
    setLockedModel(null);
    chatStore.set({ conversationId: null });
    if (persist) setUrlConversation(null);
  }, [persist]);

  const load = useCallback(
    async (id: string) => {
      abort.current?.abort();
      setLoading(true);
      try {
        const r = await fetch(`/api/conversations/${id}`, { cache: "no-store" });
        if (!r.ok) throw new Error();
        const data = (await r.json()) as {
          conversation: { id: string; job: string | null; model: string };
          messages: { role: Msg["role"]; text: string; sources: string[]; next: string[]; stopped: boolean }[];
        };
        conversation.current = { id: data.conversation.id, job: data.conversation.job };
        setLockedModel(data.conversation.model);
        setModel(data.conversation.model);
        stick.current = true;
        setMessages(data.messages.map((m) => ({ ...m, key: key() })));
        chatStore.set({ conversationId: id });
        if (persist) setUrlConversation(id);
      } catch {
        reset();
        setMessages([{ key: key(), role: "error", text: s.conversationMissing }]);
      } finally {
        setLoading(false);
      }
    },
    [persist, reset, s.conversationMissing],
  );

  useEffect(() => {
    if (!persist) return;
    const id = urlConversation();
    if (id) load(id);
    // Only on mount: later changes come from this component or from OPEN_EVENT.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string | null>).detail;
      if (busyRef.current) abort.current?.abort();
      if (id) load(id);
      else reset();
      inputRef.current?.focus();
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [load, reset]);

  // --- scrolling: follow the answer only while the reader is at the bottom ------------------
  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
    stick.current = near;
    setAtBottom(near);
  };
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);
  const jumpToLatest = () => {
    const el = listRef.current;
    if (!el) return;
    stick.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  // --- composer ---------------------------------------------------------------------------
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const patchLast = (patch: Partial<Msg> | ((m: Msg) => Partial<Msg>)) =>
    setMessages((ms) => {
      const last = ms[ms.length - 1];
      if (!last || last.role !== "assistant") return ms;
      const p = typeof patch === "function" ? patch(last) : patch;
      return [...ms.slice(0, -1), { ...last, ...p }];
    });

  const setBusyBoth = (b: boolean) => {
    busyRef.current = b;
    setBusy(b);
    chatStore.set({ busy: b });
  };

  const send = useCallback(
    async (raw: string, job?: string | null) => {
      const text = raw.trim();
      if (!text || busyRef.current || !ready) return;
      if (job !== undefined) conversation.current.job = job;
      const jobNow = conversation.current.job;
      setInput("");
      setBusyBoth(true);
      stick.current = true;
      setAtBottom(true);
      setMessages((ms) => [
        ...ms,
        { key: key(), role: "user", text },
        { key: key(), role: "assistant", text: "", streaming: true },
      ]);
      const ctrl = new AbortController();
      abort.current = ctrl;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({
            message: text,
            conversation_id: conversation.current.id,
            companion: companion.slug,
            persona,
            lang,
            job: jobNow,
            model: model || null,
          }),
        });
        if (!res.ok || !res.body) {
          const detail = await res.json().catch(() => null);
          throw new Error(detail?.error || s.apiDown);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
          let cut;
          while ((cut = buf.indexOf("\n\n")) >= 0) {
            const block = buf.slice(0, cut);
            buf = buf.slice(cut + 2);
            const data = block
              .split("\n")
              .filter((l) => l.startsWith("data:"))
              .map((l) => l.slice(5).trimStart())
              .join("\n");
            if (!data) continue;
            const ev = JSON.parse(data);
            if (ev.type === "start") {
              conversation.current.id = ev.conversation_id;
              setLockedModel(ev.model);
              chatStore.set({ conversationId: ev.conversation_id });
              if (persist) setUrlConversation(ev.conversation_id);
            } else if (ev.type === "delta") patchLast((m) => ({ text: m.text + ev.text }));
            else if (ev.type === "tool") patchLast({ activity: ev.label });
            else if (ev.type === "done") {
              patchLast({ text: ev.text, next: ev.next, sources: ev.sources, streaming: false, activity: undefined });
            } else if (ev.type === "error") {
              setMessages((ms) => [...ms.slice(0, -1), { key: key(), role: "error", text: ev.message, retry: { text, job: jobNow } }]);
            }
          }
        }
        // The stream ended without a final event (e.g. the server restarted).
        patchLast((m) => (m.streaming ? { streaming: false, activity: undefined, stopped: true } : {}));
      } catch (e) {
        if ((e as Error).name === "AbortError") {
          patchLast((m) => ({ streaming: false, activity: undefined, stopped: true, text: visibleWhileStreaming(m.text) }));
        } else {
          setMessages((ms) => [
            ...ms.slice(0, -1),
            { key: key(), role: "error", text: (e as Error).message || s.apiDown, retry: { text, job: jobNow } },
          ]);
        }
      } finally {
        setBusyBoth(false);
        abort.current = null;
        chatStore.touch();
      }
    },
    [ready, companion.slug, persona, lang, model, persist, s.apiDown],
  );

  useEffect(() => {
    const onJob = (e: Event) => {
      const job = (e as CustomEvent<ChatJob>).detail;
      send(job.starter, job.id);
    };
    window.addEventListener(JOB_EVENT, onJob);
    return () => window.removeEventListener(JOB_EVENT, onJob);
  }, [send]);

  useEffect(() => {
    if (autoStart && !started.current && ready) {
      started.current = true;
      send(autoStart.starter, autoStart.id);
    }
  }, [autoStart, ready, send]);

  useEffect(() => () => abort.current?.abort(), []);

  // --- voice and sharing ------------------------------------------------------------------
  function toggleMic() {
    if (listening) {
      recog.current?.stop();
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => Speech; webkitSpeechRecognition?: new () => Speech };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-IN";
    r.interimResults = true;
    let heard = "";
    r.onresult = (e) => {
      heard = Array.from(e.results)
        .map((res) => res[0].transcript)
        .join(" ");
      setInput(heard);
    };
    r.onend = () => {
      setListening(false);
      if (phone && heard.trim()) send(heard);
    };
    r.onerror = () => setListening(false);
    recog.current = r;
    setListening(true);
    r.start();
  }

  function listen(text: string) {
    const u = new SpeechSynthesisUtterance(text.replace(/[`*_#>|]/g, ""));
    u.lang = "en-IN";
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  async function copy(m: Msg) {
    await navigator.clipboard.writeText(m.text).catch(() => {});
    setCopied(m.key);
    setTimeout(() => setCopied((c) => (c === m.key ? null : c)), 1500);
  }

  async function share(text: string) {
    if (navigator.share) await navigator.share({ text }).catch(() => {});
    else await navigator.clipboard.writeText(text).catch(() => {});
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant" && !m.streaming);
  const empty = messages.length === 0 && !loading;
  const models = health?.models ?? [];
  const lockedLabel = lockedModel ? (models.find((m) => m.id === lockedModel)?.label ?? lockedModel) : null;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        onScroll={onScroll}
        className={cx("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain", phone ? "p-5" : "px-5 pb-4 pt-5 sm:px-6")}
        aria-live="polite"
        aria-busy={busy}
      >
        {intro}

        {offReason && (
          <p role="status" className="rounded-xl bg-clay-soft px-4 py-3 text-sm text-clay-dark">
            <b>{s.chatOff}.</b> {offReason}
          </p>
        )}

        {loading && <p className="text-sm text-muted">{s.loadingConversation}</p>}

        {empty && variant === "web" && !intro && (
          <div className="m-auto flex w-full max-w-2xl flex-col items-center py-6 text-center">
            <CompanionAvatar letter={companion.letter} color={companion.color} size={60} />
            <h2 className="m-0 mt-4 font-serif text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">
              {s.greeting(companion.name)}
            </h2>
            <p className="m-0 mt-2 max-w-md text-sm leading-relaxed text-ink-2">{s.intro}</p>
            {jobs.length > 0 && (
              <div className="mt-8 grid w-full gap-3 text-left sm:grid-cols-2">
                {jobs.map((j) => {
                  const Icon = JOB_ICONS[j.id] ?? Sparkles;
                  return (
                    <button
                      key={j.id}
                      type="button"
                      disabled={busy || !ready}
                      onClick={() => send(j.starter, j.id)}
                      className="group flex items-start gap-3 rounded-2xl border border-line bg-card p-4 text-left transition duration-150 hover:-translate-y-px hover:border-clay/40 hover:shadow-[0_8px_24px_-12px_rgba(168,74,40,0.35)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none sm:odd:last:col-span-2"
                    >
                      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-clay-soft text-clay transition-colors group-hover:bg-clay group-hover:text-white">
                        <Icon size={17} aria-hidden />
                      </span>
                      <span className="min-w-0 grow">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                          {j.label}
                          <ArrowRight
                            size={14}
                            aria-hidden
                            className="-translate-x-1 text-clay opacity-0 transition duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                          />
                        </span>
                        <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-muted">{j.starter}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {messages.map((m) =>
          m.role === "user" ? (
            <div
              key={m.key}
              className={cx(
                "max-w-[85%] self-end whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5",
                phone ? "bg-sage-soft text-[15px]" : "rounded-br-md bg-sage-softer text-sm text-sage-ink",
              )}
            >
              {m.text}
            </div>
          ) : m.role === "error" ? (
            <div key={m.key} role="alert" className="flex flex-wrap items-center gap-3 rounded-xl bg-clay-soft px-4 py-3 text-sm text-clay-dark">
              <span className="grow">{m.text}</span>
              {m.retry && (
                <button
                  type="button"
                  disabled={busy || !ready}
                  onClick={() => {
                    setMessages((ms) => ms.filter((x) => x.key !== m.key));
                    send(m.retry!.text, m.retry!.job);
                  }}
                  className="flex min-h-9 items-center gap-1.5 rounded-lg border border-clay px-3 font-medium text-clay disabled:opacity-50"
                >
                  <RotateCcw size={14} aria-hidden /> {s.retry}
                </button>
              )}
            </div>
          ) : (
            <div key={m.key} className="flex items-start gap-2.5">
              {!phone && <CompanionAvatar letter={companion.letter} color={companion.color} size={32} />}
              <article
                className={cx(
                  "flex min-w-0 grow flex-col gap-2 text-sm",
                  phone && "rounded-2xl border border-line bg-card p-4 text-[15px] leading-relaxed",
                )}
              >
                {m.text ? (
                  <div className="prose-cube break-words">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.streaming ? visibleWhileStreaming(m.text) : m.text}</ReactMarkdown>
                  </div>
                ) : null}
                {m.streaming && (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="inline-block h-2 w-2 flex-none animate-pulse rounded-full bg-sage" />
                    <span className="truncate">{m.activity ?? s.working}</span>
                  </div>
                )}
                {m.stopped && <div className="text-xs italic text-muted">{s.stopped}</div>}
                {!m.streaming && m.sources && m.sources.length > 0 && (
                  <div className="flex flex-wrap gap-1.5" aria-label={s.sources}>
                    {m.sources.map((src) => (
                      <span key={src} title={src} className="max-w-full truncate rounded-md border border-line-2 px-2.5 py-0.5 text-xs text-ink-2">
                        {s.sources} · {sourceLabel(src)}
                      </span>
                    ))}
                  </div>
                )}
                {!m.streaming && m.text && !phone && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => copy(m)}
                      className="flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs text-muted hover:bg-paper hover:text-ink"
                    >
                      {copied === m.key ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
                      {copied === m.key ? s.copied : s.copy}
                    </button>
                  </div>
                )}
                {!m.streaming && phone && m.text && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => share(m.text)}
                      className="flex min-h-11 grow items-center justify-center gap-2 rounded-xl bg-clay font-semibold text-white"
                    >
                      <Share2 size={16} aria-hidden /> {s.share}
                    </button>
                    <button
                      type="button"
                      onClick={() => listen(m.text)}
                      className="flex min-h-11 grow items-center justify-center gap-2 rounded-xl border border-line-2 bg-card"
                    >
                      <Volume2 size={16} aria-hidden /> {s.listen}
                    </button>
                  </div>
                )}
                {!m.streaming && m === lastAssistant && m.next && m.next.length > 0 && (
                  <div className={cx("flex gap-2", variant === "decision" ? "flex-col" : "flex-wrap")}>
                    {m.next.map((n, k) => (
                      <button
                        key={n}
                        type="button"
                        disabled={busy || !ready}
                        onClick={() => send(n)}
                        className={cx(
                          "rounded-xl px-3.5 py-2 text-left font-medium disabled:cursor-not-allowed disabled:opacity-60",
                          variant === "decision"
                            ? cx("min-h-[52px] text-base", k === 0 ? "bg-clay text-white" : "border border-line-2 bg-card")
                            : "min-h-10 border border-clay bg-card text-[13px] text-clay hover:bg-clay-soft",
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            </div>
          ),
        )}
      </div>

      {!atBottom && messages.length > 0 && (
        <button
          type="button"
          onClick={jumpToLatest}
          className="absolute left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line-2 bg-card px-3 py-1.5 text-xs font-medium text-ink shadow-sm"
          style={{ bottom: phone ? 104 : 120 }}
        >
          <ArrowDown size={13} aria-hidden /> {s.jumpToLatest}
        </button>
      )}

      <div className={cx("flex-none", phone ? "border-t border-line bg-card px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3" : "px-4 pb-4 pt-2 sm:px-6")}>
        {empty && jobs.length > 0 && phone && (
          <div className="mb-3">
            <div className={cx("grid gap-2", !phone && "sm:grid-cols-2")}>
              {jobs.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  disabled={busy || !ready}
                  onClick={() => send(j.starter, j.id)}
                  className="rounded-2xl border border-line-2 bg-card px-4 py-3.5 text-left text-[17px] text-ink hover:bg-paper disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {j.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className={cx("flex items-end gap-2", !phone &&
              "rounded-2xl border border-line-2 bg-card py-1.5 pl-4 pr-1.5 shadow-[0_1px_2px_rgba(31,27,22,0.05),0_6px_20px_-10px_rgba(31,27,22,0.15)] transition focus-within:border-clay/60 focus-within:ring-4 focus-within:ring-clay/10",
          )}
        >
          {phone && canSpeak && (
            <button
              type="button"
              onClick={toggleMic}
              disabled={!ready}
              aria-label={s.speak}
              aria-pressed={listening}
              className={cx(
                "flex h-14 w-14 flex-none items-center justify-center rounded-full text-white disabled:opacity-50",
                listening ? "animate-pulse bg-sage" : "bg-clay",
              )}
            >
              <Mic size={24} aria-hidden />
            </button>
          )}
          <label htmlFor={`ask-${variant}`} className="sr-only">
            {s.askPlaceholder(companion.name)}
          </label>
          <textarea
            id={`ask-${variant}`}
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={listening ? s.listening : phone ? s.speakOrType : s.askPlaceholder(companion.name)}
            disabled={!ready}
            className={cx(
              "max-h-40 min-h-11 min-w-0 grow resize-none border-0 bg-transparent py-2.5 text-[15px] leading-6 text-ink outline-none placeholder:text-muted disabled:cursor-not-allowed",
              phone && "rounded-xl border border-line-2 px-3",
            )}
          />
          {!phone && canSpeak && (
            <button
              type="button"
              onClick={toggleMic}
              disabled={!ready}
              aria-label={s.speak}
              aria-pressed={listening}
              className={cx(
                "flex h-11 w-11 flex-none items-center justify-center rounded-xl transition-colors disabled:opacity-40",
                listening ? "animate-pulse bg-sage-soft text-sage-ink" : "text-muted hover:bg-paper hover:text-ink",
              )}
            >
              <Mic size={18} aria-hidden />
            </button>
          )}
          {busy ? (
            <button
              type="button"
              onClick={() => abort.current?.abort()}
              aria-label={s.stop}
              title={s.stop}
              className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-ink text-card transition-colors hover:bg-ink-2"
            >
              <Square size={14} fill="currentColor" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              aria-label={s.send}
              title={s.send}
              disabled={!input.trim() || !ready}
              className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-clay text-white transition-colors hover:bg-clay-dark disabled:bg-line-3 disabled:text-muted"
            >
              <ArrowUp size={18} strokeWidth={2.25} aria-hidden />
            </button>
          )}
        </form>

        {!phone && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 text-xs text-muted">
            {lockedLabel ? (
              <span>
                {s.modelLabel}: {lockedLabel}
              </span>
            ) : (
              ready && models.some((m) => m.available) && (
                <label className="flex items-center gap-1.5">
                  {s.modelLabel}
                  <select
                    value={model}
                    disabled={!ready}
                    onChange={(e) => setModel(e.target.value)}
                    className="cursor-pointer rounded-lg border border-line bg-paper px-2 py-1 text-xs font-medium text-ink hover:border-line-2 disabled:opacity-60"
                  >
                    {models.map((mo) => (
                      <option key={mo.id} value={mo.id} disabled={!mo.available}>
                        {mo.label}
                      </option>
                    ))}
                  </select>
                </label>
              )
            )}
            {messages.length > 0 && (
              <button type="button" onClick={reset} className="flex items-center gap-1 font-medium text-clay">
                <RotateCcw size={12} aria-hidden /> {s.newChat}
              </button>
            )}
            <span className="hidden 2xl:inline">{s.enterHint}</span>
            <span className="grow" />
            <span className="hidden sm:inline">{s.harness}</span>
          </div>
        )}
      </div>
    </div>
  );
}
