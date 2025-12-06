
'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { processChatAction } from '@/lib/actions'; // We'll creating this wrapper
import { Button, Input } from '@/components/ui/index';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}

export function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 'welcome', text: 'Hi! I can help you check status, schedules, or drafts. Ask away!', sender: 'bot' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    async function handleSend(e: React.FormEvent) {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), text: inputValue, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        try {
            // Call server action to get intelligent response
            const responseText = await processChatAction(userMsg.text);
            const botMsg: Message = { id: (Date.now() + 1).toString(), text: responseText, sender: 'bot' };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            setMessages(prev => [...prev, { id: 'err', text: "Sorry, I'm having trouble connecting to my brain right now.", sender: 'bot' }]);
        } finally {
            setIsTyping(false);
        }
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Chat Window */}
            <div className={cn(
                "bg-white rounded-2xl shadow-2xl border border-gray-200 w-[350px] overflow-hidden transition-all duration-300 origin-bottom-right mb-4 flex flex-col",
                isOpen ? "translate-y-0 opacity-100 h-[500px]" : "translate-y-4 opacity-0 h-0 pointer-events-none"
            )}>
                {/* Header */}
                <div className="bg-gray-900 p-4 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2">
                        <Bot className="w-5 h-5" />
                        <span className="font-semibold">Portal Assistant</span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50">
                    {messages.map(msg => (
                        <div key={msg.id} className={cn("flex", msg.sender === 'user' ? "justify-end" : "justify-start")}>
                            <div className={cn(
                                "max-w-[80%] px-4 py-2 rounded-2xl text-sm",
                                msg.sender === 'user'
                                    ? "bg-blue-600 text-white rounded-br-none"
                                    : "bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm"
                            )}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-white border border-gray-200 px-4 py-2 rounded-2xl rounded-bl-none text-gray-400 text-xs italic">
                                Thinking...
                            </div>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="p-3 bg-white border-t border-gray-100">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <input
                            className="flex-1 text-sm bg-gray-100 border-0 rounded-full px-4 focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Type a question..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                        />
                        <Button type="submit" size="icon" className="rounded-full h-10 w-10 shrink-0">
                            <Send className="w-4 h-4" />
                        </Button>
                    </form>
                </div>
            </div>

            {/* Float Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="bg-gray-900 hover:bg-gray-800 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center justify-center"
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
            </button>
        </div>
    );
}
