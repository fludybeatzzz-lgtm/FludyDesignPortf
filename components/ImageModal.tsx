
import React, { useEffect } from 'react';
import { CloseIcon } from './icons/CloseIcon';

interface ImageModalProps {
  imageUrl: string;
  onClose: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white hover:text-purple-400 transition-colors"
        aria-label="Close modal"
      >
        <CloseIcon className="w-8 h-8" />
      </button>
      <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <img
          src={imageUrl}
          alt="Enlarged portfolio view"
          className="object-contain w-full h-full rounded-lg shadow-2xl shadow-purple-900/20"
        />
      </div>
    </div>
  );
};

// Add fade-in animation to tailwind config if possible, or use a style tag.
// As we can't modify tailwind.config.js, we add it in a style tag in index.html,
// but for component encapsulation, let's just define it here.
const styles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .animate-fade-in {
    animation: fadeIn 0.3s ease-out forwards;
  }
`;
// In a real project, this would be in a global CSS file or via a CSS-in-JS solution.
// For this single-file component structure, we can inject it.
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style")
  styleSheet.type = "text/css"
  styleSheet.innerText = styles
  document.head.appendChild(styleSheet)
}
