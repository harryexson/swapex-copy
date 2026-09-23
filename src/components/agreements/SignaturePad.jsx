import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, RotateCcw } from "lucide-react";

export default function SignaturePad({ onSave, existingSignature }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [signature, setSignature] = useState(existingSignature || null);

  useEffect(() => {
    if (existingSignature && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = existingSignature;
      setHasDrawn(true);
    }
  }, [existingSignature]);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(
      e.clientX ? e.clientX - rect.left : e.touches[0].clientX - rect.left,
      e.clientY ? e.clientY - rect.top : e.touches[0].clientY - rect.top
    );
    
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    ctx.lineTo(
      e.clientX ? e.clientX - rect.left : e.touches[0].clientX - rect.left,
      e.clientY ? e.clientY - rect.top : e.touches[0].clientY - rect.top
    );
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.closePath();
      setIsDrawing(false);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setSignature(null);
    onSave('');
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    const signatureDataUrl = canvas.toDataURL('image/png');
    setSignature(signatureDataUrl);
    onSave(signatureDataUrl);
  };

  return (
    <div className="space-y-3">
      <Card className="border-2 border-dashed border-slate-300 hover:border-amber-400 transition-colors">
        <div className="p-4">
          <canvas
            ref={canvasRef}
            width={600}
            height={200}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full h-48 bg-white rounded cursor-crosshair touch-none"
            style={{ touchAction: 'none' }}
          />
          <p className="text-xs text-slate-500 mt-2 text-center">
            Sign above using your mouse or touchscreen
          </p>
        </div>
      </Card>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={clearCanvas}
          disabled={!hasDrawn}
          className="flex-1"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Clear
        </Button>
        <Button
          type="button"
          onClick={saveSignature}
          disabled={!hasDrawn}
          className="flex-1 bg-emerald-500 hover:bg-emerald-600"
        >
          <Check className="w-4 h-4 mr-2" />
          Save Signature
        </Button>
      </div>

      {signature && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-emerald-700">
            <Check className="w-4 h-4" />
            <span>Signature saved successfully</span>
          </div>
        </div>
      )}
    </div>
  );
}