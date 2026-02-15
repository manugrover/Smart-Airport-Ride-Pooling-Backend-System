export class BaseRepository {
  constructor(prismaModel) {
    this.model = prismaModel;
  }

  async findById(id) {
    return this.model.findUnique({ where: { id } });
  }

  async create(data) {
    return this.model.create({ data });
  }

  async update(id, data) {
    return this.model.update({ where: { id }, data });
  }

  async delete(id) {
    return this.model.delete({ where: { id } });
  }

  async findAll(where = {}) {
    return this.model.findMany({ where });
  }
}