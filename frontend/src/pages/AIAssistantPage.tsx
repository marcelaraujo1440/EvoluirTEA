import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'system',
      content: 'Olá! Sou o assistente IA do EvoluirTEA. Posso ajudar com sugestões de atividades, estratégias terapêuticas, informações sobre autismo e muito mais. Como posso ajudar você hoje?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const quickActions = [
    { label: 'Sugerir atividades de comunicação', prompt: 'Sugira 5 atividades para desenvolvimento de comunicação verbal para crianças de 4-7 anos com TEA nível 1' },
    { label: 'Estratégias sensoriais', prompt: 'Quais são as melhores estratégias de regulação sensorial para sessões terapêuticas?' },
    { label: 'Dicas para pais', prompt: 'Como orientar pais sobre rotinas estruturadas para crianças com autismo?' },
    { label: 'Habilidades sociais', prompt: 'Sugira atividades para desenvolvimento de habilidades sociais em grupo para adolescentes com TEA' },
  ];

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;

    const userMessage: Message = { role: 'user', content };
    const updatedMessages = [...messages.filter((m) => m.role !== 'system'), userMessage];
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.post('/ai/chat', {
        messages: updatedMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.data.data.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Desculpe, ocorreu um erro ao processar sua mensagem. Verifique se a chave da API OpenAI está configurada corretamente.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-lavender-500" />
            Assistente IA
          </h1>
          <p className="text-gray-500 mt-1">Sugestões e orientações baseadas em evidências</p>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-peach-50 border border-peach-200 rounded-xl p-3 mb-4 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-coral-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-coral-700">
          Este assistente oferece sugestões complementares e não substitui o julgamento clínico profissional.
          Todas as recomendações devem ser avaliadas pelo profissional responsável.
        </p>
      </div>

      {/* Quick Actions */}
      {messages.length <= 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => sendMessage(action.prompt)}
              className="text-left p-3 rounded-xl border border-gray-200 hover:border-ocean-300 hover:bg-ocean-50 transition-all text-sm text-gray-600 hover:text-ocean-700"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
          >
            {msg.role !== 'user' && (
              <div className="w-8 h-8 rounded-lg bg-lavender-100 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-lavender-600" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-ocean-500 text-white'
                  : msg.role === 'system'
                  ? 'bg-lavender-50 text-gray-700 border border-lavender-200'
                  : 'bg-white text-gray-700 border border-gray-200 shadow-sm'
              }`}
            >
              {msg.role === 'user' ? (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              ) : (
                <div className="prose prose-sm max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-lg bg-ocean-100 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-ocean-600" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-lavender-100 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-lavender-600" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Pensando...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2 pt-3 border-t border-gray-100">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Digite sua pergunta..."
          className="input flex-1 resize-none min-h-[48px] max-h-[120px]"
          rows={1}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="btn-primary px-4 self-end"
          aria-label="Enviar mensagem"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
