"use client";

import { useSyncExternalStore } from "react";

/**
 * What the parts of a page around the chat need to know about it: whether it is answering
 * (job buttons wait), which conversation is open, and when the saved list changed.
 */
type State = { busy: boolean; conversationId: string | null; version: number };

let state: State = { busy: false, conversationId: null, version: 0 };
const listeners = new Set<() => void>();
const SERVER: State = { busy: false, conversationId: null, version: 0 };

export const chatStore = {
  get: () => state,
  set(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  /** The saved conversations changed: lists refetch. */
  touch() {
    chatStore.set({ version: state.version + 1 });
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useChatState(): State {
  return useSyncExternalStore(chatStore.subscribe, chatStore.get, () => SERVER);
}

export const OPEN_EVENT = "cube:open-conversation";

/** Ask the chat on the page to open a saved conversation, or start a new one (null). */
export function openConversation(id: string | null) {
  window.dispatchEvent(new CustomEvent<string | null>(OPEN_EVENT, { detail: id }));
}
