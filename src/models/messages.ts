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
import { room } from "./room";
import { user } from "./user";

export interface messagesI {
    id?: number;
    userId?: number;
    roomId?: number;
    quoteId?: number;
    roleId?: number;
    message?: string;
    typeId?: number;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
    isReadByReceiver?: boolean;
}

@Table({
    modelName: "messages",
    tableName: "messages",
    timestamps: true,
})
export class messages extends Model<messagesI> {
    @BelongsTo((): typeof user => user)
    public user: typeof user;

    @BelongsTo((): typeof room => room)
    public room: typeof room;

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @ForeignKey((): typeof user => user)
    @Column(DataType.INTEGER)
    public userId: number;

    @ForeignKey((): typeof room => room)
    @Column(DataType.INTEGER)
    public roomId: number;

    @Column(DataType.INTEGER)
    public roleId: number;

    @Column(DataType.INTEGER)
    public quoteId: number;

    @Column(DataType.TEXT)
    public message: string;

    @Column(DataType.INTEGER)
    public typeId: number;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

    @Column(DataType.DATE)
    public deletedAt: Date;

    @Column({ type: DataType.BOOLEAN, defaultValue: false })
    public isReadByReceiver?: boolean;

    @Column({
        type: DataType.VIRTUAL,
        get() {
            return getStatusName(this.getDataValue("typeId"));
        },
    })
    public statusName: string
}

const getStatusName = (type: any) => {
    if (type === 1) return "Message";
    if (type === 2) return "Req a quote";
    if (type === 3) return "Send quote";
    return "";
};
