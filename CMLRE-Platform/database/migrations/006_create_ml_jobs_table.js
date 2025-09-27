/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('ml_jobs', function(table) {
    table.increments('id').primary();
    table.string('job_id', 100).unique().notNullable();
    table.string('job_type', 50).notNullable(); // 'classification', 'otolith_analysis', 'edna_search'
    table.enum('status', ['pending', 'processing', 'completed', 'failed']).defaultTo('pending');
    table.integer('user_id').unsigned().references('id').inTable('users');
    table.json('input_data');
    table.json('output_data');
    table.text('error_message');
    table.decimal('processing_time', 8, 2); // Processing time in seconds
    table.timestamp('started_at');
    table.timestamp('completed_at');
    table.timestamps(true, true);
    
    // Indexes
    table.index('job_id');
    table.index('job_type');
    table.index('status');
    table.index('user_id');
    table.index('created_at');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('ml_jobs');
};
