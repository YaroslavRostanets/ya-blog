const CategoryToPost = require("../models/categoryToPost");
const CategoryDictionary = require("../models/categoryDictionary");
const widgetCache = require('../modules/widgetCache');

const loadCategories = async () => {
  const catToPost = await CategoryToPost.getDistinct();
  return CategoryDictionary.getActiveCategories(catToPost.map(i => i.categoryDictionaryId));
};

module.exports = async function (req, res, next) {
  req.categories = await widgetCache.remember('categories', loadCategories);
  next();
}
