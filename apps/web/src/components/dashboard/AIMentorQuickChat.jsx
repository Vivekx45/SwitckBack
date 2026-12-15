import { useState } from 'react';
import {TaskForm} from './Tools'
import { Memory } from './Planner';
import { Bot, Send, Loader2, Sparkles } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function AIMentorQuickChat({ isOpen, onClose, targetRole,setTasks }) {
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
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply,task:res.data.task,sources:res.data.sources }]);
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
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="AI career mentor"
      className="max-w-sm p-0 sm:p-0 sm:ml-auto sm:mr-5 sm:mt-auto sm:mb-5"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-pine/30 bg-pine/10 text-pine">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-ink">24/7 AI Career Mentor</p>
            <p className="font-mono text-[11px] text-pine">Your workspace assistant</p>
          </div>
        </div>
      </div>

      <div className="px-4">
        <Memory />
      </div>
      <div
        role="log"
        aria-live="polite"
        className="max-h-[50dvh] h-72 space-y-3 overflow-y-auto bg-paper p-4 text-xs"
      >
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                m.role === 'user' ? 'bg-pine text-on-accent' : 'border border-line bg-panel text-ink'
              }`}
            >
              {m.role === 'assistant' && <Bot className="mb-1 h-3.5 w-3.5 text-pine" />}
              {m.content}
              {!!m.sources?.length&&<p className="mt-2 text-muted">Based on {m.sources.map(s=>s.type).join(', ')}</p>}
              {m.task&&<details className="tools"><summary>Review suggestion</summary><TaskForm task={{title:m.task}} done={t=>{
               setTasks(prev=>[...prev,t])
               setMessages(prev=>prev.map((x,i)=>i===idx?{...x,task:null,content:x.content+' Task scheduled.'}:x))
              }}/></details>}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-pine" />
            Thinking...
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 border-t border-line p-3">
        <input
          type="text"
          placeholder="Ask about skills, tasks, or interviews..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink focus:border-pine focus:outline-none"
        />
        <Button
          aria-label="Send message"
          type="submit"
          variant="accent"
          size="sm"
          disabled={sending || !input.trim()}
        >
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </Dialog>
  );
}
