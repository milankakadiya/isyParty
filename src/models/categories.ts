import {
	AutoIncrement,
	Column,
	DataType,
	Model,
	PrimaryKey,
	Table,
} from "sequelize-typescript";

export interface categoriesI {
	id?: number;
	name?: string;
	image?: string;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date | null;
}

@Table({
	modelName: "categories",
	tableName: "categories",
	timestamps: true,
	paranoid: true,
})
export class categories extends Model<categoriesI> {

	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	public id: number;

	@Column(DataType.TEXT)
	public name: string;

	@Column(DataType.TEXT)
	public image: string;

	@Column(DataType.DATE)
	public createdAt: Date;

	@Column(DataType.DATE)
	public updatedAt: Date;

	@Column(DataType.DATE)
	public deletedAt: Date;
	

}


