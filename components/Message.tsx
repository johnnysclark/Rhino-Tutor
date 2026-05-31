"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { UIMessage } from "ai";

export default function Message({ message }: { message: UIMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} px-4 py-3`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900"
            : "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
        }`}
      >
        {message.parts.map((part, i) => {
          if (part.type === "text") {
            return (
              <div
                key={i}
                className={`prose prose-sm max-w-none ${
                  isUser ? "prose-invert" : "dark:prose-invert"
                }`}
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{part.text}</ReactMarkdown>
              </div>
            );
          }
          if (part.type === "file" && part.mediaType?.startsWith("image/")) {
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={part.url}
                alt={part.filename ?? "attachment"}
                className="max-h-48 rounded-md my-1"
              />
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}
