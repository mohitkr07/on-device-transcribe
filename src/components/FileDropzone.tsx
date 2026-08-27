import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';

interface FileDropzoneProps {
  accept: string;
  disabled?: boolean;
  fileName?: string | null;
  onFile: (file: File) => void;
}

export function FileDropzone({ accept, disabled, fileName, onFile }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  };

  return (
    <div
      className={['dropzone', isDragActive && 'dropzone--active', disabled && 'dropzone--disabled'].filter(Boolean).join(' ')}
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setIsDragActive(true);
      }}
      onDragLeave={() => setIsDragActive(false)}
      onDrop={handleDrop}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        style={{ display: 'none' }}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
      <p className="dropzone__title">{fileName ?? 'Drop an audio or video file here, or click to browse'}</p>
      <p className="dropzone__hint">Processed entirely on this device — nothing is uploaded.</p>
    </div>
  );
}
