import {
	AutoIncrement,
	Column,
	DataType,
	Model,
	PrimaryKey,
	Table,
} from "sequelize-typescript";

export interface AppInfoI {
	id?: number;
	aboutApp?: string;
	privacyPolicy?: string;
	termsOfUse?: string;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}

@Table({
	modelName: "appInfo",
	tableName: "appInfo",
	timestamps: true,
	paranoid: true,
})
export class appInfo extends Model<AppInfoI> {
	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	public id: number;

	@Column(DataType.TEXT)
	public aboutApp: string;

	@Column(DataType.TEXT)
	public privacyPolicy: string;

	@Column(DataType.TEXT)
	public termsOfUse: string;

	@Column(DataType.DATE)
	public createdAt: Date;

	@Column(DataType.DATE)
	public updatedAt: Date;

	@Column(DataType.DATE)
	public deletedAt: Date;
}

