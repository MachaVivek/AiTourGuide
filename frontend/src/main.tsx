import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Toaster } from "@/components/ui/sonner"

import { store, persistor } from "./store/store.ts";
import { PersistGate } from "redux-persist/integration/react";
import { Provider } from 'react-redux'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App />
        <Toaster richColors />
      </PersistGate>
    </Provider>
  </StrictMode>,
)
