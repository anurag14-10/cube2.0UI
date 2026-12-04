"use client";

import { runJob, type ChatJob } from "./Chat";
import { useChatState } from "./chat-store";
import { cx } from "./ui";

/** Starts a job in the chat on the page; waits while the chat is answering. */
export default function JobButton({ job, primary = false }: { job: ChatJob; primary?: boolean }) {
  const { busy } = useChatState();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => runJob(job)}
      className={cx(
        "block w-full rounded-[10px] px-3 py-2.5 text-left text-ink hover:bg-clay-soft disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-paper",
        primary ? "bg-clay-soft font-medium" : "bg-paper",
      )}
    >
      {job.label}
    </button>
  );
}
