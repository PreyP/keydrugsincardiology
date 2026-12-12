import { contentProblems } from '../data/settings.js'
import { drugClasses } from '../data/drugClasses.js'
import { conditions } from '../data/conditions.js'
import { testBank } from '../data/quiz.js'
import { glossary } from '../data/glossary.js'
import { comparisons } from '../data/comparisons.js'
import { simulations } from '../data/simulations.js'
import ThemeToggle from '../components/ThemeToggle.jsx'

/*
 * Content check: a plain-English list of anything in the content files the site
 * had to skip or repair. Meant for the editor to open after publishing a change.
 * Not linked from the main navigation (it is linked from the Sources page).
 */
export default function CheckView() {
  const practiceCount = conditions.reduce(
    (n, c) => n + c.practiceCases.reduce((m, pc) => m + pc.questions.length, 0),
    0,
  )
  const counts = [
    ['Drug classes', drugClasses.length],
    ['Conditions', conditions.length],
    ['Practice questions', practiceCount],
    ['Test questions', testBank.length],
    ['Glossary terms', glossary.length],
    ['Comparison tables', comparisons.length],
    ['Branching cases', simulations.length],
  ]

  const bySection = {}
  for (const p of contentProblems) (bySection[p.section] ||= []).push(p.message)

  return (
    <div className="content">
      <div className="topbar">
        <span className="pill">For editors</span>
        <div className="topbar__spacer" />
        <ThemeToggle />
      </div>

      <h1>Content check</h1>
      <p className="lead">
        This page checks the content edited through the <a href="admin/">editing page</a>. Open it
        after publishing a change (allow a minute or two for the site to update, then refresh).
      </p>

      {contentProblems.length === 0 ? (
        <div className="card" role="status" style={{ padding: '1.35rem 1.5rem', marginBottom: '1.5rem' }}>
          <h2 style={{ marginTop: 0 }}>Everything looks good</h2>
          <p className="muted" style={{ marginBottom: 0 }}>No problems were found in the content.</p>
        </div>
      ) : (
        <div className="card" role="status" style={{ padding: '1.35rem 1.5rem', marginBottom: '1.5rem' }}>
          <h2 style={{ marginTop: 0 }}>
            {contentProblems.length} {contentProblems.length === 1 ? 'thing needs' : 'things need'} fixing
          </h2>
          <p className="muted">
            Students do not see errors: each item below was skipped or repaired, and the rest of the
            site works normally. Fix them in the editing page to bring the content back.
          </p>
          {Object.entries(bySection).map(([section, msgs]) => (
            <div key={section} style={{ marginTop: '1rem' }}>
              <h3 style={{ margin: '0 0 0.4rem' }}>{section}</h3>
              <ul style={{ margin: 0 }}>
                {msgs.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <h2>What the site is showing</h2>
      <div className="card compare">
        <div className="compare__scroll">
          <table className="compare__table">
            <caption className="sr-only">Number of items of each kind currently on the site.</caption>
            <tbody>
              {counts.map(([label, n]) => (
                <tr key={label}>
                  <th scope="row" className="compare__rowhead">{label}</th>
                  <td>{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
