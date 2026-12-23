import { useEffect, useState } from 'react';
import axios from 'axios';
import Select from './Select';
import DatePicker from './DatePicker';
import { handleInvalid, localDateKey } from '../utils';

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

  // the date and the time are picked separately, then joined as "2026-12-24T10:30"
  const day = form.date.slice(0, 10);
  const time = form.date.slice(11, 16);
  const changeDay = (e) => setForm({ ...form, date: `${e.target.value}T${time || '10:00'}` });
  const changeTime = (e) => setForm({ ...form, date: `${day || localDateKey()}T${e.target.value}` });

  // every 15 minutes, shown like "10:30 AM"
  const times = [];
  for (let m = 0; m < 24 * 60; m += 15) times.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  if (time && !times.includes(time)) times.push(time);
  times.sort();
  const timeOptions = times.map((t) => ({ value: t, label: new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }));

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
    <form onSubmit={handleSubmit} onInvalidCapture={handleInvalid}>
      <label className="label">Application *</label>
      <Select
        name="application"
        value={form.application}
        onChange={handleChange}
        options={applications.map((a) => ({ value: a._id, label: `${a.company?.name} · ${a.position}` }))}
        placeholder="Choose an application"
        required
      />
      <div className="grid sm:grid-cols-2 gap-x-4">
        <div>
          <label className="label">Round *</label>
          <input type="text" name="round" value={form.round} onChange={handleChange} placeholder="e.g. HR, Technical" required className="input" />
        </div>
        <div>
          <label className="label">Date and time *</label>
          <div className="grid grid-cols-[1fr_8.5rem] gap-2">
            <DatePicker name="date" value={day} onChange={changeDay} required />
            <Select name="time" value={time} onChange={changeTime} options={timeOptions} placeholder="Time" startAt="10:00" required />
          </div>
        </div>
        <div>
          <label className="label">Type</label>
          <Select name="type" value={form.type} onChange={handleChange} options={[{ value: 'online', label: 'Online' }, { value: 'phone', label: 'Phone' }, { value: 'onsite', label: 'Onsite' }]} />
        </div>
        <div>
          <label className="label">Result</label>
          <Select name="result" value={form.result} onChange={handleChange} options={[{ value: 'pending', label: 'Pending' }, { value: 'passed', label: 'Passed' }, { value: 'failed', label: 'Failed' }]} />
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
