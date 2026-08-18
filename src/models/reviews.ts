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
import { service } from "./service";
import { user } from "./user";

export interface reviewsI {
    id?: number;
    customerId?: number;
    serviceId?: number;
    communication?: number;
    statusId?: number;
    workOnTime?: number;
    professionalism?: number;
    review?: number;
    reviewMsg?: string;
    image?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "reviews",
    tableName: "reviews",
    timestamps: true,
    paranoid: true,
})
export class reviews extends Model<reviewsI> {
    @BelongsTo((): typeof service => service, "serviceId")
    public serviceData: typeof service;

    @BelongsTo((): typeof user => user, "customerId")
    public customerData: typeof user;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @ForeignKey((): typeof service => service)
    @Column(DataType.INTEGER)
    public serviceId: number;

    @ForeignKey((): typeof user => user)
    @Column(DataType.INTEGER)
    public customerId: number;

    @Column(DataType.INTEGER)
    public communication: number;

    @Column(DataType.INTEGER)
    public workOnTime: number;

    @Column(DataType.INTEGER)
    public professionalism: number;

    @Column(DataType.INTEGER)
    public review: number;

    @Column(DataType.TEXT)
    public reviewMsg: string;

    @Column(DataType.TEXT)
    public image: string;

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


