import { Link } from "wouter";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <div className="flex flex-col items-center p-8 text-center max-w-md">
        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-4xl font-display font-bold text-white mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-8">
          The page you are looking for does not exist.
        </p>

        <Link href="/">
          <button className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
            Return Home
          </button>
        </Link>
      </div>
    </div>
  );
}
