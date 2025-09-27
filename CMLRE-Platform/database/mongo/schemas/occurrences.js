const mongoose = require('mongoose');

// Occurrences schema for MongoDB (unstructured data)
const occurrenceSchema = new mongoose.Schema({
  species_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Species',
    required: true,
    index: true
  },
  dataset_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset',
    required: true,
    index: true
  },
  location: {
    coordinates: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      },
      depth: {
        value: Number,
        unit: String,
        method: String // measured, estimated, reported
      },
      accuracy: {
        type: Number, // in meters
        description: String
      }
    },
    locality: {
      name: String,
      description: String,
      country: String,
      state_province: String,
      county: String,
      water_body: String,
      habitat_type: String,
      substrate: String
    },
    geographic_references: [{
      type: String, // gazetteer, gps, map, etc.
      reference: String,
      accuracy: String
    }]
  },
  temporal: {
    date_observed: {
      type: Date,
      required: true,
      index: true
    },
    time_observed: String, // HH:MM format
    season: String,
    year: {
      type: Number,
      index: true
    },
    month: {
      type: Number,
      index: true
    },
    duration: {
      value: Number,
      unit: String // minutes, hours, days
    }
  },
  biological: {
    individual_count: {
      type: Number,
      min: 1
    },
    life_stage: {
      type: String,
      enum: ['egg', 'larva', 'juvenile', 'subadult', 'adult', 'unknown']
    },
    sex: {
      type: String,
      enum: ['male', 'female', 'hermaphrodite', 'unknown']
    },
    size_measurements: [{
      type: String, // total_length, standard_length, weight, etc.
      value: Number,
      unit: String,
      method: String
    }],
    condition: {
      health_status: String,
      injuries: [String],
      parasites: [String],
      behavior_observed: [String]
    },
    reproductive_status: {
      maturity: String,
      spawning_activity: String,
      gonad_condition: String
    }
  },
  environmental: {
    water_quality: {
      temperature: {
        value: Number,
        unit: String,
        method: String
      },
      salinity: {
        value: Number,
        unit: String,
        method: String
      },
      dissolved_oxygen: {
        value: Number,
        unit: String,
        method: String
      },
      ph: {
        value: Number,
        method: String
      },
      turbidity: {
        value: Number,
        unit: String,
        method: String
      },
      nutrients: {
        nitrate: Number,
        phosphate: Number,
        silicate: Number,
        unit: String
      }
    },
    weather: {
      air_temperature: Number,
      wind_speed: Number,
      wind_direction: String,
      cloud_cover: String,
      precipitation: String,
      sea_state: String
    },
    habitat_characteristics: {
      substrate_type: String,
      vegetation_cover: String,
      structural_complexity: String,
      human_impact: String,
      pollution_indicators: [String]
    }
  },
  collection: {
    method: {
      primary: String,
      secondary: [String],
      equipment: [String],
      duration: Number,
      effort: String
    },
    collector: {
      name: String,
      institution: String,
      contact: String
    },
    permit: {
      number: String,
      issuing_authority: String,
      valid_from: Date,
      valid_until: Date
    },
    voucher: {
      specimen_id: String,
      museum_code: String,
      preservation_method: String,
      storage_location: String
    }
  },
  identification: {
    identified_by: {
      name: String,
      expertise: String,
      institution: String
    },
    identification_date: Date,
    confidence_level: {
      type: String,
      enum: ['high', 'medium', 'low', 'uncertain']
    },
    identification_method: {
      type: String,
      enum: ['morphological', 'molecular', 'behavioral', 'combined']
    },
    molecular_evidence: [{
      gene: String,
      sequence: String,
      similarity: Number,
      database: String
    }],
    notes: String
  },
  data_quality: {
    completeness: {
      type: Number,
      min: 0,
      max: 100
    },
    accuracy: {
      type: String,
      enum: ['verified', 'unverified', 'needs_review']
    },
    validation_status: {
      type: String,
      enum: ['validated', 'pending', 'rejected']
    },
    flags: [{
      type: String,
      description: String,
      severity: String
    }]
  },
  multimedia: [{
    type: {
      type: String,
      enum: ['image', 'video', 'audio', 'document']
    },
    url: String,
    filename: String,
    description: String,
    tags: [String],
    metadata: {
      size: Number,
      format: String,
      resolution: String,
      duration: Number
    }
  }],
  relationships: {
    associated_species: [{
      species_id: mongoose.Schema.Types.ObjectId,
      relationship_type: String, // predator, prey, competitor, symbiont
      notes: String
    }],
    ecological_interactions: [{
      type: String,
      description: String,
      participants: [String]
    }]
  },
  research_context: {
    study_objectives: [String],
    research_questions: [String],
    methodology: String,
    sampling_design: String,
    statistical_analysis: String
  },
  external_references: [{
    database: String,
    external_id: String,
    url: String,
    last_synced: Date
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
    data_source: String,
    original_format: String,
    processing_notes: String,
    version: String,
    tags: [String]
  }
}, {
  timestamps: true,
  collection: 'occurrences'
});

// Indexes for efficient querying
occurrenceSchema.index({ species_id: 1, 'temporal.date_observed': -1 });
occurrenceSchema.index({ 'location.coordinates.latitude': 1, 'location.coordinates.longitude': 1 });
occurrenceSchema.index({ 'location.coordinates.depth.value': 1 });
occurrenceSchema.index({ 'temporal.year': 1, 'temporal.month': 1 });
occurrenceSchema.index({ 'location.locality.country': 1 });
occurrenceSchema.index({ 'location.locality.water_body': 1 });
occurrenceSchema.index({ 'biological.life_stage': 1 });
occurrenceSchema.index({ 'data_quality.accuracy': 1 });

// Geospatial index for location queries
occurrenceSchema.index({
  'location.coordinates.longitude': 1,
  'location.coordinates.latitude': 1
});

// Text search index
occurrenceSchema.index({
  'location.locality.name': 'text',
  'location.locality.description': 'text',
  'identification.notes': 'text',
  'metadata.tags': 'text'
});

// Virtual for formatted location
occurrenceSchema.virtual('formatted_location').get(function() {
  const loc = this.location.locality;
  const parts = [loc.name, loc.county, loc.state_province, loc.country].filter(Boolean);
  return parts.join(', ');
});

// Method to get environmental summary
occurrenceSchema.methods.getEnvironmentalSummary = function() {
  const env = this.environmental.water_quality;
  return {
    temperature: env.temperature?.value,
    salinity: env.salinity?.value,
    dissolved_oxygen: env.dissolved_oxygen?.value,
    ph: env.ph?.value
  };
};

// Method to check if occurrence is recent
occurrenceSchema.methods.isRecent = function(days = 30) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return this.temporal.date_observed >= cutoff;
};

// Method to get depth category
occurrenceSchema.methods.getDepthCategory = function() {
  const depth = this.location.coordinates.depth?.value;
  if (!depth) return 'unknown';
  if (depth < 50) return 'shallow';
  if (depth < 200) return 'mesopelagic';
  if (depth < 1000) return 'bathypelagic';
  return 'abyssal';
};

module.exports = mongoose.model('Occurrence', occurrenceSchema);
