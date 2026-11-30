import React, { useEffect, useState } from 'react'
import socket from "./socket.js";

const App = () => {

  const [players, setPlayers] = useState([]);
  const [boards, setBoards] = useState(Array(9).fill(null));
  const [currentTurn,setCurrentTurn] = useState(null);

  useEffect(() => {
     socket.on("connect",() => {
         console.log("connected",socket.id);
     })

     socket.on("game-start",(data) =>{
        setPlayers(data.players);
        setCurrentTurn(data.currentTurn);
     })

     socket.on("move-updated",(data)=>{
        setBoards(data.board);
        setCurrentTurn(data.currentTurn);
     })

     socket.on("disconnect",() => {
        console.log("Disconnected");
     })

     return () => {
        socket.off("connect");
        socket.off("disconnect");
     }
  },[])

  const handleSend = (index) => {
     
     socket.emit("marked",{
        index
     })
  }
  const arr = [0,1,2,3,4,5,6,7,8];
  return (
    <div className="min-h-screen bg-gray-900">
      <h1 className="text-white text-5xl text-center pt-10">Tic Tac Toe</h1>
      {players.length && <h1 className="text-white text-center mt-10 text-2xl">Room Joined <span className="text-orange-600">{players[0]+players[1]}</span></h1>}
       <div className="ml-170 mt-20 grid grid-cols-3 grid-rows-3 gap-4 w-[350px]">
         {boards.map((a,index) => {
            return <button 
             key={index} 
             onClick={() => handleSend(index)}
             className="h-[100px] w-[100px] bg-green-500 border border-black">
              {a}
            </button> 
         })}
       </div>
       <br></br>
       <h1>{players.length 
       ? <div className="text-white text-2xl text-center">{ players[0] } vs {players[1] }</div>
       : ""}</h1>
    </div>
  )
}

export default App
