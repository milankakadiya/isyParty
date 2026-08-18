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

export interface quotesI {
    id?: number;
    customerId?: number;
    vendorId?: number;
    name?: string;
    email?: string;
    phone?: string;
    noOfGuests?: string;
    message?: string;
    rfqTitle?: string;
    noOfItems?: number;
    costPerItem?: number;
    discount?: number;
    details?: string;
    deliveryTime?: string;
    vendorEmail?: string;
    attachedFile?: string;
    totalCost?: number;
    date?: Date;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
}

@Table({
    modelName: "quotes",
    tableName: "quotes",
    timestamps: true,
    paranoid: true,
})
export class quotes extends Model<quotesI> {
    @BelongsTo((): typeof user => user, "customerId")
    public customer: typeof user;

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

    @Column(DataType.TEXT)
    public name: string;

    @Column(DataType.STRING)
    public email: string;

    @Column(DataType.STRING)
    public phone: string;

    @Column(DataType.STRING)
    public noOfGuests: string;

    @Column(DataType.TEXT)
    public message: string;

    @Column(DataType.TEXT)
    public rfqTitle: string;

    @Column(DataType.TEXT)
    public details: string;

    @Column(DataType.STRING)
    public deliveryTime: string;

    @Column(DataType.STRING)
    public vendorEmail: string;

    @Column(DataType.TEXT)
    public attachedFile: string;

    @Column(DataType.INTEGER)
    public noOfItems: number;

    @Column(DataType.INTEGER)
    public totalCost: number;

    @Column(DataType.INTEGER)
    public costPerItem: number;

    @Column(DataType.INTEGER)
    public discount: number;

    @Column(DataType.DATE)
    public date: Date;

    @Column(DataType.DATE)
    public createdAt: Date;

    @Column(DataType.DATE)
    public updatedAt: Date;

    @Column(DataType.DATE)
    public deletedAt: Date;
}

