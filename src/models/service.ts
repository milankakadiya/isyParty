import {
  AutoIncrement,
  BeforeDestroy,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { categories } from "./categories";
import { cities } from "./cities";
import { user } from "./user";
import { vendorProfile } from "./vendorProfile";

export interface ServiceI {
  id?: number;
  serviceCategoryId?: number;
  title?: string;
  price?: number;
  capacity?: number;
  about?: string;
  media?: JSON;
  address?: string;
  address2?: string;
  latitude?: string;
  longitude?: string;
  latitude2?: string;
  longitude2?: string;
  userId?: number;
  cityId?: number;
  vendorId?: number;
  rating?: number;
  totalUsage?: number;
  suspendDays?: number;
  statusId?: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  modelName: "service",
  tableName: "service",
  timestamps: true,
  paranoid: true,
})
export class service extends Model<ServiceI> {
  @BelongsTo((): typeof user => user, "userId")
  public user: typeof user;

  @BelongsTo((): typeof vendorProfile => vendorProfile, "vendorId")
  public vendorProfile: typeof vendorProfile;

  @BelongsTo((): typeof categories => categories, "serviceCategoryId")
  public categories: typeof categories;

  @BelongsTo((): typeof cities => cities, "cityId")
  public cities: typeof cities;

  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  public id: number;

  @ForeignKey(() => user)
  @Column(DataType.INTEGER)
  public userId: number;

  @ForeignKey(() => vendorProfile)
  @Column(DataType.INTEGER)
  public vendorId: number;

  @ForeignKey(() => cities)
  @Column(DataType.INTEGER)
  public cityId: number;

  @ForeignKey(() => categories)
  @Column(DataType.INTEGER)
  public serviceCategoryId: number;

  @Column(DataType.INTEGER)
  public rating: number;

  @Column(DataType.FLOAT)
  public price?: number;

  @Column(DataType.INTEGER)
  public totalUsage: number;

  @Column(DataType.TEXT)
  public title: string;

  @Column(DataType.INTEGER)
  public capacity: number;

  @Column(DataType.INTEGER)
  public suspendDays: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 1,
  })
  public statusId: number;

  @Column(DataType.TEXT)
  public about: string;

  @Column(DataType.JSON)
  public media: JSON;

  @Column(DataType.TEXT)
  public address: string;

  @Column(DataType.TEXT)
  public address2: string;

  @Column(DataType.STRING)
  public latitude: string;

  @Column(DataType.STRING)
  public longitude: string;

  @Column(DataType.STRING)
  public latitude2: string;

  @Column(DataType.STRING)
  public longitude2: string;

  @Column(DataType.DATE)
  public createdAt: Date;

  @Column(DataType.DATE)
  public updatedAt: Date;

  @Column(DataType.DATE)
  public deletedAt: Date;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getStatusValue(this.getDataValue("statusId"));
    },
  })
  public statusName: string;

  @BeforeDestroy
  static async setArchivedFlag(instance: service) {
    instance.deletedAt = new Date();
    instance.statusId = 5;
    await instance.save();
  }
}

const getStatusValue = (type: any) => {
  if (type === 1) return "pending";
  if (type === 2) return "approved";
  if (type === 3) return "decline";
  if (type === 4) return "suspend";
  if (type === 5) return "deleted";
  return "";
};
