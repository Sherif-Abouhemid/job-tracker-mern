import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, MailCheck } from 'lucide-react'
import axios from 'axios'
import { errorMessage, handleInvalid } from '../utils'
import AuthShell from '../components/AuthShell'
import FormError from '../components/FormError'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await axios.post('/users/forgotpassword', { email })
      setSent(response.data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    // path of the link, so it opens in this app even if CLIENT_URL is different
    const devPath = sent.devResetUrl ? new URL(sent.devResetUrl).pathname : null
    return (
      <AuthShell title="Check your email" subtitle={sent.message + '. The link works for 15 minutes.'}>
        <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-night-700 flex items-center justify-center mb-6">
          <MailCheck className="w-7 h-7 text-brand-600" />
        </div>
        {devPath && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3 text-sm mb-6">
            <p className="font-medium text-amber-800 dark:text-amber-300 mb-1">Development mode</p>
            <p className="muted mb-2">Email is not set up in the server .env, so here is the reset link:</p>
            <Link to={devPath} className="text-brand-700 dark:text-brand-300 font-medium underline break-all">Reset my password</Link>
          </div>
        )}
        <Link to="/login" className="btn-secondary w-full">Back to log in</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we will send you a link to choose a new one.">
      <form onSubmit={handleSubmit} onInvalidCapture={handleInvalid}>
        <FormError text={error} />
        <label className="label">Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="input" />
        <button type="submit" disabled={loading} className="btn-primary w-full mt-2 py-2.5">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />} Send reset link
        </button>
      </form>
      <p className="muted text-sm text-center mt-6">
        Remembered it? <Link to="/login" className="text-brand-700 dark:text-brand-300 font-medium hover:underline">Log in</Link>
      </p>
    </AuthShell>
  )
}

export default ForgotPassword
