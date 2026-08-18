import { Router, Request, Response } from "express";
import { userController } from "../controllers";
import { authenticateUser } from "@src/shared/authMiddleware";
import { authorizeUser } from "@src/shared/authorizeMiddleware";

export const userRouter: Router = Router();

userRouter.post("/createAccount", (...args: [Request, Response]) =>
  userController.createAccount(...args)
);

userRouter.post("/socialLogin", userController.loginWithSocialAccount);

userRouter.put("/user/basic-details", authenticateUser, userController.updateUserBasicDetails);

userRouter.post("/resendOtp", (...args: [Request, Response]) =>
  userController.resendOtp(...args)
);

userRouter.post("/validateOtp", (...args: [Request, Response]) =>
  userController.validateOtp(...args)
);

userRouter.post("/forgotPassword", (...args: [Request, Response]) =>
  userController.forgotPassword(...args)
);

userRouter.post("/changePassword", authenticateUser, userController.changePassword)


// userRouter.post("/changePassword", (...args: [Request, Response]) =>
//   userController.changePassword(...args)
// );

userRouter.post("/updatePassword", (...args: [Request, Response]) =>
  userController.updatePassword(...args)
);

userRouter.post("/editProfile", (...args: [Request, Response]) =>
  userController.editProfile(...args)
);

userRouter.post("/addUserRole", (...args: [Request, Response]) =>
  userController.addUserRole(...args)
);

userRouter.post("/loginUser", (...args: [Request, Response]) =>
  userController.loginUser(...args)
);

userRouter.post("/updateUserSettings", (...args: [Request, Response]) =>
  userController.updateUserSettings(...args)
);

userRouter.get("/getUserSettings", (...args: [Request, Response]) =>
  userController.getUserSettings(...args)
);

userRouter.get("/deleteAccount", (...args: [Request, Response]) =>
  userController.deleteAccount(...args)
);

/**@deprecated */
userRouter.post("/serviceLike", (...args: [Request, Response]) =>
  userController.serviceLike(...args)
);

userRouter.get("/getAllUsers", (...args: [Request, Response]) =>
  userController.getAllUsers(...args)
);

userRouter.get("/getUserDetailsById", (...args: [Request, Response]) =>
  userController.getUserDetailsById(...args)
);

userRouter.post("/addNewUserByAdmin", (...args: [Request, Response]) =>
  userController.addNewUserByAdmin(...args)
);

userRouter.post("/updateUserStatus", (...args: [Request, Response]) =>
  userController.updateUserStatus(...args)
);

userRouter.post("/requestQuote", (...args: [Request, Response]) =>
  userController.requestQuote(...args)
);

userRouter.post("/likeService", (...args: [Request, Response]) =>
  userController.likeService(...args)
);

userRouter.get("/getFavoriteServices", (...args: [Request, Response]) =>
  userController.getFavoriteServices(...args)
);

userRouter.post("/createVirtualCard", (...args: [Request, Response]) =>
  userController.createVirtualCard(...args)
);

userRouter.get("/getAllVirtualCards", (...args: [Request, Response]) =>
  userController.getAllVirtualCards(...args)
);

userRouter.post("/updateVirtualCardStatus", (...args: [Request, Response]) =>
  userController.updateVirtualCardStatus(...args)
);

userRouter.get("/getAllRooms", (...args: [Request, Response]) =>
  userController.getAllRooms(...args)
);

userRouter.post("/saveToken", (...args: [Request, Response]) =>
  userController.saveToken(...args)
);

userRouter.post("/sendPushNotifications", (...args: [Request, Response]) =>
  userController.sendPushNotifications(...args)
);

userRouter.get("/getAllPushNotifications", (...args: [Request, Response]) =>
  userController.getAllPushNotifications(...args)
);

userRouter.get("/user/notications", authenticateUser, authorizeUser(['customer', 'vendor']), userController.getLoggedInUserNotification)

userRouter.get("/getAllCombineUsers", (...args: [Request, Response]) =>
  userController.getAllCombineUsers(...args)
);

userRouter.get("/getDashboardInfo", (...args: [Request, Response]) =>
  userController.getDashboardInfo(...args)
);

// TODO: remove this api
userRouter.post("/addSubsInfo", (...args: [Request, Response]) =>
  userController.addSubsInfo(...args)
);

userRouter.post("/purchase/subscription", authenticateUser, userController.purchaseSubscription)

userRouter.post("/purchase/boost", authenticateUser, userController.purchaseBoost)

userRouter.post("/gift/subscription", authenticateUser, authorizeUser(['admin']), userController.giftSubscription)

userRouter.get("/user/me", authenticateUser, userController.getLoggedInUserDetails)

userRouter.delete("/user/notification/:notificationId", authenticateUser, authorizeUser(['customer', 'vendor']), userController.deleteUserNotification)

userRouter.delete("/user/delete/me", authenticateUser, authorizeUser(['customer', 'vendor']), userController.deleteMe)