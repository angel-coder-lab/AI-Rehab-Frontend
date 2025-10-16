'use client';

import { useState, useRef, useCallback } from 'react';
import { API_ENDPOINTS } from '../config/api';

interface PhotoUploadProps {
  onPhotosUploaded: (photos: File[]) => void;
  onEstimateFromItems: (items: any[], squareFootage: number | null, propertyDetails: any) => void;
  loading: boolean;
}

interface SpecialFlag {
  type: string;
  severity: string;
  description: string;
  room: string;
  confidence: number;
}


interface ParsedItem {
  room: string;
  feature: string;
  condition: string;
  notes: string;
  confidence: number;
  quantity?: number;
  unit?: string;
}

interface PhotoUploadState {
  photos: File[];
  parsedItems: ParsedItem[];
  specialFlags: SpecialFlag[];
  isAnalyzing: boolean;
  analysisError: string | null;
}

export default function PhotoUpload({ onPhotosUploaded, onEstimateFromItems, loading }: PhotoUploadProps) {
  const [state, setState] = useState<PhotoUploadState>({
    photos: [],
    parsedItems: [],
    specialFlags: [],
    isAnalyzing: false,
    analysisError: null
  });

  // Function to determine appropriate unit for each feature type
  const getPreferredUnitsForFeature = (feature: string): string[] => {
    const featureLower = feature.toLowerCase();
    
    // Kitchen items
    if (featureLower.includes('cabinet') || featureLower.includes('cabinets')) {
      return ['per kitchen', 'per linear ft', 'each'];
    } else if (featureLower.includes('kitchen') && featureLower.includes('flooring')) {
      return ['per sq ft', 'each'];
    } else if (featureLower.includes('backsplash')) {
      return ['per sq ft', 'each'];
    }
    
    // Flooring items
    else if (featureLower.includes('living room') && featureLower.includes('flooring')) {
      return ['per sq ft', 'each'];
    } else if (featureLower.includes('bedroom') && featureLower.includes('flooring')) {
      return ['per sq ft', 'each'];
    } else if (featureLower.includes('bathroom') && featureLower.includes('flooring')) {
      return ['per sq ft', 'each'];
    } else if (featureLower.includes('flooring') || featureLower.includes('paint')) {
      return ['per sq ft', 'each'];
    }
    
    // Bathroom items
    else if (featureLower.includes('bathroom') && (featureLower.includes('fixture') || featureLower.includes('toilet') || featureLower.includes('vanity') || featureLower.includes('tub') || featureLower.includes('shower'))) {
      return ['each', 'per fixture'];
    }
    
    // Exterior items
    else if (featureLower.includes('exterior') && featureLower.includes('siding')) {
      return ['per sq ft', 'per linear ft', 'each'];
    } else if (featureLower.includes('siding')) {
      return ['per sq ft', 'per linear ft', 'each'];
    }
    
    // HVAC and systems
    else if (featureLower.includes('hvac') || featureLower.includes('heating') || featureLower.includes('cooling') || featureLower.includes('furnace') || featureLower.includes('air conditioning')) {
      return ['per system', 'each'];
    } else if (featureLower.includes('electrical') || featureLower.includes('panel') || featureLower.includes('rewire')) {
      return ['per house', 'each'];
    } else if (featureLower.includes('plumbing') && (featureLower.includes('repair') || featureLower.includes('repair') || featureLower.includes('pipe'))) {
      return ['per house', 'per linear ft', 'each'];
    } else if (featureLower.includes('water_heater') || featureLower.includes('hot_water') || featureLower.includes('tank') || featureLower.includes('hwt')) {
      return ['each', 'per fixture'];
    } else if (featureLower.includes('sump') && featureLower.includes('pump')) {
      return ['each', 'per fixture'];
    }
    
    // Other items
    else if (featureLower.includes('roof') || featureLower.includes('roofing')) {
      return ['per sq ft', 'each'];
    } else if (featureLower.includes('trim') || featureLower.includes('baseboard') || featureLower.includes('gutter') || featureLower.includes('fencing')) {
      return ['per linear ft', 'each'];
    } else if (featureLower.includes('window')) {
      return ['per window', 'each'];
    } else if (featureLower.includes('door')) {
      return ['per door', 'each'];
    } else if (featureLower.includes('fixture') || featureLower.includes('lighting') || featureLower.includes('light')) {
      return ['per fixture', 'each'];
    } else if (featureLower.includes('pipe') || featureLower.includes('wiring') || featureLower.includes('ductwork')) {
      return ['per linear ft', 'each'];
    }
    return ['each'];
  };

  // Get the primary unit for a feature (first in the preferred list)
  const getPrimaryUnitForFeature = (feature: string): string => {
    const units = getPreferredUnitsForFeature(feature);
    return units[0];
  };

  // Get display label for unit
  const getUnitDisplayLabel = (unit: string): string => {
    switch (unit) {
      case 'per sq ft': return 'Sq Ft';
      case 'per linear ft': return 'Linear Ft';
      case 'per window': return 'Windows';
      case 'per door': return 'Doors';
      case 'per fixture': return 'Fixtures';
      case 'per kitchen': return 'Per Kitchen';
      case 'per system': return 'Per System';
      case 'per house': return 'Per House';
      case 'each': return 'Quantity';
      default: return 'Quantity';
    }
  };

  // Get placeholder text for unit input
  const getUnitPlaceholder = (unit: string): string => {
    switch (unit) {
      case 'per sq ft': return 'e.g., 200';
      case 'per linear ft': return 'e.g., 10-12';
      case 'per window': return 'e.g., 3';
      case 'per door': return 'e.g., 2';
      case 'per fixture': return 'e.g., 3';
      case 'per kitchen': return 'e.g., 1';
      case 'per system': return 'e.g., 1';
      case 'per house': return 'e.g., 1';
      case 'each': return 'e.g., 1';
      default: return 'e.g., 1';
    }
  };

  // Get suggested default quantity based on feature and room
  const getSuggestedQuantity = (feature: string, room: string, unit: string): number | null => {
    const featureLower = feature.toLowerCase();
    const roomLower = room.toLowerCase();
    
    // Kitchen items
    if (featureLower.includes('cabinet') && unit === 'per kitchen') {
      return 1;
    } else if (featureLower.includes('kitchen') && featureLower.includes('flooring') && unit === 'per sq ft') {
      return 200;
    } else if (featureLower.includes('backsplash') && unit === 'per sq ft') {
      return 30;
    }
    
    // Flooring items
    else if (roomLower.includes('living room') && featureLower.includes('flooring') && unit === 'per sq ft') {
      return 200;
    } else if (roomLower.includes('bedroom') && featureLower.includes('flooring') && unit === 'per sq ft') {
      return 100;
    } else if (roomLower.includes('bathroom') && featureLower.includes('flooring') && unit === 'per sq ft') {
      return 100;
    }
    
    // Bathroom fixtures
    else if (roomLower.includes('bathroom') && (featureLower.includes('fixture') || featureLower.includes('toilet') || featureLower.includes('vanity') || featureLower.includes('tub') || featureLower.includes('shower')) && unit === 'each') {
      return 3;
    }
    
    // Exterior items
    else if (featureLower.includes('exterior') && featureLower.includes('siding') && unit === 'per sq ft') {
      return 700;
    }
    
    // HVAC and systems
    else if ((featureLower.includes('hvac') || featureLower.includes('heating') || featureLower.includes('cooling')) && unit === 'per system') {
      return 1;
    } else if ((featureLower.includes('electrical') || featureLower.includes('panel') || featureLower.includes('rewire')) && unit === 'per house') {
      return 1;
    } else if (featureLower.includes('plumbing') && unit === 'per house') {
      return 1;
    } else if ((featureLower.includes('water_heater') || featureLower.includes('hot_water') || featureLower.includes('tank') || featureLower.includes('hwt')) && unit === 'each') {
      return 1;
    } else if (featureLower.includes('sump') && featureLower.includes('pump') && unit === 'each') {
      return 1;
    }
    
    return null;
  };
  
  const [scenarios, setScenarios] = useState({ mold: false, fire_smoke: false, drainage: false, electrical_upgrade: false, finish_tier: 'standard' });
  const [laborIndex, setLaborIndex] = useState<number>(1.0);
  
  // Property details
  const [propertyDetails, setPropertyDetails] = useState({
    address: '',
    beds: '',
    baths: '',
    squareFootage: '',
    notes: ''
  });

  // Big ticket house-level items
  const [bigTicketItems, setBigTicketItems] = useState({
    roofReplacement: false,
    foundationIssues: false,
    plumbingUpdate: false,
    electricalUpdate: false,
    hvacReplacement: false,
    basementFinished: false,
    hotWaterTank: false
  });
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
      parsedItems: prev.parsedItems.map((item, i) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value };
          
          // If feature is being updated, automatically set the appropriate unit
          if (field === 'feature' && typeof value === 'string') {
            const primaryUnit = getPrimaryUnitForFeature(value);
            updatedItem.unit = primaryUnit;
            
            // Also suggest a default quantity if available
            const suggestedQty = getSuggestedQuantity(value, item.room || '', primaryUnit);
            if (suggestedQty !== null && !item.quantity) {
              updatedItem.quantity = suggestedQty;
            }
          }
          
          // If room or unit is being updated, try to suggest quantity
          if ((field === 'room' || field === 'unit') && typeof value === 'string') {
            const feature = field === 'room' ? item.feature : item.feature;
            const room = field === 'room' ? value : item.room;
            const unit = field === 'unit' ? value : item.unit;
            
            if (feature && room && unit) {
              const suggestedQty = getSuggestedQuantity(feature, room, unit);
              if (suggestedQty !== null && !item.quantity) {
                updatedItem.quantity = suggestedQty;
              }
            }
          }
          
          return updatedItem;
        }
        return item;
      })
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
        confidence: 0,
        quantity: undefined,
        unit: 'each'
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
    
    // Convert parsed items to the format expected by the backend
    const convertedItems = validItems.map(item => {
      // Ensure we have proper room names - if empty, try to infer from feature or use general
      let roomType = item.room || 'unknown';
      if (roomType === 'unknown' || !roomType.trim()) {
        // Try to infer room from feature type
        const featureLower = (item.feature || '').toLowerCase();
        if (featureLower.includes('kitchen') || featureLower.includes('cabinet') || featureLower.includes('appliance')) {
          roomType = 'kitchen';
        } else if (featureLower.includes('bathroom') || featureLower.includes('toilet') || featureLower.includes('shower') || featureLower.includes('tub')) {
          roomType = 'bathroom_1';
        } else if (featureLower.includes('bedroom') || featureLower.includes('bed')) {
          roomType = 'bedroom_1';
        } else if (featureLower.includes('window') || featureLower.includes('door') || featureLower.includes('siding') || featureLower.includes('roof')) {
          roomType = 'exterior';
        } else {
          roomType = 'general';
        }
      }
      
      return {
        roomType: roomType,
        feature: item.feature || 'unknown',
        condition: item.condition || 'unknown',
        quantity: item.quantity || 1,
        unit: item.unit || 'each',
        notes: item.notes || '',
        confidence: item.confidence || 0
      };
    });
    
    // Pass scenarios, labor index, property details, and big ticket items to the parent
    const squareFootageValue = propertyDetails.squareFootage ? parseInt(propertyDetails.squareFootage) : null;
    const enhancedPropertyDetails = {
      ...propertyDetails,
      bigTicketItems
    };
    onEstimateFromItems(convertedItems, squareFootageValue, enhancedPropertyDetails);
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
        Property Photo Analysis
      </h2>
      
      {/* Photo Upload Area */}
      <div className="mb-6">
        <div
          ref={dropZoneRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="border-2 border-dashed border-primary-300 rounded-xl p-12 text-center hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 cursor-pointer bg-gradient-to-br from-white to-primary-25"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="space-y-6">
            <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                Upload Property Photos
              </h3>
              <p className="text-secondary-600 mb-4">
                Drag and drop your photos here, or click to browse
              </p>
              <div className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Choose Photos
              </div>
            </div>
            <div className="text-xs text-secondary-500 space-y-1">
              <p>Supported formats: JPEG, PNG, WebP, GIF</p>
              <p>Maximum file size: 10MB per photo</p>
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
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-lg font-semibold text-secondary-900">
              Uploaded Photos ({state.photos.length})
            </h3>
            <button
              onClick={analyzePhotos}
              disabled={state.isAnalyzing || loading}
              className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {state.isAnalyzing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Analyze with AI
                </>
              )}
            </button>
          </div>
          
          {/* Scrollable Photo Grid */}
          <div className="max-h-96 overflow-y-auto border border-secondary-200 rounded-xl bg-white p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {state.photos.map((photo, index) => (
                <div key={index} className="relative group bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden hover:shadow-md transition-shadow">
                  <img
                    src={URL.createObjectURL(photo)}
                    alt={`Upload ${index + 1}`}
                    className="w-full h-32 object-cover"
                  />
                  <button
                    onClick={() => removePhoto(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm hover:bg-red-600 transition-colors shadow-lg"
                  >
                    ×
                  </button>
                  <div className="p-3">
                    <p className="text-xs text-secondary-600 truncate" title={photo.name}>
                      {photo.name}
                    </p>
                    <p className="text-xs text-secondary-400 mt-1">
                      {(photo.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analysis Error */}
      {state.analysisError && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700 font-medium">Analysis Error</p>
              <p className="text-sm text-red-600 mt-1">{state.analysisError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Property Details Form */}
      <div className="mb-8 p-6 bg-secondary-50 rounded-xl border border-secondary-200">
        <label className="block text-lg font-semibold text-secondary-900 mb-4">
          Property Details
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-secondary-700 mb-2">
              Address / Project Name
            </label>
            <input
              type="text"
              id="address"
              value={propertyDetails.address}
              onChange={(e) => setPropertyDetails(prev => ({ ...prev, address: e.target.value }))}
              placeholder="e.g., 1629 Tennessee St"
              className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
            />
          </div>
          <div>
            <label htmlFor="squareFootage" className="block text-sm font-medium text-secondary-700 mb-2">
              Square Footage
            </label>
            <input
              type="number"
              id="squareFootage"
              value={propertyDetails.squareFootage}
              onChange={(e) => setPropertyDetails(prev => ({ ...prev, squareFootage: e.target.value }))}
              placeholder="e.g., 1500"
              className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              min="1"
            />
          </div>
          <div>
            <label htmlFor="beds" className="block text-sm font-medium text-secondary-700 mb-2">
              Bedrooms
            </label>
            <input
              type="number"
              id="beds"
              value={propertyDetails.beds}
              onChange={(e) => setPropertyDetails(prev => ({ ...prev, beds: e.target.value }))}
              placeholder="e.g., 3"
              className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              min="0"
            />
          </div>
          <div>
            <label htmlFor="baths" className="block text-sm font-medium text-secondary-700 mb-2">
              Bathrooms
            </label>
            <input
              type="number"
              step="0.5"
              id="baths"
              value={propertyDetails.baths}
              onChange={(e) => setPropertyDetails(prev => ({ ...prev, baths: e.target.value }))}
              placeholder="e.g., 2.5"
              className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              min="0"
            />
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="notes" className="block text-sm font-medium text-secondary-700 mb-2">
            Additional Notes
          </label>
          <textarea
            id="notes"
            value={propertyDetails.notes}
            onChange={(e) => setPropertyDetails(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Condition notes, seller details, special requirements, etc."
            rows={3}
            className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white resize-none"
          />
        </div>
      </div>

      {/* Big Ticket House-Level Items */}
      <div className="mb-8 p-6 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-200">
        <label className="block text-lg font-semibold text-red-900 mb-4">
          🏠 Critical House-Level Items (Big Ticket Items)
        </label>
        <p className="text-sm text-red-700 mb-6">
          These items significantly impact your total rehab estimate. Please answer based on your property assessment.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Roof Replacement Needed</h4>
                <p className="text-sm text-gray-600">Required if roof is old, damaged, or leaking</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.roofReplacement}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, roofReplacement: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Foundation / Basement Issues</h4>
                <p className="text-sm text-gray-600">Cracks, water intrusion, or structural problems</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.foundationIssues}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, foundationIssues: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Plumbing Update Needed</h4>
                <p className="text-sm text-gray-600">Major plumbing work needed throughout property</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.plumbingUpdate}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, plumbingUpdate: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Electrical Update Needed</h4>
                <p className="text-sm text-gray-600">Outdated or unsafe wiring/panel</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.electricalUpdate}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, electricalUpdate: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">HVAC / Furnace / AC Replacement</h4>
                <p className="text-sm text-gray-600">Heating/cooling systems need full replacement</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.hvacReplacement}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, hvacReplacement: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Basement Needs to Be Finished?</h4>
                <p className="text-sm text-gray-600">Determines additional finishing costs</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.basementFinished}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, basementFinished: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Hot Water Tank Replacement</h4>
                <p className="text-sm text-gray-600">Water heater needs replacement</p>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={bigTicketItems.hotWaterTank}
                  onChange={(e) => setBigTicketItems(prev => ({ ...prev, hotWaterTank: e.target.checked }))}
                  className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">Yes</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Parsed Items Table */}
      {state.parsedItems.length > 0 && (
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <h3 className="text-xl font-semibold text-secondary-900">
              AI Analysis Results ({state.parsedItems.length} items found)
            </h3>
            <button
              onClick={addNewItem}
              className="inline-flex items-center justify-center px-4 py-2 bg-secondary-100 text-secondary-700 rounded-lg hover:bg-secondary-200 transition-colors font-medium whitespace-nowrap"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </button>
          </div>
          
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-secondary-200">
            <table className="w-full min-w-[1200px]">
              <thead className="bg-gradient-to-r from-secondary-50 to-secondary-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-32">
                    Room
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-32">
                    Feature
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-28">
                    Condition
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-24">
                    Quantity / Unit
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-64">
                    Notes
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-24">
                    Confidence
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-700 uppercase tracking-wider w-20">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-secondary-100">
                {state.parsedItems.map((item, index) => (
                  <tr key={index} className="hover:bg-secondary-50 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={item.room}
                        onChange={(e) => updateParsedItem(index, 'room', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        placeholder="e.g., Kitchen"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={item.feature}
                        onChange={(e) => updateParsedItem(index, 'feature', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        placeholder="e.g., Cabinets"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.condition}
                        onChange={(e) => updateParsedItem(index, 'condition', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                      >
                        <option value="">Select condition</option>
                        <option value="outdated">Outdated</option>
                        <option value="damaged">Damaged</option>
                        <option value="good">Good</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-2">
                        <input
                          type="number"
                          value={item.quantity || ''}
                          onChange={(e) => updateParsedItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-full text-sm border border-secondary-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                          placeholder={getUnitPlaceholder(item.unit || 'each')}
                          min="1"
                        />
                        <select
                          value={item.unit || 'each'}
                          onChange={(e) => updateParsedItem(index, 'unit', e.target.value)}
                          className="w-full text-sm border border-secondary-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        >
                          {getPreferredUnitsForFeature(item.feature).map(unit => (
                            <option key={unit} value={unit}>
                              {getUnitDisplayLabel(unit)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <textarea
                        value={item.notes}
                        onChange={(e) => updateParsedItem(index, 'notes', e.target.value)}
                        className="w-full text-sm border border-secondary-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none"
                        placeholder="Additional notes"
                        rows={2}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={item.confidence}
                          onChange={(e) => updateParsedItem(index, 'confidence', parseInt(e.target.value) || 0)}
                          className="w-20 text-sm border border-secondary-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        />
                        <span className="text-xs text-secondary-500 font-medium">%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => removeParsedItem(index)}
                        className="inline-flex items-center px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Get Estimate Button */}
          <div className="mt-8">
            <button
              onClick={handleGetEstimate}
              disabled={loading}
              className="w-full inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Calculating Estimate...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  Generate Cost Estimate
                </>
              )}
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

    </div>
  );
}
