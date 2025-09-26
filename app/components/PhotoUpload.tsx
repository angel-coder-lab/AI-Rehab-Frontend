'use client';

import { useState, useRef, useCallback } from 'react';
import { API_ENDPOINTS } from '../config/api';

interface PhotoUploadProps {
  onPhotosUploaded: (photos: File[]) => void;
  onEstimateFromItems: (items: ParsedItem[], squareFootage: number | null) => void;
  loading: boolean;
}

interface SpecialFlag {
  type: string;
  severity: string;
  description: string;
  room: string;
  confidence: number;
}

interface FollowUpQuestion {
  question: string;
  room: string;
  importance: string;
  reason: string;
}

interface ParsedItem {
  room: string;
  feature: string;
  condition: string;
  notes: string;
  confidence: number;
}

interface PhotoUploadState {
  photos: File[];
  parsedItems: ParsedItem[];
  specialFlags: SpecialFlag[];
  followUpQuestions: FollowUpQuestion[];
  isAnalyzing: boolean;
  analysisError: string | null;
}

export default function PhotoUpload({ onPhotosUploaded, onEstimateFromItems, loading }: PhotoUploadProps) {
  const [state, setState] = useState<PhotoUploadState>({
    photos: [],
    parsedItems: [],
    specialFlags: [],
    followUpQuestions: [],
    isAnalyzing: false,
    analysisError: null
  });
  
  const [scenarios, setScenarios] = useState({ mold: false, fire_smoke: false, drainage: false, electrical_upgrade: false, finish_tier: 'standard' });
  const [laborIndex, setLaborIndex] = useState<number>(1.0);
  
  const [squareFootage, setSquareFootage] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;
    
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff', 'image/svg+xml'];
    
    const imageFiles = Array.from(files).filter(file => 
      allowedTypes.includes(file.type.toLowerCase()) && file.size <= 10 * 1024 * 1024 // 10MB limit
    );
    
    if (imageFiles.length === 0) {
      alert('Please select valid image files (JPEG, PNG, GIF, WebP, BMP, TIFF, SVG) - max 10MB each');
      return;
    }
    
    setState(prev => ({
      ...prev,
      photos: [...prev.photos, ...imageFiles],
      analysisError: null
    }));
    
    onPhotosUploaded([...state.photos, ...imageFiles]);
  }, [state.photos, onPhotosUploaded]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  }, [handleFileSelect]);

  const removePhoto = useCallback((index: number) => {
    const newPhotos = state.photos.filter((_, i) => i !== index);
    setState(prev => ({
      ...prev,
      photos: newPhotos
    }));
    onPhotosUploaded(newPhotos);
  }, [state.photos, onPhotosUploaded]);

  const analyzePhotos = async () => {
    if (state.photos.length === 0) return;
    
    setState(prev => ({ ...prev, isAnalyzing: true, analysisError: null }));
    
    try {
      console.log('Starting photo analysis...', { 
        photoCount: state.photos.length, 
        endpoint: API_ENDPOINTS.ANALYZE_PHOTOS 
      });
      
      const formData = new FormData();
      state.photos.forEach((photo, index) => {
        console.log(`Adding photo ${index + 1}:`, { 
          name: photo.name, 
          type: photo.type, 
          size: photo.size 
        });
        formData.append('photos', photo);
      });
      
      const response = await fetch(API_ENDPOINTS.ANALYZE_PHOTOS, {
        method: 'POST',
        body: formData,
      });
      
      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error response:', errorText);
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Analysis response:', data);
      
      setState(prev => ({
        ...prev,
        parsedItems: data.items || [],
        specialFlags: data.specialFlags || [],
        followUpQuestions: data.followUpQuestions || [],
        isAnalyzing: false
      }));
    } catch (error) {
      console.error('Error analyzing photos:', error);
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        analysisError: `Failed to analyze photos: ${error.message}`
      }));
    }
  };

  const updateParsedItem = (index: number, field: keyof ParsedItem, value: string | number) => {
    setState(prev => ({
      ...prev,
      parsedItems: prev.parsedItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeParsedItem = (index: number) => {
    setState(prev => ({
      ...prev,
      parsedItems: prev.parsedItems.filter((_, i) => i !== index)
    }));
  };

  const addNewItem = () => {
    setState(prev => ({
      ...prev,
      parsedItems: [...prev.parsedItems, {
        room: '',
        feature: '',
        condition: '',
        notes: '',
        confidence: 0
      }]
    }));
  };

  const handleGetEstimate = () => {
    if (state.parsedItems.length === 0) {
      alert('Please add at least one item to get an estimate');
      return;
    }
    
    // Filter out empty items
    const validItems = state.parsedItems.filter(item => 
      item.room.trim() && item.feature.trim() && item.condition.trim()
    );
    
    if (validItems.length === 0) {
      alert('Please fill in room, feature, and condition for at least one item');
      return;
    }
    
    // Pass scenarios and labor index to the parent
    onEstimateFromItems(validItems, squareFootage);
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
        Photo Upload & Analysis
      </h2>
      
      {/* Photo Upload Area */}
      <div className="mb-6">
        <div
          ref={dropZoneRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="border-2 border-dashed border-secondary-300 rounded-lg p-8 text-center hover:border-primary-400 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="space-y-4">
            <div className="text-4xl text-secondary-400">📷</div>
            <div>
              <p className="text-lg font-medium text-secondary-700">
                Drop photos here or click to browse
              </p>
              <p className="text-sm text-secondary-500 mt-1">
                Upload photos of rooms, features, and conditions (max 10MB each)
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/bmp,image/tiff,image/svg+xml"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* Photo Preview */}
      {state.photos.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-secondary-700 mb-3">
            Uploaded Photos ({state.photos.length})
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {state.photos.map((photo, index) => (
              <div key={index} className="relative group">
                <img
                  src={URL.createObjectURL(photo)}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg border border-secondary-200"
                />
                <button
                  onClick={() => removePhoto(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                >
                  ×
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                  {photo.name}
                </div>
              </div>
            ))}
          </div>
          
          <button
            onClick={analyzePhotos}
            disabled={state.isAnalyzing || loading}
            className="mt-4 w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {state.isAnalyzing ? 'Analyzing Photos...' : 'Analyze Photos with AI'}
          </button>
        </div>
      )}

      {/* Analysis Error */}
      {state.analysisError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{state.analysisError}</p>
        </div>
      )}

      {/* Square Footage Input */}
      {state.parsedItems.length > 0 && (
        <div className="mb-6">
          <label htmlFor="squareFootage" className="block text-sm font-medium text-secondary-700 mb-2">
            Square Footage (Optional)
          </label>
          <input
            type="number"
            id="squareFootage"
            value={squareFootage || ''}
            onChange={(e) => setSquareFootage(e.target.value ? parseInt(e.target.value) : null)}
            placeholder="e.g., 1500"
            className="input-field w-full max-w-xs"
            min="1"
          />
          <p className="text-xs text-secondary-500 mt-1">
            Helps calculate more accurate costs for flooring, painting, and other area-based work
          </p>
        </div>
      )}

      {/* Parsed Items Table */}
      {state.parsedItems.length > 0 && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-secondary-700">
              Parsed Items ({state.parsedItems.length})
            </h3>
            <button
              onClick={addNewItem}
              className="btn-secondary text-sm"
            >
              + Add Item
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border border-secondary-200 rounded-lg">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-secondary-600 uppercase tracking-wider border-b border-secondary-200">
                    Room
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-secondary-600 uppercase tracking-wider border-b border-secondary-200">
                    Feature
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-secondary-600 uppercase tracking-wider border-b border-secondary-200">
                    Condition
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-secondary-600 uppercase tracking-wider border-b border-secondary-200">
                    Notes
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-secondary-600 uppercase tracking-wider border-b border-secondary-200">
                    Confidence
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-secondary-600 uppercase tracking-wider border-b border-secondary-200">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-secondary-200">
                {state.parsedItems.map((item, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.room}
                        onChange={(e) => updateParsedItem(index, 'room', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        placeholder="e.g., Kitchen"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.feature}
                        onChange={(e) => updateParsedItem(index, 'feature', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        placeholder="e.g., Cabinets"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={item.condition}
                        onChange={(e) => updateParsedItem(index, 'condition', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      >
                        <option value="">Select condition</option>
                        <option value="outdated">Outdated</option>
                        <option value="damaged">Damaged</option>
                        <option value="good">Good</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateParsedItem(index, 'notes', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        placeholder="Additional notes"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={item.confidence}
                          onChange={(e) => updateParsedItem(index, 'confidence', parseInt(e.target.value) || 0)}
                          className="w-16 text-sm border border-secondary-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        />
                        <span className="text-xs text-secondary-500">%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => removeParsedItem(index)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Get Estimate Button */}
          <div className="mt-6">
            <button
              onClick={handleGetEstimate}
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Calculating...' : 'Get Estimate from Items'}
            </button>
          </div>
        </div>
      )}

      {/* Special Flags Section */}
      {state.specialFlags.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-secondary-700 mb-4">
            Special Flags ({state.specialFlags.length})
          </h3>
          <div className="space-y-3">
            {state.specialFlags.map((flag, index) => (
              <div key={index} className="border border-red-200 rounded-lg p-4 bg-red-50">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-red-900">
                      {flag.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        flag.severity === 'high' ? 'bg-red-200 text-red-800' :
                        flag.severity === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-green-200 text-green-800'
                      }`}>
                        {flag.severity}
                      </span>
                      <span className="text-sm text-red-600">
                        {flag.room.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-red-600">
                      {flag.confidence}% confidence
                    </span>
                  </div>
                </div>
                <p className="text-sm text-red-700">
                  {flag.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Follow-up Questions Section */}
      {state.followUpQuestions.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-secondary-700 mb-4">
            Follow-up Questions ({state.followUpQuestions.length})
          </h3>
          <div className="space-y-3">
            {state.followUpQuestions.map((question, index) => (
              <div key={index} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-900 mb-1">
                      {question.question}
                    </h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-blue-600">
                        {question.room.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        question.importance === 'high' ? 'bg-red-200 text-red-800' :
                        question.importance === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-green-200 text-green-800'
                      }`}>
                        {question.importance} priority
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-blue-700">
                  <strong>Why this matters:</strong> {question.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
