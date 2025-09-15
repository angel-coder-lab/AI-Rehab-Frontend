'use client';

import { useState } from 'react';
import Header from './components/Header';
import EstimateForm from './components/EstimateForm';
import EstimateResults from './components/EstimateResults';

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
}

export interface EstimateResponse {
  items: EstimateItem[];
  totals: {
    low: number;
    high: number;
    range: string;
  };
  squareFootage: number | null;
  timestamp: string;
}

export default function Home() {
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEstimate = async (textInput: string, squareFootage: number | null) => {
    setLoading(true);
    try {
      const response = await fetch('/api/estimate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ textInput, squareFootage }),
      });

      if (!response.ok) {
        throw new Error('Failed to get estimate');
      }

      const data = await response.json();
      setEstimate(data);
    } catch (error) {
      console.error('Error getting estimate:', error);
      alert('Error getting estimate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-secondary-900 mb-4">
              AI Rehab Estimator
            </h1>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
              Get professional cost estimates for single-family home rehabilitation projects in Gary, Indiana. 
              Our tool uses local pricing data to provide accurate itemized estimates.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="lg:order-1">
              <EstimateForm onSubmit={handleEstimate} loading={loading} />
            </div>
            <div className="lg:order-2">
              <EstimateResults estimate={estimate} loading={loading} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
