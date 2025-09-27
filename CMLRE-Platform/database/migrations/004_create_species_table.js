/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('species', function(table) {
    table.increments('id').primary();
    table.string('scientific_name', 255).notNullable();
    table.string('common_name', 255);
    table.string('kingdom', 100);
    table.string('phylum', 100);
    table.string('class', 100);
    table.string('order', 100);
    table.string('family', 100);
    table.string('genus', 100);
    table.string('species', 100);
    table.string('author', 255);
    table.integer('year_described');
    table.text('description');
    table.json('conservation_status');
    table.json('habitat_preferences');
    table.json('distribution');
    table.string('image_url', 500);
    table.string('external_id', 100); // For linking to external databases
    table.string('external_source', 100); // e.g., 'gbif', 'obis', 'worms'
    table.timestamps(true, true);
    
    // Indexes
    table.index('scientific_name');
    table.index('common_name');
    table.index('kingdom');
    table.index('phylum');
    table.index('class');
    table.index('order');
    table.index('family');
    table.index('genus');
    table.index('species');
    table.index('external_id');
    table.index('external_source');
    
    // Full text search index
    table.index(knex.raw('to_tsvector(\'english\', scientific_name || \' \' || COALESCE(common_name, \'\'))'), 'species_search_idx', 'gin');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('species');
};
