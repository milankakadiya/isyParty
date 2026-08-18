import { categories } from "@src/models/categories";
import { service } from "@src/models/service";
import { virtualCardCategories } from "@src/models/virtualCardCategories";
import { Op } from "sequelize";

export class CategoriesService {
  public createNewCategory = async (data: any): Promise<any> => {
    const category = await categories.findOne({ where: { name: data.name } });
    if (category) {
      throw new Error("Category already exists.");
    }

    const newCategory = await categories.create(data);
    if (!newCategory) {
      throw new Error("Failed to create category.");
    }

    const res = {
      id: newCategory.id,
      name: newCategory.name,
    };

    return res;
  };

  public getAllCategoies = async (data: any): Promise<any> => {
    const allCategories = await categories.findAndCountAll({
      attributes: ["id", "name", "image"],
    });
    if (!allCategories) {
      throw new Error("Failed to fetch categories.");
    }

    return allCategories;
  };

  public getCategoryById = async (data: any): Promise<any> => {
    const { id, filter } = data;
    const category = await categories.findByPk(id, {
      attributes: ["id", "name", "image"],
    });
    if (!category) {
      throw new Error("Category not found.");
    }

    const whereClause: any = {
      serviceCategoryId: id,
      // statusId: { [Op.in]: [1, 2] }
      statusId: { [Op.in]: [2] }
    };

    if (filter) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${filter}%` } },
        { about: { [Op.like]: `%${filter}%` } },
      ];
    }

    const relatedServices = await service.findAndCountAll({
      where: whereClause,
      attributes: ["id", "title", "about", "media", "userId", "statusId", "statusName"],
    });

    const res = {
      category,
      relatedServices,
    };

    return res;
  };

  public createVirtualCardCategories = async (data: any): Promise<any> => {
    const category = await virtualCardCategories.findOne({ where: { name: data.name, statusId: 1 } });
    if (category) {
      throw new Error("Category already exists.");
    }

    const newCategory = await virtualCardCategories.create(data);
    if (!newCategory) {
      throw new Error("Failed to create category.");
    }

    const res = {
      id: newCategory.id,
      name: newCategory.name,
    };

    return res;
  };

  public updateVirtualCardCategories = async (data: any): Promise<any> => {
    const { isDelete, id, name } = data;
    if (isDelete) {
      await virtualCardCategories.update({ statusId: 2 }, { where: { id: id } })
      return;
    }
    const category = await virtualCardCategories.findOne({ where: { name: name, statusId: 1 } });
    if (category) {
      throw new Error("Category already exists.");
    }

    const newCategory = await virtualCardCategories.update({ ...data }, {
      where: {
        id: id
      }
    });
    if (!newCategory) {
      throw new Error("Failed to create category.");
    }
    return;
  };

  public getAllVirtualCardCategoies = async (data: any): Promise<any> => {
    const allCategories = await virtualCardCategories.findAndCountAll({
      where: { statusId: 1 },
      attributes: ["id", "name", "createdAt"],
    });

    return allCategories;
  };

  public async deleteServiceCategory(categoryId: number) {
    const serviceCategory = await categories.destroy({ where: { id: categoryId } })
    return { success: true }
  }
}
