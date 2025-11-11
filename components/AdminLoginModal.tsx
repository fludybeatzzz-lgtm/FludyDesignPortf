import React, { useState } from 'react';
import { CloseIcon } from './icons/CloseIcon';

interface AdminLoginModalProps {
  onClose: () => void;
  onLogin: (password: string) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onClose, onLogin }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(password);
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 p-8 rounded-xl shadow-2xl shadow-purple-900/30 w-full max-w-sm border border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-bold">Доступ администратора</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <p className="text-gray-400 mb-6 text-sm">Введите код админа чтобы редактировать портфолио</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">Пароль</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="w-full bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg shadow-purple-600/30 hover:bg-purple-700 transition-all duration-300"
          >
            Войти
          </button>
        </form>
      </div>
    </div>
  );
};