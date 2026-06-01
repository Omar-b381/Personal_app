import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import MiniWidget from './components/MiniWidget.jsx';
import './index.css';

const isWidget = window.location.hash === '#/widget';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isWidget ? <MiniWidget /> : <App />}
  </React.StrictMode>
);
