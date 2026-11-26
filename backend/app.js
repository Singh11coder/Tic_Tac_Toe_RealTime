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
const turn = false;
io.on("connection",(socket) => {
    console.log("User Connected",socket.id);

    socket.on("BoxClickd",(data) =>{
       console.log(data);
    })

})



server.listen(2001,() => {
   console.log(`Server started at ${2001} port`);  
})