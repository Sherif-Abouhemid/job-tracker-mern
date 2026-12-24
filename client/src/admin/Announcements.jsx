import { useState, useEffect } from 'react';
import { Megaphone, Pencil, Trash2, Plus } from 'lucide-react';
import axios from 'axios';
import Modal from '../components/Modal';
import Select from '../components/Select';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, errorMessage, showMessage, handleInvalid } from '../utils';

const emptyAnnouncement = { title: '', message: '', type: 'info', active: true };

const TYPES = [
  { value: 'info', label: 'Info (blue)' },
  { value: 'warning', label: 'Warning (amber)' },
  { value: 'success', label: 'Good news (green)' },
];

// Announcements tab on the admin dashboard: full CRUD, same idea as the other CRUD pages
const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState(emptyAnnouncement);
  const [editing, setEditing] = useState(null); // null = closed, 'new' = creating, or the announcement being edited
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // READ
  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get('/announcements/getallannouncements');
      setAnnouncements(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const openNew = () => {
    setForm(emptyAnnouncement);
    setEditing('new');
  };

  const openEdit = (a) => {
    setForm({ title: a.title, message: a.message, type: a.type, active: a.active });
    setEditing(a);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // CREATE or UPDATE
  const saveAnnouncement = async (e) => {
    e.preventDefault();
    try {
      if (editing === 'new') {
        await axios.post('/announcements/create', form);
        showMessage('Announcement posted');
      } else {
        await axios.put(`/announcements/updateannouncement/${editing._id}`, form);
        showMessage('Announcement updated');
      }
      setEditing(null);
      fetchAnnouncements();
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // UPDATE only the "shown to users" switch
  const toggleActive = async (a) => {
    try {
      await axios.put(`/announcements/updateannouncement/${a._id}`, { ...a, active: !a.active });
      showMessage(a.active ? 'Announcement hidden' : 'Announcement shown to users');
      fetchAnnouncements();
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // DELETE
  const deleteAnnouncement = async () => {
    const a = toDelete;
    setToDelete(null);
    try {
      await axios.delete(`/announcements/deleteannouncement/${a._id}`);
      setAnnouncements(announcements.filter((x) => x._id !== a._id));
      showMessage('Announcement deleted');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p className="muted text-sm">Shown as a banner at the top of every logged-in user's pages.</p>
        <button onClick={openNew} className="btn-primary"><Plus className="w-4 h-4" /> New announcement</button>
      </div>

      {announcements.length === 0 && (
        <EmptyState icon={Megaphone} title="No announcements yet" text="Post a notice, for example planned downtime or a new feature." />
      )}

      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a._id} className="card p-5 flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="font-semibold">{a.title}</h3>
                <StatusBadge value={a.type} />
                <StatusBadge value={a.active ? 'active' : 'hidden'} />
              </div>
              <p className="text-sm text-stone-600 dark:text-stone-300 whitespace-pre-line">{a.message}</p>
              <p className="muted text-xs mt-2">Posted {formatDate(a.createdAt)}{a.createdBy ? ` by ${a.createdBy.name}` : ''}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => toggleActive(a)} className="btn-secondary !py-1.5 !px-3 text-xs">{a.active ? 'Hide' : 'Show'}</button>
              <button onClick={() => openEdit(a)} className="icon-btn" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => setToDelete(a)} className="icon-btn hover:!text-rose-600" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={editing !== null} title={editing === 'new' ? 'New announcement' : 'Edit announcement'} onClose={() => setEditing(null)}>
        <form onSubmit={saveAnnouncement} onInvalidCapture={handleInvalid}>
          <label className="label">Title *</label>
          <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Planned maintenance" required className="input" />
          <label className="label">Message *</label>
          <textarea name="message" value={form.message} onChange={handleChange} placeholder="e.g. The site will be down tonight from 2 to 3 AM." rows="3" required className="input" />
          <div className="grid sm:grid-cols-2 gap-x-4">
            <div>
              <label className="label">Type</label>
              <Select name="type" value={form.type} onChange={handleChange} options={TYPES} />
            </div>
            <div>
              <label className="label">Shown to users</label>
              <Select
                name="active"
                value={form.active ? 'yes' : 'no'}
                onChange={(e) => setForm({ ...form, active: e.target.value === 'yes' })}
                options={[{ value: 'yes', label: 'Yes, show it now' }, { value: 'no', label: 'No, keep it hidden' }]}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editing === 'new' ? 'Post announcement' : 'Save changes'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete announcement?"
        text={toDelete && `"${toDelete.title}" will be deleted.`}
        onConfirm={deleteAnnouncement}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Announcements;
