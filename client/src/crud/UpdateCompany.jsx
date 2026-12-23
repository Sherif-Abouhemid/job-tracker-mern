import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, showMessage, handleInvalid } from '../utils';
import PageHeader from '../components/PageHeader';

const UpdateCompany = () => {
  const { id } = useParams();
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      const response = await axios.get(`/companies/getcompany/${id}`);
      const companyData = response.data;
      setName(companyData.name);
      setIndustry(companyData.industry || '');
      setLocation(companyData.location || '');
      setWebsite(companyData.website || '');
      setNotes(companyData.notes || '');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const updateCompany = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/companies/updatecompany/${id}`, { name, industry, location, website, notes });
      showMessage('Company updated');
      navigate('/companies');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-xl">
      <PageHeader title="Update company" subtitle={name} />
      <form onSubmit={updateCompany} onInvalidCapture={handleInvalid} className="card p-6">
        <label className="label">Name *</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="input" />
        <label className="label">Industry</label>
        <input type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} className="input" />
        <label className="label">Location</label>
        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="input" />
        <label className="label">Website</label>
        <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="input" />
        <label className="label">Notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="3" className="input" />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => navigate('/companies')} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">Update company</button>
        </div>
      </form>
    </div>
  );
};

export default UpdateCompany;
