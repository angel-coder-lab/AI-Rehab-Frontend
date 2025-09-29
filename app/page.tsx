'use client';

import { useState } from 'react';
import Header from './components/Header';
import EstimateResults from './components/EstimateResults';
import PhotoUpload from './components/PhotoUpload';
import { API_ENDPOINTS } from './config/api';

export interface EstimateItem {
  found: boolean;
  roomType: string;
  feature: string;
  condition: string;
  quantity: number;
  unit: string;
  low: number;
  high: number;
  notes: string;
  confidence?: number;
  originalNotes?: string;
}

export interface SpecialFlag {
  type: string;
  severity: string;
  description: string;
  room: string;
  confidence: number;
}

export interface FollowUpQuestion {
  question: string;
  room: string;
  importance: string;
  reason: string;
}

export interface EstimateResponse {
  items: EstimateItem[];
  specialFlags: SpecialFlag[];
  followUpQuestions: FollowUpQuestion[];
  totals: {
    low: number;
    mostLikely?: number;
    high: number;
    range?: string;
  };
  squareFootage: number | null;
  timestamp: string;
}

export default function Home() {
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePhotosUploaded = (photos: File[]) => {
    // This will be handled by the PhotoUpload component
    console.log('Photos uploaded:', photos.length);
  };

  const handleEstimateFromItems = async (items: any[], squareFootage: number | null) => {
    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.ESTIMATE_FROM_ITEMS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items, squareFootage }),
      });

      if (!response.ok) {
        throw new Error('Failed to get estimate from items');
      }

      const data = await response.json();
      setEstimate(data);
    } catch (error) {
      console.error('Error getting estimate from items:', error);
      alert('Error getting estimate from items. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
      <Header />
      <main className="w-full px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-secondary-900 mb-4">
              AI Rehab Estimator
            </h1>
            <p className="text-lg text-secondary-600 max-w-3xl mx-auto">
              Upload photos of your property to get professional cost estimates for rehabilitation projects in Gary, Indiana. 
              Our AI analyzes your photos and provides accurate itemized estimates using local pricing data.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="xl:order-1">
              <PhotoUpload 
                onPhotosUploaded={handlePhotosUploaded} 
                onEstimateFromItems={handleEstimateFromItems}
                loading={loading} 
              />
            </div>
            <div className="xl:order-2">
              <EstimateResults estimate={estimate} loading={loading} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
