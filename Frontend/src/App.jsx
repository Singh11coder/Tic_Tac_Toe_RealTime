
import React, { useEffect, useState } from "react";
import socket from "./socket.js";

const App = () => {
  const [players, setPlayers] = useState([]);
  const [boards, setBoards] = useState(Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState(null);
  const [winner, setWinner] = useState(null);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Connected:", socket.id);
    });

    socket.on("game-start", (data) => {
      setPlayers(data.players);
      setCurrentTurn(data.currentTurn);
      setBoards(Array(9).fill(null));
      setWinner(null);
    });

    socket.on("move-updated", (data) => {
      setBoards(data.board);
      setCurrentTurn(data.currentTurn);
    });

    socket.on("winner", (data) => {
      setWinner(data.player);
      setBoards(data.board);
    });

    socket.on("disconnect", () => {
      console.log("Disconnected");
    });

    return () => {
      socket.off("connect");
      socket.off("game-start");
      socket.off("move-updated");
      socket.off("winner");
      socket.off("disconnect");
    };
  }, []);

  const handleSend = (index) => {
    if (boards[index] || winner || !players.length) return;

    socket.emit("marked", { index });
  };

  const isMyTurn = currentTurn === socket.id;

  return (
    <div className="min-h-screen bg-[#090914] text-white relative overflow-hidden">

      {/* Background effects */}
      <div className="absolute top-[-150px] left-[-100px] w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-150px] right-[-100px] w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 py-10">

        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-purple-400 tracking-[5px] uppercase text-sm font-bold mb-3">
            Multiplayer Arena
          </p>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight">
            TIC <span className="text-purple-500">TAC</span> TOE
          </h1>

          <p className="text-gray-400 mt-4">
            Challenge your opponent. Make your move. Claim victory.
          </p>
        </div>

        {/* Game Status */}
        <div className="max-w-3xl mx-auto mb-10">
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 backdrop-blur-xl">

            <div className="flex items-center justify-between flex-wrap gap-4">

              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">
                  Game Status
                </p>

                <h2 className="text-xl font-bold">
                  {!players.length
                    ? "Waiting for players..."
                    : winner
                    ? "Game Finished!"
                    : currentTurn === socket.id
                    ? "Your Turn!"
                    : "Opponent's Turn"}
                </h2>
              </div>

              <div className={`px-5 py-2 rounded-full text-sm font-bold ${
                winner
                  ? "bg-green-500/20 text-green-400"
                  : players.length
                  ? "bg-purple-500/20 text-purple-300"
                  : "bg-yellow-500/20 text-yellow-400"
              }`}>
                {winner ? "VICTORY" : players.length ? "● LIVE GAME" : "● WAITING"}
              </div>

            </div>
          </div>
        </div>

        {/* Players */}
        <div className="max-w-3xl mx-auto grid grid-cols-2 gap-4 mb-10">

          <div className={`rounded-2xl p-5 border transition-all ${
            currentTurn === players[0] && !winner
              ? "border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/10"
              : "border-white/10 bg-white/[0.03]"
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-3xl font-black text-purple-400">
                X
              </div>

              <div className="min-w-0">
                <p className="text-gray-400 text-xs">PLAYER 1</p>
                <h3 className="font-bold truncate">
                  {players[0] === socket.id ? "You" : players[0] || "Waiting..."}
                </h3>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl p-5 border transition-all ${
            currentTurn === players[1] && !winner
              ? "border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10"
              : "border-white/10 bg-white/[0.03]"
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-3xl font-black text-blue-400">
                O
              </div>

              <div className="min-w-0">
                <p className="text-gray-400 text-xs">PLAYER 2</p>
                <h3 className="font-bold truncate">
                  {players[1] === socket.id ? "You" : players[1] || "Waiting..."}
                </h3>
              </div>
            </div>
          </div>

        </div>

        {/* Game Board */}
        <div className="flex flex-col items-center">

          <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full max-w-[390px]">

            {boards.map((cell, index) => (
              <button
                key={index}
                onClick={() => handleSend(index)}
                disabled={
                  !players.length ||
                  !!cell ||
                  !!winner ||
                  !isMyTurn
                }
                className={`
                  aspect-square rounded-2xl
                  border border-white/10
                  bg-gradient-to-br from-[#19192d] to-[#11111e]
                  flex items-center justify-center
                  text-6xl sm:text-7xl font-black
                  transition-all duration-200
                  ${
                    cell === "X"
                      ? "text-purple-400"
                      : cell === "O"
                      ? "text-blue-400"
                      : "text-white"
                  }
                  ${
                    !cell && !winner && isMyTurn && players.length
                      ? "hover:border-purple-500 hover:bg-purple-500/10 hover:scale-105 cursor-pointer"
                      : "cursor-not-allowed"
                  }
                  ${cell ? "shadow-inner" : ""}
                `}
              >
                {cell && (
                  <span className={`${
                    cell === "X" ? "drop-shadow-[0_0_15px_rgba(168,85,247,0.7)]" :
                    "drop-shadow-[0_0_15px_rgba(59,130,246,0.7)]"
                  }`}>
                    {cell}
                  </span>
                )}
              </button>
            ))}

          </div>

          {/* Bottom message */}
          <div className="mt-8 text-center">
            {winner ? (
              <div>
                <h2 className="text-3xl font-black text-green-400">
                  🏆 {winner === socket.id ? "YOU WON!" : "GAME OVER!"}
                </h2>
                <p className="text-gray-400 mt-2">
                  {winner === socket.id
                    ? "Amazing! You defeated your opponent."
                    : "Better luck next time!"}
                </p>
              </div>
            ) : (
              <p className="text-gray-400">
                {!players.length
                  ? "Waiting for another player to join the arena..."
                  : isMyTurn
                  ? "⚡ It's your turn. Make your move!"
                  : "⌛ Waiting for your opponent..."}
              </p>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-600 text-xs tracking-widest">
          POWERED BY SOCKET.IO • REAL-TIME MULTIPLAYER
        </div>

      </div>
    </div>
  );
};

export default App;
