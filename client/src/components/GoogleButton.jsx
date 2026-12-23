import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, showMessage } from '../utils';

// "Continue with Google" button (Google Identity Services).
// Google shows its own button; after the user picks an account, Google gives us a "credential"
// (an ID token). We send it to our server, which checks it with Google and logs the user in.
const GoogleButton = ({ text = 'continue_with' }) => {
  const buttonRef = useRef(null);
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    const showButton = () => {
      window.google.accounts.id.initialize({ client_id: clientId, callback: handleGoogleLogin });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: document.documentElement.classList.contains('dark') ? 'filled_black' : 'outline',
        size: 'large',
        width: buttonRef.current.offsetWidth,
        text,
        shape: 'rectangular',
      });
    };

    // load Google's script once, then draw the button
    if (window.google && window.google.accounts) {
      showButton();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = showButton;
      document.body.appendChild(script);
    }
  }, []);

  const handleGoogleLogin = async (googleResponse) => {
    try {
      const response = await axios.post('/users/google', { credential: googleResponse.credential });
      // same as a normal login: save the token and the user in the browser
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      navigate(response.data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      showMessage(errorMessage(err), 'error');
    }
  };

  // no Client ID in client/.env yet: hide the Google option
  if (!clientId) return null;

  return (
    <div>
      <div className="flex items-center gap-3 my-6">
        <span className="flex-1 h-px bg-stone-200 dark:bg-night-700" />
        <span className="muted text-xs uppercase tracking-wider">or</span>
        <span className="flex-1 h-px bg-stone-200 dark:bg-night-700" />
      </div>
      <div ref={buttonRef} className="w-full flex justify-center min-h-[44px]" />
    </div>
  );
};

export default GoogleButton;
