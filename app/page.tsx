'use client';

import { DecisionTree } from '@/components/tree/DecisionTree';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <ErrorBoundary>
          <DecisionTree />
        </ErrorBoundary>
      </div>
    </div>
  );
}
