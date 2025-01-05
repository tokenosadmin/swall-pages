import { useState, useRef, useCallback } from 'react';

const ImagePixelAnalyzer = () => {
  const [pixelData, setPixelData] = useState<any>(null);
  const [desiredWidth, setDesiredWidth] = useState<number>(400);
  const [desiredHeight, setDesiredHeight] = useState<number>(400);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [imageFormat, setImageFormat] = useState<string>('');

  const analyzeImage = useCallback((e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const format = file.type.split('/')[1].toUpperCase();
    
        // Check if format is allowed
    const allowedFormats = ['PNG', 'SVG+XML', 'SVG',  'JPEG', 'JPG'];
    //console.log(format)
    if (!allowedFormats.includes(format)) {
      alert('Please upload PNG, SVG, or JPEG files only');
      e.target.value = ''; // Reset input
      return;
    }
    console.log('File size in bytes:', file.size);
    console.log('File size in KB:', file.size / 1024);
    console.log('File size in MB:', file.size / 1024 / 1024);
    
    
    if (file.size > 2 * 1024 * 1024) { // 2MB in bytes
      alert('Please upload an image smaller than 2MB');
      e.target.value = ''; // Reset input
      return;
    }
    setImageFormat(format);

    const img = new Image();
    const reader = new FileReader();

    reader.onload = (event: any) => {
      img.onload = () => {
        setOriginalImage(img);
        if (desiredWidth > 0 && desiredHeight > 0) {
          updateCanvas(img, desiredWidth, desiredHeight);
        } else {
          updateCanvas(img, img.width, img.height);
        }
      };
      img.src = event.target.result;
    };
    
    reader.readAsDataURL(file);
  }, [desiredWidth, desiredHeight]);

  const updateCanvas = useCallback((
    img: HTMLImageElement, 
    width: number, 
    height: number
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    
    // Set canvas dimensions accounting for device pixel ratio
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    
    // Scale back down using CSS
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Scale the context to account for the device pixel ratio
    ctx.scale(dpr, dpr);
    
    // Draw image with desired dimensions
    ctx.drawImage(img, 0, 0, width, height);
    
    // Get pixel data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;

    setPixelData({
      width,
      height,
      resolution: {
        x: img.naturalWidth,
        y: img.naturalHeight,
        aspectRatio: (img.naturalWidth / img.naturalHeight).toFixed(2),
        megapixels: ((img.naturalWidth * img.naturalHeight) / 1000000).toFixed(2),
        bytes: img.naturalWidth * img.naturalHeight,
        kilobytes: (img.naturalWidth * img.naturalHeight / 1024).toFixed(2),
        megabytes: (img.naturalWidth * img.naturalHeight / (1024 * 1024)).toFixed(2)
      },
      totalPixels: (width * height),
      firstPixel: {
        r: pixels[0],
        g: pixels[1],
        b: pixels[2],
        a: pixels[3]
      },
      density: dpr,
      size: {
        bytes: desiredHeight * desiredWidth,
        kilobytes: (desiredHeight * desiredWidth / 1024).toFixed(2),
        megabytes: (desiredHeight * desiredWidth / (1024 * 1024)).toFixed(2)
      },
      size2: {
        bytes: pixels.length,
        kilobytes: (pixels.length / 1024).toFixed(2),
        megabytes: (pixels.length / (1024 * 1024)).toFixed(2)
      }
    });
  }, []);

  const handleResize = useCallback(() => {
    if (originalImage && desiredWidth && desiredHeight) {
      updateCanvas(originalImage, desiredWidth, desiredHeight);
    }
  }, [originalImage, desiredWidth, desiredHeight, updateCanvas]);

  return (
    <div className="p-4">
      <div className="mb-4">
        <input
          type="file"
          accept="image/png, image/svg+xml, image/jpeg"
          onChange={analyzeImage}
          className="mb-4 block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
      </div>

      <div className="mb-4 flex gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Desired Width (px)
          </label>
          <input
            type="number"
            value={desiredWidth || ''}
            onChange={(e) => setDesiredWidth(parseInt(e.target.value) || 0)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Desired Height (px)
          </label>
          <input
            type="number"
            value={desiredHeight || ''}
            onChange={(e) => setDesiredHeight(parseInt(e.target.value) || 0)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            onClick={handleResize}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Resize
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="max-w-full h-auto mb-4 border border-gray-200 rounded"
      />

      {pixelData && (
        <div className="space-y-2 text-sm">
          <p>Format: {imageFormat}</p>
          <p>Current dimensions: {pixelData.width} x {pixelData.height}</p>
          <p>Original resolution: {pixelData.resolution.x} x {pixelData.resolution.y}</p>
          <p>Aspect ratio: {pixelData.resolution.aspectRatio}</p>
          <p>Megapixels: {pixelData.resolution.megapixels} MP</p>
          <p>Device pixel density: {pixelData.density}x</p>
          <p>Total pixels: {pixelData.totalPixels}</p>
          {/* <p>Original size: {pixelData.resolution.bytes} B {pixelData.resolution.kilobytes} KB  {pixelData.resolution.megabytes} MB</p>
          <p>Size: {pixelData.size.bytes} B {pixelData.size.kilobytes} KB {pixelData.size.megabytes} MB</p>
          <p>Size2: {pixelData.size2.bytes} B {pixelData.size2.kilobytes} KB {pixelData.size2.megabytes} MB</p> */}
          {/* <p>First pixel (RGBA): (
            {pixelData.firstPixel.r}, 
            {pixelData.firstPixel.g}, 
            {pixelData.firstPixel.b}, 
            {pixelData.firstPixel.a})
          </p> */}
        </div>
      )}
    </div>
  );
};

export default ImagePixelAnalyzer;