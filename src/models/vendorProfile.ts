import {
	AutoIncrement,
	BelongsTo,
	Column,
	DataType,
	ForeignKey,
	HasMany,
	Model,
	PrimaryKey,
	Table,
} from "sequelize-typescript";
import { user } from "./user";
import { vendorBoost } from "./vendorBoosts";
import { cities } from "./cities";

export interface vendorProfileI {
	id?: number;
	business?: string;
	city?: string;
	zipCode?: string;
	taxId?: string;
	userId?: number;
	statusId?: number;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date | null;
}

@Table({
	modelName: "vendorProfile",
	tableName: "vendorProfile",
	timestamps: true,
	paranoid: true,
})
export class vendorProfile extends Model<vendorProfileI> {
	@BelongsTo((): typeof user => user, "userId")
	public user: typeof user;

	@HasMany((): typeof vendorBoost => vendorBoost)
	public vendorBoosts: typeof vendorBoost[];

	@BelongsTo((): typeof cities => cities, 'city')
	public cities: typeof cities;

	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	public id: number;

	@ForeignKey(() => user)
	@Column(DataType.INTEGER)
	public userId: number;

	@Column(DataType.TEXT)
	public business: string;

	@ForeignKey(() => cities)
	@Column(DataType.INTEGER)
	public city: number;

	@Column(DataType.TEXT)
	public zipCode: string;

	@Column(DataType.TEXT)
	public taxId: string;

	@Column({
		type: DataType.INTEGER,
		defaultValue: 1,
	})
	public statusId: number;

	@Column(DataType.DATE)
	public createdAt: Date;

	@Column(DataType.DATE)
	public updatedAt: Date;

	@Column(DataType.DATE)
	public deletedAt: Date;

	@Column({
		type: DataType.VIRTUAL,
		get() {
			return getStatusValue(this.getDataValue("statusId"));
		},
	})
	public statusName: string;
}

const getStatusValue = (type: any) => {
	if (type === 1) return "pending";
	if (type === 2) return "approved";
	if (type === 3) return "decline";
	return "";
};

