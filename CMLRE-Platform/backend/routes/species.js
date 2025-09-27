const express = require('express');
const Joi = require('joi');
const { pg } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validation schemas
const speciesSearchSchema = Joi.object({
  query: Joi.string().min(2).max(100).required(),
  type: Joi.string().valid('scientific_name', 'common_name', 'taxonomy', 'all').default('all'),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

const speciesFilterSchema = Joi.object({
  kingdom: Joi.string().optional(),
  phylum: Joi.string().optional(),
  class: Joi.string().optional(),
  order: Joi.string().optional(),
  family: Joi.string().optional(),
  genus: Joi.string().optional(),
  min_lat: Joi.number().min(-90).max(90).optional(),
  max_lat: Joi.number().min(-90).max(90).optional(),
  min_lon: Joi.number().min(-180).max(180).optional(),
  max_lon: Joi.number().min(-180).max(180).optional(),
  depth_min: Joi.number().min(0).optional(),
  depth_max: Joi.number().min(0).optional(),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

/**
 * @swagger
 * /api/species/search:
 *   get:
 *     summary: Search species by name or taxonomy
 *     tags: [Species]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [scientific_name, common_name, taxonomy, all]
 *           default: all
 *         description: Search type
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Maximum number of results
 *     responses:
 *       200:
 *         description: Species search results
 *       400:
 *         description: Validation error
 */
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { error, value } = speciesSearchSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const { query, type, limit } = value;
    const searchTerm = `%${query.toLowerCase()}%`;

    let speciesQuery = pg('species')
      .select('*')
      .where(function() {
        switch (type) {
          case 'scientific_name':
            this.where('scientific_name', 'ilike', searchTerm)
                .orWhere('genus', 'ilike', searchTerm)
                .orWhere('species', 'ilike', searchTerm);
            break;
          case 'common_name':
            this.where('common_name', 'ilike', searchTerm);
            break;
          case 'taxonomy':
            this.where('kingdom', 'ilike', searchTerm)
                .orWhere('phylum', 'ilike', searchTerm)
                .orWhere('class', 'ilike', searchTerm)
                .orWhere('order', 'ilike', searchTerm)
                .orWhere('family', 'ilike', searchTerm);
            break;
          default: // 'all'
            this.where('scientific_name', 'ilike', searchTerm)
                .orWhere('common_name', 'ilike', searchTerm)
                .orWhere('genus', 'ilike', searchTerm)
                .orWhere('species', 'ilike', searchTerm)
                .orWhere('kingdom', 'ilike', searchTerm)
                .orWhere('phylum', 'ilike', searchTerm)
                .orWhere('class', 'ilike', searchTerm)
                .orWhere('order', 'ilike', searchTerm)
                .orWhere('family', 'ilike', searchTerm);
        }
      })
      .limit(limit);

    const species = await speciesQuery;

    // Get occurrence data for each species
    const speciesWithOccurrences = await Promise.all(
      species.map(async (spec) => {
        const occurrences = await pg('occurrences')
          .where('species_id', spec.id)
          .select('latitude', 'longitude', 'depth', 'date_observed', 'dataset_id')
          .limit(10);

        return {
          ...spec,
          occurrence_count: await pg('occurrences').where('species_id', spec.id).count('* as count').first(),
          recent_occurrences: occurrences
        };
      })
    );

    res.json({
      query,
      type,
      results: speciesWithOccurrences,
      total: speciesWithOccurrences.length
    });
  } catch (error) {
    console.error('Species search error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: 'An error occurred during species search'
    });
  }
});

/**
 * @swagger
 * /api/species/filter:
 *   get:
 *     summary: Filter species by taxonomic and geographic criteria
 *     tags: [Species]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: kingdom
 *         schema:
 *           type: string
 *         description: Filter by kingdom
 *       - in: query
 *         name: phylum
 *         schema:
 *           type: string
 *         description: Filter by phylum
 *       - in: query
 *         name: class
 *         schema:
 *           type: string
 *         description: Filter by class
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *         description: Filter by order
 *       - in: query
 *         name: family
 *         schema:
 *           type: string
 *         description: Filter by family
 *       - in: query
 *         name: genus
 *         schema:
 *           type: string
 *         description: Filter by genus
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
 *         name: depth_min
 *         schema:
 *           type: number
 *         description: Minimum depth
 *       - in: query
 *         name: depth_max
 *         schema:
 *           type: number
 *         description: Maximum depth
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Maximum number of results
 *     responses:
 *       200:
 *         description: Filtered species results
 *       400:
 *         description: Validation error
 */
router.get('/filter', authenticateToken, async (req, res) => {
  try {
    const { error, value } = speciesFilterSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const {
      kingdom, phylum, class: class_name, order, family, genus,
      min_lat, max_lat, min_lon, max_lon, depth_min, depth_max, limit
    } = value;

    let speciesQuery = pg('species').select('*');

    // Apply taxonomic filters
    if (kingdom) speciesQuery = speciesQuery.where('kingdom', kingdom);
    if (phylum) speciesQuery = speciesQuery.where('phylum', phylum);
    if (class_name) speciesQuery = speciesQuery.where('class', class_name);
    if (order) speciesQuery = speciesQuery.where('order', order);
    if (family) speciesQuery = speciesQuery.where('family', family);
    if (genus) speciesQuery = speciesQuery.where('genus', genus);

    // Apply geographic filters through occurrences
    if (min_lat !== undefined || max_lat !== undefined || 
        min_lon !== undefined || max_lon !== undefined ||
        depth_min !== undefined || depth_max !== undefined) {
      
      let occurrenceQuery = pg('occurrences').select('species_id');
      
      if (min_lat !== undefined) occurrenceQuery = occurrenceQuery.where('latitude', '>=', min_lat);
      if (max_lat !== undefined) occurrenceQuery = occurrenceQuery.where('latitude', '<=', max_lat);
      if (min_lon !== undefined) occurrenceQuery = occurrenceQuery.where('longitude', '>=', min_lon);
      if (max_lon !== undefined) occurrenceQuery = occurrenceQuery.where('longitude', '<=', max_lon);
      if (depth_min !== undefined) occurrenceQuery = occurrenceQuery.where('depth', '>=', depth_min);
      if (depth_max !== undefined) occurrenceQuery = occurrenceQuery.where('depth', '<=', depth_max);

      const speciesIds = await occurrenceQuery.distinct('species_id');
      const ids = speciesIds.map(row => row.species_id);
      
      if (ids.length > 0) {
        speciesQuery = speciesQuery.whereIn('id', ids);
      } else {
        // No species found with the geographic criteria
        return res.json({
          filters: value,
          results: [],
          total: 0
        });
      }
    }

    const species = await speciesQuery.limit(limit);

    // Get occurrence statistics for each species
    const speciesWithStats = await Promise.all(
      species.map(async (spec) => {
        const stats = await pg('occurrences')
          .where('species_id', spec.id)
          .select(
            pg.raw('COUNT(*) as occurrence_count'),
            pg.raw('MIN(latitude) as min_lat'),
            pg.raw('MAX(latitude) as max_lat'),
            pg.raw('MIN(longitude) as min_lon'),
            pg.raw('MAX(longitude) as max_lon'),
            pg.raw('MIN(depth) as min_depth'),
            pg.raw('MAX(depth) as max_depth')
          )
          .first();

        return {
          ...spec,
          occurrence_stats: stats
        };
      })
    );

    res.json({
      filters: value,
      results: speciesWithStats,
      total: speciesWithStats.length
    });
  } catch (error) {
    console.error('Species filter error:', error);
    res.status(500).json({
      error: 'Filter failed',
      message: 'An error occurred during species filtering'
    });
  }
});

/**
 * @swagger
 * /api/species/{id}:
 *   get:
 *     summary: Get species details by ID
 *     tags: [Species]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Species ID
 *     responses:
 *       200:
 *         description: Species details retrieved successfully
 *       404:
 *         description: Species not found
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const species = await pg('species').where('id', id).first();
    if (!species) {
      return res.status(404).json({
        error: 'Species not found',
        message: 'The requested species does not exist'
      });
    }

    // Get occurrence data
    const occurrences = await pg('occurrences')
      .where('species_id', id)
      .select('*')
      .orderBy('date_observed', 'desc')
      .limit(50);

    // Get occurrence statistics
    const stats = await pg('occurrences')
      .where('species_id', id)
      .select(
        pg.raw('COUNT(*) as total_occurrences'),
        pg.raw('MIN(date_observed) as first_observed'),
        pg.raw('MAX(date_observed) as last_observed'),
        pg.raw('MIN(latitude) as min_lat'),
        pg.raw('MAX(latitude) as max_lat'),
        pg.raw('MIN(longitude) as min_lon'),
        pg.raw('MAX(longitude) as max_lon'),
        pg.raw('MIN(depth) as min_depth'),
        pg.raw('MAX(depth) as max_depth'),
        pg.raw('AVG(depth) as avg_depth')
      )
      .first();

    // Get related datasets
    const datasets = await pg('datasets')
      .join('occurrences', 'datasets.id', 'occurrences.dataset_id')
      .where('occurrences.species_id', id)
      .select('datasets.id', 'datasets.title', 'datasets.data_type')
      .distinct();

    res.json({
      species,
      occurrences: occurrences.slice(0, 20), // Limit for response size
      statistics: stats,
      related_datasets: datasets
    });
  } catch (error) {
    console.error('Species details error:', error);
    res.status(500).json({
      error: 'Failed to fetch species details',
      message: 'An error occurred while retrieving species information'
    });
  }
});

/**
 * @swagger
 * /api/species/taxonomy/tree:
 *   get:
 *     summary: Get taxonomic tree structure
 *     tags: [Species]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [kingdom, phylum, class, order, family, genus]
 *           default: kingdom
 *         description: Taxonomic level to retrieve
 *     responses:
 *       200:
 *         description: Taxonomic tree retrieved successfully
 */
router.get('/taxonomy/tree', authenticateToken, async (req, res) => {
  try {
    const { level = 'kingdom' } = req.query;
    const validLevels = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus'];
    
    if (!validLevels.includes(level)) {
      return res.status(400).json({
        error: 'Invalid taxonomic level',
        message: 'Level must be one of: ' + validLevels.join(', ')
      });
    }

    const taxonomy = await pg('species')
      .select(level)
      .count('* as species_count')
      .whereNotNull(level)
      .groupBy(level)
      .orderBy('species_count', 'desc');

    res.json({
      level,
      taxonomy
    });
  } catch (error) {
    console.error('Taxonomy tree error:', error);
    res.status(500).json({
      error: 'Failed to fetch taxonomy tree',
      message: 'An error occurred while retrieving taxonomic information'
    });
  }
});

module.exports = router;
