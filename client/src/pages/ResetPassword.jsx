import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import axios from 'axios'
import { errorMessage, handleInvalid } from '../utils'
import AuthShell from '../components/AuthShell'
import FormError from '../components/FormError'

const ResetPassword = () => {
  const { token } = useParams()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Password must be at least 8 characters')
    if (password !== confirm) return setError('Passwords do not match')
    setLoading(true)
    try {
      const response = await axios.post(`/users/resetpassword/${token}`, { password })
      // save the token and the user in the browser, so we stay logged in
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`
      navigate('/dashboard')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Pick something you have not used before.">
      <form onSubmit={handleSubmit} onInvalidCapture={handleInvalid}>
        <FormError text={error} />
        <label className="label">New password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required className="input" />
        <label className="label">Confirm new password</label>
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" required className="input" />
        <button type="submit" disabled={loading} className="btn-primary w-full mt-2 py-2.5">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />} Save new password
        </button>
      </form>
      <p className="muted text-sm text-center mt-6">
        <Link to="/forgot-password" className="text-brand-700 dark:text-brand-300 font-medium hover:underline">Send a new link</Link>
      </p>
    </AuthShell>
  )
}

export default ResetPassword
