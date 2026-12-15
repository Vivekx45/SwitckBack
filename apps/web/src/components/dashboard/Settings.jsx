import EmailCode from '../auth/EmailCode';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import MultiStepForm from '../onboarding/MultiStepForm';
import { Panel, Fields, Action, useData } from './Tools';
import { Dialog } from '../ui/Dialog';
export function Recovery({ convert = false, verify = false, change = false }) {
  const { logout, user } = useAuth();
  const [pending, set] = useState(null);
  const [message, notify] = useState('');
  const sendPath = change ? '/account/email' : convert ? '/auth/convert' : '/auth/recovery';
  const verifyPath = change ? '/account/email/verify' : convert ? '/auth/convert' : '/auth/reset';
  const title = change
    ? 'Change email'
    : convert
      ? 'Convert demo to email account'
      : verify
        ? 'Verify email and set a new password'
        : 'Forgot password?';
  return (
    <details className="tools my-3">
      <summary>{title}</summary>
      {change && (
        <p>
          Confirm your current password and verify your new email. This signs you out on all devices and
          disconnects the previous Google login. Google-only accounts can set a password using Forgot
          password.
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {pending ? (
        <EmailCode
          initial={pending.data}
          email={pending.body.email}
          endpoint={verifyPath}
          newPassword={!change}
          resend={() => api.post(sendPath, pending.body)}
          back={() => set(null)}
          done={(data) => {
            set(null);
            notify(data.message);
            if (user) logout();
          }}
        />
      ) : (
        <Fields
          initial={verify ? { email: user?.email } : {}}
          fields={
            change
              ? { email: ['New email', 'email'], password: ['Current password', 'password'] }
              : { email: ['Email', 'email'] }
          }
          label="Send code"
          submit={async (body) => {
            notify('');
            const { data } = await api.post(sendPath, body);
            set({ body, data });
          }}
        />
      )}
    </details>
  );
}
export function Compare({ goal, close }) {
  const [chosen, set] = useState([]),
    [preview, save] = useState(null);
  const topics = (m) => m?.weeks.flatMap((w) => w.topics) || [];
  const select = (t) => (
    <label key={t._id} className="block">
      <input
        type="checkbox"
        onChange={(e) => set(e.target.checked ? [...chosen, t._id] : chosen.filter((x) => x !== t._id))}
      />{' '}
      {t.title}
    </label>
  );
  return (
    <Dialog title="Compare plans" open onClose={close}>
      <div className="tools space-y-4">
        <h2 className="text-2xl font-serif">Compare plans</h2>
        {!preview ? (
          <Action run={async () => save((await api.post('/plans/preview', { goal })).data)}>
            Preview {goal}
          </Action>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              {[preview.old, preview].map(({ map, plan }, i) => (
                <div key={i}>
                  <strong>
                    {i ? 'Proposed' : 'Current'} · {plan.targetRole}
                  </strong>
                  <p>{plan.skillGaps?.map((g) => g.skill).join(', ')}</p>
                  {topics(map).map((t, j) => (
                    <p key={j}>
                      {t.isCompleted ? '✓ ' : ''}
                      {t.title}
                    </p>
                  ))}
                </div>
              ))}
            </div>
            <p>Choose completed topics to transfer. Unmatched work stays archived.</p>
            {topics(preview.old.map)
              .filter(
                (t) =>
                  t.isCompleted &&
                  topics(preview.map).some((n) => n.title.toLowerCase() === t.title.toLowerCase()),
              )
              .map(select)}
            {preview.plan.targetRole !== preview.old.plan.targetRole && (
              <>
                <p>Choose tasks to keep. Other tasks move to your archive.</p>
                {preview.old.tasks.map(select)}
              </>
            )}
            <p>
              Projects retained:{' '}
              {preview.old.projects
                .filter((p) => p.status !== 'recommended')
                .map((p) => p.title)
                .join(', ') || 'None'}
            </p>
            <Action
              run={async () => {
                await api.post('/plans/confirm', { id: preview._id, selected: chosen });
                location.reload();
              }}
            >
              Confirm plan
            </Action>
          </>
        )}
        <Action run={close}>Cancel</Action>
      </div>
    </Dialog>
  );
}
export function Progress({ refresh, retest, role, data }) {
  const { rows = [] } = useData('/quiz/history?role=' + encodeURIComponent(role || ''), refresh);
  return (
    <Panel title="Readiness breakdown" error={data.error}>
      <p>
        {data.score == null
          ? 'Awaiting assessment'
          : data.score +
            ' / 100 · ' +
            data.coverage +
            '% evidence coverage' +
            (data.provisional ? ' · Provisional' : '')}
      </p>
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        {Object.entries(data.weights || {}).map(([k, w]) => (
          <div className="capitalize" key={k}>
            {k} · {w}%<p>{data.parts[k] ?? 'Unassessed'}</p>
            <progress aria-label={k} max="100" value={data.parts[k] || 0} />
            {data.contributions?.[k] != null && <small>{data.contributions[k]} points</small>}
          </div>
        ))}
      </div>
      <details>
        <summary>How your score changed</summary>
        <p>
          Each measured category contributes its score multiplied by its weight, divided by total measured
          weight. Unassessed categories are excluded.
        </p>
        {data.milestoneEligible && data.score >= 80 && <p>Readiness milestone reached · 80 or higher</p>}
        {data.previous != null && <p>Previous readiness {data.previous}/100</p>}
        {data.differences?.map((d) => (
          <p key={d.key}>
            {d.key} · {d.was ?? 'Unassessed'} → {d.now ?? 'Unassessed'}
          </p>
        ))}
      </details>
      <details>
        <summary>Quiz history and retests ({rows.length})</summary>
        {rows.map((q) => (
          <details key={q._id}>
            <summary>
              {new Date(q.completedAt).toLocaleDateString()} · {q.scorePercent}% · {q.difficulty || 'Legacy'}
            </summary>
            {q.questions.map((t) => (
              <div key={t._id} className="my-3">
                <strong>
                  {t.userAnswer === t.correctIndex ? 'Correct' : 'Review'} · {t.skillTag}
                </strong>
                <p>{t.question}</p>
                <p>
                  {t.options[t.correctIndex]} — {t.explanation}
                </p>
                <Action run={() => retest(t.skillTag)}>Retest {t.skillTag}</Action>
              </div>
            ))}
          </details>
        ))}
      </details>
    </Panel>
  );
}
export default function Settings({ profile, zone }) {
  const { user, logout } = useAuth();
  const { rows: history = [] } = useData('/plans/history');
  const { archive = [] } = useData('/plans/archive');
  const [p, set] = useState({
    ...profile,
    name: user.name,
    zone: zone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const [compare, show] = useState(false),
    [msg, message] = useState('');
  return (
    <>
      <Panel title="Profile and availability">
        <label>
          Time zone
          <input value={p.zone} onChange={(e) => set({ ...p, zone: e.target.value })} />
        </label>
        <MultiStepForm
          completeLabel={
            p.careerGoal !== profile.careerGoal ? 'Save profile and compare role' : 'Save profile'
          }
          profileData={p}
          onChange={set}
          onComplete={async () => {
            try {
              await api.patch('/profile', p);
              message('Profile saved');
              if (p.careerGoal !== profile.careerGoal) show(true);
              else location.reload();
            } catch (e) {
              message(e.friendlyMessage);
            }
          }}
        />
        <p role="status">{msg}</p>
        {compare && <Compare goal={p.careerGoal} close={() => show(false)} />}
      </Panel>
      {archive.length > 0 && (
        <Panel title="Previous plans">
          {archive.map((a) => (
            <details key={a._id}>
              <summary>
                {a.old.plan.targetRole} · {new Date(a.createdAt).toLocaleDateString()}
              </summary>
              {history
                .filter((v) => v.planVersion === (a.old.profile?.activeVersion || 'initial'))
                .map((v) => (
                  <p key={v._id}>
                    {Object.entries(v.results)
                      .map(([label, items]) => label + ' · ' + items.length)
                      .join(' / ')}
                  </p>
                ))}
              {a.old.map?.weeks
                .flatMap((w) => w.topics)
                .map((t) => (
                  <p key={t._id}>
                    {t.isCompleted ? '✓ ' : ''}
                    {t.title}
                  </p>
                ))}
              <p>Tasks · {a.old.tasks?.map((t) => t.title).join(', ')}</p>
            </details>
          ))}
        </Panel>
      )}
      <Panel title="Your account">
        {user.accountType === 'demo' ? (
          <Recovery convert />
        ) : (
          <>
            {!user.verified && <Recovery verify />}
            <Recovery change />
          </>
        )}
        <Action
          run={async () => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify((await api.get('/account/export')).data, null, 2)], {
                type: 'application/json',
              }),
            );
            a.download = 'switchback.json';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          }}
        >
          Export data
        </Action>
        <details>
          <summary>Delete account permanently</summary>
          <Fields
            fields={{
              secret: ['Password or demo ID', 'password'],
              confirm: 'Type DELETE to permanently remove all your data',
            }}
            label="Permanently delete"
            submit={async (data) => {
              await api.delete('/account', { data });
              logout();
            }}
          />
        </details>
      </Panel>
    </>
  );
}
