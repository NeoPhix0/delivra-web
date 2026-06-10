import React from 'react';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import AccessibilityProvider from './components/common/AccessibilityProvider';
import ErrorBoundary from './components/common/ErrorBoundary';
import './styles/design-system.css';
import './styles/animations.css';
import './styles/responsive.css';
import './styles/dashboard.css';

function App() {
  return (
    <ErrorBoundary>
    <LanguageProvider>
    <AuthProvider>
      <AccessibilityProvider>
        <div className="app-shell">
          <AppRoutes />
          <Toaster 
            position="top-right"
            reverseOrder={false}
            gutter={8}
            toastOptions={{
              duration: 3000,
              style: {
                borderRadius: '12px',
                padding: '12px 20px',
                fontWeight: '500',
              },
              success: {
                iconTheme: {
                  primary: '#4CAF50',
                  secondary: 'white',
                },
              },
              error: {
                iconTheme: {
                  primary: '#FF4444',
                  secondary: 'white',
                },
              },
            }}
          />
        </div>
      </AccessibilityProvider>
    </AuthProvider>
    </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;