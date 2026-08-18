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
import { vendorProfile } from "./vendorProfile";
import { service } from "./service";

export interface updateServiceI {
  id?: number;
  serviceId?: number;
  serviceCategoryId?: number;
  title?: string;
  capacity?: number;
  about?: string;
  media?: string;
  latitude?: string;
  longitude?: string;
  address?: string;
  userId?: number;
  vendorId?: number;
  rating?: number;
  totalUsage?: number;
  statusId?: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@Table({
  modelName: "updateService",
  tableName: "updateService",
  timestamps: true,
  paranoid: true,
})
export class updateService extends Model<updateServiceI> {
  @BelongsTo((): typeof user => user, "userId")
  public user: typeof user;

  @BelongsTo((): typeof vendorProfile => vendorProfile, "vendorId")
  public vendorProfile: typeof vendorProfile;

  @BelongsTo((): typeof service => service, "serviceId")
  public service: typeof service;

  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  public id: number;

  @ForeignKey(() => user)
  @Column(DataType.INTEGER)
  public userId: number;

  @ForeignKey(() => service)
  @Column(DataType.INTEGER)
  public serviceId: number;

  @ForeignKey(() => vendorProfile)
  @Column(DataType.INTEGER)
  public vendorId: number;

  @Column(DataType.INTEGER)
  public serviceCategoryId: number;

  @Column(DataType.INTEGER)
  public rating: number;

  @Column(DataType.INTEGER)
  public totalUsage: number;

  @Column(DataType.STRING)
  public title: string;

  @Column(DataType.INTEGER)
  public capacity: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 1,
  })
  public statusId: number;

  @Column(DataType.STRING)
  public about: string;

  @Column(DataType.STRING)
  public media: string;

  @Column(DataType.STRING)
  public address: string;

  @Column(DataType.STRING)
  public latitude: string;

  @Column(DataType.STRING)
  public longitude: string;

  @Column(DataType.DATE)
  public createdAt: Date;

  @Column(DataType.DATE)
  public updatedAt: Date;

  @Column(DataType.DATE)
  public deletedAt: Date;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getServiceCategoryValue(this.getDataValue("serviceCategoryId"));
    },
  })
  public serviceCategoryValue: string;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getStatusValue(this.getDataValue("statusId"));
    },
  })
  public statusName: string;
}

const getServiceCategoryValue = (type: any) => {
  if (type === 1) return "Location";
  if (type === 2) return "Animation";
  if (type === 3) return "Catering";
  if (type === 4) return "Party Organization";
  return "";
};

const getStatusValue = (type: any) => {
  if (type === 1) return "pending";
  if (type === 2) return "approved";
  if (type === 3) return "decline";
  return "";
};
