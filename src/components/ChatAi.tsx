import { useState } from "react";
import { ExternalLink, Loader2, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { TurnstileWidget } from "./TurnstileWidget";

interface ChatAiProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface ChatMessage {
  sender: "bot" | "user";
  text: string;
}

interface ChatApiResponse {
  reply?: unknown;
  error?: unknown;
  isRateLimited?: unknown;
}

// GANTI DENGAN NOMOR WHATSAPP ANDA (Format internasional tanpa tanda +)
const WHATSAPP_NUMBER = "6289656077671";

function isChatApiResponse(value: unknown): value is ChatApiResponse {
  return typeof value === "object" && value !== null;
}

export function ChatAi({ isOpen, onOpenChange }: ChatAiProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "bot",
      text: "Hello! Is there anything I can help you with regarding HR services?",
    },
  ]);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [waCopied, setWaCopied] = useState(false);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const handleOpenWhatsApp = async () => {
    const lastBotMessage = [...messages].reverse().find((m) => m.sender === "bot")?.text;

     // 1. Salin ringkasan AI ke clipboard (tidak tercatat di URL / riwayat browser)
    if (messages.length > 2 && lastBotMessage && navigator.clipboard?.writeText) {
      const detailedSummary = `Ringkasan konsultasi awal dengan asisten AI:\n"${lastBotMessage}"`;
      try {
        await navigator.clipboard.writeText(detailedSummary);
        setWaCopied(true);
        setTimeout(() => setWaCopied(false), 6000);
      } catch {
        // Abaikan jika browser memblokir akses clipboard otomatis
      }
    }

    // 2. Gunakan teks pembuka generik pada URL WhatsApp (aman dari kebocoran data)
    const safePrefilledText =
      messages.length > 2
        ? "Halo admin KerjaLoka HR, saya baru saja berkonsultasi awal dengan asisten AI di website dan ingin berdiskusi lebih lanjut."
        : "Halo admin KerjaLoka HR, saya ingin berkonsultasi mengenai layanan HR untuk bisnis saya.";

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      safePrefilledText
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = input.trim();
    if (!message || !turnstileToken || isLoading) return;

    setIsLoading(true);
    setError("");
    setIsRateLimited(false);

    // Siapkan riwayat percakapan (abaikan pesan sapaan pembuka index 0)
    const history = messages.slice(1).map((msg) => ({
      role: msg.sender === "user" ? "user" : "model",
      text: msg.text,
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, turnstileToken, history }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        if (
          response.status === 429 ||
          (isChatApiResponse(result) && result.isRateLimited === true)
        ) {
          setIsRateLimited(true);
        }
        const errorMessage =
          isChatApiResponse(result) && typeof result.error === "string"
            ? result.error
            : "The chat request could not be processed. Please try again.";
        throw new Error(errorMessage);
      }

      if (!isChatApiResponse(result) || typeof result.reply !== "string") {
        throw new Error("Invalid service response. Please try again.");
      }

      const reply = result.reply;

      setMessages((prev) => [
        ...prev,
        { sender: "user", text: message },
        { sender: "bot", text: reply },
      ]);
      setInput("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "There is a connection issue. Please try again.",
      );
    } finally {
      setIsLoading(false);
      setTurnstileToken("");
      setTurnstileResetKey((current) => current + 1);
    }
  };

  return (
    <div className="relative">
      {/* 1. Card Jendela Chat (Muncul jika isOpen === true) */}
      {isOpen && (
        <Card className="absolute bottom-14 right-0 md:bottom-0 md:right-14 z-50 w-[290px] sm:w-96 shadow-xl border">
          <CardHeader className="flex flex-row items-center justify-between py-3 px-4 border-b bg-primary text-primary-foreground rounded-t-lg">
            <CardTitle className="text-sm font-medium">Chatbot Consultant</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-primary-foreground hover:bg-primary/80"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="h-72 overflow-y-auto p-4 space-y-3 text-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 whitespace-pre-line ${
                    msg.sender === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Tombol CTA Lanjut ke WhatsApp jika konsultasi sudah berjalan */}
            {messages.length >= 4 && !isLoading && (
              <div className="pt-2 flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  Continue the discussion on WhatsApp
                  <ExternalLink className="h-3 w-3" />
                </button>
                {waCopied && (
                  <span className="text-[11px] text-muted-foreground text-center">
                    Ringkasan disalin! Tinggal tempel (Paste) di WhatsApp.
                  </span>
                )}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex-col items-stretch p-3 border-t">
            <p role="note" className="mb-2 text-[10px] md:text-xs leading-relaxed text-muted-foreground">
              Note: Do not include personal data, passwords, or confidential company information during the conversation.
            </p>
            {siteKey ? (
              <TurnstileWidget
                siteKey={siteKey}
                resetKey={turnstileResetKey}
                onTokenChange={setTurnstileToken}
              />
            ) : (
              <p role="alert" className="mb-2 text-xs text-destructive">
                Security verification has not been configured. Please contact us via WhatsApp.
              </p>
            )}
            {error && (
              <div role="alert" className="mb-2 space-y-1.5">
                <p className="text-xs text-destructive">{error}</p>
                {isRateLimited && (
                  <button
                    type="button"
                    onClick={handleOpenWhatsApp}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                  >
                    Hubungi Admin via WhatsApp
                    <ExternalLink className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            <form onSubmit={handleSend} className="flex w-full gap-2">
              <Input
                placeholder="Write a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="text-sm"
                maxLength={500}
                disabled={isLoading || !siteKey}
              />
              <Button
                type="submit"
                size="icon"
                aria-label={isLoading ? "Mengirim pesan" : "Kirim pesan"}
                disabled={!input.trim() || !turnstileToken || isLoading || !siteKey}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </CardFooter>
        </Card>
      )}

      {/* 2. Tombol Bulat Mengambang */}
      <Button
        onClick={() => onOpenChange(!isOpen)}
        size="icon"
        className="h-12 w-12 rounded-full shadow-lg"
      >
        {isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </Button>
    </div>
  );
}