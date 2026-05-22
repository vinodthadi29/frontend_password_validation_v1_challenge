import type { CSSProperties, Dispatch, SetStateAction } from 'react';
import { useState } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

// Password validation criteria
const validatePassword = (password: string) => {
  return {
    minLength: password.length >= 10,
    maxLength: password.length <= 24,
    noSpaces: !password.includes(' '),
    hasNumber: /\d/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
  };
};

const isPasswordValid = (password: string) => {
  const criteria = validatePassword(password);
  return Object.values(criteria).every(Boolean);
};

const getFailedCriteria = (password: string) => {
  const criteria = validatePassword(password);
  const messages = [];

  if (!criteria.minLength) messages.push('Password must be at least 10 characters long');
  if (!criteria.maxLength) messages.push('Password must be at most 24 characters long');
  if (!criteria.noSpaces) messages.push('Password cannot contain spaces');
  if (!criteria.hasNumber) messages.push('Password must contain at least one number');
  if (!criteria.hasUppercase) messages.push('Password must contain at least one uppercase letter');
  if (!criteria.hasLowercase) messages.push('Password must contain at least one lowercase letter');

  return messages;
};

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validationErrors = getFailedCriteria(password);
  const isPasswordInvalid = validationErrors.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset API error when form is resubmitted
    setApiError('');

    // Check if username is empty or password is invalid
    if (!username.trim() || isPasswordInvalid) {
      return;
    }

    setIsLoading(true);

    try {
      // Get the auth token from the page URL path parameter
      const authToken = new URLSearchParams(window.location.search).get('token') || '';

      const response = await fetch(
        'https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        }
      );

      if (response.ok) {
        // Success - trigger the success state in parent
        setUserWasCreated(true);
      } else if (response.status === 401 || response.status === 403) {
        // Unauthorized
        setApiError('Not authenticated to access this resource');
      } else if (response.status === 400) {
        // Specific password error
        const data = await response.json();
        if (data?.detail?.includes('password')) {
          setApiError('Sorry, the entered password is not allowed, please try a different one');
        } else {
          setApiError('Something went wrong, please try again');
        }
      } else {
        // Generic server error
        setApiError('Something went wrong, please try again');
      }
    } catch (error) {
      console.log('[v0] API error:', error);
      setApiError('Something went wrong, please try again');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={formWrapper}>
      <form style={form} onSubmit={handleSubmit}>
        <label htmlFor="username" style={formLabel}>
          Username
        </label>
        <input
          id="username"
          style={formInput}
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setApiError('');
          }}
          disabled={isLoading}
        />

        <label htmlFor="password" style={formLabel}>
          Password
        </label>
        <input
          id="password"
          type="password"
          style={formInput}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setApiError('');
          }}
          disabled={isLoading}
          aria-invalid={isPasswordInvalid}
        />

        {/* Client-side validation errors */}
        {validationErrors.length > 0 && (
          <ul style={validationErrorsList}>
            {validationErrors.map((error) => (
              <li key={error} style={validationErrorItem}>
                {error}
              </li>
            ))}
          </ul>
        )}

        {/* API errors */}
        {apiError && <div style={apiErrorMessage}>{apiError}</div>}

        <button style={formButton} disabled={isLoading || isPasswordInvalid || !username.trim()}>
          {isLoading ? 'Creating User...' : 'Create User'}
        </button>
      </form>
    </div>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: '500px',
  width: '80%',
  backgroundColor: '#efeef5',
  padding: '24px',
  borderRadius: '8px',
};

const form: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: 'none',
  padding: '8px 16px',
  height: '40px',
  fontSize: '14px',
  backgroundColor: '#f8f7fa',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  borderRadius: '4px',
};

const formButton: CSSProperties = {
  outline: 'none',
  borderRadius: '4px',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  backgroundColor: '#7135d2',
  color: 'white',
  fontSize: '16px',
  fontWeight: 500,
  height: '40px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '8px',
  alignSelf: 'flex-end',
  cursor: 'pointer',
};

const validationErrorsList: CSSProperties = {
  listStyle: 'none',
  padding: 0,
  margin: '8px 0 0 0',
  color: '#d32f2f',
  fontSize: '14px',
};

const validationErrorItem: CSSProperties = {
  marginBottom: '4px',
};

const apiErrorMessage: CSSProperties = {
  color: '#d32f2f',
  fontSize: '14px',
  marginTop: '8px',
  padding: '8px',
  backgroundColor: '#ffebee',
  borderRadius: '4px',
  border: '1px solid #ef5350',
};
