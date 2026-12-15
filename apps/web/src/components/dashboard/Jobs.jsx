import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Fields, Panel, Action, TaskForm, useData } from './Tools';
export function Versions({ rawText, setRawText, projectIds, setProjectIds, parent, select }) {
  const [n, set] = useState(0),
    [checked, check] = useState(false);
  useEffect(() => check(false), [rawText, projectIds]);
  const { versions = [] } = useData('/resumes/versions', n);
  async function download(v) {
    const r = await api.get('/resumes/versions/' + v._id + '/pdf', { responseType: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(r.data);
    a.download = 'resume.pdf';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <details className="tools mt-4">
      <summary>Save, compare and export versions</summary>
      <label>
        <input type="checkbox" checked={checked} onChange={(e) => check(e.target.checked)} /> I checked every
        project, claim and metric in this draft.
      </label>
      <Fields
        fields={{ title: 'Version name', template: ['Template', null, ['Classic', 'Serif']] }}
        initial={{ template: 'Classic' }}
        label="Save new version"
        submit={async (d) => {
          const r = await api.post('/resumes/versions', {
            ...d,
            text: rawText,
            parent,
            ids: projectIds,
            confirmed: checked,
          });
          select(r.data.version._id);
          set(n + 1);
          check(false);
        }}
      />
      {versions.map((v) => (
        <details key={v._id}>
          <summary>
            {v.title} · {v.template} · {new Date(v.createdAt).toLocaleDateString()}
          </summary>
          <div className="grid md:grid-cols-2 gap-3">
            <p className="whitespace-pre-wrap">{v.text}</p>
            <p className="whitespace-pre-wrap bg-wash">{rawText}</p>
          </div>
          <Action
            run={() => {
              setRawText(v.text);
              setProjectIds(v.projects);
              select(v._id);
              check(false);
            }}
          >
            Restore as copy
          </Action>{' '}
          <Action run={() => download(v)}>PDF</Action>
        </details>
      ))}
    </details>
  );
}
export function JobDates() {
  const { jobs = [], applications = [] } = useData('/jobs');
  return (
    <>
      {jobs
        .filter((j) => j.deadline || applications.some((a) => a.job === j._id && a.next))
        .map((j) => (
          <p key={j._id}>
            {j.employer} · {j.title} {j.deadline && ' · deadline ' + j.deadline.slice(0, 10)}{' '}
            {applications
              .filter((a) => a.job === j._id && a.next)
              .map((a) => ' · follow-up ' + a.next.slice(0, 10))}
          </p>
        ))}
    </>
  );
}
export default function Jobs({ setTasks }) {
  const [n, set] = useState(0),
    [version, pick] = useState(''),
    [gap, open] = useState(''),
    [filter, filterBy] = useState('');
  const { jobs = [], applications = [], stages = [], matches = [], error } = useData('/jobs', n);
  const { versions = [] } = useData('/resumes/versions');
  const send = async (path, d, verb = 'post') => {
    await api[verb](path, d);
    set((v) => v + 1);
  };
  return (
    <>
      <Panel title="Save an opening" error={error}>
        <details>
          <summary>Paste a job description</summary>
          <Fields
            fields={{
              employer: 'Employer',
              title: 'Role',
              description: ['Job description', 'textarea'],
              requirements: 'Confirm skills, separated by commas. Prefix optional skills with ?',
              source: 'Source URL',
              deadline: ['Deadline', 'date'],
            }}
            label="Save opening"
            submit={(d) => send('/jobs', d)}
          >
            {(draft, change) => (
              <Action
                disabled={!draft.description}
                run={() => {
                  const terms = [
                    'SQL',
                    'Python',
                    'JavaScript',
                    'TypeScript',
                    'Java',
                    'React',
                    'Go',
                    'Rust',
                    'Node.js',
                    'MongoDB',
                    'Redis',
                    'Docker',
                    'Kubernetes',
                    'AWS',
                    'Azure',
                    'Git',
                    'Linux',
                    'HTML',
                    'CSS',
                    'Figma',
                    'Excel',
                    'PostgreSQL',
                    'MySQL',
                    'Communication',
                    'Machine learning',
                  ];
                  const words = draft.description
                    .toLowerCase()
                    .replace(/[^a-z0-9.]+/g, ' ')
                    .replace(/\.(?= |$)/g, '');
                  const matches = terms.filter((t) =>
                    (' ' + words + ' ').includes(' ' + t.toLowerCase() + ' '),
                  );
                  change({
                    ...draft,
                    requirements: [
                      ...new Set([
                        ...(draft.requirements || '')
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                        ...matches,
                      ]),
                    ].join(', '),
                  });
                  return {
                    data: {
                      message: matches.length
                        ? 'Review suggested terms before saving.'
                        : 'Enter skills manually.',
                    },
                  };
                }}
              >
                Suggest skills from description
              </Action>
            )}
          </Fields>
        </details>
        <label>
          Resume version
          <select value={version} onChange={(e) => pick(e.target.value)}>
            <option value="">Choose a saved resume</option>
            {versions.map((v) => (
              <option key={v._id} value={v._id}>
                {v.title}
              </option>
            ))}
          </select>
        </label>
        <select aria-label="Stage filter" value={filter} onChange={(e) => filterBy(e.target.value)}>
          <option value="">All stages</option>
          {stages.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </Panel>
      {jobs.map((j) => {
        const a = applications.find((x) => x.job === j._id),
          match = matches.find((m) => m.job === j._id && m.version === version);
        if (filter && a?.stage !== filter) return null;
        return (
          <Panel key={j._id} title={j.title + ' · ' + j.employer}>
            <details>
              <summary>Job description · {j.deadline?.slice(0, 10) || 'No deadline'}</summary>
              <p>{j.description}</p>
              <p>{j.requirements.join(' · ')}</p>
            </details>
            <Action disabled={!version} run={() => send('/jobs/' + j._id + '/match', { version })}>
              Compare resume
            </Action>{' '}
            {!a && (
              <Action disabled={!version} run={() => send('/applications', { job: j._id, version })}>
                Track application
              </Action>
            )}
            {match && (
              <>
                <p>
                  {match.items.filter((t) => t.excerpt).length} of {match.items.length} terms in resume
                </p>
                {match.items.map((t) => (
                  <div key={t.term}>
                    <strong>{t.term}</strong> · {t.excerpt || 'Missing wording'} ·{' '}
                    {t.evidence ? 'Evidence recorded' : 'No matching assessment'}{' '}
                    <Action run={() => open(j._id + t.term)}>Plan review</Action>
                    {gap === j._id + t.term && (
                      <TaskForm
                        task={{ title: 'Practice ' + t.term }}
                        done={(task) => {
                          setTasks((p) => [...p, task]);
                          open('');
                        }}
                      />
                    )}
                  </div>
                ))}
              </>
            )}
            {a && (
              <>
                <p>
                  {a.stage} · {versions.find((v) => v._id === a.version)?.title}{' '}
                  {a.next && ' · Follow up ' + a.next.slice(0, 10)}
                </p>
                <details>
                  <summary>History and updates</summary>
                  {a.history.map((h) => (
                    <p key={h._id}>
                      {h.at.slice(0, 10)} · {h.stage} · {h.notes}
                    </p>
                  ))}
                  <Fields
                    fields={{ stage: ['Stage', null, stages], notes: 'Notes', next: ['Follow up', 'date'] }}
                    label="Record change"
                    submit={(d) => send('/applications/' + a._id, d, 'patch')}
                  />
                </details>
              </>
            )}
          </Panel>
        );
      })}
    </>
  );
}
