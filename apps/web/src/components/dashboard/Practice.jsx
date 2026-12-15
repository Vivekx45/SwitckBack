import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Panel, Action, Fields, useData } from './Tools';
function PortfolioCard({ data }) {
  return (
    <Panel title={data.name} error={data.error}>
      <p>{data.bio}</p>
      <p>{data.badges?.join(' · ')}</p>
      <p>{data.skills?.join(' · ')}</p>
      {data.projects?.map((p, i) => (
        <p key={i}>
          {p.url ? (
            <a className="underline" href={p.url}>
              {p.title}
            </a>
          ) : (
            p.title
          )}{' '}
          · {p.status}
        </p>
      ))}
    </Panel>
  );
}
export function PublicPortfolio({ slug }) {
  const data = useData('/public/portfolios/' + encodeURIComponent(slug));
  return (
    <main className="max-w-3xl p-8 mx-auto">
      <PortfolioCard data={data} />
    </main>
  );
}
export default function Practice() {
  const [n, set] = useState(0),
    [selected, select] = useState('sum'),
    [code, edit] = useState(''),
    [result, show] = useState(''),
    [preview, save] = useState({}),
    [awards, award] = useState([]),
    [filter, filterBy] = useState(''),
    [ids, choose] = useState([]);
  const { exercises = [], history = [], enabled, error } = useData('/practice/exercises', n);
  const {
    jobs = [],
    badges = [],
    reviews = [],
    projects = [],
    portfolio,
    evidence = [],
  } = useData('/portfolio', n);
  useEffect(() => {
    if (jobs.some((j) => ['queued', 'running'].includes(j.status))) {
      const id = setTimeout(() => set((v) => v + 1), 3000);
      return () => clearTimeout(id);
    }
  }, [jobs]);
  const next = exercises.find(
    (x) =>
      !history.some(
        (h) =>
          h.exercise === x.id &&
          h.graded &&
          h.status === 'complete' &&
          h.tests?.length &&
          h.tests.every(Boolean),
      ),
  );
  const task = exercises.find((t) => t.id === selected);
  const [files, mark] = useState([]);
  const update = () => set((v) => v + 1);
  async function run(graded) {
    const { sub } = (
      await api.post('/practice/submissions', { code, exercise: selected, version: task.version, graded })
    ).data;
    show('Running in isolation…');
    for (let i = 0; i < 28; i++) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const { data } = await api.get('/practice/submissions/' + sub._id);
      if (data.status !== 'running') {
        show(data.result);
        update();
        return;
      }
    }
    show('Still pending. Check attempts later.');
  }
  return (
    <>
      <Panel title="Practice lab" error={error}>
        <select
          aria-label="Filter practice"
          value={filter}
          onChange={(e) => {
            const v = e.target.value;
            filterBy(v);
            select(exercises.find((x) => !v || [x.skill, x.level].includes(v))?.id);
            show('');
            edit('');
          }}
        >
          <option value="">All skills and levels</option>
          {[...new Set(exercises.flatMap((x) => [x.skill, x.level]))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Exercise"
          value={selected}
          onChange={(e) => {
            select(e.target.value);
            edit('');
            show('');
          }}
        >
          {exercises
            .filter((x) => !filter || [x.skill, x.level].includes(filter))
            .map((x) => (
              <option key={x.id} value={x.id}>
                {x.skill} · {x.level} · {x.title}
              </option>
            ))}
        </select>
        {next && (
          <p>
            Suggested exercise · {next.title} ({next.level})
          </p>
        )}
        <p>{task?.description}</p>
        <p>Sample · {task?.sample.join(' → ')}</p>
        <textarea
          rows={8}
          spellCheck={false}
          className="font-mono"
          aria-label="Solution"
          value={code}
          onChange={(e) => edit(e.target.value)}
        />
        <details>
          <summary>Hint</summary>
          {task?.hint}
        </details>
        {!enabled && <p>An isolated runner is required to execute submissions.</p>}
        <Action disabled={!enabled} run={() => run(false)}>
          Run sample
        </Action>{' '}
        <Action disabled={!enabled} run={() => run(true)}>
          Submit for grading
        </Action>
        <p role="status">{result}</p>
        <details>
          <summary>Recent attempts</summary>
          {history.map((h) => (
            <p key={h._id}>
              {h.exercise} · v{h.version || 1} · {h.graded ? 'Graded' : 'Sample'} · {h.result || h.status}{' '}
              {h.tests?.map((ok, i) => ' #' + (i + 1) + (ok ? ' passed' : ' failed'))}
            </p>
          ))}
        </details>
      </Panel>
      <Panel title="Repository review">
        <p>
          Project credit requires 80% each on an exercise matching a reviewed Python or SQL file, the AI
          review and a technical or mixed interview about that revision. The review contributes 40% and your
          explanation 60%.
        </p>
        <p>
          Save a public GitHub repository on an active project. Preview the file list before checking for
          source files, tests and documentation. This check cannot verify code quality.
        </p>
        {projects
          .filter((p) => p.githubUrl)
          .map((p) => (
            <div key={p._id}>
              <Action
                run={async () => {
                  mark([]);
                  save({ ...(await api.post('/projects/' + p._id + '/reviews', {})).data, id: p._id });
                }}
              >
                Preview {p.title}
              </Action>
            </div>
          ))}
        {preview.files && (
          <>
            <p>
              Optional AI review sends excerpts of up to three selected public files to Gemini. Choose only
              files you are authorized to share. Exclude secrets and personal information.
            </p>
            <div className="max-h-48 overflow-auto">
              {preview.files.map((f) => (
                <label key={f} className="block">
                  <input
                    type="checkbox"
                    checked={files.includes(f)}
                    disabled={files.length >= 3 && !files.includes(f)}
                    onChange={(e) => mark(e.target.checked ? [...files, f] : files.filter((x) => x !== f))}
                  />{' '}
                  {f}
                </label>
              ))}
            </div>
            <Action
              run={async () => {
                await api.post('/projects/' + preview.id + '/reviews', {
                  commit: preview.commit,
                  queue: true,
                  selected: files,
                });
                save({});
                update();
              }}
            >
              {files.length ? 'Send selected excerpts to Gemini' : 'Review file structure'}
            </Action>
          </>
        )}
        {jobs.map((j) => (
          <p key={j._id}>
            {j.commit.slice(0, 8)} · {j.status} {j.error}
          </p>
        ))}
        {reviews.map((r) => (
          <details key={r._id}>
            <summary>
              {r.title} · {r.commit.slice(0, 8)}
            </summary>
            {Object.entries(r.rubric).map(([k, v]) => (
              <p key={k}>
                {k} · {v || 'No matching file found'}
              </p>
            ))}
            {evidence
              .filter((e) => e.trace?.reviewId === r._id && e.trace.revision === r.revision)
              .map((e) => (
                <p key={e._id}>
                  Project score {e.score}% · {e.trace.skill} · Submission {e.trace.submissionId?.slice(-6)} ·
                  Interview {e.trace.sessionId?.slice(-6)}
                </p>
              ))}
            {r.analysis && (
              <>
                <strong>AI estimate · {r.analysis.score}/100</strong>
                {Object.entries(r.analysis.criteria || {}).map(([key, value]) => (
                  <p key={key}>
                    {key} · {value}
                  </p>
                ))}
                {r.analysis.findings.map((f, i) => (
                  <p key={i}>{f}</p>
                ))}
              </>
            )}
            <p>Choose this review in Mock Interview to explain your work.</p>
          </details>
        ))}
      </Panel>
      <Panel title="Portfolio">
        <p>Choose work to include. Only the saved preview is published.</p>
        {badges.map((b) => (
          <label key={b} className="block">
            <input
              type="checkbox"
              checked={awards.includes(b)}
              onChange={(e) => award(e.target.checked ? [...awards, b] : awards.filter((x) => x !== b))}
            />{' '}
            {b}
          </label>
        ))}
        {[...projects, ...evidence.filter((e) => e.score >= 80)].map((p) => (
          <label className="block" key={p._id}>
            <input
              type="checkbox"
              checked={ids.includes(p._id)}
              onChange={(e) => choose(e.target.checked ? [...ids, p._id] : ids.filter((x) => x !== p._id))}
            />{' '}
            {p.title || p.skill}
          </label>
        ))}
        <Fields
          fields={{ name: 'Public name', bio: ['Introduction', 'textarea'] }}
          label="Save private preview"
          submit={async (body) => {
            await api.put('/portfolio', { ...body, ids, badges: awards });
            update();
          }}
        />
        {portfolio?.draft && (
          <>
            <PortfolioCard data={portfolio.draft} />
            <Action
              run={async () => {
                await api.post('/portfolio/publish');
                update();
              }}
            >
              Publish preview publicly
            </Action>
          </>
        )}
        {portfolio?.slug && (
          <div>
            <a className="underline" href={'#portfolio/' + portfolio.slug}>
              Open public link
            </a>{' '}
            <Action
              run={async () => {
                await api.delete('/portfolio/publication');
                update();
              }}
            >
              Unpublish
            </Action>
          </div>
        )}
      </Panel>
    </>
  );
}
