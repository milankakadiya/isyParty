import { subscriptionConfigsModel } from "@src/models/subscriptionConfigs";

export class SubscriptionConfigsService {
    public async createSubscriptionConfigs(body: any) {
        const { skuId, serviceCount, price } = body
        const checkConfigExists = await subscriptionConfigsModel.findOne({ where: { skuId } })
        if (checkConfigExists) throw new Error("Subscription Sku already exists.")
        const newData = await subscriptionConfigsModel.create({ skuId, serviceCount, price })
        return newData
    }

    public async updateSubscriptionConfigs(body: any) {
        const { id, serviceCount, price } = body
        const checkConfigExists = await subscriptionConfigsModel.findOne({ where: { id } })
        if (!checkConfigExists) throw new Error("Subscription config not found.")
        await subscriptionConfigsModel.update({ serviceCount, price }, { where: { id } })
        return { success: true }
    }

    public async getAllSubscriptionConfigs() {
        const subscriptionConfigs = await subscriptionConfigsModel.findAndCountAll()
        return subscriptionConfigs
    }

    public async getSubscriptionConfigsById(configId: number) {
        const subscriptionConfig = await subscriptionConfigsModel.findOne({ where: { id: configId } })
        return subscriptionConfig
    }

    public async deleteSubscriptionConfigsById(configId: number) {
        const subscriptionConfig = await subscriptionConfigsModel.destroy({ where: { id: configId } })
        return { success: true }
    }
}