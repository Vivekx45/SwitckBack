import { useState } from 'react';
import { Action, Fields, Panel, useData } from './Tools';
import api from '../../services/api';
function Officer({ org, send, n }) {
  const { participants, needs } = useData('/organizations/' + org + '/reports', n);
  return (
    <Panel title="Placement office">
      <p>
        {participants
          ? participants + ' participants · Training needs: ' + needs.join(', ')
          : 'Report hidden until five students opt in.'}
      </p>
      <Fields
        fields={{
          title: 'Role',
          employer: 'Employer',
          skills: 'Training skills, comma separated',
          degree: 'Required degree (optional)',
          year: 'Required study year (optional)',
          source: 'Posting source',
          deadline: ['Closing time', 'datetime-local'],
        }}
        label="Publish drive"
        submit={(d) =>
          send('/organizations/' + org + '/drives', { ...d, deadline: new Date(d.deadline).toISOString() })
        }
      />
    </Panel>
  );
}
function Admin({ n, send }) {
  const {
    usage,
    services = {},
    orgs = [],
    members = [],
    flags = [],
    activity = [],
    audit = [],
  } = useData('/admin/usage', n);
  const submit = (d) => send('/admin/manage', d);
  return (
    <Panel title="Administration">
      {Object.entries(services).map(([k, on]) => (
        <p key={k}>
          {k} · {on ? 'Configured' : 'Unconfigured'}
        </p>
      ))}
      <Fields fields={{ name: 'Organization name' }} label="Create organization" submit={submit} />
      <Fields
        fields={{
          org: ['Organization', null, orgs.map((o) => ({ id: o._id, title: o.name }))],
          userId: 'Account ID',
          role: ['Role', null, ['student', 'mentor', 'officer', 'remove']],
        }}
        label="Update membership"
        submit={submit}
      />
      {members.map((m) => (
        <p key={m._id}>
          {m.userId} · {m.role} · {orgs.find((o) => o._id === m.org)?.name}
        </p>
      ))}
      {flags.map((f) => (
        <div key={f._id}>
          {f.reason} <Action run={() => submit({ flag: f._id, block: true })}>Block group</Action>{' '}
          <Action run={() => submit({ flag: f._id })}>Dismiss</Action>
        </div>
      ))}
      <details>
        <summary>Usage and recent changes</summary>
        {usage && (
          <p>
            Gemini since {new Date(usage.since).toLocaleString()} · {usage.calls} requests · {usage.fallback}{' '}
            fallbacks · {usage.failed} errors
          </p>
        )}
        {usage?.days?.map((d) => (
          <p key={d._id}>
            {d._id} UTC · {d.calls} calls · {d.fallback || 0} fallbacks · {d.failed || 0} errors
          </p>
        ))}
        {activity.map((a) => (
          <p key={a._id}>
            {a._id} · {a.count}
          </p>
        ))}
        {audit.map((a) => (
          <p key={a._id}>
            {a.createdAt} · {a.action} · {a.target}
          </p>
        ))}
      </details>
    </Panel>
  );
}
export default function Community() {
  const [n, set] = useState(0);
  const {
    error,
    id,
    groups = [],
    joined = [],
    milestones = [],
    badges = [],
    mentors = [],
    orgs = [],
    memberships = [],
    shares = [],
    drives = [],
    consents = [],
    admin,
  } = useData('/community', n);
  const { reviews = [] } = useData('/mentor/reviews', n);
  const { projects = [] } = useData('/portfolio');
  async function send(url, data = {}, method = 'post') {
    await api.request({ url, data, method });
    set((v) => v + 1);
  }
  return (
    <>
      <Panel title="Private achievements" error={error}>
        <p>{badges.join(' · ') || 'Finish a quiz or interview to earn your first badge.'}</p>
        <p>Account ID for membership · {id}</p>
      </Panel>
      <Panel title="Study groups">
        <Fields
          fields={{ title: 'Public group name' }}
          label="Create group"
          submit={(d) => send('/groups', d)}
        />
        {groups.map((g) => {
          const member = joined.find((j) => j.group === g._id);
          const act = (action, d) => send('/groups/' + g._id + '/' + action, d);
          return (
            <details key={g._id}>
              <summary>
                {g.title} {member && '· Joined'}
              </summary>
              <Action run={() => act(member ? 'leave' : 'join')}>{member ? 'Leave' : 'Join'}</Action>
              {member && (
                <>
                  <Action run={() => act('mute', { muted: !member.muted })}>
                    {member.muted ? 'Unmute' : 'Mute'}
                  </Action>
                  {badges.map((title) => (
                    <Action key={title} run={() => act('share', { title })}>
                      Share {title}
                    </Action>
                  ))}
                  {milestones
                    .filter((m) => m.group === g._id && m.milestone)
                    .map((m) => (
                      <p key={m._id}>Member earned {m.milestone}</p>
                    ))}
                </>
              )}
              <Fields
                fields={{ reason: 'Report reason' }}
                label="Report group"
                submit={(d) => act('report', d)}
              />
            </details>
          );
        })}
      </Panel>
      <Panel title="Mentor reviews">
        <p>
          Share a project title, description, stack, status and repository link for seven days. You can revoke
          access at any time.
        </p>
        {!mentors.length && <p>No mentors assigned to your organization.</p>}
        {mentors.map((m) => (
          <Fields
            key={m.id + m.org}
            fields={{
              project: ['Project for ' + m.title, null, projects.map((p) => ({ id: p._id, title: p.title }))],
            }}
            label="Share snapshot"
            submit={(d) => send('/shares', { ...d, org: m.org, mentor: m.id })}
          />
        ))}
        {shares.map((s) => (
          <p key={s._id}>
            {s.snapshot.title} ·{' '}
            {s.comments?.length
              ? s.comments.map((c) => (
                  <span className="block" key={c._id}>
                    {c.author} · {new Date(c.at).toLocaleString()} ·{' '}
                    {c.design && 'Design — ' + c.design + ' · '}
                    {c.testing && 'Testing — ' + c.testing + ' · '}
                    {c.feedback}
                  </span>
                ))
              : s.feedback || 'Awaiting feedback'}{' '}
            {s.revoked ? (
              'Revoked'
            ) : (
              <Action run={() => send('/shares/' + s._id, {}, 'delete')}>Revoke</Action>
            )}
          </p>
        ))}
        {reviews.map((r) => (
          <details key={r._id}>
            <summary>{r.snapshot.title}</summary>
            <p>
              {r.snapshot.description} · {r.snapshot.techStack.join(', ')} · {r.snapshot.githubUrl}
            </p>
            <Fields
              fields={{
                design: ['Design feedback', 'textarea'],
                testing: ['Testing feedback', 'textarea'],
                feedback: ['Suggested improvements', 'textarea'],
              }}
              label="Save feedback"
              submit={(d) => send('/mentor/reviews/' + r._id + '/feedback', d)}
            />
          </details>
        ))}
      </Panel>
      <Panel title="Placement drives">
        <p>{orgs.map((o) => o.name).join(' · ') || 'Your college can add you using your account ID.'}</p>
        {drives.map((d) => {
          const joined = consents.some((c) => c.drive === d._id);
          return (
            <details key={d._id}>
              <summary>
                {d.employer} · {d.title}
              </summary>
              <p>
                {d.skills.join(', ')} · {d.source} · {new Date(d.deadline).toLocaleString()}
              </p>
              <p>
                Matched · {d.matched.join(', ') || 'None'}
                <br />
                Missing · {d.missing.join(', ') || 'None'}
                <br />
                Unknown · {d.unknown.join(', ') || 'None'}
                <br />
                {!d.eligible
                  ? 'Required degree or study year is missing or does not match. '
                  : 'Degree and year criteria met. '}
                Skills guide training only. Update your profile in Settings.
              </p>
              <p>
                Opting in saves the opening to Applications and includes your participation and skill gaps in
                aggregate college reporting.
              </p>
              {memberships.some((m) => m.org === d.org && m.role === 'officer') && (
                <Fields
                  fields={{ deadline: ['New closing time', 'datetime-local'] }}
                  label="Update deadline"
                  submit={(v) =>
                    send(
                      '/drives/' + d._id + '/deadline',
                      { deadline: new Date(v.deadline).toISOString() },
                      'patch',
                    )
                  }
                />
              )}
              <Action
                disabled={!joined && (!d.eligible || Date.parse(d.deadline) <= Date.now())}
                run={() => send('/drives/' + d._id + '/consent', { consent: !joined })}
              >
                {joined ? 'Revoke consent' : 'Opt in and save job'}
              </Action>
            </details>
          );
        })}
      </Panel>
      {memberships
        .filter((m) => m.role === 'officer')
        .map((m) => (
          <Officer key={m.org} org={m.org} send={send} n={n} />
        ))}
      <Panel title="Install Switchback">
        <p>
          Open the site over HTTPS or localhost. On iPhone or iPad use Share → Add to Home Screen. On Android
          use the browser menu and choose Install app or Add to Home screen. Reconnect before submitting
          changes.
        </p>
      </Panel>
      {admin && <Admin n={n} send={send} />}
    </>
  );
}
