import { motion } from "framer-motion";
import { Download, Share2, Copy, FileText, ImageIcon, PenTool } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CreationCardProps {
  type: string;
  content: string;
  prompt: string;
  date: string;
}

export function CreationCard({ type, content, prompt, date }: CreationCardProps) {
  const { toast } = useToast();
  
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied to clipboard",
      description: "Content has been copied successfully.",
    });
  };

  const isImage = type === 'image' || type === 'icon';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-card rounded-2xl border border-white/5 overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 flex flex-col h-full"
    >
      {/* Preview Area */}
      <div className="aspect-[4/3] bg-black/40 relative overflow-hidden">
        {isImage ? (
          <>
            <img 
              src={content} 
              alt={prompt} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
              <span className="text-xs font-medium text-white/80 bg-black/50 backdrop-blur px-2 py-1 rounded">
                {new Date(date).toLocaleDateString()}
              </span>
              <button 
                onClick={handleCopy}
                className="p-2 bg-white/10 hover:bg-white text-white hover:text-black rounded-full backdrop-blur-md transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="w-full h-full p-6 flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-muted-foreground">
              <FileText className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-semibold">Script Preview</span>
            </div>
            <p className="text-sm text-white/80 line-clamp-6 font-mono leading-relaxed">
              {content}
            </p>
            <div className="mt-auto pt-4 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-xs text-muted-foreground">{new Date(date).toLocaleDateString()}</span>
              <button 
                onClick={handleCopy}
                className="p-2 bg-primary text-white rounded-lg shadow-lg shadow-primary/20 hover:bg-primary/90"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Info Area */}
      <div className="p-4 border-t border-white/5 flex flex-col flex-1 bg-card/50">
        <div className="flex items-center gap-2 mb-2">
          {type === 'image' && <ImageIcon className="w-3 h-3 text-blue-400" />}
          {type === 'video_script' && <FileText className="w-3 h-3 text-purple-400" />}
          {type === 'icon' && <PenTool className="w-3 h-3 text-orange-400" />}
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {type.replace('_', ' ')}
          </span>
        </div>
        <p className="text-sm text-white font-medium line-clamp-2" title={prompt}>
          {prompt}
        </p>
      </div>
    </motion.div>
  );
}
