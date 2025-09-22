// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { ModalProvider } from './context/ModalContext.jsx'; 
import { PayPalScriptProvider } from '@paypal/react-paypal-js';

const initialOptions = {
    "client-id": "AQ_bHHSvzK9EokEjR_QAzEhqLsG2Ej106uZr_F0L5Bcnp1hYrEc9fcL_O2VdwGrwe86irs-JKfTxWqUz", 
    currency: "USD",
    intent: "capture",
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ModalProvider>
        <PayPalScriptProvider options={initialOptions}>
          <App />
        </PayPalScriptProvider>
      </ModalProvider>
    </BrowserRouter>
  </React.StrictMode>,
);