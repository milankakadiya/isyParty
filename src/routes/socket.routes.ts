import { socketController } from "../controllers";
import { Server } from "socket.io";
const connectedUsers = new Map();

export const socketRouter = (io: Server) => {
    io.on("connection", (socket) => {
        console.log("in socket connection");

        socket.on('register', (userId) => {
            connectedUsers.set(userId, socket.id);
            console.log(`User ${userId} connected with socket ${socket.id}`);
        });

        socket.on('disconnect', () => {
            for (const [userId, sId] of connectedUsers.entries()) {
                if (sId === socket.id) {
                    connectedUsers.delete(userId);
                    console.log(`User ${userId} disconnected`);
                    break;
                }
            }
        });

        socket.on('leaveRoom', (roomId) => {
            socket.leave(roomId);
        })


        socket.on("isRoomExist", (data) => {
            console.log("In isRoomExist action");
            socketController.isRoomExist(socket, io, data);
        });

        socket.on("sendMessage", (data) => {
            console.log("In sendMsg action");
            socketController.sendMessage(socket, io, data, connectedUsers);
        });
        socket.on("getAllRooms", (data) => {
            console.log("In getAllRooms action");
            socketController.getAllRooms(socket, io, data);
        });


    });
};