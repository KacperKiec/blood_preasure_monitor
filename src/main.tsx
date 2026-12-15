import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorProvider } from "./context/ErrorContext";
import {ErrorBoundary} from "./components/error/ErrorBoundary.tsx";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <ErrorProvider>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
      </ErrorProvider>
  </StrictMode>,
)
