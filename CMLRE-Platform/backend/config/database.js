const knex = require('knex');
const mongoose = require('mongoose');

// PostgreSQL Configuration
const pgConfig = {
  client: 'pg',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'cmlre_user',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'cmlre_platform'
  },
  pool: {
    min: 2,
    max: 10
  },
  migrations: {
    tableName: 'knex_migrations',
    directory: './database/migrations'
  },
  seeds: {
    directory: './database/seeds'
  }
};

// MongoDB Configuration
const mongoConfig = {
  uri: process.env.MONGO_URI || 'mongodb://localhost:27017/cmlre_unstructured',
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  }
};

// Initialize PostgreSQL connection
const pg = knex(pgConfig);

// Initialize MongoDB connection
const connectMongo = async () => {
  try {
    await mongoose.connect(mongoConfig.uri, mongoConfig.options);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Test database connections
const testConnections = async () => {
  try {
    // Test PostgreSQL
    await pg.raw('SELECT 1');
    console.log('✅ PostgreSQL connected successfully');
    
    // Test MongoDB
    await connectMongo();
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

module.exports = {
  pg,
  connectMongo,
  testConnections,
  pgConfig,
  mongoConfig
};
