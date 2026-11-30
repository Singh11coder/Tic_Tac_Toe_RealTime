import http from "http";
import express from "express";
import {Server} from "socket.io";
const app = express();

const server = http.createServer(app);

const io = new Server(server,{
   cors:{
      origin:"http://localhost:5173"
   }
})
let waitingUser = null;
let games = new Map();
let board = ["","","","","","","","",""]
const winners = [
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,4,8],
    [2,4,6],
    [0,3,6],
    [1,4,7],
    [2,5,8]
] 
io.on("connection",(socket) => {
    console.log("User Connected",socket.id);
   
    socket.on("marked",(data) => {
       let index = data.index
       let roomId = socket.data.roomId;
       if(!roomId){
          return;
       }

       const game =games.get(roomId);
       if(!game){
          return;
       }

       if (!Number.isInteger(index) || index < 0 || index > 8) {
            return;
       }

       if (game.board[index] !== "") return;

       if(game.currentTurn != socket.id)return ;

       const symbol = game.players[0] == socket.id ? "X" : "O";

       game.board[index] = symbol;

       game.currentTurn = game.players[0] === socket.id
                ? game.players[1]
                : game.players[0];

       io.to(roomId).emit("move-updated", {
            board: game.board,
            currentTurn: game.currentTurn,
            lastMove: {
                index,
                symbol
            }
      });
    })

    if(waitingUser === null){
       waitingUser = socket;
    }
    else{
       const player1 = waitingUser;
       const player2 = socket;

       const roomId = player1.id + player2.id;
       player1.join(roomId);
       player2.join(roomId);

       player1.data.roomId = roomId;
       player2.data.roomId = roomId;

       const game ={
          roomId,
          players:[player1.id,player2.id],
          currentTurn:player1.id,
          board:Array(9).fill("")
       }

       games.set(roomId,game);

       io.to(roomId).emit("game-start",game);

       waitingUser = null;
    }

})

server.listen(2001,() => {
   console.log(`Server started at ${2001} port`);  
})