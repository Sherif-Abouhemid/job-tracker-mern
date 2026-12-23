import { useEffect, useState } from 'react';
import axios from 'axios';
import { STATUSES, localDateKey, handleInvalid } from '../utils';
import Select from './Select';
import CompanyInput from './CompanyInput';
import DatePicker from './DatePicker';

export const emptyApplication = {
  companyName: '',
  position: '',
  status: 'applied',
  location: '',
  salary: '',
  appliedDate: '',
  notes: '',
};

// form used to create and update an application.
// the company is typed as text: an existing company is reused, a new one is created
const ApplicationForm = ({ initial, onSubmit, submitText = 'Save', onCancel }) => {
  // a new application starts with today's date (in the user's own time zone)
  const [form, setForm] = useState(initial || { ...emptyApplication, appliedDate: localDateKey() });
  const [companies, setCompanies] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  // fills the drop-down list with my saved data
  const fetchCompanies = async () => {
    try {
      const response = await axios.get('/companies/getallcompanies');
      setCompanies(response.data.data);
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
      await onSubmit(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} onInvalidCapture={handleInvalid}>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <div>
          <label className="label">Company *</label>
          <CompanyInput name="companyName" value={form.companyName} onChange={handleChange} options={companies.map((c) => c.name)} placeholder="e.g. Vodafone Egypt" required />
        </div>
        <div>
          <label className="label">Position *</label>
          <input type="text" name="position" value={form.position} onChange={handleChange} placeholder="e.g. Junior Web Developer" required className="input" />
        </div>
        <div>
          <label className="label">Status</label>
          <Select name="status" value={form.status} onChange={handleChange} options={STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))} />
        </div>
        <div>
          <label className="label">Applied on</label>
          <DatePicker name="appliedDate" value={form.appliedDate} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Location</label>
          <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Cairo" className="input" />
        </div>
        <div>
          <label className="label">Expected salary (EGP)</label>
          <input type="number" min="0" name="salary" value={form.salary} onChange={handleChange} placeholder="e.g. 15000" className="input" />
        </div>
      </div>
      <label className="label">Notes</label>
      <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Referral, job link, anything to remember..." rows="3" className="input" />
      <p className="muted text-xs -mt-1 mb-4">New company names are added to your Companies page automatically.</p>
      <div className="flex justify-end gap-2">
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
        <button type="submit" disabled={saving} className="btn-primary">{submitText}</button>
      </div>
    </form>
  );
};

export default ApplicationForm;
