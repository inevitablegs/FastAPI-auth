import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

declare global {
  interface Window {
    google: any;
    handleCredentialResponse: (response: any) => void;
  }
}

const GoogleLogin: React.FC = () => {
  const { googleLogin } = useAuth();
  const [googleError, setGoogleError] = useState<string>('');
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);

  useEffect(() => {
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    
    if (!clientId || clientId === 'your-google-client-id') {
      setGoogleError('Google Client ID not configured');
      return;
    }

    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.google) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          const buttonContainer = document.getElementById('google-signin-button');
          if (buttonContainer) {
            window.google.accounts.id.renderButton(buttonContainer, {
              theme: 'outline',
              size: 'large',
              width: '100%',
              text: 'signin_with',
              shape: 'rectangular',
            });
          }
          setIsGoogleLoaded(true);
        } catch (error) {
          console.error('Google Sign-In initialization error:', error);
          setGoogleError('Failed to initialize Google Sign-In');
        }
      }
    };

    script.onerror = () => {
      setGoogleError('Failed to load Google Sign-In script');
    };

    const handleCredentialResponse = async (response: any) => {
      try {
        await googleLogin(response.credential);
      } catch (error: any) {
        console.error('Google login failed:', error);
        setGoogleError(error.response?.data?.detail || 'Google login failed');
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

  if (googleError) {
    return (
      <div className="google-login">
        <div className="google-error">
          <p>⚠️ Google Sign-In unavailable</p>
          <small>{googleError}</small>
          <details style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
            <summary>Setup Instructions</summary>
            <p>To enable Google Sign-In:</p>
            <ol>
              <li>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></li>
              <li>Create a new project or select existing one</li>
              <li>Enable Google+ API</li>
              <li>Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"</li>
              <li>Add these Authorized JavaScript origins:
                <ul>
                  <li>http://localhost:3000</li>
                  <li>http://127.0.0.1:3000</li>
                </ul>
              </li>
              <li>Update your .env file with the correct Client ID</li>
            </ol>
          </details>
        </div>
      </div>
    );
  }

  return (
    <div className="google-login">
      {!isGoogleLoaded && <div className="google-loading">Loading Google Sign-In...</div>}
      <div id="google-signin-button"></div>
    </div>
  );
};

export default GoogleLogin;
