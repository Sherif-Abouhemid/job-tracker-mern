import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, showMessage } from '../utils';
import PageHeader from '../components/PageHeader';
import InterviewForm, { toInputDate } from '../components/InterviewForm';

const UpdateInterview = () => {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInterview();
  }, []);

  const fetchInterview = async () => {
    try {
      const response = await axios.get(`/interviews/getinterview/${id}`);
      setInterview(response.data);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // the saved values, in the shape the form needs
  const initial = interview && {
    application: interview.application?._id || '',
    round: interview.round,
    date: toInputDate(interview.date),
    type: interview.type,
    interviewer: interview.interviewer || '',
    result: interview.result,
    notes: interview.notes || '',
  };

  const updateInterview = async (data) => {
    try {
      await axios.put(`/interviews/updateinterview/${id}`, data);
      showMessage('Interview updated');
      navigate('/interviews');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Update interview" subtitle={interview ? `${interview.round} · ${interview.application?.company?.name}` : ''} />
      <div className="card p-6">
        {initial ? (
          <InterviewForm initial={initial} onSubmit={updateInterview} submitText="Update interview" onCancel={() => navigate('/interviews')} />
        ) : (
          <p className="muted">Loading...</p>
        )}
      </div>
    </div>
  );
};

export default UpdateInterview;
