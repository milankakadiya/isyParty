import {
    AllowNull,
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

export interface pushNotificationI {
    id?: number;
    title?: string;
    details?: string;
    imageUrl?: string;
    data?: JSON;
    userId?: number;
    groupCode?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "pushNotification",
    tableName: "pushNotification",
    timestamps: true,
})
export class pushNotification extends Model<pushNotificationI> {
    @BelongsTo((): typeof user => user, "userId")
    public user: typeof user;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @Column(DataType.TEXT)
    public title: string;

    @Column(DataType.TEXT)
    public details: string;

    @Column(DataType.TEXT)
    public imageUrl: string;

    @Column(DataType.JSON)
    public data: JSON;

    @ForeignKey(() => user)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    public userId: number;

    @Column(DataType.STRING)
    public groupCode: string;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

    @Column(DataType.DATE)
    public deletedAt: Date;
}