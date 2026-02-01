import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import AuthForm from '../components/AuthForm';
import { AuthFormData } from '../types';

export default function Auth() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState<boolean>(true);

  const handleSubmit = async (formData: Partial<AuthFormData>) => {
    if (isLogin) {
      await login(formData.email!, formData.password!);
    } else {
      await register(formData as AuthFormData);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>{isLogin ? 'Login' : 'Register'}</h1>
        <AuthForm 
          isLogin={isLogin} 
          onSubmit={handleSubmit} 
        />
        <button 
          onClick={() => setIsLogin(!isLogin)}
          className="toggle-mode"
        >
          {isLogin ? 'Need an account? Register' : 'Have an account? Login'}
        </button>
      </div>
    </div>
  );
}
