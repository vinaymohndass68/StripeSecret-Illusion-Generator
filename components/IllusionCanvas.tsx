
import React, { useEffect, useRef, useCallback } from 'react';
import { IllusionSettings, StripePattern } from '../types';

interface IllusionCanvasProps {
  settings: IllusionSettings;
  onDownloadReady: (blob: Blob | null) => void;
}

const IllusionCanvas: React.FC<IllusionCanvasProps> = ({ settings, onDownloadReady }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    if (!words[0]) return [];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + " " + word).width;
      if (width < maxWidth) {
        currentLine += " " + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  };

  const drawPattern = (
    ctx: CanvasRenderingContext2D,
    pattern: StripePattern,
    width: number,
    height: number,
    stripeSize: number,
    shift: number,
    topBound: number
  ) => {
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = stripeSize;

    if (pattern === 'horizontal') {
      for (let y = topBound - stripeSize * 2; y < height + stripeSize * 2; y += stripeSize * 2) {
        ctx.fillRect(0, y + shift, width, stripeSize);
      }
    } else if (pattern === 'vertical') {
      for (let x = -stripeSize * 2; x < width + stripeSize * 2; x += stripeSize * 2) {
        ctx.fillRect(x + shift, topBound, stripeSize, height - topBound);
      }
    } else if (pattern === 'slant-left' || pattern === 'slant-right') {
      const spacing = stripeSize * 2.8;
      
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, topBound, width, height - topBound);
      ctx.clip();
      
      const maxDim = Math.max(width, height) * 2;
      for (let i = -maxDim; i < maxDim; i += spacing) {
        ctx.beginPath();
        if (pattern === 'slant-right') {
          ctx.moveTo(i + shift, topBound);
          ctx.lineTo(i + shift + (height - topBound), height);
        } else {
          ctx.moveTo(i + shift, topBound);
          ctx.lineTo(i + shift - (height - topBound), height);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else if (pattern === 'zigzag') {
      const spacing = stripeSize * 2.5;
      const zigWidth = 40;
      
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, topBound, width, height - topBound);
      ctx.clip();

      for (let y = topBound - spacing; y < height + spacing; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(-zigWidth, y + shift);
        for (let x = 0; x < width + zigWidth; x += zigWidth) {
          const xPos = x;
          const yPos = y + shift + (x % (zigWidth * 2) === 0 ? zigWidth / 2 : -zigWidth / 2);
          ctx.lineTo(xPos, yPos);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  const draw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 800;
    const height = 1000;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw Background (White)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Header Text
    if (settings.headerText) {
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 48px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(settings.headerText, width / 2, 80);
      
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 110);
      ctx.lineTo(width, 110);
      ctx.stroke();
    }

    const stripeAreaTop = 110;
    const stripeAreaHeight = height - stripeAreaTop;
    const padding = 60;
    const maxMaskWidth = width - padding * 2;
    const maxMaskHeight = stripeAreaHeight - padding * 2;

    // 3. Create Mask Canvas (The hidden content)
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = width;
    maskCanvas.height = height;
    const mctx = maskCanvas.getContext('2d');
    
    if (mctx) {
      if (settings.mode === 'image' && settings.image) {
        const img = new Image();
        img.src = settings.image;
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });

        if (img.complete && img.naturalWidth > 0) {
          const baseRatio = Math.min(maxMaskWidth / img.width, maxMaskHeight / img.height);
          const ratio = baseRatio * settings.imageScale;
          const drawW = img.width * ratio;
          const drawH = img.height * ratio;
          const drawX = (width - drawW) / 2;
          const drawY = stripeAreaTop + (stripeAreaHeight - drawH) / 2 + settings.verticalOffset;

          if (settings.is3D) {
            const depth = Math.floor(Math.min(drawW, drawH) * 0.05);
            for (let i = depth; i > 0; i--) {
              mctx.drawImage(img, drawX + i, drawY + i, drawW, drawH);
            }
          }
          mctx.drawImage(img, drawX, drawY, drawW, drawH);
          
          if (!settings.retainColor) {
            // Convert to grayscale/alpha mask
            const imageData = mctx.getImageData(0, 0, width, height);
            const data = imageData.data;
            for (let i = 0; i < data.length; i += 4) {
              const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
              data[i] = 0;
              data[i + 1] = 0;
              data[i + 2] = 0;
              data[i + 3] = avg < 128 ? 255 : 0;
            }
            mctx.putImageData(imageData, 0, 0);
          }
        }
      } else {
        // Text mode
        mctx.fillStyle = settings.retainColor ? '#4F46E5' : '#000000'; // Indigo if colored, black otherwise
        mctx.font = `900 ${settings.fontSize}px Inter, sans-serif`;
        mctx.textAlign = 'center';
        mctx.textBaseline = 'middle';

        const lines = wrapText(mctx, settings.text, maxMaskWidth);
        if (lines.length > 0) {
          const lineHeight = settings.fontSize * 1.1;
          const totalTextHeight = lines.length * lineHeight;
          const startY = stripeAreaTop + (stripeAreaHeight - totalTextHeight) / 2 + (lineHeight / 2) + settings.verticalOffset;

          lines.forEach((line, index) => {
            if (settings.is3D) {
              const depth = Math.floor(settings.fontSize * 0.08);
              for (let i = depth; i > 0; i--) {
                mctx.fillText(line, width / 2 + i, startY + index * lineHeight + i);
              }
            }
            mctx.fillText(line, width / 2, startY + index * lineHeight);
          });
        }
      }
    }

    // 4. Draw Base Pattern (The "still" stripes)
    drawPattern(ctx, settings.pattern, width, height, settings.stripeHeight, 0, stripeAreaTop);

    // 5. Apply Method Logic
    if (settings.method === 'shift') {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = width;
      tempCanvas.height = height;
      const tctx = tempCanvas.getContext('2d');
      if (tctx) {
        // Draw the shifted stripes pattern on temp canvas
        drawPattern(tctx, settings.pattern, width, height, settings.stripeHeight, settings.shiftAmount, stripeAreaTop);
        
        // Clip shifted stripes to the mask area
        tctx.globalCompositeOperation = 'destination-in';
        tctx.drawImage(maskCanvas, 0, 0);

        if (settings.retainColor) {
           // For colored retention in shift mode, we replace the black shifted stripes with colored ones
           tctx.globalCompositeOperation = 'source-in';
           tctx.drawImage(maskCanvas, 0, 0);
        }

        ctx.save();
        // Clear mask area with white on the main canvas first so the shifted content pops
        const clearCanvas = document.createElement('canvas');
        clearCanvas.width = width;
        clearCanvas.height = height;
        const cctx = clearCanvas.getContext('2d');
        if (cctx) {
          cctx.fillStyle = '#FFFFFF';
          cctx.fillRect(0, 0, width, height);
          cctx.globalCompositeOperation = 'destination-in';
          cctx.drawImage(maskCanvas, 0, 0);
          ctx.drawImage(clearCanvas, 0, 0);
        }
        
        // Finally draw the shifted content
        ctx.drawImage(tempCanvas, 0, 0);
        ctx.restore();
      }
    } else {
      // SHADE method
      const intensity = settings.shiftAmount / 10;
      const alpha = Math.min(0.8, Math.abs(intensity) * 0.4); 
      
      ctx.save();
      const shadingLayer = document.createElement('canvas');
      shadingLayer.width = width;
      shadingLayer.height = height;
      const sctx = shadingLayer.getContext('2d');
      if (sctx) {
        if (settings.retainColor) {
          sctx.drawImage(maskCanvas, 0, 0);
          sctx.globalCompositeOperation = 'destination-in';
          sctx.fillStyle = '#000000';
          sctx.globalAlpha = 1;
          sctx.fillRect(0, 0, width, height); // This just ensures we only have the mask shape
          // Actually if we want color shading, we draw the original colors with partial alpha
          sctx.clearRect(0,0,width,height);
          sctx.globalAlpha = alpha;
          sctx.drawImage(maskCanvas, 0, 0);
        } else {
          sctx.fillStyle = settings.shiftAmount >= 0 ? '#000000' : '#FFFFFF';
          sctx.fillRect(0, 0, width, height);
          sctx.globalCompositeOperation = 'destination-in';
          sctx.drawImage(maskCanvas, 0, 0);
          ctx.globalAlpha = alpha;
        }
        ctx.drawImage(shadingLayer, 0, 0);
      }
      ctx.restore();
    }

    // 6. Overlay Debug Mask
    if (settings.showMask) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = '#FF0000';
      ctx.drawImage(maskCanvas, 0, 0);
      ctx.restore();
    }

    canvas.toBlob((blob) => {
      onDownloadReady(blob);
    }, 'image/png');

  }, [settings, onDownloadReady]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="flex flex-col items-center bg-white p-4 rounded-xl shadow-2xl overflow-hidden">
      <div className="w-full max-w-[500px] aspect-[4/5] border border-gray-200 overflow-hidden relative group">
        <canvas 
          ref={canvasRef} 
          className="w-full h-full object-contain cursor-zoom-in"
          title="Hidden Illusion Preview"
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-white font-bold bg-black bg-opacity-50 px-4 py-2 rounded-full text-center">
              {settings.method === 'shift' 
                ? 'Shake screen or tilt to reveal!' 
                : settings.shiftAmount >= 0 
                  ? 'Scroll to see the dark outline!' 
                  : 'Scroll to see the light outline!'}
            </span>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-gray-400 italic text-center px-4">
        Tip: {settings.method === 'shift' ? 'The secret is usually visible when you shake your phone or scroll quickly.' : 'The shading method is subtle; try scrolling or viewing from a very low angle.'}
      </p>
    </div>
  );
};

export default IllusionCanvas;
