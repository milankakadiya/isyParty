import * as admin from "firebase-admin";
import 'dotenv/config';
import { user } from "@src/models/user";
import { pushNotification } from "@src/models/pushNotification";

class FirebaseService {
    constructor() {
        if (!process.env.FIREBASE_CONFIG) { throw new Error("Firebase Config not setup") }
        const FIREBASE_CONFIG = JSON.parse(Buffer.from(process.env.FIREBASE_CONFIG, 'base64').toString('utf-8'));
        if (admin.apps && admin.apps.length === 0) {
            admin.initializeApp({ credential: admin.credential.cert(FIREBASE_CONFIG) })
        }
    }

    public sendPushNotification = async (tokens: string | string[], notificationData: { body: string, title: string, image?: string, data?: Record<string, string> }) => {
        const { body, title, image, data: additionalData = {} } = notificationData
        const response = await admin.messaging().sendEachForMulticast({
            tokens: typeof tokens === "string" ? [tokens] : tokens,
            notification: { body, imageUrl: image, title },
            data: additionalData
        })
        console.log(`Notification Sent with title =>>>>  ${title} >>>>>>>>>>>> `, JSON.stringify(response));
        return response
    }

    public sendPushNotificationToUser = async (userId: number, notificationData: { body: string, title: string, image?: string, data?: Record<string, string> }, shouldStoreInDB: boolean = true) => {
        const userData = await user.findOne({ where: { id: userId }, attributes: ['id', 'fcmToken'] });
        if (!userData) return null;
        const notification: any = {
            title: notificationData.title,
            details: notificationData.body,
            imageUrl: notificationData.image ?? undefined,
            userId: userData.id,
            data: notificationData.data,
        }
        if (userData.fcmToken) {
            await this.sendPushNotification(userData.fcmToken, notification)
        }

        if (shouldStoreInDB) {
            await pushNotification.create(notification)
        }

    }
}

export default new FirebaseService();
