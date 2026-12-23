import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GripVertical, MapPin, Plus, Pencil } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import { statusDot } from '../components/StatusBadge';
import { relativeDay, STATUSES, errorMessage, showMessage } from '../utils';

const columnInfo = {
  applied: 'Waiting for a reply',
  interview: 'In the interview process',
  offer: 'You got an offer',
  rejected: 'Closed, learn and move on',
};

// Kanban board: drag a card to another column to change its status
const Board = () => {
  const [applications, setApplications] = useState([]);
  const [dragId, setDragId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/applications/getallapplications');
      setApplications(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const moveTo = async (id, status) => {
    const old = applications.find((a) => a._id === id);
    if (!old || old.status === status) return;

    // update the screen first, then save (undo if saving fails)
    setApplications((list) => list.map((a) => (a._id === id ? { ...a, status } : a)));
    try {
      await axios.put(`/applications/updatestatus/${id}`, { status });
    } catch (err) {
      setApplications((list) => list.map((a) => (a._id === id ? old : a)));
      showMessage(errorMessage(err), 'error');
    }
  };

  const onDrop = (e, status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragId;
    setOverColumn(null);
    setDragId(null);
    moveTo(id, status);
  };

  return (
    <div>
      <PageHeader title="Kanban board" subtitle="Drag a card to another column to update its status.">
        <Link to="/crud?new=1" className="btn-primary"><Plus className="w-4 h-4" /> New application</Link>
      </PageHeader>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {STATUSES.map((status) => {
          const cards = applications.filter((a) => a.status === status);
          return (
            <section
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                setOverColumn(status);
              }}
              onDragLeave={() => setOverColumn(null)}
              onDrop={(e) => onDrop(e, status)}
              className={`rounded-xl p-3 min-h-[200px] border-2 border-dashed transition ${
                overColumn === status
                  ? 'border-brand-400 bg-brand-50 dark:bg-night-800'
                  : 'border-transparent bg-stone-100/70 dark:bg-night-900'
              }`}
            >
              <header className="flex items-center justify-between px-1 mb-1">
                <h2 className="flex items-center gap-2 font-semibold capitalize">
                  <span className={`w-2.5 h-2.5 rounded-full ${statusDot[status]}`} />{status}
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-night-700 border border-stone-200 dark:border-night-600">{cards.length}</span>
              </header>
              <p className="muted text-xs px-1 mb-3">{columnInfo[status]}</p>

              <div className="space-y-2">
                {cards.map((a) => (
                  <article
                    key={a._id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', a._id);
                      setDragId(a._id);
                    }}
                    onDragEnd={() => setDragId(null)}
                    className={`card p-3 cursor-grab active:cursor-grabbing hover:border-brand-300 dark:hover:border-brand-700 transition ${dragId === a._id ? 'opacity-40' : ''}`}
                  >
                    <div className="flex items-start gap-2">
                      <GripVertical className="w-4 h-4 text-stone-300 dark:text-stone-600 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm leading-snug">{a.position}</p>
                        <p className="muted text-sm truncate">{a.company?.name}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs muted">
                          {a.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{a.location}</span>}
                          <span>{relativeDay(a.appliedDate)}</span>
                          {a.salary ? <span>{a.salary.toLocaleString()} EGP</span> : null}
                        </div>
                      </div>
                      <Link to={`/update/${a._id}`} className="text-stone-400 hover:text-brand-600" title="Edit"><Pencil className="w-3.5 h-3.5" /></Link>
                    </div>
                    {/* phones cannot drag, so they get a small menu */}
                    <select
                      value={a.status}
                      onChange={(e) => moveTo(a._id, e.target.value)}
                      className="md:hidden mt-2 w-full text-xs rounded-md border border-stone-200 dark:border-night-600 bg-transparent px-2 py-1"
                      aria-label="Move to"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>Move to {s}</option>)}
                    </select>
                  </article>
                ))}
                {cards.length === 0 && <p className="muted text-xs text-center py-6">Drop cards here</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default Board;
