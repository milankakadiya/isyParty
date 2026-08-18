import { appInfo } from "./appInfo";
import { badges } from "./badges";
import { categories } from "./categories";
import { likes } from "./likes";
import { messages } from "./messages";
import { pushNotification } from "./pushNotification";
import { quotes } from "./quotes";
import { reports } from "./reports";
import { reviews } from "./reviews";
import { room } from "./room";
import { service } from "./service";
import { serviceLikes } from "./serviceLikes";
import { subscriptionConfigsModel } from "./subscriptionConfigs";
import { updateService } from "./updateService";
import { user } from "./user";
import { vendorBoost } from "./vendorBoosts";
import { vendorProfile } from "./vendorProfile";
import { vendorSubscription } from "./vendorSubscriptions";
import { virtualCard } from "./virtualCard";
import { virtualCardCategories } from "./virtualCardCategories";
import { cities } from "./cities";

type ModelType = any;

export const models: ModelType = [
  user,
  appInfo,
  vendorProfile,
  service,
  serviceLikes,
  quotes,
  likes,
  updateService,
  categories,
  room,
  messages,
  virtualCard,
  badges,
  reviews,
  pushNotification,
  virtualCardCategories,
  reports,
  vendorSubscription,
  vendorBoost,
  subscriptionConfigsModel,
  cities,
];
