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
import { reviews } from "./reviews";

export interface reportsI {
    id?: number;
    reviewId?: number;
    serviceId?: number;
    userId?: number;
    reportTypeId?: number;
    report?: string;
    statusId?: number;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "reports",
    tableName: "reports",
    timestamps: true,
    paranoid: true,
})
export class reports extends Model<reportsI> {
    @BelongsTo((): typeof service => service, "serviceId")
    public serviceData: typeof service;

    @BelongsTo((): typeof reviews => reviews, "reviewId")
    public reviewData: typeof reviews;

    @BelongsTo((): typeof user => user, "userId")
    public userData: typeof user;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @ForeignKey((): typeof service => service)
    @Column(DataType.INTEGER)
    public serviceId: number;

    @ForeignKey((): typeof service => service)
    @Column(DataType.INTEGER)
    public reviewId: number;

    @ForeignKey((): typeof user => user)
    @Column(DataType.INTEGER)
    public userId: number;

    @Column(DataType.INTEGER)
    public reportTypeId: number;

    @Column(DataType.STRING)
    public report: string;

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

    @Column({
        type: DataType.VIRTUAL,
        get() {
            return getReportName(this.getDataValue("reportTypeId"));
        },
    })
    public reportTypeName: string;

}

const getStatusName = (type: any) => {
    if (type === 1) return "InProgress";
    if (type === 2) return "Solved";
    return "";
};
const getReportName = (type: any) => {
    if (type === 1) return "Review";
    if (type === 2) return "Service";
    return "";
};


