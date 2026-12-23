import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, CalendarClock, Trophy, TrendingUp, ArrowRight, Bell, Plus } from 'lucide-react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'
import StatusBadge, { statusDot } from '../components/StatusBadge'
import { formatDate, formatDateTime, relativeDay, daysUntil, STATUSES, errorMessage, showMessage } from '../utils'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

// personal dashboard: numbers, upcoming interviews, recent applications
const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem('user'))
  const [data, setData] = useState(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('/users/dashboard')
      setData(response.data)
    } catch (err) {
      showMessage(errorMessage(err), 'error')
    }
  }

  if (!data) return <p className="muted">Loading...</p>

  const soon = data.upcoming.filter((i) => daysUntil(i.date) <= 3)
  const cards = [
    { label: 'Applications', value: data.applications, icon: Briefcase, note: `${data.companies} companies` },
    { label: 'Upcoming interviews', value: data.upcoming.length, icon: CalendarClock, note: `${data.interviews} in total` },
    { label: 'Offers', value: data.status.offer, icon: Trophy, note: 'Keep going!' },
    { label: 'Response rate', value: `${data.responseRate}%`, icon: TrendingUp, note: 'Applications that got an answer' },
  ]

  return (
    <div>
      <PageHeader title={`${greeting()}, ${user.name.split(' ')[0]}`} subtitle="Here is how your job search is going.">
        <Link to="/crud?new=1" className="btn-primary"><Plus className="w-4 h-4" /> New application</Link>
      </PageHeader>

      {soon.length > 0 && (
        <div className="mb-6 space-y-2">
          {soon.map((i) => (
            <div key={i._id} className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-4">
              <Bell className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-sm flex-1">
                <b>{i.round}</b> with {i.application?.company?.name} for {i.application?.position}{' '}
                <span className="font-semibold text-amber-700 dark:text-amber-300">{relativeDay(i.date).toLowerCase()}</span>
                <span className="muted"> · {formatDateTime(i.date)}</span>
              </p>
              <Link to="/interviews" className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline whitespace-nowrap">View</Link>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon: Icon, note }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="muted text-sm">{label}</p>
              <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            </div>
            <p className="text-3xl font-bold mt-2">{value}</p>
            <p className="muted text-xs mt-1">{note}</p>
          </div>
        ))}
      </div>

      {/* status breakdown */}
      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Pipeline</h2>
          <Link to="/board" className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline flex items-center gap-1">Open board <ArrowRight className="w-4 h-4" /></Link>
        </div>
        <div className="flex h-3 rounded-full overflow-hidden bg-stone-100 dark:bg-night-700">
          {STATUSES.map((s) => (
            <div key={s} className={statusDot[s]} style={{ width: `${data.applications ? (data.status[s] / data.applications) * 100 : 0}%` }} />
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3">
          {STATUSES.map((s) => (
            <span key={s} className="flex items-center gap-2 text-sm capitalize">
              <span className={`w-2.5 h-2.5 rounded-full ${statusDot[s]}`} />{s} <b>{data.status[s]}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-night-700">
            <h2 className="font-semibold">Upcoming interviews</h2>
            <Link to="/interviews" className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline">See all</Link>
          </div>
          {data.upcoming.length === 0 && <p className="muted text-sm p-5">No interviews planned yet.</p>}
          <ul>
            {data.upcoming.map((i) => (
              <li key={i._id} className="flex items-center gap-4 px-5 py-3 border-b last:border-0 border-stone-100 dark:border-night-700">
                <div className="w-12 text-center rounded-lg bg-brand-50 dark:bg-night-700 py-1">
                  <p className="text-[11px] uppercase text-brand-700 dark:text-brand-300 font-semibold">{new Date(i.date).toLocaleString('en', { month: 'short' })}</p>
                  <p className="text-lg font-bold leading-none">{new Date(i.date).getDate()}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{i.round}</p>
                  <p className="muted text-sm truncate">{i.application?.company?.name} · {i.application?.position}</p>
                </div>
                <span className="text-xs font-medium muted whitespace-nowrap">{relativeDay(i.date)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-night-700">
            <h2 className="font-semibold">Recent applications</h2>
            <Link to="/crud" className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline">See all</Link>
          </div>
          {data.recent.length === 0 && <p className="muted text-sm p-5">No applications yet.</p>}
          <ul>
            {data.recent.map((a) => (
              <li key={a._id} className="flex items-center gap-4 px-5 py-3 border-b last:border-0 border-stone-100 dark:border-night-700">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{a.position}</p>
                  <p className="muted text-sm truncate">{a.company?.name} · {formatDate(a.appliedDate)}</p>
                </div>
                <StatusBadge value={a.status} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
