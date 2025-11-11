import React from 'react';
import type { PortfolioItemData } from '../types';
import { HeartIcon } from './icons/HeartIcon';
import { ZoomIcon } from './icons/ZoomIcon';
import { TrashIcon } from './icons/TrashIcon';

interface PortfolioItemProps {
  item: PortfolioItemData;
  isAdmin: boolean;
  isLiked: boolean;
  onDelete: (id: string) => void;
  onLike: (id: string) => void;
  onZoom: (imageUrl: string) => void;
}

export const PortfolioItem: React.FC<PortfolioItemProps> = ({ item, isAdmin, isLiked, onDelete, onLike, onZoom }) => {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl shadow-lg transition-transform duration-300 ease-in-out hover:scale-105">
      <img src={item.imageDataUrl} alt="Portfolio work" className="w-full h-full object-cover" />
      {/* Reduced padding on mobile (p-2), increased on medium screens and up (md:p-3) */}
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-2 md:p-3">
        
        {/* Top-right controls for admin */}
        {isAdmin && (
          // Adjusted position for smaller padding on mobile
          <div className="absolute top-2 right-2 md:top-3 md:right-3">
             <button
              onClick={() => onDelete(item.id)}
              // Reduced padding on mobile
              className="p-1.5 md:p-2 rounded-full bg-black/50 hover:bg-red-500/80 text-white transition-colors"
              aria-label="Delete item"
            >
              {/* Reduced icon size on mobile */}
              <TrashIcon className="w-4 h-4 md:w-5 h-5" />
            </button>
          </div>
        )}

        {/* Bottom-left controls for all users */}
        {/* Reduced gap between buttons on mobile */}
        <div className="flex items-center gap-2 md:gap-3">
           <button
            onClick={() => onLike(item.id)}
            // Reduced padding and gap on mobile
            className={`flex items-center gap-1 md:gap-2 p-1.5 md:p-2 rounded-full bg-black/50 transition-colors ${isLiked ? 'text-red-500' : 'text-white hover:text-red-400'}`}
            aria-label="Like item"
          >
            {/* Reduced icon size on mobile */}
            <HeartIcon filled={isLiked} className="w-5 h-5 md:w-6 h-6" />
            {/* Reduced text size on mobile */}
            <span className="font-bold text-xs md:text-sm">{item.likes}</span>
          </button>
          <button
            onClick={() => onZoom(item.imageDataUrl)}
            // Reduced padding on mobile
            className="p-1.5 md:p-2 rounded-full bg-black/50 hover:bg-purple-500/80 text-white transition-colors"
            aria-label="Enlarge item"
          >
            {/* Reduced icon size on mobile */}
            <ZoomIcon className="w-5 h-5 md:w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};