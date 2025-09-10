import React, { useEffect, useRef, useState } from "react";
import GroupDetailsModal from "./GroupDetailsModal";

const ChatWindow = ({
  group,
  messages,
  onSend,
  onTyping,
  typingUser,
  canSend,
}) => {
  const [text, setText] = useState("");
  const [openDetails, setOpenDetails] = useState(false);
  const bottomRef = useRef(null);

  // auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onChange = (e) => {
    setText(e.target.value);
    onTyping?.(true);
    // stop typing after 600ms of inactivity
    if (onChange._t) clearTimeout(onChange._t);
    onChange._t = setTimeout(() => onTyping?.(false), 600);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
    onTyping?.(false);
  };

  return (
    <>
      <div className="h-full flex flex-col">
        {/* header */}
        <div
          className="h-14 border-b px-5 flex items-center justify-between cursor-pointer select-none"
          onClick={() => setOpenDetails(true)}
          title="View group details"
        >
          <div>
            <div className="font-semibold">{group.name}</div>
            <div className="text-xs text-slate-500">{group.description}</div>
          </div>
          {!canSend && (
            <div className="text-[11px] text-slate-500">
              Join to send messages
            </div>
          )}
        </div>

        {/* messages */}
        <MessageList messages={messages} bottomRef={bottomRef} />
        {typingUser && (
          <div className="px-5 py-1 text-xs text-slate-500">
            {typingUser} is typing…
          </div>
        )}

        {/* input */}
        <form onSubmit={submit} className="border-t p-3 flex gap-2">
          <input
            value={text}
            onChange={onChange}
            disabled={!canSend}
            className="flex-1 border rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-slate-100"
            placeholder={canSend ? "Type a message" : "Join the group to chat"}
          />
          <button
            disabled={!canSend || !text.trim()}
            className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
          >
            Send
          </button>
        </form>

        {/* bottomRef must be inside the scrollable container; moved into MessageList */}
      </div>
      <GroupDetailsModal
        open={openDetails}
        onClose={() => setOpenDetails(false)}
        group={group}
      />
    </>
  );
};

const MessageList = ({ messages, bottomRef }) => {
  const me = JSON.parse(localStorage.getItem("user") || "null");
  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-slate-50">
      {messages?.map((m) => {
        const mine = m?.sender?._id === me?._id;
        return <MessageBubble key={m._id} message={m} mine={mine} />;
      })}
      <div ref={bottomRef} />
    </div>
  );
};

const MessageBubble = ({ message, mine }) => {
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-2 shadow ${
          mine ? "bg-blue-600 text-white" : "bg-white"
        }`}
      >
        {!mine && (
          <div className="text-[11px] text-slate-500 mb-0.5">
            {message?.sender?.username}
          </div>
        )}
        <div className="whitespace-pre-wrap">{message.content}</div>
        <div
          className={`text-[10px] mt-1 ${
            mine ? "opacity-80" : "text-slate-500"
          }`}
        >
          {new Date(message.createdAt || Date.now()).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
