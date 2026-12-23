import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, MapPin, Globe, Pencil, Trash2, Building2, ExternalLink } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import StatusBadge, { statusDot } from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, initials, STATUSES, errorMessage, showMessage, handleInvalid } from '../utils';

const emptyCompany = { name: '', industry: '', location: '', website: '', notes: '' };

// Companies page: one card per company with its applications
const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [newCompany, setNewCompany] = useState(emptyCompany);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(fetchCompanies, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get('/companies/getallcompanies', { params: { search: search || undefined } });
      setCompanies(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    } finally {
      setLoaded(true);
    }
  };

  // READ ONE (with its applications)
  const viewCompany = async (id) => {
    try {
      const response = await axios.get(`/companies/getcompany/${id}`);
      setViewing(response.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // CREATE
  const addCompany = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/companies/create', newCompany);
      setNewCompany(emptyCompany);
      setAdding(false);
      fetchCompanies();
      showMessage('Company added');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewCompany({ ...newCompany, [name]: value });
  };

  // DELETE
  const deleteCompany = async () => {
    const company = toDelete;
    setToDelete(null);
    try {
      await axios.delete(`/companies/deletecompany/${company._id}`);
      setCompanies(companies.filter((c) => c._id !== company._id));
      showMessage('Company deleted');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Companies" subtitle="Companies are added automatically when you add an application. Click one to see everything you sent there.">
        <button onClick={() => setAdding(true)} className="btn-primary"><Plus className="w-4 h-4" /> Add company</button>
      </PageHeader>

      <div className="relative mb-6 max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, industry or location..." className="input mb-0 pl-9" />
      </div>

      {loaded && companies.length === 0 ? (
        <EmptyState icon={Building2} title="No companies yet" text="Add an application and its company will show up here." action={<Link to="/crud?new=1" className="btn-primary"><Plus className="w-4 h-4" /> New application</Link>} />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {companies.map((company) => (
            <div key={company._id} className="card p-5 flex flex-col hover:border-brand-300 dark:hover:border-brand-700 transition">
              <button onClick={() => viewCompany(company._id)} className="flex items-start gap-3 text-left">
                <span className="w-11 h-11 rounded-xl bg-brand-100 text-brand-800 dark:bg-night-700 dark:text-brand-200 font-bold flex items-center justify-center shrink-0">
                  {initials(company.name)}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{company.name}</span>
                  <span className="block muted text-sm truncate">{company.industry || 'No industry yet'}</span>
                </span>
              </button>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs muted mt-3">
                {company.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{company.location}</span>}
                {company.website && <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-brand-600"><Globe className="w-3 h-3" />Website</a>}
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="muted">Applications</span>
                  <b>{company.applications}</b>
                </div>
                <div className="flex h-2 rounded-full overflow-hidden bg-stone-100 dark:bg-night-700">
                  {STATUSES.map((s) => (
                    <div key={s} className={statusDot[s]} style={{ width: `${company.applications ? (company.status[s] / company.applications) * 100 : 0}%` }} />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100 dark:border-night-700">
                <button onClick={() => viewCompany(company._id)} className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline">View details</button>
                <div>
                  <Link to={`/companies/update/${company._id}`} className="icon-btn" title="Update"><Pencil className="w-4 h-4" /></Link>
                  <button onClick={() => setToDelete(company)} className="icon-btn hover:!text-rose-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={adding} title="Add company" onClose={() => setAdding(false)}>
        <form onSubmit={addCompany} onInvalidCapture={handleInvalid}>
          <label className="label">Name *</label>
          <input type="text" name="name" value={newCompany.name} onChange={handleChange} placeholder="e.g. Instabug" required className="input" />
          <label className="label">Industry</label>
          <input type="text" name="industry" value={newCompany.industry} onChange={handleChange} placeholder="e.g. Software" className="input" />
          <label className="label">Location</label>
          <input type="text" name="location" value={newCompany.location} onChange={handleChange} placeholder="e.g. Cairo" className="input" />
          <label className="label">Website</label>
          <input type="url" name="website" value={newCompany.website} onChange={handleChange} placeholder="https://..." className="input" />
          <label className="label">Notes</label>
          <textarea name="notes" value={newCompany.notes} onChange={handleChange} rows="2" className="input" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdding(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Add company</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewing} title={viewing?.name || ''} onClose={() => setViewing(null)} wide>
        {viewing && (
          <div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm muted mb-4">
              {viewing.industry && <span>{viewing.industry}</span>}
              {viewing.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{viewing.location}</span>}
              {viewing.website && <a href={viewing.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-brand-700 dark:text-brand-300 hover:underline"><ExternalLink className="w-4 h-4" />{viewing.website}</a>}
            </div>
            {viewing.notes && <p className="text-sm mb-4">{viewing.notes}</p>}
            <h3 className="font-semibold mb-2">Applications ({viewing.applicationsList.length})</h3>
            {viewing.applicationsList.length === 0 && <p className="muted text-sm">No applications at this company yet.</p>}
            <ul className="divide-y divide-stone-100 dark:divide-night-700">
              {viewing.applicationsList.map((a) => (
                <li key={a._id} className="flex items-center justify-between gap-4 py-2.5">
                  <span>
                    <Link to={`/update/${a._id}`} className="font-medium hover:text-brand-700">{a.position}</Link>
                    <span className="block muted text-xs">Applied {formatDate(a.appliedDate)}</span>
                  </span>
                  <StatusBadge value={a.status} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={!!toDelete}
        title="Delete company?"
        text={toDelete && `${toDelete.name} will be deleted.`}
        confirmLabel="Delete"
        onConfirm={deleteCompany}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Companies;
