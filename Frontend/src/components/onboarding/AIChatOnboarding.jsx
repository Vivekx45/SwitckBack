import { useState } from 'react';
import { Send, Bot, User, Loader2, CheckCircle2, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

const STARTER_PROMPTS = [
  "I'm a 2nd year B.Tech CSE student. I know basic Python and HTML, interested in AI, and can study 10 hrs/week. Not sure which exact career to pick.",
  "I'm a 3rd year IT student knowing HTML, CSS, JavaScript. I want to become a Full Stack Developer in 12 weeks with 12 hrs/week.",
];

export default function AIChatOnboarding({ profileData, onChange, onComplete }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm your Switchback AI Career Counselor. Tell me about your current education, skills you already know, interests, career goal (or if you're unsure), and how many hours/week you can dedicate.",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const sendMessage = async (textToSend) => {
    const content = (textToSend ?? input).trim();
    if (!content || sending) return;

    const updatedMessages = [...messages, { role: 'user', content }];
    setMessages(updatedMessages);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const res = await api.post('/onboarding/chat', {
        messages: updatedMessages,
        currentProfile: profileData,
      });

      const { reply, extractedProfile, isComplete } = res.data;
      if (extractedProfile) {
        onChange({ ...profileData, ...extractedProfile, onboardingMode: 'chat' });
      }
      if (isComplete) setIsReady(true);

      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err.friendlyMessage || 'Could not process that message. Try again or click Review & Confirm Now.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-[#09090b] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          <span className="font-semibold text-zinc-100">Extracted:</span>
          <span className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[11px]">
            Edu: {profileData.education?.degree || '—'} {profileData.education?.year || ''}
          </span>
          <span className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[11px]">
            Skills: {profileData.skills?.length || 0}
          </span>
          <span className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[11px]">
            Goal: {profileData.careerGoal || 'undecided'}
          </span>
        </div>

        <Button
          variant={isReady ? 'emerald' : 'secondary'}
          size="sm"
          onClick={onComplete}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isReady ? 'Ready! Review Summary' : 'Review & Confirm Now'}
        </Button>
      </div>

      <div className="mb-4 h-72 space-y-3 overflow-y-auto rounded-lg border border-zinc-800 bg-[#09090b] p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-start gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                <Bot className="h-3.5 w-3.5" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'border border-zinc-800 bg-[#111114] text-zinc-200'
              }`}
            >
              {m.content}
            </div>
            {m.role === 'user' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-[#111114] text-zinc-300">
                <User className="h-3.5 w-3.5" />
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
            AI Counselor is analyzing your response...
          </div>
        )}
      </div>

      {messages.length <= 2 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(p)}
              className="rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-1.5 text-left text-xs text-zinc-400 hover:border-blue-500/50 hover:text-blue-300 transition cursor-pointer"
            >
              Example {idx + 1}: &ldquo;{p.slice(0, 62)}...&rdquo;
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          placeholder="Describe your background, skills, interests, and weekly time..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
        />
        <Button type="submit" variant="accent" disabled={sending || !input.trim()}>
          <Send className="h-4 w-4" /> Send
        </Button>
      </form>
    </div>
  );
}
