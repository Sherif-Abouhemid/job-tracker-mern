import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Download, Eye, Pencil, Trash2, Briefcase } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import DetailList from '../components/DetailList';
import EmptyState from '../components/EmptyState';
import ApplicationForm from '../components/ApplicationForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, STATUSES, errorMessage, showMessage } from '../utils';

// Applications CRUD page (same idea as Page.jsx in Lab 11 / Lab 12)
const Page = () => {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [viewing, setViewing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(params.get('new') === '1');

  // search again every time the search text or status filter changes
  useEffect(() => {
    const timer = setTimeout(fetchApplications, 300);
    return () => clearTimeout(timer);
  }, [search, status]);

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/applications/getallapplications', {
        params: { search: search || undefined, status: status || undefined },
      });
      setApplications(response.data.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    } finally {
      setLoaded(true);
    }
  };

  // CREATE
  const addApplication = async (form) => {
    try {
      const response = await axios.post('/applications/create', form);
      setApplications([response.data, ...applications]);
      closeAdd();
      showMessage('Application added');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const closeAdd = () => {
    setAdding(false);
    if (params.get('new')) setParams({});
  };

  // DELETE
  const deleteApplication = async () => {
    const application = toDelete;
    setToDelete(null);
    try {
      await axios.delete(`/applications/deleteapplication/${application._id}`);
      setApplications(applications.filter((a) => a._id !== application._id));
      showMessage('Application deleted');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // EXPORT CSV (axios so the login token is sent, then download the file)
  const exportCsv = async () => {
    try {
      const response = await axios.get('/applications/exportcsv', { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Applications" subtitle="Every job you applied to, in one list.">
        <button onClick={exportCsv} className="btn-secondary"><Download className="w-4 h-4" /> Export CSV</button>
        <button onClick={() => setAdding(true)} className="btn-primary"><Plus className="w-4 h-4" /> New application</button>
      </PageHeader>

      {/* search + status filter */}
      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company, position, location or notes..." className="input mb-0 pl-9" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['', ...STATUSES].map((s) => (
            <button key={s || 'all'} onClick={() => setStatus(s)} className={`${status === s ? 'chip-on' : 'chip-off'} capitalize`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loaded && applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={search || status ? 'No matching applications' : 'No applications yet'}
          text={search || status ? 'Try another search or filter.' : 'Add the first job you applied to.'}
          action={!search && !status && <button onClick={() => setAdding(true)} className="btn-primary"><Plus className="w-4 h-4" /> New application</button>}
        />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Position</th>
                <th className="th">Company</th>
                <th className="th">Status</th>
                <th className="th hidden md:table-cell">Location</th>
                <th className="th hidden lg:table-cell">Applied</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id} className="hover:bg-stone-50 dark:hover:bg-night-800/60">
                  <td className="td font-medium">{application.position}</td>
                  <td className="td">{application.company?.name}</td>
                  <td className="td"><StatusBadge value={application.status} /></td>
                  <td className="td hidden md:table-cell muted">{application.location}</td>
                  <td className="td hidden lg:table-cell muted whitespace-nowrap">{formatDate(application.appliedDate)}</td>
                  <td className="td text-right whitespace-nowrap">
                    <button onClick={() => setViewing(application)} className="icon-btn" title="View"><Eye className="w-4 h-4" /></button>
                    <Link to={`/update/${application._id}`} className="icon-btn" title="Update"><Pencil className="w-4 h-4" /></Link>
                    <button onClick={() => setToDelete(application)} className="icon-btn hover:!text-rose-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted text-xs px-4 py-3">{applications.length} application(s)</p>
        </div>
      )}

      <Modal open={adding} title="New application" onClose={closeAdd} wide>
        <ApplicationForm onSubmit={addApplication} submitText="Add application" onCancel={closeAdd} />
      </Modal>

      <Modal open={!!viewing} title="Application details" onClose={() => setViewing(null)}>
        {viewing && (
          <>
            <DetailList
              rows={[
                ['Position', viewing.position],
                ['Company', viewing.company?.name],
                ['Status', <StatusBadge key="s" value={viewing.status} />],
                ['Location', viewing.location],
                ['Salary', viewing.salary ? `${viewing.salary.toLocaleString()} EGP` : ''],
                ['Applied on', formatDate(viewing.appliedDate)],
                ['Notes', viewing.notes],
              ]}
            />
            <div className="flex justify-end gap-2 mt-6">
              <Link to={`/update/${viewing._id}`} className="btn-primary"><Pencil className="w-4 h-4" /> Edit</Link>
            </div>
          </>
        )}
      </Modal>
      <ConfirmDialog
        open={!!toDelete}
        title="Delete application?"
        text={toDelete && `"${toDelete.position}" at ${toDelete.company?.name} will be deleted, together with its interviews.`}
        confirmLabel="Delete"
        onConfirm={deleteApplication}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Page;
