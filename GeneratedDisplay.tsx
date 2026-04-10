import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Download, Copy, RefreshCw, CheckCircle2 } from "lucide-react";
import { useState } from "react";

interface GeneratedDisplayProps {
  isLoading: boolean;
  type: "image" | "script" | "icon";
  content: string | null;
  placeholder: string;
}

export function GeneratedDisplay({ isLoading, type, content, placeholder }: GeneratedDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isImage = type === "image" || type === "icon";

  return (
    <div className="h-full min-h-[400px] bg-[#0f111a] rounded-2xl border border-white/5 relative overflow-hidden flex flex-col shadow-inner shadow-black/50">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:32px_32px] pointer-events-none" />

      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative z-10">
          <div className="w-20 h-20 mb-6 relative">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <div className="absolute inset-4 rounded-full border-4 border-accent/20 border-b-accent animate-spin-reverse" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2 animate-pulse">
            Creating Magic...
          </h3>
          <p className="text-muted-foreground max-w-xs mx-auto">
            Our AI engine is crafting your unique content. This usually takes about 10-20 seconds.
          </p>
        </div>
      ) : content ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex flex-col relative z-10 h-full"
        >
          {/* Toolbar */}
          <div className="flex items-center justify-between p-4 border-b border-white/5 bg-card/30 backdrop-blur-md">
            <span className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Generation Complete
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleCopy}
                className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-white transition-colors"
                title="Copy to Clipboard"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
              {isImage && (
                <a 
                  href={content} 
                  download={`ryk007-${type}-${Date.now()}.png`}
                  className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-white transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-6 flex items-center justify-center">
            {isImage ? (
              <img 
                src={content} 
                alt="Generated Content" 
                className="max-w-full max-h-full rounded-lg shadow-2xl shadow-black/50 border border-white/10"
              />
            ) : (
              <div className="w-full h-full max-w-3xl mx-auto prose prose-invert prose-p:text-gray-300 prose-headings:text-white prose-a:text-primary">
                <ReactMarkdown>{content}</ReactMarkdown>
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative z-10 opacity-50">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 rotate-3">
            <RefreshCw className="w-8 h-8 text-white/20" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">
            Ready to Create
          </h3>
          <p className="text-muted-foreground max-w-xs mx-auto text-sm">
            {placeholder}
          </p>
        </div>
      )}
    </div>
  );
}
