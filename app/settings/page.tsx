"use client";

import Link from 'next/link';
import { useEditor } from '../EditorContext';

export default function SettingsPage() {
  const { markingTechnique, setMarkingTechnique } = useEditor();

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-sm z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-display font-bold text-gray-900">Settings</h1>
          <Link href="/" className="text-gray-500 hover:text-gray-700">
            &larr; Back to Editor
          </Link>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-3xl">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">הגדרות</h2>
          
          <div className="mb-6">
            <h3 className="text-md font-medium text-gray-700 mb-2">טכניקת סימון</h3>
            <div className="flex flex-col space-y-2">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-accent-blue h-4 w-4"
                  name="markingTechnique"
                  value="off"
                  checked={markingTechnique === 'off'}
                  onChange={() => setMarkingTechnique('off')}
                />
                <span className="ml-2 mr-2 text-gray-700">ללא</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-accent-blue h-4 w-4"
                  name="markingTechnique"
                  value="speech-recognition"
                  checked={markingTechnique === 'speech-recognition'}
                  onChange={() => setMarkingTechnique('speech-recognition')}
                />
                <span className="ml-2 mr-2 text-gray-700">זיהוי דיבור</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-accent-blue h-4 w-4"
                  name="markingTechnique"
                  value="touch-line"
                  checked={markingTechnique === 'touch-line'}
                  onChange={() => setMarkingTechnique('touch-line')}
                />
                <span className="ml-2 mr-2 text-gray-700">לחיצה על שורה</span>
              </label>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
