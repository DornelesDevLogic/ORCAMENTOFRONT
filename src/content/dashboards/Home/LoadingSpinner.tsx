// LoadingSpinner.tsx
import React from 'react';
import './Css/LoadingSpinner.css'; // Importando o CSS para o spinner

const LoadingSpinner: React.FC = () => {
  return (
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p>Salvando orçamento...</p>
    </div>
  );
};

export default LoadingSpinner;
