import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Wand2, Upload, Loader2, Download, Eraser, Undo2, Redo2, AlertCircle } from 'lucide-react';

export default function ImageStudio({ t, appLang }: { t: (key: string) => string; appLang: string }) {
  const [prompt, setPrompt] = useState('');
  const [imageHistory, setImageHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentImage = historyIndex >= 0 ? imageHistory[historyIndex] : null;
  const isRtl = appLang === 'ar' || appLang === 'ur';

  const pushToHistory = (newImage: string) => {
    const newHistory = imageHistory.slice(0, historyIndex + 1);
    newHistory.push(newImage);
    setImageHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < imageHistory.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError('');

    try {
      if (mode === 'generate' || !currentImage) {
        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, aspectRatio })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Generation failed');
        pushToHistory(data.image);
      } else {
        const response = await fetch('/api/edit-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, imageBase64: currentImage })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Editing failed');
        pushToHistory(data.image);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        pushToHistory(base64);
        setMode('edit');
        setError('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownload = () => {
    if (!currentImage) return;
    const a = document.createElement('a');
    a.href = currentImage;
    a.download = `generated-image-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const clearImage = () => {
    setImageHistory([]);
    setHistoryIndex(-1);
    setMode('generate');
    setError('');
  };

  return (
    <div
      className="bg-white rounded-2xl border border-neutral-200 overflow-hidden w-full"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6 pb-5 border-b border-neutral-100">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <ImageIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">{t('Image Studio')}</h2>
            <p className="text-xs text-neutral-500 mt-0.5">{t('Create or edit images with AI')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 rounded-xl">
            <button
              onClick={() => setMode('generate')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'generate'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Wand2 className="w-4 h-4 shrink-0" />
              <span>{t('Create New')}</span>
            </button>
            <button
              onClick={() => {
                setMode('edit');
                if (!currentImage) fileInputRef.current?.click();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'edit'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>{t('Edit Existing')}</span>
            </button>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
          </div>

          {imageHistory.length > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="p-2 text-neutral-600 hover:bg-neutral-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title={t('Undo')}
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleRedo}
                disabled={historyIndex >= imageHistory.length - 1}
                className="p-2 text-neutral-600 hover:bg-neutral-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title={t('Redo')}
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {mode === 'generate' && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              {t('Aspect Ratio')}
            </label>
            <div className="flex flex-wrap gap-2" dir="ltr">
              {['1:1', '16:9', '9:16', '3:4', '4:3'].map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium font-mono-tabular transition-colors border cursor-pointer whitespace-nowrap ${
                    aspectRatio === ratio
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'edit' && !currentImage && (
          <div className="mb-6 p-8 border-2 border-dashed border-neutral-200 rounded-xl bg-neutral-50/70 text-center">
            <Upload className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
            <p className="text-sm text-neutral-600 mb-4">{t('Upload an image to start editing')}</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {t('Choose Image')}
            </button>
          </div>
        )}

        {mode === 'edit' && currentImage && (
          <div className="mb-6 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50 relative flex justify-center p-2 group">
            <img
              src={currentImage}
              alt="Reference"
              referrerPolicy="no-referrer"
              className="max-h-72 object-contain rounded-lg"
            />
            <div className="absolute top-3 end-3 flex items-center gap-1.5">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-white/95 backdrop-blur text-neutral-700 p-2 rounded-lg hover:bg-white shadow-sm border border-neutral-200 transition-all cursor-pointer"
                title={t('Upload')}
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                onClick={clearImage}
                className="bg-white/95 backdrop-blur text-red-600 p-2 rounded-lg hover:bg-white shadow-sm border border-neutral-200 transition-all cursor-pointer"
                title={t('Clear Image')}
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <textarea
            className="w-full p-4 border border-neutral-200 rounded-xl bg-neutral-50 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
            placeholder={
              mode === 'generate'
                ? t('Describe the image you want to create...')
                : t('Describe how you want to edit this image...')
            }
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating || (mode === 'edit' && !currentImage)}
            className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
            <span>
              {isGenerating
                ? mode === 'generate'
                  ? t('Generating...')
                  : t('Editing...')
                : mode === 'generate'
                ? t('Generate Image')
                : t('Edit Image')}
            </span>
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3.5 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError('')}
              className="text-neutral-400 hover:text-neutral-600 p-1 cursor-pointer"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {currentImage && mode === 'generate' && !isGenerating && (
          <div className="mt-8 pt-6 border-t border-neutral-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-neutral-700">{t('Generated Image')}</h3>
              <button
                onClick={handleDownload}
                className="text-blue-600 hover:text-blue-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('Download')}</span>
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50 flex justify-center p-2 relative group">
              <img
                src={currentImage}
                alt="Generated"
                referrerPolicy="no-referrer"
                className="max-w-full h-auto rounded-lg"
              />
              <button
                onClick={clearImage}
                className="absolute top-4 end-4 bg-white/95 backdrop-blur text-red-600 p-2 rounded-lg hover:bg-white shadow-sm border border-neutral-200 transition-all cursor-pointer"
                title={t('Clear Image')}
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
