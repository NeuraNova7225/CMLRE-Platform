/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('species').del();
  
  // Inserts seed entries
  await knex('species').insert([
    {
      id: 1,
      scientific_name: 'Thunnus albacares',
      common_name: 'Yellowfin Tuna',
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Actinopterygii',
      order: 'Perciformes',
      family: 'Scombridae',
      genus: 'Thunnus',
      species: 'albacares',
      author: 'Bonnaterre, 1788',
      year_described: 1788,
      description: 'Large pelagic fish found in tropical and subtropical waters worldwide.',
      conservation_status: JSON.stringify({
        iucn_status: 'LC',
        iucn_category: 'Least Concern'
      }),
      habitat_preferences: JSON.stringify({
        depth_range: '0-1000m',
        temperature_range: '18-31°C',
        habitat_type: 'pelagic'
      }),
      distribution: JSON.stringify({
        regions: ['Indo-Pacific', 'Atlantic', 'Eastern Pacific'],
        countries: ['India', 'Sri Lanka', 'Maldives', 'Indonesia', 'Philippines']
      }),
      external_id: '127039',
      external_source: 'gbif'
    },
    {
      id: 2,
      scientific_name: 'Carcharhinus limbatus',
      common_name: 'Blacktip Shark',
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Chondrichthyes',
      order: 'Carcharhiniformes',
      family: 'Carcharhinidae',
      genus: 'Carcharhinus',
      species: 'limbatus',
      author: 'Müller & Henle, 1839',
      year_described: 1839,
      description: 'Medium-sized coastal shark with distinctive black tips on fins.',
      conservation_status: JSON.stringify({
        iucn_status: 'NT',
        iucn_category: 'Near Threatened'
      }),
      habitat_preferences: JSON.stringify({
        depth_range: '0-75m',
        temperature_range: '20-28°C',
        habitat_type: 'coastal'
      }),
      distribution: JSON.stringify({
        regions: ['Indo-Pacific', 'Western Atlantic'],
        countries: ['India', 'Sri Lanka', 'Bangladesh', 'Myanmar', 'Thailand']
      }),
      external_id: '2418251',
      external_source: 'gbif'
    },
    {
      id: 3,
      scientific_name: 'Chelonia mydas',
      common_name: 'Green Sea Turtle',
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Reptilia',
      order: 'Testudines',
      family: 'Cheloniidae',
      genus: 'Chelonia',
      species: 'mydas',
      author: 'Linnaeus, 1758',
      year_described: 1758,
      description: 'Large marine turtle with a wide distribution in tropical and subtropical seas.',
      conservation_status: JSON.stringify({
        iucn_status: 'EN',
        iucn_category: 'Endangered'
      }),
      habitat_preferences: JSON.stringify({
        depth_range: '0-200m',
        temperature_range: '20-30°C',
        habitat_type: 'coastal and pelagic'
      }),
      distribution: JSON.stringify({
        regions: ['Indo-Pacific', 'Atlantic', 'Eastern Pacific'],
        countries: ['India', 'Sri Lanka', 'Maldives', 'Indonesia', 'Australia']
      }),
      external_id: '2441096',
      external_source: 'gbif'
    },
    {
      id: 4,
      scientific_name: 'Pinctada fucata',
      common_name: 'Akoya Pearl Oyster',
      kingdom: 'Animalia',
      phylum: 'Mollusca',
      class: 'Bivalvia',
      order: 'Pteriida',
      family: 'Pteriidae',
      genus: 'Pinctada',
      species: 'fucata',
      author: 'Gould, 1850',
      year_described: 1850,
      description: 'Marine bivalve mollusk known for producing high-quality pearls.',
      conservation_status: JSON.stringify({
        iucn_status: 'LC',
        iucn_category: 'Least Concern'
      }),
      habitat_preferences: JSON.stringify({
        depth_range: '5-40m',
        temperature_range: '15-30°C',
        habitat_type: 'subtidal rocky and coral reefs'
      }),
      distribution: JSON.stringify({
        regions: ['Indo-Pacific'],
        countries: ['India', 'Sri Lanka', 'Japan', 'China', 'Australia']
      }),
      external_id: '5188847',
      external_source: 'gbif'
    },
    {
      id: 5,
      scientific_name: 'Sargassum polycystum',
      common_name: 'Brown Seaweed',
      kingdom: 'Chromista',
      phylum: 'Ochrophyta',
      class: 'Phaeophyceae',
      order: 'Fucales',
      family: 'Sargassaceae',
      genus: 'Sargassum',
      species: 'polycystum',
      author: 'C. Agardh, 1824',
      year_described: 1824,
      description: 'Large brown seaweed commonly found in tropical and subtropical waters.',
      conservation_status: JSON.stringify({
        iucn_status: 'LC',
        iucn_category: 'Least Concern'
      }),
      habitat_preferences: JSON.stringify({
        depth_range: '0-10m',
        temperature_range: '20-30°C',
        habitat_type: 'rocky intertidal and subtidal'
      }),
      distribution: JSON.stringify({
        regions: ['Indo-Pacific'],
        countries: ['India', 'Sri Lanka', 'Indonesia', 'Philippines', 'Australia']
      }),
      external_id: '3192504',
      external_source: 'gbif'
    }
  ]);
};
