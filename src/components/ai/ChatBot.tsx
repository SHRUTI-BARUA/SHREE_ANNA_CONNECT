import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { MessageCircle, X, Send, Loader2, Bot, Camera, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { aiService } from '@/api/ai';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    sources?: string[];
    imageUrl?: string;
}

export function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [language, setLanguage] = useState<'en' | 'hi'>('en');
    const [messages, setMessages] = useState<Message[]>([]);

    // Initialize initial message dynamically based on language
    useEffect(() => {
        if (messages.length === 0) {
            setMessages([{
                id: '1',
                text: language === 'hi'
                    ? 'नमस्ते! मैं आपका बाजरा सहायक हूँ। अपनी फसल का चित्र अपलोड करें या कोई भी गुणवत्ता, कीमत, या बीमारी का सवाल पूछें!'
                    : 'Namaste! I am your Millet Assistant. Upload an image of your crop or ask anything about quality, prices, or diseases!',
                sender: 'bot',
                timestamp: new Date()
            }]);
        }
    }, [language, messages.length]);

    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!inputValue.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const response = await aiService.chat(userMessage.text, "User is a farmer or buyer on the Millet Marketplace.", language);

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: response.answer,
                sender: 'bot',
                timestamp: new Date(),
                sources: response.sources
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: language === 'hi' ? "क्षमा करें, मुझे ठीक से कनेक्ट होने में समस्या आ रही है।" : "Sorry, I'm having trouble connecting right now.",
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Create object URL for local preview rendering
        const imageUrl = URL.createObjectURL(file);

        const userMessage: Message = {
            id: Date.now().toString(),
            text: language === 'hi' ? 'मैंने विश्लेषण के लिए एक छवि भेजी है।' : 'I have sent an image for analysis.',
            sender: 'user',
            timestamp: new Date(),
            imageUrl
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        try {
            const response = await aiService.analyzeImageChat(file, language);

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: response.answer,
                sender: 'bot',
                timestamp: new Date(),
                sources: response.sources
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: language === 'hi' ? "क्षमा करें, आपकी छवि का विश्लेषण करने में समस्या आ रही है।" : "Sorry, I had trouble analyzing your image.",
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = ''; // Reset file input
            }
        }
    };

    const toggleLanguage = () => {
        const newLang = language === 'en' ? 'hi' : 'en';
        setLanguage(newLang);
        // Optionally append a message confirming language switch
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            text: newLang === 'hi' ? 'भाषा हिंदी में बदल दी गई है। नमस्ते!' : 'Language switched to English. Namaste!',
            sender: 'bot',
            timestamp: new Date()
        }]);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {!isOpen && (
                <Button
                    onClick={() => setIsOpen(true)}
                    className="h-14 w-14 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                    <MessageCircle className="h-8 w-8 text-white" />
                </Button>
            )}

            {isOpen && (
                <Card className="w-[350px] md:w-[450px] h-[550px] flex flex-col shadow-2xl border-green-100 animate-in slide-in-from-bottom-10 fade-in duration-300">
                    <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-xl p-4 flex flex-row items-center justify-between space-y-0">
                        <div className="flex items-center gap-2">
                            <Bot className="h-6 w-6" />
                            <CardTitle className="text-lg">
                                {language === 'hi' ? 'बाजरा सहायक (AI)' : 'Millet AI Assistant'}
                            </CardTitle>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={toggleLanguage}
                                className="text-white hover:bg-white/20 h-8 px-2 rounded-full text-xs font-medium"
                                title="Toggle Language"
                            >
                                <Globe className="w-4 h-4 mr-1" /> {language === 'en' ? 'HI' : 'EN'}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsOpen(false)}
                                className="text-white hover:bg-white/20 h-8 w-8 rounded-full"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.sender === 'user'
                                        ? 'bg-green-600 text-white rounded-br-none'
                                        : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                                        }`}
                                >
                                    {msg.imageUrl && (
                                        <div className="mb-2">
                                            <img src={msg.imageUrl} alt="Uploaded for analysis" className="rounded-lg max-h-[160px] object-cover w-full opacity-90 border border-green-500/30" />
                                        </div>
                                    )}
                                    {msg.sender === 'bot' ? (
                                        <div className="prose prose-sm max-w-none dark:prose-invert">
                                            <ReactMarkdown
                                                components={{
                                                    p: ({ node, ...props }) => <p className="mb-1 last:mb-0" {...props} />,
                                                    ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                                                    ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                                                    li: ({ node, ...props }) => <li className="mb-0.5" {...props} />,
                                                    strong: ({ node, ...props }) => <span className="font-bold text-green-800" {...props} />,
                                                }}
                                            >
                                                {msg.text}
                                            </ReactMarkdown>
                                            {msg.sources && msg.sources.length > 0 && (
                                                <div className="mt-2 pt-2 border-t border-gray-100">
                                                    <p className="text-xs font-semibold text-gray-500 mb-1">
                                                        {language === 'hi' ? 'स्रोत:' : 'Sources:'}
                                                    </p>
                                                    <ul className="list-none space-y-1">
                                                        {msg.sources.map((source, idx) => (
                                                            <li key={idx} className="text-xs text-blue-600 truncate">
                                                                <a href={source} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                                                    {source}
                                                                </a>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        msg.text
                                    )}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-200 p-3 rounded-lg rounded-bl-none shadow-sm flex items-center gap-2">
                                    <Loader2 className="h-5 w-5 animate-spin text-green-600" />
                                    <span className="text-xs text-gray-500">
                                        {language === 'hi' ? 'विश्लेषण किया जा रहा है...' : 'Analyzing processing...'}
                                    </span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </CardContent>

                    <div className="p-3 bg-white border-t rounded-b-xl flex flex-col gap-2">
                        <div className="flex gap-2 items-center">
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => fileInputRef.current?.click()}
                                className="shrink-0 text-green-700 border-green-200 hover:bg-green-50"
                                title={language === 'hi' ? "फसल की फोटो अपलोड करें" : "Upload Crop Image"}
                            >
                                <Camera className="h-5 w-5" />
                            </Button>

                            <Input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyPress}
                                placeholder={language === 'hi' ? "कीमतें, खेती आदि पूछें..." : "Ask about prices, farming..."}
                                className="flex-1 focus-visible:ring-green-500"
                            />
                            <Button
                                onClick={handleSend}
                                disabled={isLoading || !inputValue.trim()}
                                className="bg-green-600 hover:bg-green-700 text-white shrink-0"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
}
