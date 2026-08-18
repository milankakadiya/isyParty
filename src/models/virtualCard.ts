import {
    AutoIncrement,
    BelongsTo,
    Column,
    DataType,
    ForeignKey,
    Model,
    PrimaryKey,
    Table,
} from "sequelize-typescript";
import { virtualCardCategories } from "./virtualCardCategories";

export interface virtualCardI {
    id?: number;
    virtualCardCategoryId?: number;
    image?: string;
    statusId?: number;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "virtualCard",
    tableName: "virtualCard",
    timestamps: true,
    paranoid: true,
})
export class virtualCard extends Model<virtualCardI> {
    @BelongsTo((): typeof virtualCardCategories => virtualCardCategories, "virtualCardCategoryId")
    public virtualCardCategories: typeof virtualCardCategories;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @ForeignKey(() => virtualCardCategories)
    @Column(DataType.INTEGER)
    public virtualCardCategoryId: number;

    @Column(DataType.TEXT)
    public image: string;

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
            return getStatusName(this.getDataValue("statusId"));
        },
    })
    public statusName: string;

}

const getStatusName = (type: any) => {
    if (type === 1) return "approved";
    if (type === 2) return "deleted";
    return "";
};



