/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('datasets').del();
  
  // Inserts seed entries
  await knex('datasets').insert([
    {
      id: 1,
      title: 'Arabian Sea Marine Species Survey 2023',
      description: 'Comprehensive survey of marine species in the Arabian Sea region, including fish, invertebrates, and marine plants. Data collected using standardized sampling protocols.',
      data_type: 'taxonomic',
      format: 'csv',
      standard: 'darwin_core',
      geographic_scope: JSON.stringify({
        min_lat: 8.0,
        max_lat: 25.0,
        min_lon: 60.0,
        max_lon: 78.0
      }),
      temporal_scope: JSON.stringify({
        start_date: '2023-01-01',
        end_date: '2023-12-31'
      }),
      keywords: JSON.stringify(['Arabian Sea', 'marine biodiversity', 'species survey', 'taxonomy']),
      is_public: true,
      uploaded_by: 2,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 2,
      title: 'Kerala Coast Oceanographic Data 2024',
      description: 'Physical and chemical oceanographic parameters collected along the Kerala coast including temperature, salinity, dissolved oxygen, and nutrient concentrations.',
      data_type: 'oceanographic',
      format: 'csv',
      standard: 'iso_19115',
      geographic_scope: JSON.stringify({
        min_lat: 8.5,
        max_lat: 12.0,
        min_lon: 74.0,
        max_lon: 77.0
      }),
      temporal_scope: JSON.stringify({
        start_date: '2024-01-01',
        end_date: '2024-06-30'
      }),
      keywords: JSON.stringify(['Kerala coast', 'oceanographic', 'water quality', 'monitoring']),
      is_public: true,
      uploaded_by: 2,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 3,
      title: 'Fish Otolith Morphology Database',
      description: 'High-resolution images and morphometric measurements of fish otoliths (ear bones) for species identification and age determination studies.',
      data_type: 'otolith',
      format: 'image',
      standard: 'custom',
      geographic_scope: JSON.stringify({
        min_lat: 6.0,
        max_lat: 20.0,
        min_lon: 70.0,
        max_lon: 80.0
      }),
      temporal_scope: JSON.stringify({
        start_date: '2022-01-01',
        end_date: '2024-12-31'
      }),
      keywords: JSON.stringify(['otolith', 'morphology', 'fish identification', 'age determination']),
      is_public: false,
      uploaded_by: 2,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 4,
      title: 'eDNA Marine Biodiversity Assessment',
      description: 'Environmental DNA sequences from seawater samples collected from various marine habitats to assess biodiversity and detect rare species.',
      data_type: 'edna',
      format: 'fasta',
      standard: 'custom',
      geographic_scope: JSON.stringify({
        min_lat: 8.0,
        max_lat: 15.0,
        min_lon: 72.0,
        max_lon: 80.0
      }),
      temporal_scope: JSON.stringify({
        start_date: '2023-06-01',
        end_date: '2024-05-31'
      }),
      keywords: JSON.stringify(['eDNA', 'biodiversity', 'molecular detection', 'environmental monitoring']),
      is_public: false,
      uploaded_by: 2,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 5,
      title: 'Marine Molecular Biology Sequences',
      description: 'DNA and RNA sequences from marine organisms including mitochondrial and nuclear markers for phylogenetic and population genetic studies.',
      data_type: 'molecular',
      format: 'fasta',
      standard: 'custom',
      geographic_scope: JSON.stringify({
        min_lat: 5.0,
        max_lat: 25.0,
        min_lon: 65.0,
        max_lon: 85.0
      }),
      temporal_scope: JSON.stringify({
        start_date: '2020-01-01',
        end_date: '2024-12-31'
      }),
      keywords: JSON.stringify(['molecular biology', 'DNA sequences', 'phylogenetics', 'population genetics']),
      is_public: true,
      uploaded_by: 2,
      created_at: new Date(),
      updated_at: new Date()
    }
  ]);
};
