"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
/**
 * KiwiChat - Simple Next.js client component (TypeScript + Tailwind)
 * Drop this file into your app as a client component (e.g. app/chat/page.tsx or components/ChatPage.tsx)
 *
 * Behavior change requested:
 * - By default the UI should act like a NEW unsaved chat until the user clicks an existing chat in the sidebar.
 * - If the chat is "new" (unsaved) we send only the `message` to POST /api/v1/user/chat (no chatId) — backend will create a chat and return chatId.
 * - If the user clicked an existing chat, we send message + chatId to the same endpoint.
 *
 * This single-file component implements that behavior and includes TypeScript runtime validation.
 */

// ---------------------- Types ----------------------

type Role = "user" | "assistant" | "system";

type Message = {
  role: Role;
  content: string;
  tokens?: number;
};

type ChatSummary = {
  _id: string;
  title?: string | null;
  updatedAt?: string;
};

type Chat = {
  _id: string; // for a new unsaved chat we'll use "new" until server returns real id
  title?: string | null;
  messages: Message[];
  createdAt?: string;
  updatedAt?: string;
};

// ---------------------- Runtime validation helpers ----------------------

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function validateMessageContent(content: unknown): string {
  if (!isNonEmptyString(content)) throw new Error("Message cannot be empty");
  const s = (content as string).trim();
  if (s.length > 5000) throw new Error("Message is too long (max 5000 chars)");
  return s;
}

function validateTitle(title: unknown): string | undefined {
  if (!title) return undefined;
  if (typeof title !== "string") return undefined;
  const t = title.trim();
  if (t.length === 0) return undefined;
  if (t.length > 120) return t.slice(0, 120);
  return t;
}

// ---------------------- Small API helpers ----------------------

const API = {
    
  async fetchChats(): Promise<ChatSummary[]> {
    const token = localStorage.getItem("token"); 
   
    const res = await fetch("http://localhost:8000/api/v1/user/chat", { credentials: "include" , headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },} ) ;
    if (!res.ok) throw new Error("Failed to fetch chats");
    const json = await res.json();
    return json.chats || [];
  },

  async fetchChatById(chatId: string): Promise<Chat> {
     const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:8000/api/v1/user/chat/${chatId}`, { credentials: "include",  headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        }, });
    if (!res.ok) throw new Error("Failed to fetch chat");
    const json = await res.json();
    // backend returns chat object under json.chat
    return json.chat;
  },

  /**
   * Sends a message to the unified endpoint that either creates a new chat (no chatId)
   * or appends to an existing chat (with chatId). Backend returns { chatId, message }
   */
  async chatWithAI(chatId: string | null, message: string): Promise<{ chatId: string; assistantMessage: Message }> {
    const body: any = { message };
    if (chatId) body.chatId = chatId;
     const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:8000/api/v1/user/chat`, {
      method: "POST",
      credentials: "include",
      headers: {  Authorization: `Bearer ${token}`,"Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Failed to send message");
    }

    const json = await res.json();
    // expected response: { chatId, message }
    return { chatId: json.chatId, assistantMessage: { role: "assistant", content: json.message } };
  },
};

// ---------------------- UI ----------------------

export default function ChatPage() {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [loadingChats, setLoadingChats] = useState<boolean>(false);
  // selectedChatId === null => unsaved/new chat (default)
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [currentChat, setCurrentChat] = useState<Chat | null>({ _id: "new", title: "New Chat", messages: [] });
  const [loadingChat, setLoadingChat] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [messageInput, setMessageInput] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadChats();
  }, []);

  // when user clicks a chat in the sidebar we set selectedChatId and load it
  useEffect(() => {
    if (selectedChatId) loadChat(selectedChatId);
    else {
      // user hasn't chosen a saved chat — keep a fresh unsaved chat in UI
      setCurrentChat({ _id: "new", title: "New Chat", messages: [] });
    }
  }, [selectedChatId]);

  async function loadChats() {
    setLoadingChats(true);
    setError(null);
    try {
      const data = await API.fetchChats();
      setChats(data);
      // IMPORTANT: do NOT auto-select a chat — default remains the unsaved "New Chat"
    } catch (err: any) {
      setError(err.message || "Unable to load chats");
    } finally {
      setLoadingChats(false);
    }
  }

  async function loadChat(chatId: string) {
    setLoadingChat(true);
    setError(null);
    try {
      const chat = await API.fetchChatById(chatId);
      // ensure messages exist
      setCurrentChat(chat);
    } catch (err: any) {
      setError(err.message || "Unable to load chat");
    } finally {
      setLoadingChat(false);
    }
  }

  function handleSelectChat(chatId: string) {
    // clicking a saved chat: set selectedChatId to its id
    setSelectedChatId(chatId);
  }

  function handleNewChatLocal() {
    // user explicitly wants a brand new unsaved chat (still not persisted until first message)
    setSelectedChatId(null);
    setCurrentChat({ _id: "new", title: "New Chat", messages: [] });
  }

  async function handleSendMessage() {
    setError(null);
    try {
      const content = validateMessageContent(messageInput);

      // If there is no selectedChatId we treat this as a NEW unsaved chat
      const isNew = !selectedChatId;

      // Build user message
      const userMessage: Message = { role: "user", content };

      setSending(true);

      // Optimistic UI: append user message locally
      setCurrentChat((prev) => {
        if (!prev) return { _id: "new", title: "New Chat", messages: [userMessage] };
        return { ...prev, messages: [...prev.messages, userMessage] };
      });

      setMessageInput("");

      // Send to unified endpoint
      const { chatId, assistantMessage } = await API.chatWithAI(selectedChatId, content);

      // If this was a new chat (no selectedChatId) backend created it and returned chatId
      if (isNew) {
        // replace the local "new" id with real id and set as selected
        setSelectedChatId(chatId);

        // update currentChat with assistant message
        setCurrentChat((prev) => {
          const msgs = prev ? [...prev.messages] : [];
          msgs[msgs.length - 1] = userMessage; // ensure last is userMessage
          msgs.push(assistantMessage);
          return { _id: chatId, title: prev?.title || content.slice(0, 40), messages: msgs, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        });

        // Prepend new chat summary into sidebar
        setChats((prev) => {
          const summary: ChatSummary = { _id: chatId, title: validateTitle(content) || content.slice(0, 40), updatedAt: new Date().toISOString() };
          return [summary, ...prev];
        });
      } else {
        // Existing chat — append assistant message to current chat
        setCurrentChat((prev) => {
          if (!prev) return prev;
          const msgs = [...prev.messages];
          // replace optimistic user message if necessary
          msgs[msgs.length - 1] = userMessage;
          msgs.push(assistantMessage);
          return { ...prev, messages: msgs, updatedAt: new Date().toISOString() };
        });

        // Move this chat to top of sidebar
        setChats((prev) => {
          const without = prev.filter((c) => c._id !== selectedChatId);
          const title = prev.find((c) => c._id === selectedChatId)?.title || undefined;
          const updatedSummary: ChatSummary = { _id: selectedChatId as string, title, updatedAt: new Date().toISOString() };
          return [updatedSummary, ...without];
        });
      }

    } catch (err: any) {
      setError(err.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-white">
      {/* Sidebar */}
      <aside className="w-80 border-r border-white/8 p-4 flex flex-col gap-4 bg-black/30">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[var(--kiwi)] text-sm uppercase">Chats</h2>
          <div className="flex gap-2">
            <button
              onClick={loadChats}
              title="Refresh"
              className="px-2 py-1 text-xs border rounded border-white/10"
            >
              Refresh
            </button>
            <button
              onClick={handleNewChatLocal}
              title="New Chat"
              className="px-3 py-1 text-xs bg-[var(--kiwi)] text-black rounded font-bold"
            >
              New
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingChats ? (
            <div className="text-sm text-gray-400">Loading chats…</div>
          ) : chats.length === 0 ? (
            <div className="text-sm text-gray-500">No chats yet — start one!</div>
          ) : (
            <ul className="space-y-2">
              {chats.map((c) => (
                <li
                  key={c._id}
                  onClick={() => handleSelectChat(c._id)}
                  className={`p-3 rounded cursor-pointer hover:bg-white/5 transition flex items-center justify-between ${selectedChatId === c._id ? "bg-white/5 ring-2 ring-[var(--kiwi)]" : ""}`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--kiwi)]">
                      {c.title || "Untitled"}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {c.updatedAt ? new Date(c.updatedAt).toLocaleString() : ""}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">#{c._id.slice(0, 4)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && <div className="text-xs text-red-400">{error}</div>}
      </aside>

      {/* Chat area */}
      <main className="flex-1 p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-mono text-lg text-[var(--kiwi)]">
              {currentChat?.title || "New Chat"}
            </h1>
            <p className="text-xs text-gray-400">
              {currentChat ? `${currentChat.messages.length} messages` : "Create a new chat or select one from the left"}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto mb-4 p-4 bg-black/40 rounded shadow-inner" style={{ maxHeight: "65vh" }}>
          {loadingChat ? (
            <div className="text-gray-400">Loading conversation…</div>
          ) : currentChat && currentChat.messages.length > 0 ? (
            <div className="space-y-3">
              {currentChat.messages.map((m, idx) => (
                <div key={idx} className={`p-3 rounded ${m.role === "user" ? "bg-white/5 self-end text-white" : "bg-white/3 text-gray-200"}`}>
                  <div className="text-xs uppercase font-mono text-gray-300">{m.role}</div>
                  <div className="mt-1">{m.content}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-400">No messages yet — say hi!</div>
          )}
        </div>

        {/* Composer */}
        <div className="mt-auto">
          <div className="flex gap-3">
            <textarea
              className="flex-1 p-3 rounded bg-black/60 border border-white/10 text-white font-mono resize-none"
              rows={3}
              placeholder={selectedChatId ? "Type your message..." : "This will create a new chat when you send your first message"}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              disabled={sending}
            />
            <div className="flex flex-col gap-2">
              <button
                onClick={handleSendMessage}
                disabled={sending}
                className="px-4 py-2 bg-[var(--kiwi)] text-black rounded font-bold disabled:opacity-50"
              >
                {sending ? "Sending…" : "Send"}
              </button>
              <button
                onClick={() => { setMessageInput(""); }}
                className="px-4 py-2 border rounded border-white/10 text-sm"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-2">Tip: press Enter in the textarea to send (not implemented — use Send button)</div>
        </div>
      </main>
    </div>
  );
}
