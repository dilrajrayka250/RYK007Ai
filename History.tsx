import { MobileLayout } from "@/components/MobileLayout";
import { CreationCard } from "@/components/CreationCard";
import { useCreations } from "@/hooks/use-creations";
import { Loader2, Search, Clock } from "lucide-react";
import { useState } from "react";

export default function History() {
  const { data: creations, isLoading, error } = useCreations();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCreations = creations?.filter(c =>
    c.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <MobileLayout
      title="History"
      subtitle="Your AI creations"
      headerRight={
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/25 outline-none w-28 focus:border-primary/40"
          />
        </div>
      }
    >
      <div className="p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20 text-red-400 text-sm">
            Failed to load history.
          </div>
        ) : filteredCreations?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-7 h-7 text-white/20" />
            </div>
            <p className="text-white font-medium">No creations yet</p>
            <p className="text-white/40 text-sm mt-1">Start creating to see history here</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredCreations?.map((creation) => (
              <CreationCard
                key={creation.id}
                type={creation.type}
                content={creation.content}
                prompt={creation.prompt}
                date={creation.createdAt || new Date().toISOString()}
              />
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
