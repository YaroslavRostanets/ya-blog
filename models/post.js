'use strict';
const {
  DataTypes
} = require('sequelize');
const withDateNoTz = require('sequelize-date-no-tz-postgres');
const tzDataTypes = withDateNoTz(DataTypes);
const database = require("../config/database");

const Post = database.define('Post', {
  title: DataTypes.STRING,
  announcement: {
    type: DataTypes.STRING(2048),
    allowNull: false
  },
  body: DataTypes.TEXT,
  previewId:{
    type: DataTypes.BIGINT,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  furl: {
    type: DataTypes.STRING(64),
    unique: true
  },
  keywords: {
    type: DataTypes.STRING(1024),
    unique: true
  },
  views: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  published: {
    type: DataTypes.BOOLEAN,
    allowNull: false
  },
  createdAt: {
    allowNull: false,
    type: tzDataTypes.DATE_NO_TZ,
  },
  updatedAt: {
    allowNull: false,
    type: tzDataTypes.DATE_NO_TZ,
  }
}, {
  freezeTableName: true
});




Post.getById = id => {
  return Post.findOne({
    where: {
      id
    },
    raw: true
  })
};

Post.createBlank = (transaction, userId, title, announcement) => {
  return Post.create({
    title,
    announcement,
    userId: userId,
    published: false,
    previewId: 0
  }, {
    transaction,
    returning: true
  });
};

Post.removeById = (transaction, postId) => {
  return Post.destroy({
    transaction,
    where: {
      id: postId
    }
  });
};

// Atomic "views = views + 1", no read-modify-write race
Post.viewIncrement = id => {
  return Post.increment('views', {
    where: {
      id
    }
  });
};

module.exports = Post;