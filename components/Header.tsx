import React from 'react';

interface HeaderProps {
  isAdmin: boolean;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isAdmin, onLoginClick, onLogoutClick }) => {
  return (
    <header className="container mx-auto px-4 py-6 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl md:text-4xl font-bold tracking-widest uppercase">Fludy Portfolio</h1>
      </div>
      {isAdmin ? (
        <button
          onClick={onLogoutClick}
          className="bg-purple-600 text-white font-semibold py-2 px-6 rounded-lg shadow-lg shadow-purple-600/30 hover:bg-purple-700 transition-all duration-300"
        >
          Выйти
        </button>
      ) : (
        <button
          onClick={onLoginClick}
          className="bg-purple-600 text-white font-semibold py-2 px-6 rounded-lg shadow-lg shadow-purple-600/30 hover:bg-purple-700 transition-all duration-300"
        >
          Админ
        </button>
      )}
    </header>
  );
};