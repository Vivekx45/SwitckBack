import { useState } from 'react';
import { Bot, Send, X, Loader2, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function AIMentorQuickChat({ isOpen, onClose, targetRole }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi! I'm your 24/7 Switchback AI Mentor. I know your exact profile, skill gaps, and tasks for ${
        targetRole || 'your career'
      }. Ask me anything!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  if (!isOpen) return null;

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setSending(true);

    try {
      const res = await api.post('/dashboard/mentor-chat', { message: userMsg });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: err.friendlyMessage || 'Could not reach AI Mentor right now.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 w-full max-w-sm rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-100">24/7 AI Career Mentor</p>
            <p className="font-mono text-[10px] text-emerald-400">CONTEXT-AWARE &bull; ONLINE</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="h-72 space-y-3 overflow-y-auto bg-[#09090b] p-4 text-xs">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'border border-zinc-800 bg-[#111114] text-zinc-200'
              }`}
            >
              {m.role === 'assistant' && <Bot className="mb-1 h-3.5 w-3.5 text-blue-400" />}
              {m.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
            Thinking...
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 border-t border-zinc-800 p-3">
        <input
          type="text"
          placeholder="Ask about skills, tasks, or interviews..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
        />
        <Button type="submit" variant="accent" size="sm" disabled={sending || !input.trim()}>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </div>
  );
}
