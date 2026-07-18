import { useRef, useState } from 'react';

interface PhotoCaptureProps {
  label: string;
  onSelect: (file: File) => void;
  previewUrl?: string | null;
}

export function PhotoCapture({ label, onSelect, previewUrl }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalPreview(URL.createObjectURL(file));
    onSelect(file);
  };

  const shown = localPreview ?? previewUrl;

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-brand-800">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleChange}
      />
      {shown ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="block w-full overflow-hidden rounded-xl border border-brand-200"
        >
          <img src={shown} alt="Pré-visualização" className="h-48 w-full object-cover" />
          <span className="block bg-brand-50 py-2 text-center text-sm font-medium text-brand-600">
            Trocar foto
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-32 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 text-brand-400"
        >
          <span className="text-2xl">📷</span>
          <span className="text-sm">Tirar foto ou escolher da galeria</span>
        </button>
      )}
    </div>
  );
}
