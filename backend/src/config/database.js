const { Pool } = require('pg');
const redis = require('redis');

class Database {
  constructor() {
    this.pool = null;
    this.redisClient = null;
  }

  async connect() {
    try {
      // PostgreSQL connection
      this.pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      // Test PostgreSQL connection
      const client = await this.pool.connect();
      console.log('✅ PostgreSQL connected successfully');
      client.release();

      // Redis connection
      this.redisClient = redis.createClient({
        url: process.env.REDIS_URL
      });

      this.redisClient.on('error', (err) => {
        console.error('Redis error:', err);
      });

      await this.redisClient.connect();
      console.log('✅ Redis connected successfully');

      return true;
    } catch (error) {
      console.error('Database connection error:', error);
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.pool) {
        await this.pool.end();
        console.log('PostgreSQL connection closed');
      }
      if (this.redisClient) {
        await this.redisClient.quit();
        console.log('Redis connection closed');
      }
    } catch (error) {
      console.error('Error closing database connections:', error);
    }
  }

  async query(text, params) {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Query error:', { text, params, error: error.message });
      throw error;
    }
  }

  async getRedis() {
    if (!this.redisClient) {
      throw new Error('Redis client not initialized');
    }
    return this.redisClient;
  }

  // Helper methods for common operations
  async findOne(table, where, columns = '*') {
    const whereClause = Object.keys(where).map((key, i) => `${key} = $${i + 1}`).join(' AND ');
    const values = Object.values(where);
    const query = `SELECT ${columns} FROM ${table} WHERE ${whereClause} LIMIT 1`;
    
    const result = await this.query(query, values);
    return result.rows[0] || null;
  }

  async insert(table, data, returning = 'id') {
    const columns = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map((_, i) => `$${i + 1}`).join(', ');
    const values = Object.values(data);
    const query = `INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING ${returning}`;
    
    const result = await this.query(query, values);
    return result.rows[0];
  }

  async update(table, id, data, idColumn = 'id') {
    const updates = Object.keys(data).map((key, i) => `${key} = $${i + 1}`).join(', ');
    const values = Object.values(data);
    values.push(id);
    const query = `UPDATE ${table} SET ${updates} WHERE ${idColumn} = $${values.length} RETURNING *`;
    
    const result = await this.query(query, values);
    return result.rows[0];
  }

  async delete(table, id, idColumn = 'id') {
    const query = `DELETE FROM ${table} WHERE ${idColumn} = $1 RETURNING id`;
    const result = await this.query(query, [id]);
    return result.rows[0];
  }
}

// Create singleton instance
const database = new Database();

module.exports = database;