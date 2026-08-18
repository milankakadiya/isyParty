import {
	AutoIncrement,
	Column,
	DataType,
	Model,
	PrimaryKey,
	Table,
	BelongsTo,
	ForeignKey
} from "sequelize-typescript";

import { user } from "./user";
import { service } from "./service";

export interface ServiceLikesI {
	id?: number;
	userId?: number;
	serviceId?: string;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}

@Table({
	modelName: "serviceLikes",
	tableName: "serviceLikes",
	timestamps: true,
})
export class serviceLikes extends Model<ServiceLikesI> {
	@BelongsTo((): typeof user => user, "userId")
	public user: typeof user;

	@BelongsTo((): typeof service => service, "serviceId")
	public service: typeof service;

	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	public id: number;

	@ForeignKey(() => user)
	@Column(DataType.INTEGER)
	public userId: number;

	@ForeignKey(() => service)
	@Column(DataType.INTEGER)
	public serviceId: number;

	@Column(DataType.DATE)
	public createdAt: Date;

	@Column(DataType.DATE)
	public updatedAt: Date;

	@Column(DataType.DATE)
	public deletedAt: Date;
}


