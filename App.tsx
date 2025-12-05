import React, { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import StrainDetail from './components/StrainDetail';
import { AppState, Strain } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LOGIN);
  const [strains, setStrains] = useState<Strain[]>([]);
  const [selectedStrainIndex, setSelectedStrainIndex] = useState<number>(-1);

  const handleLogin = () => {
    setAppState(AppState.DASHBOARD);
  };

  const handleLogout = () => {
    setAppState(AppState.LOGIN);
    setStrains([]);
    setSelectedStrainIndex(-1);
  };

  const handleStrainsUpdate = (newStrains: Strain[]) => {
    setStrains(newStrains);
  };

  const handleStrainSelect = (strain: Strain) => {
    const index = strains.findIndex(s => s.name === strain.name);
    setSelectedStrainIndex(index);
    setAppState(AppState.DETAILS);
  };

  const handleStrainSave = (updatedStrain: Strain) => {
    if (selectedStrainIndex > -1) {
      const newStrains = [...strains];
      newStrains[selectedStrainIndex] = updatedStrain;
      setStrains(newStrains);
    }
  };

  const handleBackToDashboard = () => {
    setAppState(AppState.DASHBOARD);
    setSelectedStrainIndex(-1);
  };

  return (
    <>
      {appState === AppState.LOGIN && <Login onLogin={handleLogin} />}
      {appState === AppState.DASHBOARD && (
        <Dashboard 
          strains={strains}
          onStrainsUpdate={handleStrainsUpdate}
          onStrainSelect={handleStrainSelect}
          onLogout={handleLogout} 
        />
      )}
      {appState === AppState.DETAILS && selectedStrainIndex > -1 && (
        <StrainDetail 
          strain={strains[selectedStrainIndex]} 
          onClose={handleBackToDashboard} 
          onSave={handleStrainSave}
        />
      )}
    </>
  );
};

export default App;