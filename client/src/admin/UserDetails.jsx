import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, UserCheck, KeyRound, Pencil, Briefcase, Building2, CalendarDays } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, formatDateTime, initials, errorMessage, showMessage } from '../utils';

// "View user" page for the admin: the user's details, actions and everything they saved
const UserDetails = () => {
  const { id } = useParams();
  const me = JSON.parse(localStorage.getItem('user'));
  const [data, setData] = useState(null);
  const [confirmSuspend, setConfirmSuspend] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  // READ ONE
  const fetchUser = async () => {
    try {
      const response = await axios.get(`/admin/getuser/${id}`);
      setData(response.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // suspend or reactivate the account
  const suspendUser = async () => {
    setConfirmSuspend(false);
    try {
      const response = await axios.put(`/admin/suspenduser/${id}`);
      showMessage(response.data.message);
      fetchUser();
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // email the user a password reset link
  const sendResetLink = async () => {
    try {
      const response = await axios.post(`/admin/sendresetlink/${id}`);
      if (response.data.devResetUrl) {
        // no email set up: copy the link so the admin can pass it on
        await navigator.clipboard.writeText(response.data.devResetUrl).catch(() => {});
        showMessage(`Email is not set up, so the reset link was copied. Send it to ${data.user.email}.`);
      } else {
        showMessage(response.data.message);
      }
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  if (!data) return <PageHeader title="User" subtitle="Loading..." />;
  const { user, applications, companies, interviews } = data;
  const suspended = user.active === false;
  const isMe = user._id === me.id;

  return (
    <div>
      <Link to="/admin" className="inline-flex items-center gap-1 text-sm muted hover:text-brand-600 mb-4"><ArrowLeft className="w-4 h-4" /> Back to admin dashboard</Link>
      <PageHeader title={user.name} subtitle={user.email} />

      {/* the user and what the admin can do */}
      <div className="card p-6 mb-6 flex flex-col md:flex-row md:items-center gap-5">
        <span className="w-16 h-16 rounded-full bg-brand-600 text-white text-xl font-bold flex items-center justify-center shrink-0">{initials(user.name)}</span>
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 mb-1">
            <StatusBadge value={user.role} />
            <StatusBadge value={suspended ? 'suspended' : 'active'} />
            {user.googleId && <StatusBadge value="Google login" />}
          </div>
          <p className="muted text-sm">Joined {formatDate(user.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/admin/users/update/${user._id}`} className="btn-secondary"><Pencil className="w-4 h-4" /> Edit</Link>
          <button onClick={sendResetLink} className="btn-secondary"><KeyRound className="w-4 h-4" /> Send reset link</button>
          {!isMe && (suspended
            ? <button onClick={suspendUser} className="btn-primary"><UserCheck className="w-4 h-4" /> Reactivate</button>
            : <button onClick={() => setConfirmSuspend(true)} className="btn-danger"><Ban className="w-4 h-4" /> Suspend</button>)}
        </div>
      </div>

      {suspended && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300 p-3 mb-6 text-sm">
          This account is suspended: the user cannot log in, but all of their data is kept.
        </p>
      )}

      {/* counts */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Applications', value: applications.length, icon: Briefcase },
          { label: 'Companies', value: companies.length, icon: Building2 },
          { label: 'Interviews', value: interviews.length, icon: CalendarDays },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-4">
            <Icon className="w-5 h-5 text-brand-600 dark:text-brand-300 mb-2" />
            <p className="text-2xl font-bold">{value}</p>
            <p className="muted text-xs">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="table-wrap lg:col-span-2">
          <h2 className="font-semibold px-5 pt-5 pb-3">Applications</h2>
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Position</th>
                <th className="th">Status</th>
                <th className="th hidden sm:table-cell">Applied</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a._id}>
                  <td className="td"><span className="block font-medium">{a.position}</span><span className="muted text-xs">{a.company?.name}</span></td>
                  <td className="td"><StatusBadge value={a.status} /></td>
                  <td className="td hidden sm:table-cell muted">{formatDate(a.appliedDate)}</td>
                </tr>
              ))}
              {applications.length === 0 && <tr><td className="td muted" colSpan="3">No applications yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-3">Interviews</h2>
          {interviews.length === 0 && <p className="muted text-sm">No interviews yet.</p>}
          <ul className="space-y-3">
            {interviews.map((i) => (
              <li key={i._id}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium truncate">{i.round} · {i.application?.company?.name}</span>
                  <StatusBadge value={i.result} />
                </div>
                <p className="muted text-xs">{formatDateTime(i.date)}</p>
              </li>
            ))}
          </ul>
          <h2 className="font-semibold mt-6 mb-3">Companies</h2>
          <p className="text-sm text-stone-600 dark:text-stone-300">{companies.length ? companies.map((c) => c.name).join(', ') : 'No companies yet.'}</p>
        </div>
      </div>

      <ConfirmDialog
        open={confirmSuspend}
        title="Suspend this user?"
        text={`${user.name} will not be able to log in until you reactivate them. Their data is kept.`}
        confirmLabel="Suspend"
        onConfirm={suspendUser}
        onCancel={() => setConfirmSuspend(false)}
      />
    </div>
  );
};

export default UserDetails;
