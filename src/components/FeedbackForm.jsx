import { settings } from '../data/settings.js'
import { ExternalLink } from './Icons.jsx'

/*
 * A-05: student feedback.
 *
 * The site has no server to store responses, so feedback goes to a Google Form.
 * The form's link is entered in the /admin page (Site settings > "Feedback form
 * link"). Until a link is set, the feedback box is not shown.
 */
const COPY = {
  module: 'How is the module working for you? Your input shapes the next version.',
  test: 'How did the test go? Tell us what worked and what was confusing.',
}

export default function FeedbackForm({ context = 'module' }) {
  const url = settings.feedbackFormUrl
  if (!url) return null

  return (
    <div className="feedback card">
      <div className="feedback__label">Feedback</div>
      <p className="muted" style={{ marginTop: 0 }}>{COPY[context] || COPY.module}</p>
      <a className="btn btn--primary btn--sm" href={url} target="_blank" rel="noopener noreferrer">
        Give feedback <ExternalLink size={15} />
        <span className="sr-only"> (opens a Google Form in a new tab)</span>
      </a>
    </div>
  )
}
