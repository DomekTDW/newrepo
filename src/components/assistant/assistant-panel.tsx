'use client';

import type { FC } from 'react';
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Loader2, Send, Sparkles, PencilRuler } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { chatWithAssistantForIdeas } from '@/ai/flows/chat-with-assistant-for-ideas';
import { generateNewMap } from '@/ai/flows/generate-new-map-from-prompt';
import { analyzeExistingMap } from '@/ai/flows/analyze-existing-map';

import type { ChatMessage, MindMapData } from '@/lib/types';

interface AssistantPanelProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  currentMapData: MindMapData;
  onMapGenerated: (newMapData: MindMapData) => void;
}

export const AssistantPanel: FC<AssistantPanelProps> = ({ isOpen, onOpenChange, currentMapData, onMapGenerated }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (messageContent: string) => {
    if (!messageContent.trim() || isLoading) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: messageContent };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const result = await chatWithAssistantForIdeas({ message: messageContent, userId: 'default-user' });
      const assistantMessage: ChatMessage = { id: (Date.now() + 1).toString(), role: 'assistant', content: result.response };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error chatting with assistant:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not get a response from the assistant.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateMap = async () => {
    if (!input.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please enter a prompt for the new map.' });
      return;
    }
    const prompt = input;
    setInput('');
    setIsLoading(true);
    toast({ title: 'Generating Map...', description: 'The AI assistant is creating your new mind map.' });

    try {
      const jsonString = await generateNewMap(prompt);
      const newMap = JSON.parse(jsonString) as MindMapData;
      onMapGenerated(newMap);
      toast({ title: 'Success!', description: 'Your new mind map has been generated.' });
    } catch (error) {
      console.error('Error generating map:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to generate the mind map. Please try a different prompt.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeMap = async () => {
    setIsLoading(true);
    toast({ title: 'Analyzing Map...', description: 'The AI assistant is analyzing your mind map.' });
    try {
      const result = await analyzeExistingMap({ mindMapData: JSON.stringify(currentMapData) });
      const analysisMessage: ChatMessage = { id: Date.now().toString(), role: 'assistant', content: `Analysis of your map:\n\n${result.suggestions}` };
      setMessages(prev => [...prev, analysisMessage]);
    } catch (error) {
      console.error('Error analyzing map:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to analyze the mind map.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
    setInput('');
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col w-full sm:max-w-md p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <Bot /> AI Assistant
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="p-4 space-y-4">
            {messages.map(message => (
              <div key={message.id} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && (
                  <Avatar className="w-8 h-8">
                    <AvatarFallback><Bot /></AvatarFallback>
                  </Avatar>
                )}
                <div className={`rounded-lg px-3 py-2 max-w-sm whitespace-pre-wrap ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
                <div className="rounded-lg px-3 py-2 bg-muted flex items-center">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Thinking...
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <Separator />
        <SheetFooter className="p-4 bg-background">
          <div className="w-full space-y-2">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleGenerateMap} disabled={isLoading}>
                <Sparkles className="mr-2 h-4 w-4" /> Generate Map from Prompt
              </Button>
              <Button variant="outline" size="sm" onClick={handleAnalyzeMap} disabled={isLoading}>
                <PencilRuler className="mr-2 h-4 w-4" /> Analyze Current Map
              </Button>
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <Textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask the assistant or type a prompt..."
                className="flex-1 min-h-[40px] max-h-24"
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                disabled={isLoading}
              />
              <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                <Send />
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
