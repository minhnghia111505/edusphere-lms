"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { chatbotService } from "@/services/chatbotService";
import { ChatMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { getInitials } from "@/lib/utils";
import { Send, Bot, Loader2, RotateCcw, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
}

export default function ChatbotPage() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "ASSISTANT",
      content: "Xin chào! Tôi là **EduBot**, trợ lý học tập AI của bạn 🎓\n\nTôi có thể giúp bạn:\n- Hiểu rõ các khái niệm trong khóa học\n- Giải đáp các câu hỏi về bài giảng\n- Giải thích các chủ đề khó\n- Tóm tắt nội dung\n\nHôm nay tôi có thể giúp gì cho bạn?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "USER", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await chatbotService.sendMessage(text, sessionId);
      const data = res.data.data;
      setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        { id: data.sessionId + Date.now(), role: "ASSISTANT", content: data.message },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: "err" + Date.now(), role: "ASSISTANT", content: "Xin lỗi, tôi đã gặp lỗi. Vui lòng thử lại sau." },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }, [input, loading, sessionId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: "welcome-new",
      role: "ASSISTANT",
      content: "Đã xóa lịch sử trò chuyện! Tôi có thể giúp gì cho bạn? 😊",
    }]);
    setSessionId(undefined);
  };

  // Simple markdown-like renderer
  const renderContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  const suggestions = [
    "Spring Boot là gì?",
    "REST API là gì?",
    "Xác thực JWT hoạt động như thế nào?",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-130px)] max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
            <Bot className="h-5 w-5 text-brand-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">EduBot</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-slate-400">AI-Powered by Gemini</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={clearChat} className="gap-2">
          <RotateCcw className="h-4 w-4" /> Xóa
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-4 pr-2 pb-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === "USER" ? "flex-row-reverse" : ""}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
              msg.role === "ASSISTANT"
                ? "bg-brand-500/20 border border-brand-500/30 text-brand-400"
                : "bg-gradient-to-br from-brand-500 to-purple-600 text-white"
            }`}>
              {msg.role === "ASSISTANT"
                ? <Bot className="h-4 w-4" />
                : user ? getInitials(user.fullName) : "U"}
            </div>

            {/* Bubble */}
            <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === "USER"
                ? "bg-brand-500 text-white rounded-tr-sm"
                : "bg-surface-800 border border-slate-700/50 text-slate-200 rounded-tl-sm"
            }`}>
              <div
                dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }}
              />
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <Bot className="h-4 w-4 text-brand-400" />
            </div>
            <div className="bg-surface-800 border border-slate-700/50 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center h-5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-brand-500 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => { setInput(s); textareaRef.current?.focus(); }}
              className="text-xs px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 hover:bg-brand-500/20 transition-all"
            >
              <Sparkles className="inline h-3 w-3 mr-1" />
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3 items-end">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Hỏi EduBot bất cứ điều gì... (Nhấn Enter để gửi, Shift+Enter để xuống dòng)"
            rows={1}
            className="w-full px-4 py-3 rounded-2xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all resize-none scrollbar-thin text-sm"
            style={{ maxHeight: "120px" }}
            onInput={(e) => {
              const t = e.currentTarget;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 120) + "px";
            }}
          />
        </div>
        <Button
          onClick={send}
          disabled={!input.trim() || loading}
          size="icon"
          className="h-12 w-12 rounded-2xl flex-shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
