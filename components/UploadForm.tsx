import React, { useState } from 'react';
import { compressImage } from '../utils';

interface UploadFormProps {
  onAddItem: (imageDataUrl: string) => void;
}

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const UploadForm: React.FC<UploadFormProps> = ({ onAddItem }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Prevent uploading very large files before compression
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(`Файл слишком большой. Пожалуйста, выберите изображение размером до ${MAX_FILE_SIZE_MB} МБ.`);
        event.target.value = ''; // Reset input to allow re-selection
        return;
      }

      setIsProcessing(true);
      setError(null);
      try {
        // Compress the image before creating the data URL
        const compressedImageDataUrl = await compressImage(file);
        onAddItem(compressedImageDataUrl);
      } catch (err) {
        console.error("Image processing failed:", err);
        const message = err instanceof Error ? err.message : "An unknown error occurred.";
        setError(`Не удалось обработать изображение: ${message}. Пожалуйста, попробуйте другой файл.`);
      } finally {
        setIsProcessing(false);
        // Reset input to allow selecting the same file again after an error
        event.target.value = '';
      }
    }
  };

  return (
    <div className="mb-12 p-6 bg-gray-900/50 border border-gray-700 rounded-xl">
      <h2 className="text-2xl font-semibold mb-4 text-center">Загрузить новую работу</h2>
      <div className="flex flex-col items-center">
        <label className={`bg-purple-600 text-white font-semibold py-3 px-8 rounded-lg shadow-lg shadow-purple-600/30 hover:bg-purple-700 transition-all duration-300 cursor-pointer ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {isProcessing ? 'Обработка...' : 'Выбрать изображение'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
            disabled={isProcessing}
          />
        </label>
        {error && <p className="text-red-400 mt-4 text-center text-sm">{error}</p>}
      </div>
    </div>
  );
};