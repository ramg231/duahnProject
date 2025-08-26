


import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../helpers/cloudinary.js';

// Configuración del storage optimizada
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'productos_duahnstore',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'heic', 'heif'],
    transformation: [
      {
        width: 800,
        height: 800,
        crop: 'limit',   // Limita el tamaño SIN recortar
        quality: 'auto'  // Optimiza calidad
      }
    ],
    format: 'webp',      // Fuerza conversión a webp
  },
});

const upload = multer({ storage });
export default upload;