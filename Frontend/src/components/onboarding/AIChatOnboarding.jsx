import { useState } from 'react';
import { Send, Bot, User, Loader2, CheckCircle2, Sparkles } from 'lucide-react';
import api from '../../services/api';

const STARTER_PROMPTS = [
  "I'm a 2nd year B.Tech CSE student. I know basic Python and HTML, interested in AI, and can study 10 hrs/week. Not sure which exact career to pick.",
  "I'm a 3rd year IT student knowing HTML, CSS, JavaScript. I want to become a Full Stack Developer in 12 weeks with 12 hrs/week.",
];

export default function AIChatOnboarding({ profileData, onChange, onComplete }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm your Switchback AI Career Counselor. Tell me about your current education, skills you already know, interests, career goal (or if you're unsure), and how many hours/week you can dedicate!",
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
        onChange({
          ...profileData,
          ...extractedProfile,
          onboardingMode: 'chat',
        });
      }
      if (isComplete) setIsReady(true);

      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Oops, I had a quick hiccup. Could you repeat that or click Review Summary?',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl">
      {/* Live Extracted Snapshot */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <Sparkles className="h-4 w-4 text-indigo-400" />
          <span className="font-semibold text-white">AI Extracted:</span>
          <span className="rounded bg-slate-800 px-2 py-0.5">
            Edu: {profileData.education?.degree || '—'} {profileData.education?.year || ''}
          </span>
          <span className="rounded bg-slate-800 px-2 py-0.5">
            Skills: {profileData.skills?.length || 0}
          </span>
          <span className="rounded bg-slate-800 px-2 py-0.5">
            Goal: {profileData.careerGoal || 'undecided'}
          </span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            isReady
              ? 'bg-emerald-600 text-white hover:bg-emerald-500 animate-pulse'
              : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isReady ? 'Ready! Review Summary' : 'Review & Confirm Now'}
        </button>
      </div>

      {/* Chat Messages */}
      <div className="mb-4 h-72 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-start gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}
          >
            {m.role === 'assistant' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-400">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-200'
              }`}
            >
              {m.content}
            </div>
            {m.role === 'user' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
            AI Counselor is analyzing your response...
          </div>
        )}
      </div>

      {/* Quick Starter Examples */}
      {messages.length <= 2 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(p)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-left text-xs text-slate-400 hover:border-indigo-500/50 hover:text-indigo-300 transition"
            >
              Try example {idx + 1}: &ldquo;{p.slice(0, 62)}...&rdquo;
            </button>
          ))}
        </div>
      )}

      {/* Input Box */}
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
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </div>
  );
}
