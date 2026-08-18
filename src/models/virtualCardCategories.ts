import {
    AutoIncrement,
    Column,
    DataType,
    Model,
    PrimaryKey,
    Table,
} from "sequelize-typescript";

export interface virtualCardCategoriesI {
    id?: number;
    name?: string;
    statusId?: number;
    // image?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "virtualCardCategories",
    tableName: "virtualCardCategories",
    timestamps: true,
    paranoid: true,
})
export class virtualCardCategories extends Model<virtualCardCategoriesI> {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @Column(DataType.TEXT)
    public name: string;

    // @Column(DataType.STRING)
    // public image: string;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

    @Column(DataType.DATE)
    public deletedAt: Date;


    @Column({
        type: DataType.INTEGER,
        defaultValue: 1,
    })
    public statusId: number;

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


