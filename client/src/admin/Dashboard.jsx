import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Briefcase, CalendarDays, Search, Pencil, Trash2, UserPlus, Eye, Ban, UserCheck, KeyRound } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Select from '../components/Select';
import Modal from '../components/Modal';
import StatusBadge, { statusDot } from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Announcements from './Announcements';
import { formatDate, initials, STATUSES, errorMessage, showMessage, handleInvalid } from '../utils';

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
  const [userToSuspend, setUserToSuspend] = useState(null);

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

  // suspend or reactivate a user (a suspended user cannot log in)
  const suspendUser = async (u) => {
    setUserToSuspend(null);
    try {
      const response = await axios.put(`/admin/suspenduser/${u._id}`);
      setUsers(users.map((x) => (x._id === u._id ? { ...x, active: response.data.active } : x)));
      showMessage(response.data.message);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // email a user a password reset link
  const sendResetLink = async (u) => {
    try {
      const response = await axios.post(`/admin/sendresetlink/${u._id}`);
      if (response.data.devResetUrl) {
        // no email set up: copy the link so the admin can pass it on
        await navigator.clipboard.writeText(response.data.devResetUrl).catch(() => {});
        showMessage(`Email is not set up, so the reset link was copied. Send it to ${u.email}.`);
      } else {
        showMessage(response.data.message);
      }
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

  const cards = stats
    ? [
        { label: 'Users', value: stats.users, icon: Users },
        { label: 'Companies', value: stats.companies, icon: Building2 },
        { label: 'Applications', value: stats.applications, icon: Briefcase },
        { label: 'Interviews', value: stats.interviews, icon: CalendarDays },
      ]
    : [];
  const maxStatus = stats ? Math.max(1, ...Object.values(stats.status)) : 1;

  return (
    <div>
      <PageHeader title="Admin dashboard" subtitle="Monitor the platform and manage users.">
        <button onClick={() => setAdding(true)} className="btn-primary"><UserPlus className="w-4 h-4" /> Create user</button>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="muted text-sm">{label}</p>
              <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            </div>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
        ))}
      </div>

      {stats && (
        <div className="card p-5 mb-6">
          <h2 className="font-semibold mb-4">Applications by status (all users)</h2>
          <div className="space-y-3">
            {STATUSES.map((name) => (
              <div key={name} className="flex items-center gap-3">
                <span className="w-24 capitalize text-sm">{name}</span>
                <div className="flex-1 bg-stone-100 dark:bg-night-700 rounded-full h-3">
                  <div className={`${statusDot[name]} h-3 rounded-full`} style={{ width: `${(stats.status[name] / maxStatus) * 100}%` }} />
                </div>
                <span className="w-8 text-right font-semibold text-sm">{stats.status[name]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab('users')} className={tab === 'users' ? 'chip-on' : 'chip-off'}>Manage users ({users.length})</button>
        <button onClick={() => setTab('applications')} className={tab === 'applications' ? 'chip-on' : 'chip-off'}>All applications ({applications.length})</button>
        <button onClick={() => setTab('announcements')} className={tab === 'announcements' ? 'chip-on' : 'chip-off'}>Announcements</button>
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
                  <th className="th hidden lg:table-cell">Status</th>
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
                    <td className="td hidden lg:table-cell"><StatusBadge value={u.active === false ? 'suspended' : 'active'} /></td>
                    <td className="td hidden sm:table-cell">{u.applications}</td>
                    <td className="td hidden md:table-cell muted">{formatDate(u.createdAt)}</td>
                    <td className="td text-right whitespace-nowrap">
                      <Link to={`/admin/users/${u._id}`} className="icon-btn" title="View"><Eye className="w-4 h-4" /></Link>
                      <button onClick={() => sendResetLink(u)} className="icon-btn" title="Send reset link"><KeyRound className="w-4 h-4" /></button>
                      {u._id !== me.id && (u.active === false
                        ? <button onClick={() => suspendUser(u)} className="icon-btn hover:!text-emerald-600" title="Reactivate"><UserCheck className="w-4 h-4" /></button>
                        : <button onClick={() => setUserToSuspend(u)} className="icon-btn hover:!text-rose-600" title="Suspend"><Ban className="w-4 h-4" /></button>)}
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

      {tab === 'announcements' && <Announcements />}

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
      <ConfirmDialog
        open={!!userToSuspend}
        title="Suspend user?"
        text={userToSuspend && `${userToSuspend.name} will not be able to log in until you reactivate them. Their data is kept.`}
        confirmLabel="Suspend"
        onConfirm={() => suspendUser(userToSuspend)}
        onCancel={() => setUserToSuspend(null)}
      />
    </div>
  );
};

export default Dashboard;
