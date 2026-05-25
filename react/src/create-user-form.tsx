import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from 'react';
import { useState } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

const PASSWORD_CRITERIA = [
  { key: 'length-min', message: 'Password must be at least 10 characters long', test: (pwd: string) => pwd.length >= 10 },
  { key: 'length-max', message: 'Password must be at most 24 characters long', test: (pwd: string) => pwd.length <= 24 },
  { key: 'no-spaces', message: 'Password cannot contain spaces', test: (pwd: string) => !pwd.includes(' ') },
  { key: 'has-number', message: 'Password must contain at least one number', test: (pwd: string) => /\d/.test(pwd) },
  { key: 'has-upper', message: 'Password must contain at least one uppercase letter', test: (pwd: string) => /[A-Z]/.test(pwd) },
  { key: 'has-lower', message: 'Password must contain at least one lowercase letter', test: (pwd: string) => /[a-z]/.test(pwd) },
];

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [failedCriteria, setFailedCriteria] = useState<string[]>([]);
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const getFailedCriteria = (pwd: string): string[] => {
    return PASSWORD_CRITERIA.filter(criterion => !criterion.test(pwd)).map(criterion => criterion.message);
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setFailedCriteria(value ? getFailedCriteria(value) : []);
    if (apiError) {
      setApiError('');
    }
  };

  const isPasswordValid = password !== '' && failedCriteria.length === 0;
  const isFormValid = username.trim() !== '' && isPasswordValid;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isFormValid) {
      return;
    }

    setIsLoading(true);
    setApiError('');

    try {
      const token = window.location.pathname.split('/').filter(Boolean).pop();

      if (!token) {
        setApiError('Not authenticated to access this resource.');
        setIsLoading(false);
        return;
      }

      const response = await fetch(
        'https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        setApiError('Not authenticated to access this resource.');
      } else if (response.status === 422) {
        setApiError('Sorry, the entered password is not allowed, please try a different one.');
      } else if (!response.ok) {
        setApiError('Something went wrong, please try again.');
      } else {
        setUserWasCreated(true);
      }
    } catch {
      setApiError('Something went wrong, please try again.');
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
          name="username"
          style={formInput}
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (apiError) {
              setApiError('');
            }
          }}
          aria-invalid={username !== '' && username.trim() === '' ? 'true' : 'false'}
        />

        <label htmlFor="password" style={formLabel}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          style={formInput}
          value={password}
          onChange={(e) => handlePasswordChange(e.target.value)}
          aria-invalid={failedCriteria.length > 0 ? 'true' : 'false'}
        />

        {failedCriteria.length > 0 && (
          <ul style={criteriaList}>
            {failedCriteria.map((criterion) => (
              <li key={criterion} style={criteriaItem}>
                {criterion}
              </li>
            ))}
          </ul>
        )}

        {apiError && <div style={errorMessage}>{apiError}</div>}

        <button
          style={formButton}
          type="submit"
          disabled={isLoading}
        >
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

const criteriaList: CSSProperties = {
  listStyle: 'none',
  padding: '0',
  margin: '8px 0 0 0',
  fontSize: '14px',
  color: '#d32f2f',
};

const criteriaItem: CSSProperties = {
  margin: '4px 0',
  paddingLeft: '20px',
  position: 'relative',
};

const errorMessage: CSSProperties = {
  backgroundColor: '#ffebee',
  color: '#d32f2f',
  padding: '8px 12px',
  borderRadius: '4px',
  fontSize: '14px',
  margin: '8px 0 0 0',
  border: '1px solid #ef5350',
};
