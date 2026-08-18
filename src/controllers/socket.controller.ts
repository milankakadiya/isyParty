import { sequelize } from "@src/config/database";
import { SocketService } from "@src/services/socket.service";
import { Server, DefaultEventsMap } from "socket.io";

export class SocketController {
    /**
     * @param __service
     */

    public constructor(public __service: SocketService) { }
    /**
     *
     * @param req
     * @param res
     * @param next
     */

    public isRoomExist = async (socket: any, io: any, data: any) => {

        try {
            let message = "Room already exist.";
            // const body = await sendMessageSchema.validateAsync(data);
            const response: any = await this.__service.isRoomExist(
                socket,
                io,
                data,

            );
        } catch (error: any) {
            console.log("error ", error.message);
            socket.emit("isRoomExistError", error.message);
        }

    };

    public getAllRooms = async (socket: any, io: any, data: any) => {
        try {
            let message = "Room already exist.";
            // const body = await sendMessageSchema.validateAsync(data);
            const response: any = await this.__service.getAllRooms(
                socket,
                io,
                data,

            );
        } catch (error: any) {
            socket.emit("getAllRoomsError", error.message);
        }
    };

    public sendMessage = async (socket: any, io: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>, data: any, connectedUsers: Map<any, any>) => {
        try {
            const transaction = await sequelize.transaction();
            try {
                let message = "Message send successfully.";
                // const body = await sendMessageSchema.validateAsync(data);
                const response: any = await this.__service.sendMessage(
                    socket,
                    io,
                    data,
                    transaction,
                    connectedUsers
                );
                await transaction.commit();
            } catch (error: any) {
                console.log("error ", error.message);

                if (transaction) {
                    transaction.rollback();
                }

                socket.emit("sendMessageError", error.message);
            }
        } catch (error: any) {
            console.log(error);
        }
    };

}