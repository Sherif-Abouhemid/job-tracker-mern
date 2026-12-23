import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import { initials, errorMessage, showMessage, handleInvalid } from '../utils'

const Profile = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [role, setRole] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchProfile()
  }, [])

  // READ
  const fetchProfile = async () => {
    try {
      const response = await axios.get('/users/profile')
      setForm({ name: response.data.name, email: response.data.email, password: '', confirmPassword: '' })
      setRole(response.data.role)
    } catch (err) {
      showMessage(errorMessage(err), 'error')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  // UPDATE
  const saveProfile = async (e) => {
    e.preventDefault()
    if (form.password && form.password !== form.confirmPassword) {
      return showMessage('Passwords do not match', 'error')
    }
    try {
      const data = { name: form.name, email: form.email }
      if (form.password) data.password = form.password
      const response = await axios.put('/users/updateprofile', data)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      showMessage('Your profile was updated')
      setForm({ ...form, password: '', confirmPassword: '' })
    } catch (err) {
      showMessage(errorMessage(err), 'error')
    }
  }

  // DELETE
  const deleteAccount = async () => {
    setConfirmDelete(false)
    try {
      await axios.delete('/users/deleteprofile')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      navigate('/')
    } catch (err) {
      showMessage(errorMessage(err), 'error')
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Profile" subtitle="Manage your account details." />

      <div className="card p-6 mb-6 flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-brand-600 text-white text-xl font-bold flex items-center justify-center">{initials(form.name)}</span>
        <div>
          <p className="text-lg font-semibold">{form.name}</p>
          <p className="muted text-sm">{form.email}</p>
          <div className="mt-1"><StatusBadge value={role} /></div>
        </div>
      </div>

      <form onSubmit={saveProfile} onInvalidCapture={handleInvalid} className="card p-6">
        <h2 className="font-semibold mb-4">Account details</h2>
        <div className="grid sm:grid-cols-2 gap-x-4">
          <div>
            <label className="label">Full name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} required className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required className="input" />
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Leave empty to keep it" className="input" />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat new password" className="input" />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary">Save changes</button>
        </div>
      </form>

      <div className="card p-6 mt-6 border-rose-200 dark:border-rose-900">
        <h2 className="font-semibold text-rose-600">Danger zone</h2>
        <p className="muted text-sm mt-1 mb-4">Deleting your account also deletes all your companies, applications and interviews.</p>
        <button onClick={() => setConfirmDelete(true)} className="btn-danger"><Trash2 className="w-4 h-4" /> Delete my account</button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete your account?"
        text="Your account and all of your companies, applications and interviews will be deleted. This cannot be undone."
        confirmLabel="Delete my account"
        onConfirm={deleteAccount}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

export default Profile
