import {
  AllowNull,
  AutoIncrement,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  Unique,
} from "sequelize-typescript";
import { user, UserI } from "./user";
import { vendorProfile, vendorProfileI } from "./vendorProfile";

export interface vendorSubscriptionI {
  id: number;
  user: UserI;
  userId: number;
  vendor: vendorProfileI;
  vendorId: number;
  subscriptionType: string;
  subscriptionPlanId: string;
  purchasedAt: Date;
  expiryDate: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  isActive: boolean;
}

@Table({
  modelName: "vendorSubscriptions",
  tableName: "vendorSubscriptions",
  timestamps: true,
  paranoid: true,
})
export class vendorSubscription extends Model<vendorSubscriptionI> {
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

  @Column(DataType.STRING)
  public subscriptionType: string;

  @Column(DataType.TEXT)
  public subscriptionPlanId: string;

  @Column(DataType.DATE)
  public purchasedAt: Date;

  @Column(DataType.DATE)
  public expiryDate: Date;

  @Column(DataType.DATE)
  public createdAt: Date;

  @Column(DataType.DATE)
  public updatedAt: Date;

  @AllowNull(true)
  @Default(null)
  @Column(DataType.DATE)
  public deletedAt: Date;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      const expirationDate = this.getDataValue("expiryDate");
      const purchaseDate = this.getDataValue("purchasedAt");
      const currentDate = new Date();
      return purchaseDate <= currentDate && currentDate < expirationDate;
    },
  })
  public isActive: boolean;
}
