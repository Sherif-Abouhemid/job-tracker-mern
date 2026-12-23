import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Briefcase, CalendarDays, Search, Pencil, Trash2, UserPlus } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Select from '../components/Select';
import Modal from '../components/Modal';
import StatusBadge, { statusDot } from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import MiniBarChart from '../components/MiniBarChart';
import { formatDate, formatDateTime, relativeDay, initials, STATUSES, errorMessage, showMessage, handleInvalid } from '../utils';

const emptyUser = { name: '', email: '', password: '', role: 'user' };

// Admin dashboard: statistics, manage users, see all applications
const Dashboard = () => {
  const me = JSON.parse(localStorage.getItem('user'));
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [newUser, setNewUser] = useState(emptyUser);
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('users');
  const [userToDelete, setUserToDelete] = useState(null);
  const [applicationToDelete, setApplicationToDelete] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchApplications();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/admin/stats');
      setStats(response.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/admin/getallusers', { params: { search: search || undefined } });
      setUsers(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/admin/getallapplications');
      setApplications(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const addUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/admin/createuser', newUser);
      setNewUser(emptyUser);
      setAdding(false);
      fetchUsers();
      fetchStats();
      showMessage('User added');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewUser({ ...newUser, [name]: value });
  };

  const deleteUser = async () => {
    const u = userToDelete;
    setUserToDelete(null);
    try {
      await axios.delete(`/admin/deleteuser/${u._id}`);
      setUsers(users.filter((x) => x._id !== u._id));
      showMessage('User deleted');
      fetchStats();
      fetchApplications();
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const deleteApplication = async () => {
    const a = applicationToDelete;
    setApplicationToDelete(null);
    try {
      await axios.delete(`/admin/deleteapplication/${a._id}`);
      setApplications(applications.filter((x) => x._id !== a._id));
      showMessage('Application deleted');
      fetchStats();
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // numbers for the four cards at the top
  const cards = stats
    ? [
        { label: 'Users', value: stats.users, icon: Users, note: `+${stats.weeks[7].signups} this week` },
        { label: 'Companies', value: stats.companies, icon: Building2, note: 'saved by all users' },
        { label: 'Applications', value: stats.applications, icon: Briefcase, note: `+${stats.weeks[7].applications} this week` },
        { label: 'Interviews', value: stats.interviews, icon: CalendarDays, note: `${stats.interviewsThisWeek} in the next 7 days` },
      ]
    : [];

  // week labels like "14 Dec" for the two charts
  const weekLabel = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const percent = (part) => (stats && stats.applications ? Math.round((part / stats.applications) * 100) : 0);
  const maxCompany = stats && stats.topCompanies.length ? stats.topCompanies[0].count : 1;

  return (
    <div>
      <PageHeader title="Admin dashboard" subtitle="Monitor the platform and manage users.">
        <button onClick={() => setAdding(true)} className="btn-primary"><UserPlus className="w-4 h-4" /> Create user</button>
      </PageHeader>

      {/* 1. the four numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon: Icon, note }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="muted text-sm">{label}</p>
              <span className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-night-800 flex items-center justify-center">
                <Icon className="w-5 h-5 text-brand-600 dark:text-brand-300" />
              </span>
            </div>
            <p className="text-3xl font-bold mt-2">{value}</p>
            <p className="muted text-xs mt-1">{note}</p>
          </div>
        ))}
      </div>

      {stats && (
        <>
          {/* 2. activity over time + the status pipeline */}
          <div className="grid lg:grid-cols-3 gap-4 mb-6">
            <div className="card p-5 lg:col-span-2">
              <h2 className="font-semibold">Activity</h2>
              <p className="muted text-sm mb-5">The last 8 weeks, for the whole platform.</p>
              <div className="grid sm:grid-cols-2 gap-8">
                <MiniBarChart title="New users" unit="new users" data={stats.weeks.map((w) => ({ label: weekLabel(w.start), value: w.signups }))} />
                <MiniBarChart title="Applications sent" unit="applications" data={stats.weeks.map((w) => ({ label: weekLabel(w.start), value: w.applications }))} />
              </div>
            </div>

            <div className="card p-5">
              <h2 className="font-semibold">Pipeline</h2>
              <p className="muted text-sm mb-4">Where all {stats.applications} applications are now.</p>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-lg bg-stone-50 dark:bg-night-800 p-3">
                  <p className="text-2xl font-bold">{percent(stats.status.interview + stats.status.offer)}%</p>
                  <p className="muted text-xs">reached an interview</p>
                </div>
                <div className="rounded-lg bg-stone-50 dark:bg-night-800 p-3">
                  <p className="text-2xl font-bold">{percent(stats.status.offer)}%</p>
                  <p className="muted text-xs">got an offer</p>
                </div>
              </div>
              <div className="space-y-3">
                {STATUSES.map((name) => (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="flex items-center gap-2 capitalize"><span className={`w-2.5 h-2.5 rounded-full ${statusDot[name]}`} />{name}</span>
                      <span><b>{stats.status[name]}</b> <span className="muted">· {percent(stats.status[name])}%</span></span>
                    </div>
                    <div className="bg-stone-100 dark:bg-night-700 rounded-full h-2">
                      <div className={`${statusDot[name]} h-2 rounded-full`} style={{ width: `${percent(stats.status[name])}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. three short lists */}
          <div className="grid lg:grid-cols-3 gap-4 mb-8">
            <div className="card p-5">
              <h2 className="font-semibold mb-4">Top companies</h2>
              {stats.topCompanies.length === 0 && <p className="muted text-sm">No applications yet.</p>}
              <div className="space-y-3">
                {stats.topCompanies.map((c) => (
                  <div key={c.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="truncate">{c.name}</span>
                      <b>{c.count}</b>
                    </div>
                    <div className="bg-stone-100 dark:bg-night-700 rounded-full h-1.5">
                      <div className="bg-brand-500 dark:bg-brand-400 h-1.5 rounded-full" style={{ width: `${(c.count / maxCompany) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="font-semibold mb-4">Upcoming interviews</h2>
              {stats.upcomingInterviews.length === 0 && <p className="muted text-sm">No interviews coming up.</p>}
              <ul className="space-y-3">
                {stats.upcomingInterviews.map((i) => (
                  <li key={i._id} className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-lg bg-brand-50 dark:bg-night-800 flex flex-col items-center justify-center shrink-0 leading-none">
                      <span className="text-sm font-bold text-brand-700 dark:text-brand-200">{new Date(i.date).getDate()}</span>
                      <span className="text-[10px] uppercase muted mt-0.5">{new Date(i.date).toLocaleDateString('en-GB', { month: 'short' })}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium truncate">{i.round} · {i.application?.company?.name}</span>
                      <span className="block muted text-xs truncate">{i.user?.name} · {formatDateTime(i.date)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <h2 className="font-semibold mb-4">Newest users</h2>
              <ul className="space-y-3">
                {stats.newestUsers.map((u) => (
                  <li key={u._id} className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 dark:bg-night-700 dark:text-brand-200 text-xs font-semibold flex items-center justify-center shrink-0">{initials(u.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium truncate">{u.name}</span>
                      <span className="block muted text-xs truncate">{u.email}</span>
                    </span>
                    <span className="muted text-xs whitespace-nowrap">{relativeDay(u.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}

      {/* 4. manage users and all applications (CRUD) */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab('users')} className={tab === 'users' ? 'chip-on' : 'chip-off'}>Manage users ({users.length})</button>
        <button onClick={() => setTab('applications')} className={tab === 'applications' ? 'chip-on' : 'chip-off'}>All applications ({applications.length})</button>
      </div>

      {tab === 'users' && (
        <>
          <div className="relative mb-4 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users by name or email..." className="input mb-0 pl-9" />
          </div>
          <div className="table-wrap">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th">User</th>
                  <th className="th">Role</th>
                  <th className="th hidden sm:table-cell">Applications</th>
                  <th className="th hidden md:table-cell">Joined</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50 dark:hover:bg-night-800/60">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 dark:bg-night-700 dark:text-brand-200 text-xs font-semibold flex items-center justify-center shrink-0">{initials(u.name)}</span>
                        <span className="min-w-0">
                          <span className="block font-medium truncate">{u.name}</span>
                          <span className="block muted text-xs truncate">{u.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="td"><StatusBadge value={u.role} /></td>
                    <td className="td hidden sm:table-cell">{u.applications}</td>
                    <td className="td hidden md:table-cell muted">{formatDate(u.createdAt)}</td>
                    <td className="td text-right whitespace-nowrap">
                      <Link to={`/admin/users/update/${u._id}`} className="icon-btn" title="Update"><Pencil className="w-4 h-4" /></Link>
                      <button onClick={() => setUserToDelete(u)} disabled={u._id === me.id} className="icon-btn hover:!text-rose-600 disabled:opacity-30 disabled:pointer-events-none" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'applications' && (
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Position</th>
                <th className="th">Company</th>
                <th className="th hidden md:table-cell">User</th>
                <th className="th">Status</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a._id} className="hover:bg-stone-50 dark:hover:bg-night-800/60">
                  <td className="td font-medium">{a.position}</td>
                  <td className="td">{a.company?.name}</td>
                  <td className="td hidden md:table-cell muted">{a.user?.name}</td>
                  <td className="td"><StatusBadge value={a.status} /></td>
                  <td className="td text-right">
                    <button onClick={() => setApplicationToDelete(a)} className="icon-btn hover:!text-rose-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr><td colSpan="5" className="td text-center muted">No applications yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={adding} title="Create user" onClose={() => setAdding(false)}>
        <form onSubmit={addUser} onInvalidCapture={handleInvalid}>
          <label className="label">Name</label>
          <input type="text" name="name" value={newUser.name} onChange={handleChange} required className="input" />
          <label className="label">Email</label>
          <input type="email" name="email" value={newUser.email} onChange={handleChange} required className="input" />
          <label className="label">Password</label>
          <input type="password" name="password" value={newUser.password} onChange={handleChange} placeholder="At least 8 characters" required className="input" />
          <label className="label">Role</label>
          <Select name="role" value={newUser.role} onChange={handleChange} options={[{ value: 'user', label: 'User' }, { value: 'admin', label: 'Admin' }]} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdding(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create user</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={!!userToDelete}
        title="Delete user?"
        text={userToDelete && `${userToDelete.name} and all of their data will be deleted.`}
        confirmLabel="Delete"
        onConfirm={deleteUser}
        onCancel={() => setUserToDelete(null)}
      />
      <ConfirmDialog
        open={!!applicationToDelete}
        title="Delete application?"
        text={applicationToDelete && `"${applicationToDelete.position}" by ${applicationToDelete.user?.name} will be deleted.`}
        confirmLabel="Delete"
        onConfirm={deleteApplication}
        onCancel={() => setApplicationToDelete(null)}
      />
    </div>
  );
};

export default Dashboard;
