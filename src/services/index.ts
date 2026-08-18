import { AppInfoService } from "./appInfo.service";
import { BadgesService } from "./badges.service";
import { CategoriesService } from "./categories.service";
import { FileService } from "./file.service";
import { Services } from "./services.service";
import { SocketService } from "./socket.service";
import { SubscriptionConfigsService } from "./subscriptionConfigs.service";
import { UserService } from "./user.service";
import { VendorService } from "./vendorProfile.service";
import { CitiesService } from "./cities.service";
import { WebhookService } from "./webhook.service";

const userService: UserService = new UserService();
const appInfoService: AppInfoService = new AppInfoService();
const vendorService: VendorService = new VendorService();
const servicesService: Services = new Services();
const categoriesService: CategoriesService = new CategoriesService();
const fileService: FileService = new FileService();
const socketService: SocketService = new SocketService();
const badgesService: BadgesService = new BadgesService();
const subscriptionConfigsService: SubscriptionConfigsService = new SubscriptionConfigsService();
const citiesService: CitiesService = new CitiesService();
const webhookService: WebhookService = new WebhookService();

export { userService, appInfoService, vendorService, servicesService, categoriesService, fileService, socketService, badgesService, subscriptionConfigsService, citiesService, webhookService };
