import {
    AutoIncrement,
    Column,
    DataType,
    Model,
    PrimaryKey,
    Table,
} from "sequelize-typescript";

export interface subscriptionConfigsI {
    id?: number;
    skuId?: string;
    serviceCount?: number;
    price?: number;
    createdAt?: Date;
    updatedAt?: Date;
}

@Table({
    modelName: "subscriptionConfigs",
    tableName: "subscriptionConfigs",
    timestamps: true,
})
export class subscriptionConfigsModel extends Model<subscriptionConfigsI> {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @Column(DataType.TEXT)
    public skuId: string;

    @Column(DataType.INTEGER)
    public serviceCount: number;

    @Column(DataType.FLOAT)
    public price: number;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

}


