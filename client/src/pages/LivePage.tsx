import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { socket, type LiveMessage } from "../lib/socket";

export function LivePage() {
  const [connected, setConnected] = useState(socket.connected);
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [text, setText] = useState("");

  // ProjectNotifications (in AppLayout) opens and closes the connection.
  useEffect(() => {
    function onConnect() {
      setConnected(true);
    }
    function onDisconnect() {
      setConnected(false);
    }

    function onMessage(message: LiveMessage) {
        alert("Incomeing message");
      setMessages((prev) => [...prev, message]);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("message", onMessage);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("message", onMessage);
    };
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!text.trim()) return;

    socket.emit("message", text); // send — the server sends it back to everyone
    setText("");
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Live demo</h1>
        <span
          className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
            connected
              ? "bg-green-50 text-green-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-green-500" : "bg-gray-400"}`}
          />
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>

      <div className="max-w-lg rounded-lg border border-gray-200 bg-white shadow-sm">
        <ul className="h-80 space-y-2 overflow-y-auto p-4">
          {messages.length === 0 && (
            <li className="text-sm text-gray-400">
              No messages yet. Open this page in a second window and say hi!
            </li>
          )}
          {messages.map((message) => {
            const mine = message.from === socket.id;
            return (
              <li key={message.id} className={mine ? "text-right" : ""}>
                <span
                  className={`inline-block rounded-lg px-3 py-2 text-sm ${
                    mine
                      ? "bg-teal-600 text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {message.text}
                </span>
                <p className="mt-0.5 text-xs text-gray-400">
                  {mine ? "You" : `Someone (${message.from.slice(0, 4)})`} ·{" "}
                  {new Date(message.at).toLocaleTimeString()}
                </p>
              </li>
            );
          })}
        </ul>

        <form
          onSubmit={handleSubmit}
          className="flex gap-2 border-t border-gray-200 p-3"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message…"
            maxLength={500}
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!connected}
            className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </>
  );
}
