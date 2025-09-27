/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('dataset_files', function(table) {
    table.increments('id').primary();
    table.integer('dataset_id').unsigned().references('id').inTable('datasets').onDelete('CASCADE');
    table.string('filename', 255).notNullable();
    table.bigInteger('file_size');
    table.string('file_type', 100);
    table.string('s3_key', 500);
    table.string('s3_url', 500);
    table.integer('uploaded_by').unsigned().references('id').inTable('users');
    table.timestamps(true, true);
    
    // Indexes
    table.index('dataset_id');
    table.index('uploaded_by');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('dataset_files');
};
