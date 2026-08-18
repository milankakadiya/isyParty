
import { messages } from "@src/models/messages";
import { quotes } from "@src/models/quotes";
import { room } from "@src/models/room";
import { service } from "@src/models/service";
import { user } from "@src/models/user";
import { Op, Sequelize, Transaction } from "sequelize";
import FirebasService from "@src/utils/pushNotification";
import { Server, DefaultEventsMap } from "socket.io";


export class SocketService {

    public isRoomExist = async (
        socket: any,
        io: any,
        data: any
    ): Promise<any> => {
        const { customerId, vendorId, serviceId, userId } = data;
        let quoteRes: any;
        console.log("is private room exist.");
        const isRoom: any = await room.findOne({
            where: {
                [Op.and]: [
                    { customerId: customerId },
                    { vendorId: vendorId },
                    { serviceId: serviceId }
                ]
            },
        });

        if (!isRoom) {
            throw new Error("Room doesn't exist.");
        }

        const serviceData = await service.findOne({ where: { id: serviceId }, attributes: ["id", "title", "serviceCategoryId", "media"] })
        await messages.update({ isReadByReceiver: true }, { where: { [Op.and]: [{ roomId: isRoom.id }, { userId: { [Op.ne]: userId } }] } });

        const allMessage: any = await messages.findAll({
            where: { roomId: isRoom.id },
            order: [["createdAt", "desc"]],
            include: [
                {
                    as: "user",
                    model: user,
                    attributes: ["id", "fullName", "roleId", "profile"],
                },
            ],
        });

        socket.join(isRoom.id);

        const filteredMessages = await Promise.all(
            allMessage.map(async (msg: any) => {
                const receiverId = msg.userId == customerId ? vendorId : customerId;
                const userRes: any = await user.findOne({ where: { id: receiverId }, attributes: ["id", "fullName", "roleId", "profile"] })
                if (msg.typeId !== 1) {
                    quoteRes = await quotes.findOne({
                        where: { id: msg.quoteId },
                        include: [
                            {
                                as: "customer",
                                model: user,
                                attributes: ["id", "profile"]
                            },
                            {
                                as: "vendor",
                                model: user,
                                attributes: ["id", "profile"]
                            }
                        ]
                    })
                }

                return {
                    messageId: msg.id,
                    customerId,
                    vendorId,
                    senderId: msg.userId,
                    senderRoleId: msg.roleId,
                    receiverData: userRes,
                    quoteData: quoteRes,
                    quoteId: msg.quoteId,
                    roomId: msg.roomId,
                    message: msg.message,
                    timeStamp: msg.createdAt,
                    typeId: msg.typeId,
                    serviceData: serviceData

                };
            })
        );
        const reversedMessages = filteredMessages.reverse();
        io.to(isRoom.id).emit("initialMessages", reversedMessages);
        return;
    };

    public sendMessage = async (
        socket: any,
        io: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>,
        data: any,
        transaction: Transaction,
        connectedUsers: Map<any, any>
    ): Promise<any> => {
        const { customerId, vendorId, message, serviceId, senderId, roomId, senderRoleId, reqQuote, sendQuote, quoteId } = data;
        const receiverId = senderId == customerId ? vendorId : customerId;
        var roomData: any;
        var roomID: any;
        var quoteID: any;
        var typeID: any = 1;
        var reqQuoteData: any;
        var quoteData: any;

        if (roomId) {
            const roomExist: any = await room.findOne({
                where: {
                    // [Op.or]: [
                    //     { customerId: customerId },
                    //     { vendorId: vendorId },
                    //     { serviceId: serviceId }
                    // ]
                    id: roomId
                },
            });
            if (!roomExist) {
                throw new Error("Room doesn't exist.");
            }
            roomID = roomId
            roomData = roomExist
        }
        else {
            roomData = await room.create({ ...data }, { transaction })
            roomID = roomData.id
        }

        const [userRes, senderData] = await Promise.all([
            user.findOne({ where: { id: receiverId }, attributes: ["id", "fullName", "roleId", "profile"] }),
            user.findOne({ where: { id: senderId }, attributes: ["id", "fullName", "roleId", "profile"] })
        ])
        if (!userRes || !senderData) {
            throw new Error("User doesn't exist.")
        }

        if (reqQuote) {
            quoteData = await quotes.create({ ...reqQuote }, { transaction });
            if (!quoteData) {
                throw new Error("Error while requesting a quote.");
            }
            quoteID = quoteData.id
            typeID = 2
        }

        if (quoteId) {
            await quotes.update({ ...sendQuote }, { where: { id: quoteId }, transaction })
            quoteData = await quotes.findOne({
                where: { id: quoteId }, include: [
                    {
                        as: "customer",
                        model: user,
                        attributes: ["id", "profile"]
                    },
                    {
                        as: "vendor",
                        model: user,
                        attributes: ["id", "profile"]
                    }
                ], transaction
            })
            quoteID = quoteId
            typeID = 3

        }

        const targetSocketId = connectedUsers.get(receiverId);
        const socketRoomMembers = io.sockets.adapter.rooms.get(roomID);
        const roomHasMember = socketRoomMembers?.has(targetSocketId);

        const messageCreate: any = await messages.create(
            { userId: senderId, roomId: roomID, message, roleId: senderRoleId, quoteId: quoteID, typeId: typeID, isReadByReceiver: roomHasMember ? true : false },
            { transaction }
        );
        if (!roomHasMember) {
            const pushNotificationData: Record<string, string> = {
                roomId: roomID?.toString(),
                senderId: senderId?.toString(),
            }
            if (senderData?.fullName) pushNotificationData["senderName"] = senderData?.fullName ?? undefined
            if (senderData?.profile) pushNotificationData["senderProfile"] = senderData?.profile ?? undefined
            FirebasService.sendPushNotificationToUser(userRes.id, {
                title: "Hai ricevuto un nuovo messaggio",
                body: message,
                data: pushNotificationData
            }, false)
        }

        if (!messageCreate) {
            throw new Error("Not able to create Message.");
        }

        const serviceData = await service.findOne({ where: { id: serviceId }, attributes: ["id", "title", "serviceCategoryId", "media"] })

        io.to(roomId).emit("message", {
            messageId: messageCreate.id,
            customerId,
            vendorId,
            senderId,
            senderRoleId: senderRoleId,
            receiverData: userRes,
            quoteData: quoteData,
            quoteId: quoteID,
            roomId: roomID,
            message,
            timeStamp: messageCreate.createdAt,
            typeId: typeID,
            serviceData: serviceData

        });
        // const targetSocketId = connectedUsers.get(receiverId);
        if (targetSocketId) io.to(targetSocketId).emit('updateRoomList')

        return;
    };

    public getAllRooms = async (
        socket: any,
        io: any,
        data: any,
    ): Promise<any> => {
        const { userId, search } = data
        const whereClause: any = {
            [Op.or]: [
                { customerId: userId },
                { vendorId: userId },
            ],
        };

        // Add the search filter only if `search` exists
        if (search) {
            whereClause[Op.and] = {
                [Op.or]: [
                    { "$vendorData.fullName$": { [Op.like]: `%${search}%` } },
                    { "$customerData.fullName$": { [Op.like]: `%${search}%` } },
                    { "$serviceData.Title$": { [Op.like]: `%${search}%` } },
                ],
            };
        }

        const roomData: any = await room.findAndCountAll({
            where: whereClause,
            include: [
                {
                    as: "vendorData",
                    model: user,
                    attributes: ["id", "fullName", "profile"],
                    required: true,
                },
                {
                    as: "customerData",
                    model: user,
                    attributes: ["id", "fullName", "profile"],
                    required: true,
                },
                {
                    as: "serviceData",
                    model: service,
                    attributes: ["id", "Title", "media"],
                    required: true,
                }
            ],
            attributes: {
                include: [
                    [
                        Sequelize.literal(`(
                      SELECT message
                      FROM messages
                      WHERE messages.roomId = room.id
                      ORDER BY messages.createdAt DESC
                      LIMIT 1
                    )`),
                        "lastMessageContent",
                    ],
                    [
                        Sequelize.literal(`(
                      SELECT createdAt
                      FROM messages
                      WHERE messages.roomId = room.id
                      ORDER BY messages.createdAt DESC
                      LIMIT 1
                    )`),
                        "lastMessageTime",
                    ],
                    [
                        Sequelize.literal(`(
                      SELECT COUNT(*)
                      FROM messages
                      WHERE messages.roomId = room.id AND messages.isReadByReceiver = false AND messages.userId != ${userId}
                    )`),
                        "unreadCount",
                    ],
                ],
            },
            order: [["lastMessageTime", "DESC"]]
        })
        socket.emit("allRooms", {
            roomData
        });

    }
}