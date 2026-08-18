import {
	AutoIncrement,
	BeforeDestroy,
	BelongsTo,
	Column,
	DataType,
	HasOne,
	Model,
	PrimaryKey,
	Table,
} from "sequelize-typescript";
import { vendorProfile } from "./vendorProfile";
import { vendorSubscription } from "./vendorSubscriptions";

export interface UserI {
	id?: number;
	fullName?: string;
	email?: string;
	phone?: string;
	password?: string | null;
	statusId?: number;
	roleId?: number;
	OTP?: number | null;
	suspendedDays?: number;
	forgotPassOTP?: number;
	emailVerified?: boolean;
	isOtpUsed?: boolean;
	isForgotPassOtpUsed?: boolean;
	otpCreatedAt?: Date;
	forgotPassOtpCreatedAt?: Date;
	suspendedOn?: Date;
	profile?: string;
	address?: string;
	fcmToken?: string;
	plan?: string;
	purchaseDate?: string;
	isActive?: boolean;
	allowLocationAccess?: boolean;
	receiveNotifications?: boolean;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date;
	loginType?: string | null;
	socialId?: string | null
}

@Table({
	modelName: "user",
	tableName: "users",
	timestamps: true,
	paranoid: true,
})
export class user extends Model<UserI> {

	@HasOne((): typeof vendorProfile => vendorProfile)
	public vendorProfile: typeof vendorProfile;

	@HasOne((): typeof vendorSubscription => vendorSubscription)
	public subscription: typeof vendorSubscription;

	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	public id: number;

	@Column(DataType.TEXT)
	public fullName: string;

	@Column(DataType.STRING)
	public email: string;

	@Column(DataType.STRING)
	public phone: string;

	@Column(DataType.STRING)
	public password: string;

	@Column(DataType.STRING)
	public profile: string;

	@Column(DataType.STRING)
	public fcmToken: string;

	@Column(DataType.INTEGER)
	public roleId: number;

	@Column(DataType.INTEGER)
	public statusId: number;

	@Column(DataType.INTEGER)
	public OTP: number;

	@Column(DataType.INTEGER)
	public suspendedDays: number;

	@Column(DataType.INTEGER)
	public forgotPassOTP: number;

	@Column(DataType.STRING)
	public purchaseDate: string;

	@Column(DataType.TINYINT)
	public isActive: boolean;

	@Column(DataType.STRING)
	public plan: string;

	@Column(DataType.TEXT)
	public address: string;

	@Column({
		type: DataType.TINYINT,
		defaultValue: false,
	})
	public emailVerified: boolean;

	@Column({
		type: DataType.TINYINT,
		defaultValue: false,
	})
	public receiveNotifications: boolean;

	@Column({
		type: DataType.TINYINT,
		defaultValue: false,
	})
	public allowLocationAccess: boolean;

	@Column({
		type: DataType.TINYINT,
		defaultValue: false,
	})
	public isOtpUsed: boolean;

	@Column({
		type: DataType.TINYINT,
		defaultValue: false,
	})
	public isForgotPassOtpUsed: boolean;

	@Column({
		type: DataType.TINYINT,
		defaultValue: false,
	})
	public isArchived: boolean;

	@Column(DataType.DATE)
	public otpCreatedAt: Date;

	@Column(DataType.DATE)
	public forgotPassOtpCreatedAt: Date;

	@Column(DataType.DATE)
	public createdAt: Date;

	@Column(DataType.DATE)
	public updatedAt: Date;

	@Column(DataType.DATE)
	public deletedAt: Date;

	@Column(DataType.DATE)
	public suspendedOn: Date;

	@Column(DataType.STRING)
	public loginType: string;

	@Column(DataType.STRING)
	public socialId: string;

	@Column({
		type: DataType.VIRTUAL,
		get() {
			return getRoleName(this.getDataValue("roleId"));
		},
	})
	public roleName: string;

	@Column({
		type: DataType.VIRTUAL,
		get() {
			return getStatusName(this.getDataValue("statusId"));
		},
	})
	public statusName: string;

	@BeforeDestroy
	static async setArchivedFlag(instance: user) {
		instance.isArchived = true;
		await instance.save();
	}
}

const getRoleName = (type: any) => {
	if (type === 1) return "customer";
	if (type === 2) return "vendor";
	if (type === 3) return "admin";
	return "";
};

const getStatusName = (type: any) => {
	if (type === 1) return "pending";
	if (type === 2) return "approved";
	if (type === 3) return "suspend";
	if (type === 4) return "reject";
	if (type === 5) return "deleted";
	return "";
};
