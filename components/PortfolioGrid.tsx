import React from 'react';
import { PortfolioItem } from './PortfolioItem';
import type { PortfolioItemData } from '../types';

interface PortfolioGridProps {
  items: PortfolioItemData[];
  isAdmin: boolean;
  likedItems: string[];
  loading: boolean;
  error: string | null;
  onDelete: (id: string) => void;
  onLike: (id: string) => void;
  onZoom: (imageUrl: string) => void;
  isDataCorrupted: boolean;
  onReset: () => void;
}

export const PortfolioGrid: React.FC<PortfolioGridProps> = ({ items, isAdmin, likedItems, loading, error, onDelete, onLike, onZoom, isDataCorrupted, onReset }) => {
  if (loading) {
    return (
        <div className="text-center py-20">
            <h2 className="text-2xl text-gray-400 animate-pulse">Загрузка портфолио...</h2>
        </div>
    );
  }

  if (error) {
    return (
        <div className="text-center py-10 bg-red-900/20 border border-red-500/50 rounded-lg p-6">
            <h2 className="text-2xl text-red-400">Ошибка при загрузке данных</h2>
            <p className="text-gray-400 mt-2 max-w-2xl mx-auto">{error}</p>
            {isDataCorrupted && isAdmin && (
                <div className="mt-6 border-t border-red-500/50 pt-6">
                    <p className="text-yellow-400 mb-4 text-sm">Похоже, ваши данные в облаке повреждены. Вы можете сбросить портфолио, чтобы начать заново. Внимание: это действие необратимо удалит все работы.</p>
                    <button
                        onClick={onReset}
                        className="bg-red-600 text-white font-semibold py-2 px-6 rounded-lg shadow-lg shadow-red-600/30 hover:bg-red-700 transition-all duration-300"
                    >
                        Сбросить портфолио
                    </button>
                </div>
            )}
        </div>
    );
  }
  
  if (items.length === 0 && !loading) {
    return (
        <div className="text-center py-20">
            <h2 className="text-2xl text-gray-400">Портфолио пока что пустое.</h2>
            {isAdmin && <p className="text-gray-500 mt-2">Загрузите свои работы, чтобы начать!</p>}
        </div>
    )
  }
  
  return (
    <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
      {items.map(item => (
        <PortfolioItem
          key={item.id}
          item={item}
          isAdmin={isAdmin}
          isLiked={likedItems.includes(item.id)}
          onDelete={onDelete}
          onLike={onLike}
          onZoom={onZoom}
        />
      ))}
    </div>
  );
};