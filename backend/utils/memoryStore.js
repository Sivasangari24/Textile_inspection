const bcrypt = require('bcryptjs');

// In-Memory Database Store fallback when MongoDB URI is unreachable
class MemoryCollection {
  constructor(name) {
    this.name = name;
    this.records = [];
  }

  find(query = {}) {
    let result = [...this.records];
    if (query.$or) {
      result = result.filter((item) =>
        query.$or.some((subQuery) => {
          for (const key in subQuery) {
            const regex = subQuery[key].$regex;
            if (regex && item[key]) {
              const re = new RegExp(regex, 'i');
              if (re.test(String(item[key]))) return true;
            }
          }
          return false;
        })
      );
    }

    for (const key in query) {
      if (key !== '$or' && query[key] !== undefined) {
        const cond = query[key];
        result = result.filter((item) => {
          if (cond instanceof RegExp) {
            return cond.test(String(item[key]));
          }
          if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
            if (cond.$regex) {
              return new RegExp(cond.$regex, cond.$options || '').test(String(item[key] || ''));
            }
            const itemTime = new Date(item[key]).getTime();
            if (cond.$gte && itemTime < new Date(cond.$gte).getTime()) return false;
            if (cond.$lte && itemTime > new Date(cond.$lte).getTime()) return false;
            return true;
          }
          return String(item[key]) === String(cond);
        });
      }
    }

    const wrapper = {
      sort: (sortStr) => {
        if (sortStr && sortStr.startsWith('-')) {
          const field = sortStr.substring(1);
          result.sort((a, b) => new Date(b[field] || 0) - new Date(a[field] || 0));
        } else if (sortStr) {
          result.sort((a, b) => new Date(a[sortStr] || 0) - new Date(b[sortStr] || 0));
        }
        return wrapper;
      },
      skip: (n) => {
        result = result.slice(n);
        return wrapper;
      },
      limit: (n) => {
        result = result.slice(0, n);
        return wrapper;
      },
      populate: () => wrapper,
      select: () => wrapper,
      then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
      catch: (reject) => Promise.resolve(result).catch(reject),
    };

    return wrapper;
  }

  findOne(query) {
    const listWrapper = this.find(query);
    const wrapper = {
      select: () => wrapper,
      populate: () => wrapper,
      then: async (resolve, reject) => {
        try {
          const list = await listWrapper;
          const item = list[0] || null;
          if (item && !item.comparePassword && item.password) {
            item.comparePassword = async function (entered) {
              return await bcrypt.compare(entered, this.password);
            };
          }
          resolve(item);
        } catch (e) {
          reject(e);
        }
      },
      catch: (reject) => listWrapper.catch(reject),
    };
    return wrapper;
  }

  findById(id) {
    const item = this.records.find((r) => String(r._id) === String(id)) || null;
    let excludePassword = false;
    const wrapper = {
      populate: () => wrapper,
      select: (sel) => {
        if (sel === '-password') excludePassword = true;
        return wrapper;
      },
      then: (resolve, reject) => {
        if (item && excludePassword) {
          const { password, ...rest } = item;
          return Promise.resolve(rest).then(resolve, reject);
        }
        return Promise.resolve(item).then(resolve, reject);
      },
      catch: (reject) => Promise.resolve(item).catch(reject),
    };
    return wrapper;
  }

  async countDocuments(query = {}) {
    const items = await this.find(query);
    return items.length;
  }

  async create(data) {
    const items = Array.isArray(data) ? data : [data];
    const createdItems = [];

    for (const d of items) {
      const copy = { ...d };
      if (!copy._id) {
        copy._id = 'mem_' + Math.random().toString(36).substr(2, 9);
      }
      if (!copy.createdAt) {
        copy.createdAt = new Date();
      }
      if (copy.password && !copy.password.startsWith('$2')) {
        const salt = await bcrypt.genSalt(10);
        copy.password = await bcrypt.hash(copy.password, salt);
      }

      copy.comparePassword = async function (candidate) {
        return await bcrypt.compare(candidate, this.password);
      };

      copy.deleteOne = async () => {
        this.records = this.records.filter((r) => String(r._id) !== String(copy._id));
        return true;
      };

      copy.save = async () => {
        const idx = this.records.findIndex((r) => String(r._id) === String(copy._id));
        if (idx !== -1) {
          this.records[idx] = copy;
        }
        return copy;
      };

      this.records.unshift(copy);
      createdItems.push(copy);
    }

    return Array.isArray(data) ? createdItems : createdItems[0];
  }

  async findByIdAndUpdate(id, updateData) {
    const index = this.records.findIndex((r) => String(r._id) === String(id));
    if (index === -1) return null;
    this.records[index] = { ...this.records[index], ...updateData, updatedAt: new Date() };
    return this.records[index];
  }

  async deleteMany(query) {
    if (query.productionBatch) {
      this.records = this.records.filter((r) => String(r.productionBatch) !== String(query.productionBatch));
    }
    return { deletedCount: 1 };
  }
}

const memoryDB = {
  users: new MemoryCollection('users'),
  productions: new MemoryCollection('productions'),
  qualityInspections: new MemoryCollection('qualityInspections'),
  yarnInspections: new MemoryCollection('yarnInspections'),
  isMemoryFallback: false,
};

module.exports = memoryDB;
