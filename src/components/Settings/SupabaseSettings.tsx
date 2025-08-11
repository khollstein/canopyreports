import React, { useState, useEffect } from 'react';
import { Database, Settings, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { supabaseService } from '../../services/supabaseService';

interface SupabaseSettingsProps {
  onClose: () => void;
}

export const SupabaseSettings: React.FC<SupabaseSettingsProps> = ({ onClose }) => {
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    success: boolean;
    message: string;
    tables?: any[];
  } | null>(null);

  useEffect(() => {
    // Load existing settings from environment variables
    setSupabaseUrl(import.meta.env.VITE_SUPABASE_URL || '');
    setSupabaseKey(import.meta.env.VITE_SUPABASE_ANON_KEY || '');
  }, []);

  const handleTestConnection = async () => {
    if (!supabaseUrl || !supabaseKey) {
      setConnectionStatus({
        success: false,
        message: 'Please provide both Supabase URL and API key'
      });
      return;
    }

    setIsTestingConnection(true);
    setConnectionStatus(null);

    try {
      // Temporarily update environment variables for testing
      const originalUrl = import.meta.env.VITE_SUPABASE_URL;
      const originalKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      // @ts-ignore - Temporarily modify env vars for testing
      import.meta.env.VITE_SUPABASE_URL = supabaseUrl;
      import.meta.env.VITE_SUPABASE_ANON_KEY = supabaseKey;

      const result = await supabaseService.testConnection();
      setConnectionStatus(result);

      // Restore original values
      // @ts-ignore
      import.meta.env.VITE_SUPABASE_URL = originalUrl;
      import.meta.env.VITE_SUPABASE_ANON_KEY = originalKey;

    } catch (error) {
      setConnectionStatus({
        success: false,
        message: `Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleSave = () => {
    // In a real application, you would save these to your environment configuration
    // For now, we'll show instructions to the user
    alert(`To save these settings permanently, add the following to your .env file:

VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${supabaseKey}

Then restart your development server.`);
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Database className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Supabase Settings</h2>
                <p className="text-sm text-gray-600">Configure your Supabase database connection</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-2">How to get your Supabase credentials:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Go to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="underline">supabase.com</a> and sign in</li>
                  <li>Select your project or create a new one</li>
                  <li>Go to Settings → API</li>
                  <li>Copy your Project URL and anon/public key</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Supabase Project URL
              </label>
              <input
                type="url"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://your-project.supabase.co"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Supabase Anon Key
              </label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Test Connection */}
          <div className="space-y-4">
            <button
              onClick={handleTestConnection}
              disabled={isTestingConnection || !supabaseUrl || !supabaseKey}
              className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isTestingConnection ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Testing Connection...</span>
                </>
              ) : (
                <>
                  <Settings className="h-4 w-4" />
                  <span>Test Connection</span>
                </>
              )}
            </button>

            {/* Connection Status */}
            {connectionStatus && (
              <div className={`p-4 rounded-lg border ${
                connectionStatus.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-start space-x-3">
                  {connectionStatus.success ? (
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`font-medium ${
                      connectionStatus.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {connectionStatus.message}
                    </p>
                    
                    {connectionStatus.tables && connectionStatus.tables.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm text-green-700 font-medium mb-2">Available Tables:</p>
                        <div className="space-y-2">
                          {connectionStatus.tables.map((table, index) => (
                            <div key={index} className="bg-white rounded border border-green-200 p-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-green-800">{table.name}</span>
                                <span className="text-sm text-green-600">{table.recordCount} records</span>
                              </div>
                              <p className="text-xs text-green-600">
                                Columns: {table.columns.join(', ')}
                              </p>
                              {table.sampleData && table.sampleData.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-xs text-green-700 font-medium">Sample Data:</p>
                                  <div className="text-xs text-green-600 space-y-1">
                                    {table.sampleData.map((sample: any, idx: number) => (
                                      <div key={idx} className="bg-green-50 p-2 rounded">
                                        {typeof sample === 'object' ? (
                                          Object.entries(sample).map(([key, value]) => (
                                            <div key={key} className="flex justify-between">
                                              <span className="font-medium">{key}:</span>
                                              <span>{String(value)}</span>
                                            </div>
                                          ))
                                        ) : (
                                          <span>{String(sample)}</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!connectionStatus?.success}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};