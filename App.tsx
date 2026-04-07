
import React, { useState, useCallback, useRef } from 'react';
import { IllusionSettings, StripePattern, IllusionMethod } from './types';
import IllusionCanvas from './components/IllusionCanvas';
import { 
  EyeIcon, 
  ArrowDownTrayIcon, 
  SparklesIcon, 
  InformationCircleIcon,
  AdjustmentsHorizontalIcon,
  EyeSlashIcon,
  PhotoIcon,
  ChatBubbleBottomCenterTextIcon,
  XMarkIcon,
  Bars3Icon,
  Bars3BottomLeftIcon,
  ArrowsRightLeftIcon,
  QueueListIcon,
  ArrowsUpDownIcon,
  SunIcon,
  CubeIcon,
  SwatchIcon
} from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [settings, setSettings] = useState<IllusionSettings>({
    text: 'MAGIC',
    headerText: 'Look closely...',
    image: null,
    mode: 'text',
    method: 'shift',
    pattern: 'horizontal',
    stripeHeight: 4,
    shiftAmount: 2,
    verticalOffset: 0,
    fontSize: 220,
    imageScale: 1.0,
    is3D: false,
    retainColor: false,
    showMask: false
  });

  const [downloadBlob, setDownloadBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    if (!downloadBlob) return;
    const url = URL.createObjectURL(downloadBlob);
    const a = document.createElement('a');
    a.href = url;
    const namePart = settings.mode === 'text' ? settings.text.substring(0, 10) : 'image';
    a.download = `illusion-${namePart}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateSetting = (key: keyof IllusionSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      updateSetting('image', base64);
      updateSetting('mode', 'image');
    };
    reader.readAsDataURL(file);
  };

  const patterns: { id: StripePattern; label: string; icon: any }[] = [
    { id: 'horizontal', label: 'Horizontal', icon: Bars3Icon },
    { id: 'vertical', label: 'Vertical', icon: QueueListIcon },
    { id: 'slant-left', label: 'Slant Left', icon: Bars3BottomLeftIcon },
    { id: 'slant-right', label: 'Slant Right', icon: Bars3BottomLeftIcon }, 
    { id: 'zigzag', label: 'Zig-Zag', icon: ArrowsRightLeftIcon },
  ];

  const methods: { id: IllusionMethod; label: string; icon: any; description: string }[] = [
    { id: 'shift', label: 'Shift (Classic)', icon: ArrowsUpDownIcon, description: 'Adjusts line position' },
    { id: 'shade', label: 'Shade (Subtle)', icon: SunIcon, description: 'Adjusts gap brightness' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <SparklesIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">StripeSecret</h1>
        </div>
        <div className="hidden md:flex items-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1">
            <InformationCircleIcon className="w-4 h-4" />
            Anamorphic Illusionist
          </span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Panel */}
        <section className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-6">
              <AdjustmentsHorizontalIcon className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-lg">Customization</h2>
            </div>

            <div className="space-y-5">
              {/* Illusion Method Toggle */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700">Illusion Method</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => updateSetting('method', m.id)}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all ${
                        settings.method === m.id 
                        ? 'bg-white shadow-sm text-indigo-600 border border-slate-200' 
                        : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <m.icon className="w-4 h-4 mb-0.5" />
                      <span className="text-[11px] font-bold">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Header Text */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700">Display Header</label>
                <input 
                  type="text" 
                  value={settings.headerText}
                  onChange={(e) => updateSetting('headerText', e.target.value)}
                  placeholder="e.g., Look closely..."
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>

              {/* Mode Selector */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => updateSetting('mode', 'text')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${settings.mode === 'text' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <ChatBubbleBottomCenterTextIcon className="w-4 h-4" />
                  Text
                </button>
                <button 
                  onClick={() => updateSetting('mode', 'image')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${settings.mode === 'image' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <PhotoIcon className="w-4 h-4" />
                  Image
                </button>
              </div>

              {/* Stripe Pattern Selector */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700">Stripe Pattern</label>
                <div className="grid grid-cols-5 gap-2">
                  {patterns.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => updateSetting('pattern', p.id)}
                      title={p.label}
                      className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                        settings.pattern === p.id 
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-600' 
                          : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      <p.icon className={`w-5 h-5 ${p.id === 'slant-right' ? 'rotate-90' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Secret Content */}
              {settings.mode === 'text' ? (
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-700">Secret Text</label>
                  <textarea 
                    rows={2}
                    maxLength={100}
                    value={settings.text}
                    onChange={(e) => updateSetting('text', e.target.value)}
                    placeholder="Enter hidden message..."
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all resize-none"
                  />
                  <div className="flex justify-between mt-2">
                    <label className="text-sm font-semibold text-slate-700">Text Scale</label>
                    <span className="text-xs font-mono text-slate-400">{settings.fontSize}px</span>
                  </div>
                  <input 
                    type="range" 
                    min="20" 
                    max="500" 
                    value={settings.fontSize}
                    onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold mb-2 text-slate-700">Secret Image</label>
                  {settings.image ? (
                    <div className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square max-h-48 bg-slate-50 mx-auto">
                      <img src={settings.image} className="w-full h-full object-contain p-2" alt="Uploaded" />
                      <button 
                        onClick={() => updateSetting('image', null)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-24 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all text-slate-400"
                    >
                      <PhotoIcon className="w-6 h-6" />
                      <span className="text-xs font-medium">Upload silhouette</span>
                    </button>
                  )}
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageUpload} 
                  />
                  
                  {settings.image && (
                    <div className="pt-2">
                      <div className="flex justify-between mb-2">
                        <label className="text-sm font-semibold text-slate-700">Image Scale</label>
                        <span className="text-xs font-mono text-slate-400">{Math.round(settings.imageScale * 100)}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="2.0" 
                        step="0.05"
                        value={settings.imageScale}
                        onChange={(e) => updateSetting('imageScale', parseFloat(e.target.value))}
                        className="w-full accent-indigo-600"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Toggles Group */}
              <div className="grid grid-cols-2 gap-3">
                {/* 3D Effect Toggle */}
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <CubeIcon className="w-5 h-5 text-indigo-600" />
                    <span className="text-xs font-semibold text-slate-700">3D Depth</span>
                  </div>
                  <button 
                    onClick={() => updateSetting('is3D', !settings.is3D)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${settings.is3D ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${settings.is3D ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                </div>

                {/* Color Retention Toggle */}
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <SwatchIcon className="w-5 h-5 text-indigo-600" />
                    <span className="text-xs font-semibold text-slate-700">Color</span>
                  </div>
                  <button 
                    onClick={() => updateSetting('retainColor', !settings.retainColor)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${settings.retainColor ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${settings.retainColor ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>

              {/* Stripe Thickness */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">Stripe Width</label>
                  <span className="text-xs font-mono text-slate-400">{settings.stripeHeight}px</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="12" 
                  step="1"
                  value={settings.stripeHeight}
                  onChange={(e) => updateSetting('stripeHeight', parseInt(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {/* Vertical Position */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">Vertical Position</label>
                  <span className="text-xs font-mono text-slate-400">{settings.verticalOffset}px</span>
                </div>
                <input 
                  type="range" 
                  min="-400" 
                  max="400" 
                  step="5"
                  value={settings.verticalOffset}
                  onChange={(e) => updateSetting('verticalOffset', parseInt(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {/* Intensity / Shift Intensity */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">
                    {settings.method === 'shift' ? 'Illusion Offset' : 'Shading Intensity'}
                  </label>
                  <span className="text-xs font-mono text-slate-400">
                    {settings.shiftAmount}{settings.method === 'shift' ? 'px' : ''}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="-10" 
                  max="10" 
                  step="0.5"
                  value={settings.shiftAmount}
                  onChange={(e) => updateSetting('shiftAmount', parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>{settings.method === 'shift' ? 'Backward' : 'Lighter'}</span>
                  <span>Center</span>
                  <span>{settings.method === 'shift' ? 'Forward' : 'Darker'}</span>
                </div>
              </div>

              <hr className="border-slate-100" />

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => updateSetting('showMask', !settings.showMask)}
                  className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border transition-all font-medium ${
                    settings.showMask 
                    ? 'bg-amber-50 border-amber-200 text-amber-700' 
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {settings.showMask ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  {settings.showMask ? 'Hide Shape' : 'Show Shape'}
                </button>

                <button 
                  onClick={handleDownload}
                  disabled={!downloadBlob}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl transition-all font-bold shadow-lg shadow-indigo-100"
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                  Download PNG
                </button>
              </div>
            </div>
          </div>

          <div className="bg-indigo-900 text-indigo-100 p-6 rounded-2xl shadow-xl">
            <h3 className="font-bold flex items-center gap-2 mb-2 text-indigo-300">
              <InformationCircleIcon className="w-5 h-5" />
              Illusion Tips
            </h3>
            <ul className="text-xs space-y-2 opacity-90 leading-relaxed list-disc pl-4">
              <li><b>Retain Color:</b> Toggle this to use the original image colors instead of a monochrome silhouette.</li>
              <li><b>3D Extrusion:</b> Adds depth to the hidden shape, making it appear more solid when revealed.</li>
              <li><b>Vertical Position:</b> Move your hidden content up or down to align with the stripes perfectly.</li>
              <li><b>Shift Method:</b> Adjust the offset. Positive/Negative shifts move lines in opposite directions.</li>
            </ul>
          </div>
        </section>

        {/* Preview Panel */}
        <section className="lg:col-span-8">
          <div className="sticky top-24">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Live Preview</h2>
              <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded">Auto-updating</span>
            </div>
            <IllusionCanvas 
              settings={settings} 
              onDownloadReady={setDownloadBlob}
            />
          </div>
        </section>
      </main>
      
      {/* Mobile Sticky CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 flex gap-2 z-50 shadow-2xl">
        <button 
          onClick={handleDownload}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
          Download
        </button>
      </div>
    </div>
  );
};

export default App;
