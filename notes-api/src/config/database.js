const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize;

if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
  //// Production database (PostgreSQL on Heroku or similar)
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });

} else if (process.env.DB_HOST) {
  //// Production-style database (e.g., local PostgreSQL)
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect: 'postgres',
      logging: false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );

} else {
  //// Development fallback (SQLite)
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite',
    logging: console.log
  });
}

{
  indexes: [
    { fields: ['category'] },  // Fast category filtering
    { fields: ['isPinned'] },  // Fast pinned note queries
    { fields: ['userId'] },    // Fast user-specific queries
    { fields: ['createdAt'] }, // Fast date-based sorting
  ]
}

// ✅ Good: Limit returned fields when not needed
const notes = await Note.findAll({
  attributes: ['id', 'title', 'category'], // Only get needed fields
  where: { userId: req.user.id },
});

// ✅ Good: Use pagination to limit data transfer
const notes = await Note.findAndCountAll({
  limit: parseInt(limit),
  offset: parseInt(offset),
});

// ✅ Good: Consistent error handling
const handleAsyncRoute = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Usage
router.get('/notes', handleAsyncRoute(getAllNotes));

// ✅ Good: Security middleware configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));


module.exports = { sequelize };
