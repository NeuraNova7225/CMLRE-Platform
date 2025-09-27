const express = require('express');
const Joi = require('joi');
const { pg } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validation schemas
const mapDataSchema = Joi.object({
  data_type: Joi.string().valid('species', 'occurrences', 'datasets', 'all').default('all'),
  species_id: Joi.number().integer().optional(),
  data_type_filter: Joi.string().valid('oceanographic', 'taxonomic', 'otolith', 'edna', 'molecular').optional(),
  min_lat: Joi.number().min(-90).max(90).optional(),
  max_lat: Joi.number().min(-90).max(90).optional(),
  min_lon: Joi.number().min(-180).max(180).optional(),
  max_lon: Joi.number().min(-180).max(180).optional(),
  start_date: Joi.date().optional(),
  end_date: Joi.date().optional()
});

const chartDataSchema = Joi.object({
  chart_type: Joi.string().valid('species_distribution', 'temporal_trends', 'taxonomic_diversity', 'depth_distribution').required(),
  data_type: Joi.string().valid('oceanographic', 'taxonomic', 'otolith', 'edna', 'molecular').optional(),
  time_period: Joi.string().valid('daily', 'weekly', 'monthly', 'yearly').default('monthly'),
  limit: Joi.number().integer().min(1).max(1000).default(100)
});

/**
 * @swagger
 * /api/visualizations/map:
 *   get:
 *     summary: Get data for interactive map visualization
 *     tags: [Visualizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: data_type
 *         schema:
 *           type: string
 *           enum: [species, occurrences, datasets, all]
 *           default: all
 *         description: Type of data to visualize
 *       - in: query
 *         name: species_id
 *         schema:
 *           type: integer
 *         description: Specific species ID to filter
 *       - in: query
 *         name: data_type_filter
 *         schema:
 *           type: string
 *           enum: [oceanographic, taxonomic, otolith, edna, molecular]
 *         description: Filter by dataset type
 *       - in: query
 *         name: min_lat
 *         schema:
 *           type: number
 *         description: Minimum latitude
 *       - in: query
 *         name: max_lat
 *         schema:
 *           type: number
 *         description: Maximum latitude
 *       - in: query
 *         name: min_lon
 *         schema:
 *           type: number
 *         description: Minimum longitude
 *       - in: query
 *         name: max_lon
 *         schema:
 *           type: number
 *         description: Maximum longitude
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date filter
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: End date filter
 *     responses:
 *       200:
 *         description: Map data retrieved successfully
 *       400:
 *         description: Validation error
 */
router.get('/map', authenticateToken, async (req, res) => {
  try {
    const { error, value } = mapDataSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const {
      data_type,
      species_id,
      data_type_filter,
      min_lat,
      max_lat,
      min_lon,
      max_lon,
      start_date,
      end_date
    } = value;

    let mapData = {};

    // Get occurrence data for map
    if (data_type === 'occurrences' || data_type === 'all') {
      let occurrenceQuery = pg('occurrences')
        .select(
          'occurrences.id',
          'occurrences.latitude',
          'occurrences.longitude',
          'occurrences.depth',
          'occurrences.date_observed',
          'species.scientific_name',
          'species.common_name',
          'datasets.title as dataset_title',
          'datasets.data_type'
        )
        .join('species', 'occurrences.species_id', 'species.id')
        .join('datasets', 'occurrences.dataset_id', 'datasets.id');

      // Apply filters
      if (species_id) {
        occurrenceQuery = occurrenceQuery.where('occurrences.species_id', species_id);
      }

      if (data_type_filter) {
        occurrenceQuery = occurrenceQuery.where('datasets.data_type', data_type_filter);
      }

      if (min_lat !== undefined) occurrenceQuery = occurrenceQuery.where('occurrences.latitude', '>=', min_lat);
      if (max_lat !== undefined) occurrenceQuery = occurrenceQuery.where('occurrences.latitude', '<=', max_lat);
      if (min_lon !== undefined) occurrenceQuery = occurrenceQuery.where('occurrences.longitude', '>=', min_lon);
      if (max_lon !== undefined) occurrenceQuery = occurrenceQuery.where('occurrences.longitude', '<=', max_lon);
      if (start_date) occurrenceQuery = occurrenceQuery.where('occurrences.date_observed', '>=', start_date);
      if (end_date) occurrenceQuery = occurrenceQuery.where('occurrences.date_observed', '<=', end_date);

      // Check public access
      if (req.user.role === 'public') {
        occurrenceQuery = occurrenceQuery.where('datasets.is_public', true);
      }

      const occurrences = await occurrenceQuery.limit(1000);
      mapData.occurrences = occurrences;
    }

    // Get species distribution data
    if (data_type === 'species' || data_type === 'all') {
      let speciesQuery = pg('species')
        .select(
          'species.id',
          'species.scientific_name',
          'species.common_name',
          'species.kingdom',
          'species.phylum',
          'species.class',
          pg.raw('COUNT(occurrences.id) as occurrence_count'),
          pg.raw('AVG(occurrences.latitude) as avg_lat'),
          pg.raw('AVG(occurrences.longitude) as avg_lon')
        )
        .leftJoin('occurrences', 'species.id', 'occurrences.species_id')
        .leftJoin('datasets', 'occurrences.dataset_id', 'datasets.id')
        .groupBy('species.id', 'species.scientific_name', 'species.common_name', 'species.kingdom', 'species.phylum', 'species.class');

      // Apply filters
      if (data_type_filter) {
        speciesQuery = speciesQuery.where('datasets.data_type', data_type_filter);
      }

      if (start_date) speciesQuery = speciesQuery.where('occurrences.date_observed', '>=', start_date);
      if (end_date) speciesQuery = speciesQuery.where('occurrences.date_observed', '<=', end_date);

      // Check public access
      if (req.user.role === 'public') {
        speciesQuery = speciesQuery.where('datasets.is_public', true);
      }

      const species = await speciesQuery.limit(500);
      mapData.species = species;
    }

    // Get dataset locations
    if (data_type === 'datasets' || data_type === 'all') {
      let datasetQuery = pg('datasets')
        .select(
          'datasets.id',
          'datasets.title',
          'datasets.data_type',
          'datasets.geographic_scope',
          'datasets.temporal_scope',
          pg.raw('COUNT(dataset_files.id) as file_count')
        )
        .leftJoin('dataset_files', 'datasets.id', 'dataset_files.dataset_id')
        .groupBy('datasets.id', 'datasets.title', 'datasets.data_type', 'datasets.geographic_scope', 'datasets.temporal_scope');

      // Apply filters
      if (data_type_filter) {
        datasetQuery = datasetQuery.where('datasets.data_type', data_type_filter);
      }

      // Check public access
      if (req.user.role === 'public') {
        datasetQuery = datasetQuery.where('datasets.is_public', true);
      }

      const datasets = await datasetQuery.limit(100);
      mapData.datasets = datasets.map(dataset => ({
        ...dataset,
        geographic_scope: JSON.parse(dataset.geographic_scope || '{}'),
        temporal_scope: JSON.parse(dataset.temporal_scope || '{}')
      }));
    }

    res.json({
      filters: value,
      data: mapData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Map data error:', error);
    res.status(500).json({
      error: 'Failed to fetch map data',
      message: 'An error occurred while retrieving map visualization data'
    });
  }
});

/**
 * @swagger
 * /api/visualizations/charts:
 *   get:
 *     summary: Get data for chart visualizations
 *     tags: [Visualizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: chart_type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [species_distribution, temporal_trends, taxonomic_diversity, depth_distribution]
 *         description: Type of chart to generate
 *       - in: query
 *         name: data_type
 *         schema:
 *           type: string
 *           enum: [oceanographic, taxonomic, otolith, edna, molecular]
 *         description: Filter by dataset type
 *       - in: query
 *         name: time_period
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           default: monthly
 *         description: Time period for temporal charts
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Maximum number of data points
 *     responses:
 *       200:
 *         description: Chart data retrieved successfully
 *       400:
 *         description: Validation error
 */
router.get('/charts', authenticateToken, async (req, res) => {
  try {
    const { error, value } = chartDataSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const { chart_type, data_type, time_period, limit } = value;

    let chartData = {};

    switch (chart_type) {
      case 'species_distribution':
        chartData = await getSpeciesDistributionData(data_type, limit);
        break;
      case 'temporal_trends':
        chartData = await getTemporalTrendsData(data_type, time_period, limit);
        break;
      case 'taxonomic_diversity':
        chartData = await getTaxonomicDiversityData(data_type, limit);
        break;
      case 'depth_distribution':
        chartData = await getDepthDistributionData(data_type, limit);
        break;
      default:
        return res.status(400).json({
          error: 'Invalid chart type',
          message: 'Chart type must be one of: species_distribution, temporal_trends, taxonomic_diversity, depth_distribution'
        });
    }

    res.json({
      chart_type,
      filters: { data_type, time_period, limit },
      data: chartData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chart data error:', error);
    res.status(500).json({
      error: 'Failed to fetch chart data',
      message: 'An error occurred while retrieving chart visualization data'
    });
  }
});

// Helper functions for chart data
async function getSpeciesDistributionData(data_type, limit) {
  let query = pg('species')
    .select(
      'species.scientific_name',
      'species.common_name',
      'species.kingdom',
      'species.phylum',
      'species.class',
      pg.raw('COUNT(occurrences.id) as occurrence_count')
    )
    .leftJoin('occurrences', 'species.id', 'occurrences.species_id')
    .leftJoin('datasets', 'occurrences.dataset_id', 'datasets.id')
    .groupBy('species.id', 'species.scientific_name', 'species.common_name', 'species.kingdom', 'species.phylum', 'species.class')
    .orderBy('occurrence_count', 'desc')
    .limit(limit);

  if (data_type) {
    query = query.where('datasets.data_type', data_type);
  }

  return await query;
}

async function getTemporalTrendsData(data_type, time_period, limit) {
  let dateFormat;
  switch (time_period) {
    case 'daily':
      dateFormat = 'YYYY-MM-DD';
      break;
    case 'weekly':
      dateFormat = 'YYYY-"W"WW';
      break;
    case 'monthly':
      dateFormat = 'YYYY-MM';
      break;
    case 'yearly':
      dateFormat = 'YYYY';
      break;
  }

  let query = pg('occurrences')
    .select(
      pg.raw(`DATE_TRUNC('${time_period.slice(0, -2)}', date_observed) as period`),
      pg.raw('COUNT(*) as occurrence_count'),
      pg.raw('COUNT(DISTINCT species_id) as species_count')
    )
    .join('datasets', 'occurrences.dataset_id', 'datasets.id')
    .whereNotNull('date_observed')
    .groupBy(pg.raw(`DATE_TRUNC('${time_period.slice(0, -2)}', date_observed)`))
    .orderBy('period', 'asc')
    .limit(limit);

  if (data_type) {
    query = query.where('datasets.data_type', data_type);
  }

  return await query;
}

async function getTaxonomicDiversityData(data_type, limit) {
  let query = pg('species')
    .select(
      'kingdom',
      'phylum',
      'class',
      pg.raw('COUNT(*) as species_count')
    )
    .leftJoin('occurrences', 'species.id', 'occurrences.species_id')
    .leftJoin('datasets', 'occurrences.dataset_id', 'datasets.id')
    .whereNotNull('kingdom')
    .groupBy('kingdom', 'phylum', 'class')
    .orderBy('species_count', 'desc')
    .limit(limit);

  if (data_type) {
    query = query.where('datasets.data_type', data_type);
  }

  return await query;
}

async function getDepthDistributionData(data_type, limit) {
  let query = pg('occurrences')
    .select(
      pg.raw('CASE 
        WHEN depth < 50 THEN "0-50m"
        WHEN depth < 200 THEN "50-200m"
        WHEN depth < 1000 THEN "200-1000m"
        WHEN depth < 3000 THEN "1000-3000m"
        ELSE "3000m+"
      END as depth_range'),
      pg.raw('COUNT(*) as occurrence_count'),
      pg.raw('COUNT(DISTINCT species_id) as species_count')
    )
    .join('datasets', 'occurrences.dataset_id', 'datasets.id')
    .whereNotNull('depth')
    .groupBy(pg.raw('CASE 
      WHEN depth < 50 THEN "0-50m"
      WHEN depth < 200 THEN "50-200m"
      WHEN depth < 1000 THEN "200-1000m"
      WHEN depth < 3000 THEN "1000-3000m"
      ELSE "3000m+"
    END'))
    .orderBy('occurrence_count', 'desc')
    .limit(limit);

  if (data_type) {
    query = query.where('datasets.data_type', data_type);
  }

  return await query;
}

/**
 * @swagger
 * /api/visualizations/dashboard:
 *   get:
 *     summary: Get dashboard summary data
 *     tags: [Visualizations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // Get summary statistics
    const [
      totalSpecies,
      totalOccurrences,
      totalDatasets,
      recentUploads,
      topSpecies,
      dataTypeDistribution
    ] = await Promise.all([
      // Total species count
      pg('species').count('* as count').first(),
      
      // Total occurrences count
      pg('occurrences').count('* as count').first(),
      
      // Total datasets count (with public access check)
      req.user.role === 'public' 
        ? pg('datasets').where('is_public', true).count('* as count').first()
        : pg('datasets').count('* as count').first(),
      
      // Recent dataset uploads
      req.user.role === 'public'
        ? pg('datasets').where('is_public', true).orderBy('created_at', 'desc').limit(5)
        : pg('datasets').orderBy('created_at', 'desc').limit(5),
      
      // Top species by occurrence count
      pg('species')
        .select('scientific_name', 'common_name')
        .join('occurrences', 'species.id', 'occurrences.species_id')
        .join('datasets', 'occurrences.dataset_id', 'datasets.id')
        .where(req.user.role === 'public' ? { 'datasets.is_public': true } : {})
        .groupBy('species.id', 'scientific_name', 'common_name')
        .orderBy(pg.raw('COUNT(occurrences.id)'), 'desc')
        .limit(10),
      
      // Data type distribution
      pg('datasets')
        .select('data_type')
        .count('* as count')
        .where(req.user.role === 'public' ? { is_public: true } : {})
        .groupBy('data_type')
        .orderBy('count', 'desc')
    ]);

    res.json({
      summary: {
        total_species: parseInt(totalSpecies.count),
        total_occurrences: parseInt(totalOccurrences.count),
        total_datasets: parseInt(totalDatasets.count)
      },
      recent_uploads: recentUploads,
      top_species: topSpecies,
      data_type_distribution: dataTypeDistribution,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Dashboard data error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard data',
      message: 'An error occurred while retrieving dashboard information'
    });
  }
});

module.exports = router;
