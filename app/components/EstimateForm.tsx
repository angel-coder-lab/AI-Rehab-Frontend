'use client';

import { useState } from 'react';

interface EstimateFormProps {
  onSubmit: (textInput: string, squareFootage: number | null) => void;
  loading: boolean;
}

export default function EstimateForm({ onSubmit, loading }: EstimateFormProps) {
  const [textInput, setTextInput] = useState('');
  const [squareFootage, setSquareFootage] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      onSubmit(textInput, squareFootage);
    }
  };

  const exampleTexts = [
    "Kitchen cabinets outdated, needs new flooring",
    "Bathroom fixtures damaged, mold in basement",
    "Roof needs replacement, windows are old",
    "HVAC system outdated, electrical panel needs update"
  ];

  const handleExampleClick = (example: string) => {
    setTextInput(example);
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
        Property Assessment
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="textInput" className="block text-sm font-medium text-secondary-700 mb-2">
            Describe the property condition
          </label>
          <textarea
            id="textInput"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter details about rooms, features, and their condition. For example: 'Kitchen cabinets outdated, bathroom needs new flooring, roof damaged'"
            className="input-field h-32 resize-none"
            required
          />
          <p className="text-xs text-secondary-500 mt-1">
            Be specific about rooms (kitchen, bathroom, living room, etc.) and conditions (outdated, damaged, good)
          </p>
        </div>

        <div>
          <label htmlFor="squareFootage" className="block text-sm font-medium text-secondary-700 mb-2">
            Square Footage (Optional)
          </label>
          <input
            type="number"
            id="squareFootage"
            value={squareFootage || ''}
            onChange={(e) => setSquareFootage(e.target.value ? parseInt(e.target.value) : null)}
            placeholder="e.g., 1500"
            className="input-field"
            min="1"
          />
          <p className="text-xs text-secondary-500 mt-1">
            Helps calculate more accurate costs for flooring, painting, and other area-based work
          </p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-secondary-700 mb-2">
            Example descriptions:
          </h3>
          <div className="space-y-2">
            {exampleTexts.map((example, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleExampleClick(example)}
                className="block w-full text-left text-xs text-primary-600 hover:text-primary-700 hover:underline p-2 rounded border border-secondary-200 hover:border-primary-300 transition-colors"
              >
                "{example}"
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !textInput.trim()}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Calculating...' : 'Get Estimate'}
        </button>
      </form>
    </div>
  );
}
