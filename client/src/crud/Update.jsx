import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, showMessage } from '../utils';
import PageHeader from '../components/PageHeader';
import ApplicationForm from '../components/ApplicationForm';

// Update one application (same idea as Update.jsx in Lab 12)
const Update = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplication();
  }, []);

  const fetchApplication = async () => {
    try {
      const response = await axios.get(`/applications/getapplication/${id}`);
      setApplication(response.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // the saved values, in the shape the form needs
  const initial = application && {
    companyName: application.company?.name || '',
    position: application.position,
    status: application.status,
    location: application.location || '',
    salary: application.salary ?? '',
    appliedDate: application.appliedDate ? application.appliedDate.slice(0, 10) : '',
    notes: application.notes || '',
  };

  const updateApplication = async (data) => {
    try {
      await axios.put(`/applications/updateapplication/${id}`, data);
      showMessage('Application updated');
      navigate('/crud');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Update application" subtitle={application ? `${application.position} at ${application.company?.name}` : ''} />
      <div className="card p-6">
        {initial ? (
          <ApplicationForm initial={initial} onSubmit={updateApplication} submitText="Update application" onCancel={() => navigate('/crud')} />
        ) : (
          <p className="muted">Loading...</p>
        )}
      </div>
    </div>
  );
};

export default Update;
