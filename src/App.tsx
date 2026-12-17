import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { useGame } from './hooks/useGame';
import { useMultiplayerGame } from './hooks/useMultiplayerGame';
import { CreateRoomPage } from './pages/CreateRoomPage';
import { GamePage } from './pages/GamePage';
import { HomePage } from './pages/HomePage';
import { JoinRoomPage } from './pages/JoinRoomPage';
import { RulesPage } from './pages/RulesPage';
import { AppRoute } from './types/game';

function getInviteCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').trim().toUpperCase();
  } catch {
    return '';
  }
}

export default function App() {
  const [inviteRoomCode] = useState<string>(() => getInviteCodeFromUrl());
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    getInviteCodeFromUrl() ? 'join-room' : 'home'
  );
  const [tableMode, setTableMode] = useState<'demo' | 'multiplayer'>('demo');

  const demoGame = useGame();
  const multiplayer = useMultiplayerGame();

  // Automatically bring players into the live multiplayer table once the host starts the deal
  useEffect(() => {
    if (
      multiplayer.snapshot?.phase === 'PLAYING' &&
      multiplayer.gameState &&
      (currentRoute === 'create-room' || currentRoute === 'join-room')
    ) {
      setTableMode('multiplayer');
      setCurrentRoute('game');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [multiplayer.snapshot?.phase, multiplayer.gameState, currentRoute]);

  const handleNavigate = (route: AppRoute) => {
    if (route === 'game') {
      if (multiplayer.snapshot?.phase === 'PLAYING' && multiplayer.gameState) {
        setTableMode('multiplayer');
      } else {
        setTableMode('demo');
        if (currentRoute !== 'game') {
          demoGame.startNewGame();
        }
      }
    }
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentRoute === 'game') {
    const isMultiplayer =
      tableMode === 'multiplayer' && Boolean(multiplayer.gameState);

    if (isMultiplayer && multiplayer.gameState) {
      return (
        <GamePage
          gameState={multiplayer.gameState}
          myPlayerId={multiplayer.myPlayerId}
          isMultiplayer
          isHost={multiplayer.isHost}
          onSelectCard={multiplayer.selectCard}
          onPlayCard={multiplayer.playSelectedCard}
          onNewGame={multiplayer.startNewDeal}
          onBackHome={() => handleNavigate('home')}
          onOpenRules={() => handleNavigate('rules')}
        />
      );
    }

    return (
      <GamePage
        gameState={demoGame.gameState}
        onSelectCard={demoGame.selectCard}
        onPlayCard={demoGame.playSelectedCard}
        onNewGame={() => demoGame.startNewGame()}
        onBackHome={() => handleNavigate('home')}
        onOpenRules={() => handleNavigate('rules')}
        onFinishMockGame={demoGame.openMockResult}
      />
    );
  }

  return (
    <div className="min-h-screen parlor-backdrop text-[#F8F6F0]">
      <Navbar currentRoute={currentRoute} onNavigate={handleNavigate} />

      {multiplayer.snapshot && (
        <div className="bg-[#103D27]/90 border-b border-[#D4A853]/30 px-4 py-2.5 text-xs sm:text-sm">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#F8F6F0]">
              Active Room{' '}
              <strong className="font-mono-tabular text-[#E9C46A]">
                {multiplayer.snapshot.roomCode}
              </strong>{' '}
              ({multiplayer.snapshot.phase === 'PLAYING' ? 'Deal in progress' : 'Waiting in lobby'})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (multiplayer.snapshot?.phase === 'PLAYING') {
                    setTableMode('multiplayer');
                    setCurrentRoute('game');
                  } else {
                    setCurrentRoute(multiplayer.isHost ? 'create-room' : 'join-room');
                  }
                }}
                className="px-3 py-1 rounded-lg bg-[#D4A853] text-[#071E14] font-semibold hover:bg-[#E0B96B] transition-colors"
              >
                {multiplayer.snapshot.phase === 'PLAYING' ? 'Return to Table' : 'Open Lobby'}
              </button>
              <button
                type="button"
                onClick={() => multiplayer.leaveRoom()}
                className="px-3 py-1 rounded-lg border border-[#F8F6F0]/20 text-[#F8F6F0] hover:bg-[#0B2A1C] transition-colors"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {currentRoute === 'home' && <HomePage onNavigate={handleNavigate} />}

      {currentRoute === 'create-room' && (
        <CreateRoomPage
          snapshot={multiplayer.snapshot}
          isBusy={multiplayer.isBusy}
          roomError={multiplayer.roomError}
          onBackHome={() => handleNavigate('home')}
          onCreateRoom={async (name) => {
            await multiplayer.createRoom(name);
          }}
          onSwitchSeat={multiplayer.switchSeat}
          onStartGame={multiplayer.startGame}
          onLeaveRoom={multiplayer.leaveRoom}
        />
      )}

      {currentRoute === 'join-room' && (
        <JoinRoomPage
          initialRoomCode={inviteRoomCode}
          snapshot={multiplayer.snapshot}
          isBusy={multiplayer.isBusy}
          roomError={multiplayer.roomError}
          onBackHome={() => handleNavigate('home')}
          onJoinRoom={async (code, name) => {
            await multiplayer.joinRoom(code, name);
            if (window.location.search) {
              window.history.replaceState({}, '', window.location.pathname);
            }
          }}
          onSwitchSeat={multiplayer.switchSeat}
          onStartGame={multiplayer.startGame}
          onLeaveRoom={multiplayer.leaveRoom}
        />
      )}

      {currentRoute === 'rules' && (
        <RulesPage
          onBackHome={() => handleNavigate('home')}
          onPlayDemo={() => {
            setTableMode('demo');
            demoGame.startNewGame();
            setCurrentRoute('game');
          }}
        />
      )}
    </div>
  );
}
