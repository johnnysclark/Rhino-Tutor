"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import Message from "./Message";
import SuggestedPrompts from "./SuggestedPrompts";

const MAX_IMAGES = 3;
const MAX_BYTES = 5 * 1024 * 1024;

function filesToFileList(files: File[]): FileList {
  const dt = new DataTransfer();
  for (const f of files) dt.items.add(f);
  return dt.files;
}

export default function Chat() {
  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    []
  );

  const { messages, sendMessage, setMessages, status, error, stop } = useChat({
    transport,
  });

  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    scrollerRef.current?.scrollTo({
      top: scrollerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isBusy]);

  function addFiles(incoming: File[]) {
    setFileError(null);
    const next: File[] = [...files];
    for (const f of incoming) {
      if (!f.type.startsWith("image/")) {
        setFileError(`${f.name} isn't an image.`);
        continue;
      }
      if (f.size > MAX_BYTES) {
        setFileError(`${f.name} is over 5 MB.`);
        continue;
      }
      if (next.length >= MAX_IMAGES) {
        setFileError(`Up to ${MAX_IMAGES} images per message.`);
        break;
      }
      next.push(f);
    }
    setFiles(next);
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [] },
    multiple: true,
    noClick: true,
    noKeyboard: true,
    onDrop: (accepted) => addFiles(accepted),
  });

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) addFiles(Array.from(e.target.files));
    e.target.value = "";
  }

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (isBusy) return;
    const text = input.trim();
    if (!text && files.length === 0) return;
    const fileList = files.length > 0 ? filesToFileList(files) : undefined;
    setInput("");
    setFiles([]);
    if (fileList) {
      await sendMessage({ text, files: fileList });
    } else {
      await sendMessage({ text });
    }
  }

  function newChat() {
    stop();
    setMessages([]);
    setInput("");
    setFiles([]);
    setFileError(null);
  }

  const empty = messages.length === 0;
  const rateLimited = error?.message?.toLowerCase().includes("rate limit");

  return (
    <div className="flex-1 flex flex-col relative" {...getRootProps()}>
      <div ref={scrollerRef} className="flex-1 overflow-y-auto">
        {empty ? (
          <SuggestedPrompts onPick={(t) => setInput(t)} />
        ) : (
          <div className="mx-auto max-w-3xl py-4">
            {messages.map((m) => (
              <Message key={m.id} message={m} />
            ))}
          </div>
        )}
        {error && (
          <div className="mx-auto max-w-3xl px-4 pb-2">
            <p className="text-sm text-red-600 dark:text-red-400">
              {rateLimited
                ? "You've hit the rate limit. Please try again in a bit."
                : `Something went wrong: ${error.message}`}
            </p>
          </div>
        )}
      </div>

      {isDragActive && (
        <div className="pointer-events-none absolute inset-0 bg-stone-900/30 dark:bg-stone-100/10 flex items-center justify-center z-20">
          <p className="rounded-md bg-white dark:bg-stone-900 px-4 py-2 text-sm shadow">
            Drop images to attach
          </p>
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="border-t border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-950/80 backdrop-blur"
      >
        <div className="mx-auto max-w-3xl px-4 py-3 space-y-2">
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <div
                  key={i}
                  className="relative rounded-md border border-stone-200 dark:border-stone-800 p-1"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={URL.createObjectURL(f)}
                    alt={f.name}
                    className="h-16 w-16 object-cover rounded"
                  />
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    aria-label="Remove"
                    className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-stone-900 text-white text-xs leading-5"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          {fileError && (
            <p className="text-xs text-red-600 dark:text-red-400">{fileError}</p>
          )}
          <div className="flex items-end gap-2">
            <label className="cursor-pointer rounded-md border border-stone-300 dark:border-stone-700 px-2 py-2 text-sm hover:bg-stone-100 dark:hover:bg-stone-800">
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={onPickFiles}
              />
              <span aria-hidden>📎</span>
              <span className="sr-only">Attach images</span>
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmit();
                }
              }}
              rows={1}
              placeholder="Ask about Rhino or Grasshopper, or attach a sketch…"
              className="flex-1 resize-none rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-stone-400 max-h-40"
            />
            {isBusy ? (
              <button
                type="button"
                onClick={stop}
                className="rounded-md bg-stone-200 dark:bg-stone-800 px-3 py-2 text-sm"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() && files.length === 0}
                className="rounded-md bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-3 py-2 text-sm disabled:opacity-50"
              >
                Send
              </button>
            )}
          </div>
          <div className="flex justify-between items-center pt-1">
            <button
              type="button"
              onClick={newChat}
              className="text-xs text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
            >
              New chat
            </button>
            <p className="text-[10px] text-stone-400">
              Enter to send · Shift+Enter for newline
            </p>
          </div>
        </div>
      </form>
      <input {...getInputProps()} />
    </div>
  );
}
