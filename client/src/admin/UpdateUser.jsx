import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, showMessage } from '../utils';
import PageHeader from '../components/PageHeader';

const UpdateUser = () => {
  const { id } = useParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/admin/getallusers');
      const userData = response.data.data.find((u) => u._id === id);
      if (!userData) return showMessage('User not found', 'error');
      setName(userData.name);
      setEmail(userData.email);
      setRole(userData.role);
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  const updateUser = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/admin/updateuser/${id}`, { name, email, role });
      showMessage('User updated');
      navigate('/admin');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-xl">
      <PageHeader title="Update user" subtitle={email} />
      <form onSubmit={updateUser} className="card p-6">
        <label className="label">Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="input" />
        <label className="label">Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input" />
        <label className="label">Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input">
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => navigate('/admin')} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">Update user</button>
        </div>
      </form>
    </div>
  );
};

export default UpdateUser;
