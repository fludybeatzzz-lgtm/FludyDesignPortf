export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

/**
 * Compresses an image file before uploading.
 * @param file The image file to compress.
 * @param maxWidth The maximum width/height of the image.
 * @param quality The quality of the output JPEG (0 to 1).
 * @returns A promise that resolves with the compressed image as a data URL.
 */
export function compressImage(file: File, maxWidth: number = 1280, quality: number = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        // Calculate the new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxWidth) {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }
        
        // Draw the image onto the canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Get the data URL with compression (JPEG is best for photos)
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = (error) => reject(new Error('Image loading failed.'));
    };
    reader.onerror = (error) => reject(new Error('File reading failed.'));
  });
}