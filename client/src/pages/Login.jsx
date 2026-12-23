import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import axios from 'axios'
import { errorMessage, handleInvalid } from '../utils'
import AuthShell from '../components/AuthShell'
import FormError from '../components/FormError'
import GoogleButton from '../components/GoogleButton'

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' })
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
    setLoading(true)
    try {
      const response = await axios.post('/users/login', form)
      // save the token and the user in the browser, so we stay logged in
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`
      navigate(response.data.user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue your job search.">
      <form onSubmit={handleSubmit} onInvalidCapture={handleInvalid}>
        <FormError text={error} />
        <label className="label">Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required className="input" />
        <div className="flex justify-between items-center">
          <label className="label">Password</label>
          <Link to="/forgot-password" className="text-sm text-brand-700 dark:text-brand-300 hover:underline mb-1">Forgot password?</Link>
        </div>
        <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Your password" required className="input" />
        <button type="submit" disabled={loading} className="btn-primary w-full mt-2 py-2.5">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />} Log in
        </button>
      </form>
      <GoogleButton text="continue_with" />
      <p className="muted text-sm text-center mt-6">
        New here? <Link to="/signup" className="text-brand-700 dark:text-brand-300 font-medium hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  )
}

export default Login
