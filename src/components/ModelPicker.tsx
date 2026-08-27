import type { ChangeEvent } from 'react';
import { MODELS, type ModelKey } from '../lib/constants';

interface ModelPickerProps {
  value: ModelKey;
  onChange: (key: ModelKey) => void;
  disabled?: boolean;
}

export function ModelPicker({ value, onChange, disabled }: ModelPickerProps) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as ModelKey);
  };

  return (
    <label className="model-picker">
      <span>Model</span>
      <select value={value} onChange={handleChange} disabled={disabled}>
        {(Object.entries(MODELS) as [ModelKey, (typeof MODELS)[ModelKey]][]).map(([key, model]) => (
          <option key={key} value={key}>
            {model.label} (~{model.approxSizeMB}MB)
          </option>
        ))}
      </select>
    </label>
  );
}
