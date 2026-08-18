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
import { service } from "./service";

export interface roomI {
    id?: number;
    customerId?: number;
    vendorId?: number;
    serviceId?: number;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "room",
    tableName: "room",
    timestamps: true,
})
export class room extends Model<roomI> {
    @BelongsTo((): typeof user => user, "customerId")
    public customerData: typeof user;

    @BelongsTo((): typeof user => user, "vendorId")
    public vendorData: typeof user;

    @BelongsTo((): typeof service => service, "serviceId")
    public serviceData: typeof service;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @ForeignKey((): typeof user => user)
    @Column(DataType.INTEGER)
    public customerId: number;

    @ForeignKey((): typeof user => user)
    @Column(DataType.INTEGER)
    public vendorId: number;

    @ForeignKey((): typeof service => service)
    @Column(DataType.INTEGER)
    public serviceId: number;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

    @Column(DataType.DATE)
    public deletedAt: Date;
}