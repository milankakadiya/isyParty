import {
    AutoIncrement,
    Column,
    DataType,
    Model,
    PrimaryKey,
    Table,
} from "sequelize-typescript";

export interface badgesI {
    id?: number;
    title?: string;
    minViews?: number;
    statusId?: number;
    icon?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

@Table({
    modelName: "badges",
    tableName: "badges",
    timestamps: true,
    paranoid: true,
})
export class badges extends Model<badgesI> {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    public id: number;

    @Column(DataType.STRING)
    public title: string;

    @Column(DataType.INTEGER)
    public minViews: number;

    @Column({
        type: DataType.INTEGER,
        defaultValue: 1,
    })
    public statusId: number;

    @Column(DataType.STRING)
    public icon: string;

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


}

const getStatusValue = (type: any) => {
    if (type === 1) return "approved";
    if (type === 2) return "deleted";
    return "";
};



