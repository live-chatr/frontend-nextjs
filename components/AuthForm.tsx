import { useState, FormEvent } from 'react';
import { AuthFormData } from '../types';

interface AuthFormProps {
  isLogin: boolean;
  onSubmit: (formData: Partial<AuthFormData>) => Promise<void>;
}

export default function AuthForm({ isLogin, onSubmit }: AuthFormProps) {
  const [formData, setFormData] = useState<Partial<AuthFormData>>({
    email: '',
    phone: '',
    name: '',
    password: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      {!isLogin && (
        <>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required={!isLogin}
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required={!isLogin}
          />
        </>
      )}
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
        minLength={6}
      />
      <button type="submit">
        {isLogin ? 'Login' : 'Register'}
      </button>
    </form>
  );
}
