import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight, Video, Phone, Building, CalendarDays, Bell } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import DetailList from '../components/DetailList';
import EmptyState from '../components/EmptyState';
import InterviewForm from '../components/InterviewForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDateTime, relativeDay, daysUntil, errorMessage, showMessage } from '../utils';

const typeIcon = { online: Video, phone: Phone, onsite: Building };
const label = (i) => `${i.application?.company?.name || ''} · ${i.application?.position || ''}`;
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Interviews page: upcoming list, month calendar and full table
const Interviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await axios.get('/interviews/getallinterviews');
      setInterviews(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const upcoming = interviews.filter((i) => new Date(i.date) >= new Date());

  // CREATE
  const addInterview = async (data) => {
    try {
      await axios.post('/interviews/create', data);
      setAdding(false);
      fetchInterviews();
      showMessage('Interview added');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // DELETE
  const deleteInterview = async () => {
    const interview = toDelete;
    setToDelete(null);
    try {
      await axios.delete(`/interviews/deleteinterview/${interview._id}`);
      setInterviews(interviews.filter((i) => i._id !== interview._id));
      showMessage('Interview deleted');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // the 6 weeks shown in the month calendar (weeks start on Sunday)
  const calendarDays = [];
  const start = new Date(month);
  start.setDate(1 - month.getDay());
  for (let k = 0; k < 42; k++) {
    const d = new Date(start);
    d.setDate(start.getDate() + k);
    calendarDays.push(d);
  }

  const changeMonth = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  const actions = (i) => (
    <>
      <button onClick={() => setViewing(i)} className="icon-btn" title="View"><Eye className="w-4 h-4" /></button>
      <Link to={`/interviews/update/${i._id}`} className="icon-btn" title="Update"><Pencil className="w-4 h-4" /></Link>
      <button onClick={() => setToDelete(i)} className="icon-btn hover:!text-rose-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
    </>
  );

  return (
    <div>
      <PageHeader title="Interviews" subtitle="Plan every round and never miss one.">
        <button onClick={() => setAdding(true)} className="btn-primary"><Plus className="w-4 h-4" /> Add interview</button>
      </PageHeader>

      <div className="flex gap-2 mb-6">
        {[['upcoming', `Upcoming (${upcoming.length})`], ['calendar', 'Calendar'], ['all', `All (${interviews.length})`]].map(([key, text]) => (
          <button key={key} onClick={() => setTab(key)} className={tab === key ? 'chip-on' : 'chip-off'}>{text}</button>
        ))}
      </div>

      {tab === 'upcoming' &&
        (upcoming.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No upcoming interviews" text="When you get an interview, add it here to get a reminder." action={<button onClick={() => setAdding(true)} className="btn-primary"><Plus className="w-4 h-4" /> Add interview</button>} />
        ) : (
          <div className="space-y-3">
            {upcoming.map((i) => {
              const Icon = typeIcon[i.type] || Video;
              const isSoon = daysUntil(i.date) <= 3;
              return (
                <div key={i._id} className={`card p-4 flex items-center gap-4 ${isSoon ? 'border-amber-300 dark:border-amber-700' : ''}`}>
                  <div className="w-14 text-center rounded-lg bg-brand-50 dark:bg-night-700 py-2 shrink-0">
                    <p className="text-xs uppercase font-semibold text-brand-700 dark:text-brand-300">{new Date(i.date).toLocaleString('en', { month: 'short' })}</p>
                    <p className="text-2xl font-bold leading-none">{new Date(i.date).getDate()}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{i.round}</p>
                    <p className="muted text-sm truncate">{label(i)}</p>
                    <p className="text-xs muted mt-1 flex items-center gap-2"><Icon className="w-3.5 h-3.5" /><span className="capitalize">{i.type}</span> · {formatDateTime(i.date)}</p>
                  </div>
                  <span className={`hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${isSoon ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-stone-100 text-stone-600 dark:bg-night-700 dark:text-stone-300'}`}>
                    {isSoon && <Bell className="w-3 h-3" />}{relativeDay(i.date)}
                  </span>
                  <div className="whitespace-nowrap">{actions(i)}</div>
                </div>
              );
            })}
          </div>
        ))}

      {tab === 'calendar' && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => changeMonth(-1)} className="icon-btn" aria-label="Previous month"><ChevronLeft className="w-5 h-5" /></button>
            <h2 className="font-semibold text-lg">{month.toLocaleString('en', { month: 'long', year: 'numeric' })}</h2>
            <button onClick={() => changeMonth(1)} className="icon-btn" aria-label="Next month"><ChevronRight className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-7 text-center text-xs font-semibold muted mb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-px bg-stone-200 dark:bg-night-700 rounded-lg overflow-hidden">
            {calendarDays.map((day) => {
              const items = interviews.filter((i) => sameDay(new Date(i.date), day));
              const inMonth = day.getMonth() === month.getMonth();
              const today = sameDay(day, new Date());
              return (
                <div key={day.toISOString()} className={`min-h-[72px] md:min-h-[96px] p-1 md:p-1.5 ${inMonth ? 'bg-white dark:bg-night-900' : 'bg-stone-50 dark:bg-night-950 opacity-60'}`}>
                  <span className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs ${today ? 'bg-brand-600 text-white font-bold' : ''}`}>{day.getDate()}</span>
                  {items.map((i) => (
                    <button key={i._id} onClick={() => setViewing(i)} className="block w-full text-left mt-1 px-1.5 py-0.5 rounded text-[11px] truncate bg-brand-100 text-brand-900 dark:bg-brand-900/50 dark:text-brand-100 hover:bg-brand-200">
                      <span className="hidden md:inline">{new Date(i.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} </span>{i.application?.company?.name}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'all' && (
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Round</th>
                <th className="th">Application</th>
                <th className="th hidden md:table-cell">Date</th>
                <th className="th hidden sm:table-cell">Result</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((i) => (
                <tr key={i._id} className="hover:bg-stone-50 dark:hover:bg-night-800/60">
                  <td className="td font-medium">{i.round}</td>
                  <td className="td">{label(i)}</td>
                  <td className="td hidden md:table-cell muted whitespace-nowrap">{formatDateTime(i.date)}</td>
                  <td className="td hidden sm:table-cell"><StatusBadge value={i.result} /></td>
                  <td className="td text-right whitespace-nowrap">{actions(i)}</td>
                </tr>
              ))}
              {interviews.length === 0 && (
                <tr><td colSpan="5" className="td text-center muted">No interviews yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={adding} title="Add interview" onClose={() => setAdding(false)} wide>
        <InterviewForm onSubmit={addInterview} submitText="Add interview" onCancel={() => setAdding(false)} />
      </Modal>

      <Modal open={!!viewing} title="Interview details" onClose={() => setViewing(null)}>
        {viewing && (
          <>
            <DetailList
              rows={[
                ['Round', viewing.round],
                ['Application', label(viewing)],
                ['When', `${formatDateTime(viewing.date)} (${relativeDay(viewing.date).toLowerCase()})`],
                ['Type', <span key="t" className="capitalize">{viewing.type}</span>],
                ['Interviewer', viewing.interviewer],
                ['Result', <StatusBadge key="r" value={viewing.result} />],
                ['Notes', viewing.notes],
              ]}
            />
            <div className="flex justify-end mt-6">
              <Link to={`/interviews/update/${viewing._id}`} className="btn-primary"><Pencil className="w-4 h-4" /> Edit</Link>
            </div>
          </>
        )}
      </Modal>
      <ConfirmDialog
        open={!!toDelete}
        title="Delete interview?"
        text={toDelete && `The ${toDelete.round} for ${label(toDelete)} will be deleted.`}
        confirmLabel="Delete"
        onConfirm={deleteInterview}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Interviews;
