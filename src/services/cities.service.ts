import { cities } from "@src/models/cities";

export class CitiesService {
  public async createCity(body: any) {
    const { name } = body

    const existCity = await cities.findOne({ where: { name: name?.trim()?.toLowerCase(), deletedAt: null } });
    if (existCity) throw new Error("City name already exists.");

    const newCity = await cities.create({ name: name?.trim()?.toLowerCase() });
    if (!newCity) throw new Error("Failed to create city.");

    return newCity;
  }

  public async getAllCities() {
    const allCities = await cities.findAll({
      where: { isActive: true, deletedAt: null },
      attributes: ["id", "name"],
      order: [["name", "ASC"]]
    });
    return allCities
  }
}
