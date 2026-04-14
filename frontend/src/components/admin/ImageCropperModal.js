import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { motion } from 'framer-motion';
import { FiX, FiCheck } from 'react-icons/fi';

const TO_RADIANS = Math.PI / 180;

async function getCroppedImg(image, crop) {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d');

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas is empty'));
        return;
      }
      resolve(blob);
    }, 'image/jpeg', 0.9);
  });
}

function centerAspectCrop(mediaWidth, mediaHeight, aspect) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

const ImageCropperModal = ({ imageFile, aspectRatio, onCrop, onCancel }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const [isCropping, setIsCropping] = useState(false);
  const [cropType, setCropType] = useState('free'); // 'free', 'square', 'circle'
  
  const imgRef = useRef(null);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImageSrc(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    if (aspectRatio) {
      setCropType('square');
      setCrop(centerAspectCrop(width, height, aspectRatio));
    } else {
      setCropType('free');
      // Set a default center crop that isn't locked in aspect
      setCrop({
        unit: '%',
        width: 80,
        height: 80,
        x: 10,
        y: 10
      });
    }
  };

  const handleCrop = async () => {
    if (!completedCrop || !imgRef.current) return onCancel();
    try {
      setIsCropping(true);
      const croppedBlob = await getCroppedImg(imgRef.current, completedCrop);
      const croppedFile = new File([croppedBlob], imageFile.name || 'cropped-image.jpg', {
        type: 'image/jpeg',
      });
      onCrop(croppedFile);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCropping(false);
    }
  };

  if (!imageSrc) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onCancel}
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white z-10">
          <h3 className="font-display font-bold text-gray-900 text-lg">Crop Image</h3>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <FiX size={20} className="text-gray-500" />
          </button>
        </div>
        
        <div className="relative w-full h-[60vh] min-h-[400px] bg-gray-50 flex overflow-auto p-4 shrink-0">
          <div className="m-auto flex justify-center">
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={cropType === 'free' ? undefined : 1}
              circularCrop={cropType === 'circle'}
              className="max-w-full"
            >
              <img 
                ref={imgRef} 
                src={imageSrc} 
                onLoad={onImageLoad} 
                alt="Crop area" 
                className="max-w-full object-contain block mx-auto"
              />
            </ReactCrop>
          </div>
        </div>

        <div className="p-5 bg-white border-t border-gray-100 flex-shrink-0 space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <span className="text-xs font-medium text-gray-500 whitespace-nowrap mr-2">Crop Style:</span>
            <button
              onClick={() => setCropType('free')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                cropType === 'free'
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-100 hover:bg-gray-100'
              }`}
            >
              ✂️ Free Size
            </button>
            <button
              onClick={() => {
                setCropType('square');
                if (imgRef.current) setCrop(centerAspectCrop(imgRef.current.width, imgRef.current.height, 1));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                cropType === 'square'
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-100 hover:bg-gray-100'
              }`}
            >
              🔲 Square Box
            </button>
            <button
              onClick={() => {
                setCropType('circle');
                if (imgRef.current) setCrop(centerAspectCrop(imgRef.current.width, imgRef.current.height, 1));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                cropType === 'circle'
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-100 hover:bg-gray-100'
              }`}
            >
              ⭕ Round Shape
            </button>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-50 mt-2">
            <button onClick={onCancel} className="btn-outline text-sm px-6">
              Cancel
            </button>
            <button 
              onClick={handleCrop} 
              disabled={isCropping || (!completedCrop?.width || !completedCrop?.height)}
              className="btn-primary flex items-center gap-2 text-sm px-6"
            >
              {isCropping ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Cropping...
                </>
              ) : (
                <>
                  <FiCheck size={16} /> Crop & Save
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ImageCropperModal;
