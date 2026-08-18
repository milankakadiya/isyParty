import { user } from "@src/models/user";
import { vendorProfile } from "@src/models/vendorProfile";
import { vendorSubscription } from "@src/models/vendorSubscriptions";
import { Op } from "sequelize";

export class WebhookService {
    public handleRevenueCatWebhook = async (eventData: any) => {
        if (
            !process?.env?.REVENUECAT_ENV ||
            process?.env?.REVENUECAT_ENV?.toLowerCase() !==
            eventData?.environment?.toLowerCase()
        )
            return { success: false };

        const userId = eventData?.app_user_id || eventData?.original_app_user_id;
        const userData = await user.findOne({
            where: { id: userId },
            include: {
                model: vendorProfile,
                as: "vendorProfile",
                required: true,
            },
        });
        if (!userId || !userData) throw { success: false };

        const vendorId = (userData.vendorProfile as any).id
        const expiryDate = new Date(eventData?.expiration_at_ms)

        const vendorSub = await vendorSubscription.findOne({ where: { userId: userData.id, expiryDate: { [Op.gte]: new Date() } } })
        const subscriptionPlanId = eventData?.product_id?.split(":")?.[0]?.toLowerCase() || "isyparty_base_monthly"
        const subscriptionType = subscriptionPlanId.includes("base") ? 'base_access' : 'premium_access'
        const purchasedAt = new Date(eventData?.purchased_at_ms)
        if (vendorSub) {
            vendorSub.subscriptionType = subscriptionType
            vendorSub.subscriptionPlanId = subscriptionPlanId
            vendorSub.expiryDate = expiryDate
            vendorSub.purchasedAt = purchasedAt
            await vendorSub.save()
        } else {
            await vendorSubscription.create({
                userId: userData.id,
                vendorId,
                expiryDate,
                subscriptionType,
                subscriptionPlanId,
                purchasedAt,
            } as any)
        }
        return { success: true }
    };
}
