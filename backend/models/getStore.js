const mongoose = require('mongoose');
const memoryDB = require('../utils/memoryStore');
const User = require('./User');
const Production = require('./Production');
const QualityInspection = require('./QualityInspection');
const YarnInspection = require('./YarnInspection');

const getModels = () => {
  const isMongoose = mongoose.connection.readyState === 1;
  return {
    User: isMongoose ? User : memoryDB.users,
    Production: isMongoose ? Production : memoryDB.productions,
    QualityInspection: isMongoose ? QualityInspection : memoryDB.qualityInspections,
    YarnInspection: isMongoose ? YarnInspection : memoryDB.yarnInspections,
  };
};

module.exports = getModels;

