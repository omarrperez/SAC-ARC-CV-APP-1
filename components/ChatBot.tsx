
import React, { useState, useRef, useEffect } from 'react';
import { sendMessageToGemini } from '../services/geminiService';
import { Message } from '../types';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: '¡Hola! 👋 Soy tu experto fiscal. ¿En qué puedo orientarte hoy con tus trámites del SENIAT?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const quickActions = [
    { label: 'Calcular ISLR', prompt: '¿Cómo calculo el porcentaje de retención en el AR-I?' },
    { label: 'Unidad Tributaria', prompt: '¿Cuál es el valor de la Unidad Tributaria actual?' },
    { label: 'Desgravámenes', prompt: '¿Qué es el desgravamen único y cuándo usarlo?' },
    { label: 'Ayuda PDF', prompt: 'Tengo problemas para descargar mi comprobante en PDF.' },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (customMsg?: string) => {
    const textToSend = customMsg || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg = textToSend.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    const response = await sendMessageToGemini(messages, userMsg);
    setMessages(prev => [...prev, { role: 'model', content: response }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-24 right-6 z-[90] flex flex-col items-end gap-4">
      {isOpen ? (
        <div className="bg-white dark:bg-surface-dark w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-3xl border border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden animate-fade-in-up">
          {/* Header con Estilo Moderno */}
          <div className="bg-gradient-to-r from-primary to-primary-light p-5 text-white relative">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
                  <span className="material-symbols-outlined text-accent text-3xl animate-pulse">smart_toy</span>
                </div>
                <span className="absolute -bottom-1 -right-1 size-4 bg-green-500 border-2 border-primary rounded-full shadow-sm"></span>
              </div>
              <div className="flex flex-col">
                <span className="font-black font-display text-base tracking-tight">Asistente SAC AI</span>
                <span className="text-[11px] font-bold text-accent/90 uppercase tracking-[2px]">Especialista Fiscal</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="absolute top-5 right-5 size-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center transition-all active:scale-90"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
          
          {/* Área de Mensajes */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50 dark:bg-gray-950/30 scroll-smooth">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-white dark:bg-gray-800 text-text-main dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-700'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm rounded-tl-none border border-gray-100 dark:border-gray-700">
                  <div className="flex gap-1.5">
                    <div className="size-2 bg-accent rounded-full animate-bounce"></div>
                    <div className="size-2 bg-accent rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="size-2 bg-accent rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Sugerencias Rápidas */}
            {!isLoading && messages.length < 3 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {quickActions.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(action.prompt)}
                    className="text-[11px] font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-primary-light hover:bg-primary-light hover:text-white transition-all shadow-sm active:scale-95"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input de Mensaje */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark">
            <div className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Escribe tu consulta fiscal..."
                className="w-full text-sm bg-gray-100 dark:bg-gray-800 border-none rounded-2xl pl-5 pr-14 py-4 focus:ring-2 focus:ring-primary-light outline-none dark:text-white shadow-inner"
              />
              <button 
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 size-11 bg-primary-light text-white rounded-xl flex items-center justify-center hover:bg-primary hover:rotate-12 disabled:opacity-30 disabled:rotate-0 transition-all shadow-lg active:scale-90"
              >
                <span className="material-symbols-outlined text-[24px]">send</span>
              </button>
            </div>
            <p className="text-[9px] text-center mt-3 text-text-muted font-bold uppercase tracking-widest opacity-50">Tecnología Gemini AI 3.0</p>
          </div>
        </div>
      ) : (
        /* Botón Flotante Rediseñado */
        <div className="flex flex-col items-end gap-3 group">
          {/* Tooltip de Bienvenida */}
          <div className="bg-white dark:bg-surface-dark px-5 py-3 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 transform translate-y-4 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 flex items-center gap-3">
            <div className="size-2 bg-green-500 rounded-full animate-ping"></div>
            <p className="text-xs font-black text-primary dark:text-accent whitespace-nowrap tracking-wide">¿DUDAS CON TU ISLR? ¡PREGÚNTAME!</p>
          </div>
          
          <button 
            onClick={() => setIsOpen(true)}
            className="relative size-16 rounded-3xl bg-gradient-to-br from-primary-light to-blue-700 text-white shadow-[0_15px_35px_rgba(59,130,246,0.4)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 hover:rotate-6 group overflow-hidden"
            title="Abrir Asistente AI"
          >
            {/* Brillo dinámico en hover */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            
            <span className="material-symbols-outlined text-4xl drop-shadow-md">smart_toy</span>
            
            {/* Notificación visual discreta */}
            <span className="absolute top-3 right-3 size-3 bg-accent rounded-full border-2 border-primary-light"></span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
