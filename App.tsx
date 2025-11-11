import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadForm } from './components/UploadForm';
import { PortfolioGrid } from './components/PortfolioGrid';
import { ImageModal } from './components/ImageModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { PortfolioItemData } from './types';
import { generateId } from './utils';

const ADMIN_PASSWORD = '14102008FludyGPortDesign'; // A simple, hardcoded password for demonstration.
const APP_VERSION = "v1.2"; // Visible version number for debugging deployments

type Action = 'ADD' | 'DELETE' | 'LIKE' | 'UNLIKE' | 'RESET';

export default function App() {
  const [items, setItems] = useState<PortfolioItemData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDataCorrupted, setIsDataCorrupted] = useState(false);

  const [likedItems, setLikedItems] = useLocalStorage<string[]>('likedItems', []);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);


  useEffect(() => {
    const fetchPortfolioData = async () => {
      try {
        setLoading(true);
        setError(null);
        setIsDataCorrupted(false);

        const response = await fetch('/api/get-portfolio');
        const responseData = await response.json();

        if (!response.ok) {
          // If the server signals that data is corrupted, set the flag
          if (responseData.isDataCorrupted) {
              setIsDataCorrupted(true);
          }
          // Throw the error message provided by the server
          throw new Error(responseData.message || 'Failed to load portfolio data from the server.');
        }
        
        setItems(responseData.items);

      } catch (err) {
        console.error('Error during setup:', err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred during portfolio setup.');
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolioData();
  }, []);

  const updatePortfolioAPI = async (action: Action, payload: any) => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const response = await fetch('/api/update-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to save changes to the cloud.';
        try {
            const errorData = await response.json();
            errorMessage = errorData.message || JSON.stringify(errorData);
        } catch (e) {
            const textError = await response.text();
            errorMessage = `Received non-JSON response from server: ${textError.substring(0, 100)}...`;
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      setItems(result.items);

      console.log('Portfolio updated successfully!');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);

    } catch (error) {
      console.error('Save error:', error);
      setSaveError(error instanceof Error ? error.message : 'An unknown error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleResetPortfolio = async () => {
    const confirmationText = 'Вы уверены? Это действие необратимо удалит все поврежденные данные и очистит ваше портфолио.\n\nВам нужно будет заново загрузить все работы.';
    if (window.confirm(confirmationText)) {
        await updatePortfolioAPI('RESET', {});
        // After the API call, clear the initial load error so the UI can update.
        setError(null);
        setIsDataCorrupted(false);
        // The API call itself updates the items to [], so the grid will show the "empty" message.
    }
  };


  const handleAddItem = (imageDataUrl: string) => {
    const newItem: PortfolioItemData = {
      id: generateId(),
      imageDataUrl,
      likes: 0,
    };
    setItems(prevItems => [newItem, ...prevItems]);
    updatePortfolioAPI('ADD', newItem);
  };

  const handleDeleteItem = useCallback((id: string) => {
    if (!isAdmin) return;
    setItems(prevItems => prevItems.filter(item => item.id !== id));
    updatePortfolioAPI('DELETE', { id });
  }, [isAdmin]);

  const handleLikeItem = useCallback((id: string) => {
    const isAlreadyLiked = likedItems.includes(id);
    const action = isAlreadyLiked ? 'UNLIKE' : 'LIKE';

    setLikedItems(prev => 
      isAlreadyLiked ? prev.filter(likedId => likedId !== id) : [...prev, id]
    );
    setItems(prevItems => prevItems.map(item => 
      item.id === id 
        ? { ...item, likes: isAlreadyLiked ? item.likes - 1 : item.likes + 1 } 
        : item
    ));

    updatePortfolioAPI(action, { id });
  }, [likedItems, setLikedItems]);

  const handleLogin = (password: string) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setLoginModalOpen(false);
    } else {
      alert('Неверный пароль.');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 antialiased flex flex-col">
      <Header 
        isAdmin={isAdmin} 
        onLoginClick={() => setLoginModalOpen(true)} 
        onLogoutClick={handleLogout}
      />
      <main className="container mx-auto px-4 py-8 flex-grow">
        {isAdmin && <UploadForm onAddItem={handleAddItem} />}
        
        <div className="text-center mb-4 min-h-[24px]">
          {isSaving && (
            <div className="text-purple-400 animate-pulse">
              Сохранение изменений...
            </div>
          )}
          {saveSuccess && !isSaving && (
             <div className="text-green-400">
              Успешно сохранено!
            </div>
          )}
          {saveError && (
            <div className="text-red-400 p-3 bg-red-900/50 border border-red-500 rounded-lg">
              <p className="font-bold">Ошибка сохранения!</p>
              <p className="text-sm mt-1">{saveError}</p>
            </div>
          )}
        </div>
        
        <PortfolioGrid
          items={items}
          isAdmin={isAdmin}
          likedItems={likedItems}
          loading={loading}
          error={error}
          onDelete={handleDeleteItem}
          onLike={handleLikeItem}
          onZoom={setSelectedImage}
          isDataCorrupted={isDataCorrupted}
          onReset={handleResetPortfolio}
        />
      </main>

      <footer className="text-center py-6 border-t border-gray-800">
        <p className="text-gray-400 text-lg tracking-widest">Design</p>
        <p className="text-gray-500 text-sm">by Fludy</p>
      </footer>
      
      {selectedImage && (
        <ImageModal
          imageUrl={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
      
      {isLoginModalOpen && (
        <AdminLoginModal
          onClose={() => setLoginModalOpen(false)}
          onLogin={handleLogin}
        />
      )}

      <div className="fixed bottom-4 right-4 text-xs text-gray-600 font-mono bg-black/50 px-2 py-1 rounded z-10">
        {APP_VERSION}
      </div>
    </div>
  );
}