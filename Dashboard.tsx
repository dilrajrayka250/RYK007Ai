import { useState, useRef, useEffect, useCallback } from "react";
import { MobileLayout } from "@/components/MobileLayout";
import { Send, Bot, User, Sparkles, Image, Video, PenTool, Crown, Mic, MicOff, Volume2, VolumeX, Settings, X, Check, Speaker } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { clsx } from "clsx";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
}

interface HistoryItem {
  role: "user" | "assistant";
  text: string;
}

const quickActions = [
  { label: "Image बनाओ", icon: Image, href: "/image", color: "from-blue-500 to-violet-500" },
  { label: "Video Script", icon: Video, href: "/video", color: "from-violet-500 to-pink-500" },
  { label: "Icon Design", icon: PenTool, href: "/icon", color: "from-orange-500 to-red-500" },
  { label: "Upgrade", icon: Crown, href: "/support", color: "from-yellow-400 to-orange-500" },
];

const suggestions = [
  "मेरी life में problem है, help करो",
  "Image generate करने का तरीका बताओ",
  "कुछ motivational बोलो",
  "YouTube channel कैसे grow करें?",
];

let msgCounter = 0;

const GREETING = "नमस्ते! 😊 मैं हूँ RYK — आपका दोस्त, सलाहकार, और AI assistant। बस बात करो — image बनाना हो, कोई problem हो, खुशी हो, दुख हो — मैं यहाँ हूँ। क्या चल रहा है आपकी ज़िंदगी में? 🙏";

export default function Dashboard() {
  const [messages, setMessages] = useState<Message[]>([
    { id: ++msgCounter, role: "assistant", text: GREETING }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerStatus, setOwnerStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-speak greeting on first load
  useEffect(() => {
    if (ttsEnabled) {
      setTimeout(() => speak(GREETING), 800);
    }
  }, []);

  // TTS function
  const speak = useCallback((text: string) => {
    if (!ttsEnabled) return;
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/[*#_~`]/g, "").replace(/\n+/g, " ").slice(0, 500);
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "hi-IN";
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find(v => v.lang.startsWith("hi")) || voices.find(v => v.lang.startsWith("en-IN"));
    if (hindiVoice) utterance.voice = hindiVoice;
    window.speechSynthesis.speak(utterance);
  }, [ttsEnabled]);

  // Voice input (STT)
  function startVoiceInput() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      toast({ title: "Browser support नहीं है", description: "Chrome use करें voice input के लिए", variant: "destructive" });
      return;
    }
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const recognition = new SR();
    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
      setTimeout(() => sendMessage(transcript), 100);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  }

  // Send message with conversation history
  async function sendMessage(text?: string) {
    const msgText = (text || input).trim();
    if (!msgText || loading) return;
    setInput("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }

    const userMsg: Message = { id: ++msgCounter, role: "user", text: msgText };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // Build history from last 12 messages (6 exchanges)
    const historyForApi: HistoryItem[] = messages.slice(-12).map(m => ({
      role: m.role,
      text: m.text
    }));

    try {
      const res = await apiRequest("POST", "/api/chat", {
        message: msgText,
        history: historyForApi,
        userName: user?.username || "दोस्त",
        tier: user?.tier || "free"
      });
      const data = await res.json();
      const replyText = data.reply || "Yaar, kuch problem aai. Please dobara try karo.";
      const aiMsg: Message = { id: ++msgCounter, role: "assistant", text: replyText };
      setMessages(prev => [...prev, aiMsg]);
      // Auto speak AI response
      speak(replyText);
    } catch {
      const errMsg = "Network error aai bhai. Internet check karo please. 🙏";
      setMessages(prev => [...prev, { id: ++msgCounter, role: "assistant", text: errMsg }]);
    } finally {
      setLoading(false);
    }
  }

  // Claim owner
  async function claimOwner() {
    if (!ownerEmail.trim()) return;
    setOwnerStatus("loading");
    try {
      const res = await apiRequest("POST", "/api/user/claim-owner", { email: ownerEmail.trim() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Match nahi hua");
      setOwnerStatus("success");
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "🎉 Owner verified! Sab free hai ab!", description: "Ultra plan activate ho gaya." });
      setTimeout(() => setShowOwnerModal(false), 1500);
    } catch (err: any) {
      setOwnerStatus("error");
      toast({ title: "Email match nahi hua", description: err.message, variant: "destructive" });
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const isOwner = user?.tier === "ultra";

  return (
    <MobileLayout
      title="RYK — AI Dost"
      subtitle={isOwner ? "Owner · Sab Free ✨" : user?.tier && user.tier !== "free" ? `${user.tier} ✨` : "Free Plan"}
      showBack={false}
      headerRight={
        <div className="flex items-center gap-2">
          {/* TTS Toggle */}
          <button
            onClick={() => {
              if (ttsEnabled) window.speechSynthesis.cancel();
              setTtsEnabled(v => !v);
            }}
            className={clsx(
              "w-8 h-8 rounded-xl flex items-center justify-center transition-all",
              ttsEnabled ? "bg-primary/20 text-primary" : "bg-white/5 text-white/30"
            )}
            title={ttsEnabled ? "Voice off karo" : "Voice on karo"}
          >
            {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          {/* Owner settings */}
          {!isOwner && (
            <button
              onClick={() => setShowOwnerModal(true)}
              className="w-8 h-8 rounded-xl bg-white/5 text-white/30 flex items-center justify-center"
              title="Owner login"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      }
    >

      {/* Owner Email Modal */}
      {showOwnerModal && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-[160px]"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => setShowOwnerModal(false)}>
          <div className="w-full max-w-sm bg-[#0e0e18] border border-white/10 rounded-3xl p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-black text-base">Owner Login 👑</h3>
              <button onClick={() => setShowOwnerModal(false)} className="text-white/30">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-white/40 text-xs mb-4">Apni owner email dalo — sab features free ho jayenge permanently</p>
            <input
              type="email"
              value={ownerEmail}
              onChange={e => { setOwnerEmail(e.target.value); setOwnerStatus("idle"); }}
              placeholder="aapki@email.com"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/25 text-sm outline-none focus:border-primary/40 mb-3"
            />
            {ownerStatus === "error" && (
              <p className="text-red-400 text-xs mb-3">❌ Email match nahi hua. Sahi email dalo.</p>
            )}
            <button
              onClick={claimOwner}
              disabled={ownerStatus === "loading" || !ownerEmail.trim()}
              className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
            >
              {ownerStatus === "loading" ? (
                <Sparkles className="w-4 h-4 animate-spin" />
              ) : ownerStatus === "success" ? (
                <><Check className="w-4 h-4" />Verified!</>
              ) : (
                "Verify & Unlock All Free"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="px-4 pt-4 pb-2">
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button key={action.href} onClick={() => setLocation(action.href)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-white/5 border border-white/5 active:scale-95 transition-all">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-[9px] font-semibold text-white/50 text-center leading-tight">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="px-4 py-2 space-y-3 min-h-[300px]">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx("flex gap-2.5", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
            <div className={clsx(
              "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
              msg.role === "assistant" ? "bg-gradient-to-br from-primary to-accent" : "bg-white/10"
            )}>
              {msg.role === "assistant" ? <Bot className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white/60" />}
            </div>
            <div className="flex flex-col gap-1 max-w-[78%]">
              <div className={clsx(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                msg.role === "assistant"
                  ? "bg-white/5 border border-white/8 text-white/90 rounded-tl-sm"
                  : "bg-gradient-to-br from-primary to-accent text-white rounded-tr-sm"
              )}>
                {msg.text}
              </div>
              {/* Replay button for AI messages */}
              {msg.role === "assistant" && (
                <button
                  onClick={() => speak(msg.text)}
                  className="flex items-center gap-1 text-[10px] text-white/20 hover:text-primary transition-colors ml-1 w-fit"
                >
                  <Speaker className="w-3 h-3" /> Sunao
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white/5 border border-white/8 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}

        {/* Suggestions */}
        {messages.length === 1 && !loading && (
          <div className="pt-2 space-y-2">
            <p className="text-xs text-white/30 px-1">इनमें से कुछ पूछो:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map(s => (
                <button key={s} onClick={() => sendMessage(s)}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs hover:bg-white/10 active:scale-95 transition-all">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="h-16" />
        <div ref={bottomRef} />
      </div>

      {/* Fixed Input Bar */}
      <div
        className="fixed bottom-[72px] left-0 right-0 z-30 px-3 py-2 border-t border-white/5"
        style={{ background: "rgba(5,5,7,0.97)", backdropFilter: "blur(20px)" }}
      >
        <div className="flex items-end gap-2">
          {/* Mic Button */}
          <button
            onClick={startVoiceInput}
            className={clsx(
              "w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all active:scale-95",
              isRecording
                ? "bg-red-500 shadow-lg shadow-red-500/40 animate-pulse"
                : "bg-white/5 border border-white/10"
            )}
          >
            {isRecording ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white/50" />}
          </button>

          {/* Text Input */}
          <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl overflow-hidden flex items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
              onKeyDown={handleKeyDown}
              placeholder={isRecording ? "🎙️ Sun raha hoon..." : "Kuch bhi pucho..."}
              rows={1}
              disabled={isRecording}
              className="flex-1 bg-transparent text-white placeholder:text-white/25 text-sm px-4 py-3 outline-none resize-none max-h-[120px] disabled:opacity-50"
              style={{ lineHeight: "1.5" }}
            />
          </div>

          {/* Send Button */}
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className={clsx(
              "w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all active:scale-95",
              input.trim() && !loading
                ? "bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30"
                : "bg-white/5"
            )}
          >
            {loading ? <Sparkles className="w-5 h-5 text-white/30 animate-spin" /> : <Send className="w-4 h-4 text-white" />}
          </button>
        </div>
        {isRecording && (
          <p className="text-center text-xs text-red-400 mt-1 animate-pulse">● Recording... बोलो अभी</p>
        )}
      </div>
    </MobileLayout>
  );
}
