import React, { useEffect } from 'react'
import {io} from "socket.io-client";

const App = () => {
  const socket = io("http://localhost:2001",{
      autoConnect:true
  })

  useEffect(() => {
     socket.on("connect",() => {
         console.log("connected",socket.id);
     })

     socket.emit("message","hello from frontend")

     socket.on("disconnect",() => {
        console.log("Disconnected");
     })

     return () => {
        socket.off("connect");
        socket.off("disconnect");
     }
  },[])

  const handleSend = (index) => {
     socket.emit("BoxClickd",{
        index:index,
        message:"Box clicked from Frontend"
     })
  }
  const arr = [0,1,2,3,4,5,6,7,8];
  return (
    <div className="min-h-screen bg-gray-900">
      <h1 className="text-white text-5xl text-center pt-10">Tic Tac Toe</h1>
       <div className="ml-170 mt-20 grid grid-cols-3 grid-rows-3 gap-4 w-[350px]">
         {arr.map((a,index) => {
            return <button 
             key={index} 
             onClick={() => handleSend(index)}
            className="h-[100px] w-[100px] bg-green-500 border border-black">
                 
            </button> 
         })}
       </div>
    </div>
  )
}

export default App
