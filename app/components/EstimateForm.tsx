'use client';

import { useState } from 'react';

interface EstimateFormProps {
  onSubmit: (textInput: string, squareFootage: number | null) => void;
  loading: boolean;
}

export default function EstimateForm({ onSubmit, loading }: EstimateFormProps) {
  const [textInput, setTextInput] = useState('');
  const [squareFootage, setSquareFootage] = useState<number | null>(null);
  const [scenarios, setScenarios] = useState({ mold: false, fire_smoke: false, drainage: false, electrical_upgrade: false, finish_tier: 'standard' });
  const [laborIndex, setLaborIndex] = useState<number>(1.0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      // Pass-through to parent; advanced endpoint is called upstream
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

        {/* Scenarios & Labor */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Labor Index</label>
            <input type="number" step="0.01" min="0.5" max="1.5" value={laborIndex}
              onChange={(e)=>setLaborIndex(parseFloat(e.target.value)||1)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Finish Tier</label>
            <select className="input-field" value={scenarios.finish_tier}
              onChange={(e)=>setScenarios(prev=>({...prev, finish_tier: e.target.value as 'basic'|'standard'|'premium'}))}>
              <option value="basic">Basic</option>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {([
            ['mold','Mold'],
            ['fire_smoke','Fire/Smoke'],
            ['drainage','Drainage'],
            ['electrical_upgrade','Electrical Upgrade']
          ] as const).map(([key,label])=> (
            <label key={key} className="flex items-center space-x-2 text-sm">
              <input type="checkbox" checked={(scenarios as any)[key]}
                onChange={(e)=>setScenarios(prev=>({...prev, [key]: e.target.checked}))} />
              <span>{label}</span>
            </label>
          ))}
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
