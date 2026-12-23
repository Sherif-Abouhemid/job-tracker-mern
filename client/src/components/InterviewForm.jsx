import { useEffect, useState } from 'react';
import axios from 'axios';

// turns a saved date into the value a datetime-local input needs (local time)
export const toInputDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export const emptyInterview = { application: '', round: '', date: '', type: 'online', interviewer: '', result: 'pending', notes: '' };

// form used to create and update an interview
const InterviewForm = ({ initial = emptyInterview, onSubmit, submitText = 'Save', onCancel }) => {
  const [form, setForm] = useState(initial);
  const [applications, setApplications] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  // fills the drop-down list with my saved data
  const fetchApplications = async () => {
    try {
      const response = await axios.get('/applications/getallapplications');
      setApplications(response.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // send the time as a full date so the server saves the right moment
      await onSubmit({ ...form, date: new Date(form.date) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label className="label">Application *</label>
      <select name="application" value={form.application} onChange={handleChange} required className="input">
        <option value="">Choose an application</option>
        {applications.map((a) => (
          <option key={a._id} value={a._id}>{a.company?.name} · {a.position}</option>
        ))}
      </select>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <div>
          <label className="label">Round *</label>
          <input type="text" name="round" value={form.round} onChange={handleChange} placeholder="e.g. HR, Technical" required className="input" />
        </div>
        <div>
          <label className="label">Date and time *</label>
          <input type="datetime-local" name="date" value={form.date} onChange={handleChange} required className="input" />
        </div>
        <div>
          <label className="label">Type</label>
          <select name="type" value={form.type} onChange={handleChange} className="input">
            <option value="online">Online</option>
            <option value="phone">Phone</option>
            <option value="onsite">Onsite</option>
          </select>
        </div>
        <div>
          <label className="label">Result</label>
          <select name="result" value={form.result} onChange={handleChange} className="input">
            <option value="pending">Pending</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>
      <label className="label">Interviewer</label>
      <input type="text" name="interviewer" value={form.interviewer} onChange={handleChange} placeholder="e.g. Team lead" className="input" />
      <label className="label">Notes</label>
      <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Topics to revise, questions to ask..." rows="3" className="input" />
      <div className="flex justify-end gap-2">
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
        <button type="submit" disabled={saving} className="btn-primary">{submitText}</button>
      </div>
    </form>
  );
};

export default InterviewForm;
