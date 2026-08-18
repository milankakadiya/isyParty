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
import { user } from "./user";
import { service } from "./service";

export interface likesI {
    id?: number;
    serviceId?: number;
    customerId?: number;
    vendorId?: number;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
}

@Table({
    modelName: "likes",
    tableName: "likes",
    timestamps: true,
})
export class likes extends Model<likesI> {
    @BelongsTo((): typeof user => user, "customerId")
    public customer: typeof user;

    @BelongsTo((): typeof service => service, "serviceId")
    public service: typeof service;

    @BelongsTo((): typeof user => user, "vendorId")
    public vendor: typeof user;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @ForeignKey(() => user)
    @Column(DataType.INTEGER)
    public customerId: number;

    @ForeignKey(() => user)
    @Column(DataType.INTEGER)
    public vendorId: number;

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

