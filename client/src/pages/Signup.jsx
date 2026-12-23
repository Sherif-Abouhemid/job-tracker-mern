import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import axios from 'axios'
import { errorMessage, handleInvalid } from '../utils'
import AuthShell from '../components/AuthShell'
import FormError from '../components/FormError'
import GoogleButton from '../components/GoogleButton'

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) {
      return setError('Password must be at least 8 characters')
    }
    if (form.password !== form.confirm) {
      return setError('Passwords do not match')
    }
    setLoading(true)
    try {
      const { name, email, password } = form
      const response = await axios.post('/users/signup', { name, email, password })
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
    <AuthShell title="Create your account" subtitle="Start tracking your applications in under a minute.">
      <form onSubmit={handleSubmit} onInvalidCapture={handleInvalid}>
        <FormError text={error} />
        <label className="label">Full name</label>
        <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Your name" required className="input" />
        <label className="label">Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required className="input" />
        <label className="label">Password</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="At least 8 characters" required className="input" />
        <label className="label">Confirm password</label>
        <input type="password" name="confirm" value={form.confirm} onChange={handleChange} placeholder="Repeat password" required className="input" />
        <button type="submit" disabled={loading} className="btn-primary w-full mt-2 py-2.5">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create account
        </button>
      </form>
      <GoogleButton text="signup_with" />
      <p className="muted text-sm text-center mt-6">
        Already registered? <Link to="/login" className="text-brand-700 dark:text-brand-300 font-medium hover:underline">Log in</Link>
      </p>
    </AuthShell>
  )
}

export default Signup
