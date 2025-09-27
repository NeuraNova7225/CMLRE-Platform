/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('datasets', function(table) {
    table.increments('id').primary();
    table.string('title', 200).notNullable();
    table.text('description').notNullable();
    table.enum('data_type', ['oceanographic', 'taxonomic', 'otolith', 'edna', 'molecular']).notNullable();
    table.enum('format', ['csv', 'json', 'xml', 'fasta', 'image', 'zip']).notNullable();
    table.enum('standard', ['darwin_core', 'obis', 'iso_19115', 'custom']);
    table.json('geographic_scope');
    table.json('temporal_scope');
    table.json('keywords');
    table.boolean('is_public').defaultTo(false);
    table.integer('uploaded_by').unsigned().references('id').inTable('users');
    table.timestamps(true, true);
    
    // Indexes
    table.index('data_type');
    table.index('is_public');
    table.index('uploaded_by');
    table.index('created_at');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('datasets');
};
