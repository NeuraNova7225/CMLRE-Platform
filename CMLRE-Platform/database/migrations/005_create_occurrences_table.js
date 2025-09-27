/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('occurrences', function(table) {
    table.increments('id').primary();
    table.integer('species_id').unsigned().references('id').inTable('species');
    table.integer('dataset_id').unsigned().references('id').inTable('datasets');
    table.decimal('latitude', 10, 8);
    table.decimal('longitude', 11, 8);
    table.decimal('depth', 8, 2); // Depth in meters
    table.timestamp('date_observed');
    table.string('locality', 500);
    table.string('country', 100);
    table.string('state_province', 100);
    table.string('county', 100);
    table.string('water_body', 200);
    table.integer('individual_count');
    table.string('life_stage', 50);
    table.string('sex', 20);
    table.decimal('temperature', 5, 2); // Water temperature in Celsius
    table.decimal('salinity', 5, 2); // Salinity in PSU
    table.decimal('dissolved_oxygen', 5, 2); // DO in mg/L
    table.decimal('ph', 4, 2);
    table.string('collection_method', 200);
    table.string('collector', 200);
    table.string('institution_code', 50);
    table.string('collection_code', 50);
    table.string('catalog_number', 100);
    table.text('notes');
    table.json('additional_data'); // For storing custom fields
    table.timestamps(true, true);
    
    // Indexes
    table.index('species_id');
    table.index('dataset_id');
    table.index('latitude');
    table.index('longitude');
    table.index('depth');
    table.index('date_observed');
    table.index('country');
    table.index('water_body');
    
    // Spatial index for PostGIS (if available)
    // table.index(knex.raw('ST_GeomFromText(\'POINT(\' || longitude || \' \' || latitude || \')\', 4326)'), 'occurrences_geom_idx', 'gist');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable('occurrences');
};
