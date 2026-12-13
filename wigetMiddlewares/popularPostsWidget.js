const moment = require('moment');
const Post = require('../models/post');
const File = require('../models/file');
const widgetCache = require('../modules/widgetCache');

const loadPopularPosts = async () => {
  const popularPosts = await Post.findAll({
    attributes: ['title', 'previewId', 'furl', 'createdAt'],
    where: {
      published: true
    },
    order: [
      ['views', 'DESC'],
      ['id', 'DESC']
    ],
    limit: 2,
    raw: true
  });
  const previews = await File.findAll({
    attributes: ['id', 'path'],
    where: {
      id: popularPosts.map(item => item.previewId)
    }
  });

  return popularPosts.map(item => {
    return {
      ...item,
      createdAt: moment(item.createdAt).format('DD.MM.YYYY'),
      preview: previews.find(prev => String(prev.id) === String(item.previewId))?.path ?? ''
    }
  });
};

module.exports = async function (req, res, next) {
  req.popularPosts = await widgetCache.remember('popularPosts', loadPopularPosts);
  next();
}
