const mongoose = require('mongoose');

// Species schema for MongoDB (unstructured data)
const speciesSchema = new mongoose.Schema({
  scientific_name: {
    type: String,
    required: true,
    index: true
  },
  common_name: {
    type: String,
    index: true
  },
  taxonomy: {
    kingdom: String,
    phylum: String,
    class: String,
    order: String,
    family: String,
    genus: String,
    species: String,
    subspecies: String,
    variety: String
  },
  description: {
    type: String,
    text: true // Enable text search
  },
  morphology: {
    size_range: {
      min_length: Number,
      max_length: Number,
      unit: String
    },
    weight_range: {
      min_weight: Number,
      max_weight: Number,
      unit: String
    },
    color_patterns: [String],
    distinctive_features: [String],
    images: [{
      url: String,
      caption: String,
      source: String,
      license: String
    }]
  },
  ecology: {
    habitat: {
      primary: String,
      secondary: [String],
      depth_range: {
        min: Number,
        max: Number,
        unit: String
      },
      temperature_range: {
        min: Number,
        max: Number,
        unit: String
      },
      salinity_range: {
        min: Number,
        max: Number,
        unit: String
      }
    },
    behavior: {
      feeding_habits: [String],
      reproduction: {
        type: String,
        season: [String],
        spawning_grounds: [String]
      },
      migration_patterns: [String],
      social_behavior: String
    },
    diet: {
      primary: [String],
      secondary: [String],
      feeding_method: String
    }
  },
  distribution: {
    geographic_range: {
      regions: [String],
      countries: [String],
      water_bodies: [String],
      coordinates: [{
        latitude: Number,
        longitude: Number,
        locality: String
      }]
    },
    abundance: {
      status: String, // common, uncommon, rare, endangered
      population_trend: String, // increasing, stable, decreasing
      threats: [String]
    }
  },
  conservation: {
    iucn_status: String,
    cites_status: String,
    national_status: String,
    protected_areas: [String],
    conservation_measures: [String]
  },
  research: {
    studies: [{
      title: String,
      authors: [String],
      year: Number,
      journal: String,
      doi: String,
      abstract: String
    }],
    genetic_data: {
      sequences: [{
        gene: String,
        sequence: String,
        length: Number,
        source: String
      }],
      barcode: String,
      genome_size: Number
    },
    molecular_markers: [{
      marker_type: String,
      sequence: String,
      length: Number,
      source: String
    }]
  },
  economic_importance: {
    fisheries: {
      commercial_value: String,
      catch_methods: [String],
      markets: [String]
    },
    aquaculture: {
      potential: String,
      current_status: String,
      challenges: [String]
    },
    other_uses: [String]
  },
  external_references: [{
    database: String, // gbif, obis, worms, fishbase, etc.
    external_id: String,
    url: String,
    last_updated: Date
  }],
  metadata: {
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    last_updated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    data_quality: {
      completeness: Number, // 0-100
      accuracy: Number, // 0-100
      verification_status: String // verified, unverified, needs_review
    },
    tags: [String],
    notes: String
  }
}, {
  timestamps: true,
  collection: 'species'
});

// Indexes for efficient querying
speciesSchema.index({ scientific_name: 1, common_name: 1 });
speciesSchema.index({ 'taxonomy.kingdom': 1, 'taxonomy.phylum': 1, 'taxonomy.class': 1 });
speciesSchema.index({ 'distribution.geographic_range.regions': 1 });
speciesSchema.index({ 'conservation.iucn_status': 1 });
speciesSchema.index({ 'metadata.tags': 1 });
speciesSchema.index({ 'research.genetic_data.barcode': 1 });

// Text search index
speciesSchema.index({
  scientific_name: 'text',
  common_name: 'text',
  description: 'text',
  'morphology.distinctive_features': 'text',
  'ecology.habitat.primary': 'text'
});

// Virtual for full taxonomic name
speciesSchema.virtual('full_taxonomic_name').get(function() {
  const tax = this.taxonomy;
  return `${tax.genus} ${tax.species}`.trim();
});

// Method to get distribution summary
speciesSchema.methods.getDistributionSummary = function() {
  return {
    regions: this.distribution.geographic_range.regions,
    countries: this.distribution.geographic_range.countries.length,
    water_bodies: this.distribution.geographic_range.water_bodies
  };
};

// Method to check if species is threatened
speciesSchema.methods.isThreatened = function() {
  const threatenedStatuses = ['CR', 'EN', 'VU', 'NT'];
  return threatenedStatuses.includes(this.conservation.iucn_status);
};

module.exports = mongoose.model('Species', speciesSchema);
