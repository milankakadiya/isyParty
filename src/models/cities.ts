import {
	AutoIncrement,
	Column,
	DataType,
	Default,
	Model,
	PrimaryKey,
	Table,
} from "sequelize-typescript";

export interface citiesI {
	id?: number;
	name?: string;
	isActive?: boolean;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date | null;
}

@Table({
	modelName: "cities",
	tableName: "cities",
	timestamps: true,
	paranoid: true,
})
export class cities extends Model<citiesI> {

	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	public id: number;

	@Column(DataType.TEXT)
	public name: string;

	@Default(true)
	@Column(DataType.TINYINT)
	public isActive: boolean;

	@Column(DataType.DATE)
	public createdAt: Date;

	@Column(DataType.DATE)
	public updatedAt: Date;

	@Column(DataType.DATE)
	public deletedAt: Date;
}