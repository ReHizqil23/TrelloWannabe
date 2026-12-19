import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";

const channels = [
  {
    id: "general",
    name: "general",
    type: "channel",
    topic: "Company-wide announcements",
  },
  {
    id: "podcast-series",
    name: "podcast-series",
    type: "channel",
    topic: "Overview and development of our podcast",
  },
  {
    id: "design-review",
    name: "design-review",
    type: "channel",
    topic: "Share work in progress",
  },
];

const dmChannelId = (a, b) => `dm_${Math.min(a, b)}_${Math.max(a, b)}`;

export default function ChatPage() {
  const { user } = useAuth();
  const { data: users = [] } = useFetch("/api/team");

  const [activeId, setActiveId] = useState("general");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const endRef = useRef(null);

   const dmChannels = users
     .filter((u) => u.id !== user?.id)
     .map((u) => ({
       id: dmChannelId(user.id, u.id),
       name: u.name,
       type: "dm",
       memberId: u.id,
     }));

  const allConversations = [...channels, ...dmChannels];

  const activeConversation =
    allConversations.find((c) => c.id === activeId) || channels[0];

  const loadMessages = async (channelId, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await apiFetch(`/api/chat/${encodeURIComponent(channelId)}`);
      setMessages(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages(activeId);
    const timer = setInterval(() => loadMessages(activeId, true), 3000);
    return () => clearInterval(timer);
  }, [activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text) => {
    try {
      const result = await apiFetch(
        `/api/chat/${encodeURIComponent(activeId)}`,
        {
          method: "POST",
          body: JSON.stringify({ content: text }),
        },
      );
      setMessages((prev) => [...prev, result.data]);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredChannels = channels.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()),
  );
  const filteredDms = dmChannels.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Sidebar */}
      <aside className="flex w-[280px] shrink-0 flex-col border-r border-[#eceef2] bg-white">
        <div className="px-5 pb-3 pt-6">
          <span className="text-lg font-extrabold tracking-tight text-[#2a2e34]">
            Chat Room
          </span>
        </div>

        <div className="px-5 pb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations"
            className="w-full h-10 rounded-md bg-[#eceef3] px-3 text-xs outline-none"
          />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          <p className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-[#9aa1ad]">
            Channels
          </p>
          <ul className="flex flex-col gap-0.5 mb-5">
            {filteredChannels.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => setActiveId(c.id)}
                  className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm ${
                    activeId === c.id
                      ? "bg-[#ece9ff] font-semibold text-[#6a58d8]"
                      : "text-[#3d424a] hover:bg-[#f4f5f9]"
                  }`}
                >
                  <span className="grid h-6 w-6 place-items-center text-base font-bold text-[#9aa1ad]">
                    #
                  </span>
                  <span className="flex-1 truncate">{c.name}</span>
                </button>
              </li>
            ))}
          </ul>

          <p className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-[#9aa1ad]">
            Direct Messages
          </p>
          <ul className="flex flex-col gap-0.5">
            {filteredDms.map((c) => {
              const member = users.find((u) => u.id === c.memberId);
              return (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveId(c.id)}
                    className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm ${
                      activeId === c.id
                        ? "bg-[#ece9ff] font-semibold text-[#6a58d8]"
                        : "text-[#3d424a] hover:bg-[#f4f5f9]"
                    }`}
                  >
                    <img
                      src={
                        member?.avatar ||
                        `https://i.pravatar.cc/150?u=${c.memberId}`
                      }
                      className="h-6 w-6 rounded-full object-cover"
                      alt={c.name}
                    />
                    <span className="flex-1 truncate">{c.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main */}
      <section className="flex min-w-0 flex-1 flex-col bg-[#f8f9fc]">
        <header className="flex h-[72px] items-center justify-between border-b border-[#eceef2] bg-white px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#ece9ff] text-lg font-bold text-[#6a58d8]">
              {activeConversation.type === "channel"
                ? "#"
                : activeConversation.name.charAt(0).toUpperCase()}
            </span>
            <div className="leading-tight">
              <h1 className="text-base font-bold text-[#2a2e34]">
                {activeConversation.name}
              </h1>
              <p className="text-xs text-[#8b92a0]">
                {activeConversation.type === "channel"
                  ? activeConversation.topic
                  : "Direct Message"}
              </p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="my-4 flex items-center gap-4 text-[11px] font-bold text-[#9aa1ad]">
            <span className="h-px flex-1 bg-[#e3e5ea]" />
            TODAY
            <span className="h-px flex-1 bg-[#e3e5ea]" />
          </div>

          {loading ? (
            <p className="text-xs text-blue-500 font-bold animate-pulse">
              Memuat pesan...
            </p>
          ) : messages.length === 0 ? (
            <p className="mt-16 text-center text-sm text-[#9aa1ad]">
              Belum ada pesan. Sapa dia!
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {messages.map((m) => {
                const isMe = m.sender_id === user?.id;
                return (
                  <li
                    key={m.id}
                    className="flex items-start gap-3 rounded-lg px-3 py-2"
                  >
                    <img
                      src={
                        m.sender_avatar ||
                        `https://i.pravatar.cc/150?u=${m.sender_id}`
                      }
                      alt={m.sender_name}
                      className="mt-0.5 h-9 w-9 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="mb-0.5 flex items-baseline gap-2">
                        <span className="text-sm font-bold text-[#2a2e34]">
                          {m.sender_name}
                        </span>
                        <span className="text-[11px] text-[#9aa1ad]">
                          {new Date(m.created_at).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </p>
                      <div
                        className={`inline-block max-w-[640px] rounded-xl px-4 py-2.5 text-[15px] leading-relaxed ${
                          isMe
                            ? "bg-[#7b68ee] text-white"
                            : "bg-white text-[#2a2e34] shadow-[0_1px_4px_rgba(30,40,80,0.06)]"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <div ref={endRef} />
        </div>

        <Composer
          key={activeId}
          placeholder={`Message ${activeConversation.type === "channel" ? "#" : ""}${activeConversation.name}`}
          onSend={handleSend}
        />
      </section>
    </div>
  );
}

function Composer({ placeholder, onSend }) {
  const [text, setText] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    onSend(value);
    setText("");
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-[#eceef2] bg-white px-6 py-4"
    >
      <div className="flex items-center gap-3 rounded-xl border border-[#d9dce3] bg-white px-4 py-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className="h-10 flex-1 bg-transparent text-[15px] outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="rounded-lg bg-[#7b68ee] px-5 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </form>
  );
}
