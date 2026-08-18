import { AutoIncrement, BelongsTo, Column, DataType, ForeignKey, Model, PrimaryKey, Table, Unique } from "sequelize-typescript";
import { user, UserI } from "./user";
import { vendorProfile, vendorProfileI } from "./vendorProfile";
import { service, ServiceI } from "./service";

export interface VendorBoostI {
    id: number;
    user: UserI;
    userId: number;
    vendor: vendorProfileI;
    vendorId: number;
    service: ServiceI;
    serviceId: number;
    purchasedAt: Date;
    startDate: Date;
    endDate: Date;
    createdAt: Date;
    updatedAt: Date;
}

@Table({
    modelName: "vendorBoosts",
    tableName: "vendorBoosts",
    timestamps: true,
    paranoid: true,
})
export class vendorBoost extends Model<VendorBoostI> {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @BelongsTo((): typeof user => user, "userId")
    public user: typeof user;

    @ForeignKey(() => user)
    @Column(DataType.INTEGER)
    public userId: number;

    @BelongsTo((): typeof vendorProfile => vendorProfile, "vendorId")
    public vendor: typeof vendorProfile;

    @ForeignKey(() => vendorProfile)
    @Column(DataType.INTEGER)
    public vendorId: number;

    @BelongsTo((): typeof service => service, "serviceId")
    public service: typeof service;

    @ForeignKey(() => service)
    @Column(DataType.INTEGER)
    public serviceId: number;

    @Column(DataType.DATE)
    public purchasedAt: Date;

    @Column(DataType.DATE)
    public startDate: Date;

    @Column(DataType.DATE)
    public endDate: Date;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

}