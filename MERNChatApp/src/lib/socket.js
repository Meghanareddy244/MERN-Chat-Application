import {io} from "socket.io-client";

let socket = null;

export function getSocket(user,url=import.meta.env.API_URL || "http://localhost:5000"){
    if(!socket){
        socket = io(url, {
            auth: { user },
            withCredentials: true,
            transports: ["websocket"],
        });
    }
    return socket;
}

export function disconnectSocket(){
    if(socket){
        socket.disconnect();
        socket = null;
    }
}