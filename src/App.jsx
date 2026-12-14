/**
 * @fileoverview Application Root Shell Component
 */
import React from 'react';
import { GameProvider } from './context/GameContext.jsx';
import { useGame } from './hooks/useGame.js';
import { SCREENS } from './context/gameReducer.js';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';
import { Header } from './components/layout/Header.jsx';
import { BackgroundWaves } from './components/layout/BackgroundWaves.jsx';
import { Dashboard } from './components/dashboard/Dashboard.jsx';
import { GameView } from './components/game/GameView.jsx';
import { Toast } from './components/common/Toast.jsx';
import { CustomCursor } from './components/common/CustomCursor.jsx';

function MainShell() {
  const { currentScreen } = useGame();
  const isGame = currentScreen === SCREENS.GAME;

  return (
    <div className={`app-root-shell ${isGame ? 'arcade-mode' : 'editorial-mode'}`}>
      <CustomCursor />
      <BackgroundWaves />

      {!isGame && (
        <>
          <Header />
          <main className="editorial-stage">
            <Dashboard />
          </main>
        </>
      )}

      {isGame && <GameView />}

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <MainShell />
      </GameProvider>
    </ErrorBoundary>
  );
}
