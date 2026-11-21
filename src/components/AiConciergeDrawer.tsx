import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Property } from '../types';
import { Sparkles, Send, Phone, MessageSquare, Wrench, Navigation, Bot, User, ArrowUpRight } from 'lucide-react';

interface AiConciergeDrawerProps {
  property: Property;
  hostPhone: string;
  onOpenWorkOrder: () => void;
  onOpenDirectionsForVenueName?: (name: string) => void;
  onOpenPersonalizedQuiz?: () => void;
  onOpenEventsView?: () => void;
}

export const AiConciergeDrawer: React.FC<AiConciergeDrawerProps> = ({
  property,
  hostPhone,
  onOpenWorkOrder,
  onOpenDirectionsForVenueName,
  onOpenPersonalizedQuiz,
  onOpenEventsView,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'bot',
      text: `Hello and welcome to ${property.name}! I am your personal Ocean City AI host assistant. I'm here 24/7 with deep insider knowledge on the best crab houses, current local festivals, and property questions. You can also tap "Personalize My Stay" to tailor recommendations to your exact vibe!`,
      timestamp: 'Now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'What festivals or events are happening in OC?',
    'Where to pick the best steamed crabs?',
    'What is my Wi-Fi password & door code?',
    'Romantic sunset dinner recommendation',
    'Are dogs allowed on the beach today?',
    'Tell me about White Marlin Open or Oceans Calling',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/concierge/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          propertyContext: property.name,
          history: messages.map((m) => ({ role: m.sender, text: m.text })),
        }),
      });

      const data = await response.json();
      const botReply = data.reply || "I'm right here! Let me know if you need any directions, crab recommendations, or maintenance assistance.";

      let suggestedAction: ChatMessage['suggestedAction'] = undefined;
      const lower = text.toLowerCase();
      if (lower.includes('maintenance') || lower.includes('broken') || lower.includes('towel') || lower.includes('fix') || lower.includes('ac')) {
        suggestedAction = { type: 'work_order', label: 'Submit Work Order Dispatch' };
      } else if (lower.includes('crab')) {
        suggestedAction = { type: 'directions', label: 'View Crab Bag Directions & Menu' };
      } else if (lower.includes('event') || lower.includes('festival') || lower.includes('marlin') || lower.includes('air show') || lower.includes('sunfest') || lower.includes('calling')) {
        suggestedAction = { type: 'view_event', label: 'Open Ocean City Events Calendar' };
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: botReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedAction,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: "I'm experiencing a brief connection hiccup, but as always you can call or text the host directly at any time!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[650px] overflow-hidden">
      {/* Header with Human Escalation */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 leading-tight">
              Interactive Host Concierge
            </h3>
            <p className="text-[11px] text-slate-500">
              Powered by Gemini & Host Ocean City Insider Knowledge
            </p>
          </div>
        </div>

        {/* Human Direct Bypass */}
        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={`tel:${hostPhone}`}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs"
            title="Bypass bot and call host"
          >
            <Phone className="w-3 h-3" />
            <span className="hidden sm:inline">Talk to Human</span>
          </a>
          <a
            href={`sms:${hostPhone}?body=Hi Host, this is a guest staying at ${encodeURIComponent(property.name)}:`}
            className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium transition"
            title="Text host directly"
          >
            <MessageSquare className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'bot' && (
              <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-800 flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-slate-900 text-white rounded-tr-xs'
                  : 'bg-white border border-slate-200 text-slate-800 shadow-2xs rounded-tl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
              
              {msg.suggestedAction && (
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                  {msg.suggestedAction.type === 'work_order' && (
                    <button
                      onClick={onOpenWorkOrder}
                      className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-lg font-semibold text-[11px] flex items-center gap-1 transition"
                    >
                      <Wrench className="w-3 h-3" />
                      <span>{msg.suggestedAction.label}</span>
                    </button>
                  )}
                  {msg.suggestedAction.type === 'directions' && (
                    <button
                      onClick={() => onOpenDirectionsForVenueName && onOpenDirectionsForVenueName('The Crab Bag')}
                      className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg font-semibold text-[11px] flex items-center gap-1 transition"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>{msg.suggestedAction.label}</span>
                    </button>
                  )}
                  {msg.suggestedAction.type === 'view_event' && onOpenEventsView && (
                    <button
                      onClick={onOpenEventsView}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 rounded-lg font-semibold text-[11px] flex items-center gap-1 transition"
                    >
                      <Sparkles className="w-3 h-3 text-indigo-600" />
                      <span>{msg.suggestedAction.label}</span>
                    </button>
                  )}
                </div>
              )}

              <div
                className={`text-[10px] mt-1 text-right ${
                  msg.sender === 'user' ? 'text-slate-400' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs py-2 px-3 bg-white rounded-xl border border-slate-200 w-fit">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping"></span>
            <span>Host is formulating local insider advice...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Question Chips */}
      <div className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px]">
        {quickPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(prompt)}
            className="whitespace-nowrap px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-medium transition shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
        <input
          type="text"
          placeholder="Ask host anything about Ocean City, crab picking, property rules..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isLoading}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
        >
          <span>Send</span>
          <Send className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
