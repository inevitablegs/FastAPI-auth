import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

declare global {
  interface Window {
    google: any;
    handleCredentialResponse: (response: any) => void;
  }
}

const GoogleLogin: React.FC = () => {
  const { googleLogin } = useAuth();

  useEffect(() => {
    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your-google-client-id',
          callback: handleCredentialResponse,
        });

        window.google.accounts.id.renderButton(
          document.getElementById('google-signin-button'),
          {
            theme: 'outline',
            size: 'large',
            width: '100%',
          }
        );
      }
    };

    const handleCredentialResponse = async (response: any) => {
      try {
        await googleLogin(response.credential);
      } catch (error) {
        console.error('Google login failed:', error);
      }
    };

    // Make function globally accessible
    window.handleCredentialResponse = handleCredentialResponse;

    return () => {
      // Cleanup
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [googleLogin]);

  return (
    <div className="google-login">
      <div id="google-signin-button"></div>
    </div>
  );
};

export default GoogleLogin;
