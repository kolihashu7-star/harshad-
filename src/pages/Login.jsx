import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    const isAdmin = role === 'admin';
    const expectedUsername = isAdmin ? 'Poonam' : 'Harshad';
    const expectedPassword = isAdmin ? 'Poonam@1995' : 'Harshad@1602';

    if (username === expectedUsername && password === expectedPassword) {
      login({ 
        name: expectedUsername, 
        role: role,
        email: `${expectedUsername.toLowerCase()}@chamundadigital.com`
      });
      navigate('/');
    } else {
      setError('Invalid credentials. Please check your username and password.');
    }

    setLoading(false);
  };

  return React.createElement('div', { className: 'min-h-screen flex items-center justify-center p-4 relative overflow-hidden' },
    React.createElement('div', { className: 'absolute inset-0 aurora-bg' }),
    React.createElement('div', { className: 'absolute top-20 left-20 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-float' }),
    React.createElement('div', { className: 'absolute bottom-20 right-20 w-96 h-96 bg-success/10 rounded-full blur-3xl animate-float', style: { animationDelay: '1s' } }),
    React.createElement('div', { className: 'relative w-full max-w-md' },
      React.createElement('div', { className: 'text-center mb-8 animate-fadeIn' },
        React.createElement('div', { className: 'w-20 h-20 rounded-3xl bg-gradient-to-br from-accent to-success flex items-center justify-center shadow-lg shadow-accent/30 mx-auto mb-4' },
          React.createElement('span', { className: 'text-white font-bold text-3xl' }, 'CD')
        ),
        React.createElement('h1', { className: 'font-heading font-bold text-3xl text-white tracking-tight' }, 'Chamunda Digital'),
        React.createElement('p', { className: 'text-text-secondary mt-2' }, 'Smart PF Audit Management System')
      ),
      React.createElement('div', { className: 'card animate-fadeIn', style: { animationDelay: '0.1s' } },
        React.createElement('div', { className: 'text-center mb-6' },
          React.createElement('h2', { className: 'font-heading font-semibold text-xl text-white' }, 'Welcome Back'),
          React.createElement('p', { className: 'text-text-secondary text-sm mt-1' }, 'Sign in to continue')
        ),
        React.createElement('form', { onSubmit: handleSubmit, className: 'space-y-5' },
          React.createElement('div', { className: 'space-y-3' },
            React.createElement('label', { className: 'text-sm text-text-secondary font-medium' }, 'Select Role'),
            React.createElement('div', { className: 'grid grid-cols-2 gap-3' },
              React.createElement('button', { type: 'button', onClick: () => setRole('admin'), className: `flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${role === 'admin' ? 'bg-accent/20 border-accent text-accent' : 'bg-background border-white/10 text-text-secondary'}` },
                React.createElement('span', { className: 'font-medium' }, 'Admin')
              ),
              React.createElement('button', { type: 'button', onClick: () => setRole('staff'), className: `flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${role === 'staff' ? 'bg-success/20 border-success text-success' : 'bg-background border-white/10 text-text-secondary'}` },
                React.createElement('span', { className: 'font-medium' }, 'Staff')
              )
            ),
            React.createElement('p', { className: 'text-xs text-text-secondary' }, role === 'admin' ? 'Full access: Add, Edit, Delete' : 'Limited: Edit only (No Add/Delete)')
          ),
          React.createElement('div', { className: 'space-y-2' },
            React.createElement('label', { className: 'text-sm text-text-secondary font-medium' }, 'Username'),
            React.createElement('input', { type: 'text', value: username, onChange: (e) => setUsername(e.target.value), className: 'input w-full', placeholder: role === 'admin' ? 'Poonam' : 'Harshad', required: true })
          ),
          React.createElement('div', { className: 'space-y-2' },
            React.createElement('label', { className: 'text-sm text-text-secondary font-medium' }, 'Password'),
            React.createElement('div', { className: 'relative' },
              React.createElement('input', { type: showPassword ? 'text' : 'password', value: password, onChange: (e) => setPassword(e.target.value), className: 'input w-full pr-12', placeholder: 'Enter password', required: true }),
              React.createElement('button', { type: 'button', onClick: () => setShowPassword(!showPassword), className: 'absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary' },
                showPassword ? 'Hide' : 'Show'
              )
            )
          ),
          error && React.createElement('div', { className: 'p-3 rounded-xl bg-error/10 border border-error/30' },
            React.createElement('p', { className: 'text-error text-sm text-center' }, error)
          ),
          React.createElement('button', { type: 'submit', disabled: loading, className: `btn w-full ${loading ? 'opacity-70' : ''}` },
            loading ? 'Signing in...' : 'Sign In'
          )
        ),
        React.createElement('div', { className: 'mt-6 p-4 rounded-xl bg-background/50 border border-white/5' },
          React.createElement('p', { className: 'text-xs text-text-secondary text-center mb-2' }, 'Demo Credentials'),
          React.createElement('div', { className: 'grid grid-cols-2 gap-2 text-xs' },
            React.createElement('div', { className: 'p-2 rounded-lg bg-accent/10 text-center' },
              React.createElement('p', { className: 'text-accent font-medium' }, 'Admin'),
              React.createElement('p', { className: 'text-text-secondary' }, 'Poonam@1995')
            ),
            React.createElement('div', { className: 'p-2 rounded-lg bg-success/10 text-center' },
              React.createElement('p', { className: 'text-success font-medium' }, 'Staff'),
              React.createElement('p', { className: 'text-text-secondary' }, 'Harshad@1602')
            )
          )
        )
      )
    )
  );
};

export default Login;
