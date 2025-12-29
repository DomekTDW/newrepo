import { BrainCircuit } from 'lucide-react';

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-10 flex items-center h-16 px-4 md:px-6 bg-card/80 backdrop-blur-sm border-b">
      <div className="flex items-center gap-3">
        <BrainCircuit className="h-7 w-7 text-primary" />
        <h1 className="text-xl font-bold tracking-tight font-headline text-foreground">
          Idea Weaver
        </h1>
      </div>
    </header>
  );
}
