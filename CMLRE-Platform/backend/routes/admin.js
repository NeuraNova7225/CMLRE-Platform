const express = require('express');
const Joi = require('joi');
const bcrypt = require('bcryptjs');
const { pg } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Validation schemas
const userUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid('public', 'scientist', 'admin').optional(),
  organization: Joi.string().max(200).optional(),
  research_interests: Joi.array().items(Joi.string()).optional(),
  is_active: Joi.boolean().optional()
});

const userCreateSchema = userUpdateSchema.keys({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('public', 'scientist', 'admin').default('public')
});

const datasetUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  description: Joi.string().min(10).max(2000).optional(),
  data_type: Joi.string().valid('oceanographic', 'taxonomic', 'otolith', 'edna', 'molecular').optional(),
  is_public: Joi.boolean().optional(),
  keywords: Joi.array().items(Joi.string()).optional()
});

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [public, scientist, admin]
 *         description: Filter by user role
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       403:
 *         description: Insufficient permissions
 */
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    
    const { role, is_active } = req.query;
    
    let query = pg('users')
      .select('id', 'name', 'email', 'role', 'organization', 'research_interests', 'is_active', 'created_at', 'last_login')
      .orderBy('created_at', 'desc');

    if (role) {
      query = query.where('role', role);
    }

    if (is_active !== undefined) {
      query = query.where('is_active', is_active === 'true');
    }

    const [users, totalCount] = await Promise.all([
      query.limit(limit).offset(offset),
      query.clone().count('* as count').first()
    ]);

    res.json({
      users: users.map(user => ({
        ...user,
        research_interests: JSON.parse(user.research_interests || '[]')
      })),
      pagination: {
        page,
        limit,
        total: parseInt(totalCount.count),
        pages: Math.ceil(totalCount.count / limit)
      }
    });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch users',
      message: 'An error occurred while retrieving user information'
    });
  }
});

/**
 * @swagger
 * /api/admin/users:
 *   post:
 *     summary: Create a new user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Dr. Jane Smith"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "jane.smith@cmlre.org"
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: "securePassword123"
 *               role:
 *                 type: string
 *                 enum: [public, scientist, admin]
 *                 default: public
 *               organization:
 *                 type: string
 *                 example: "CMLRE, Kochi"
 *               research_interests:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["marine biology", "taxonomy"]
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: User already exists
 */
router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { error, value } = userCreateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const { name, email, password, role, organization, research_interests } = value;

    // Check if user already exists
    const existingUser = await pg('users').where({ email }).first();
    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'A user with this email already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const [user] = await pg('users').insert({
      name,
      email,
      password: hashedPassword,
      role,
      organization,
      research_interests: JSON.stringify(research_interests || []),
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    }).returning(['id', 'name', 'email', 'role', 'organization', 'research_interests', 'is_active', 'created_at']);

    res.status(201).json({
      message: 'User created successfully',
      user: {
        ...user,
        research_interests: JSON.parse(user.research_interests || '[]')
      }
    });
  } catch (error) {
    console.error('Admin user creation error:', error);
    res.status(500).json({
      error: 'User creation failed',
      message: 'An error occurred during user creation'
    });
  }
});

/**
 * @swagger
 * /api/admin/users/{id}:
 *   put:
 *     summary: Update user information (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               role:
 *                 type: string
 *                 enum: [public, scientist, admin]
 *               organization:
 *                 type: string
 *               research_interests:
 *                 type: array
 *                 items:
 *                   type: string
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 */
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { error, value } = userUpdateSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    // Check if user exists
    const existingUser = await pg('users').where({ id }).first();
    if (!existingUser) {
      return res.status(404).json({
        error: 'User not found',
        message: 'The specified user does not exist'
      });
    }

    // Check for email conflicts
    if (value.email && value.email !== existingUser.email) {
      const emailExists = await pg('users').where({ email: value.email }).first();
      if (emailExists) {
        return res.status(409).json({
          error: 'Email already exists',
          message: 'A user with this email already exists'
        });
      }
    }

    // Prepare update data
    const updateData = {
      ...value,
      updated_at: new Date()
    };

    if (value.research_interests) {
      updateData.research_interests = JSON.stringify(value.research_interests);
    }

    // Update user
    const [updatedUser] = await pg('users')
      .where({ id })
      .update(updateData)
      .returning(['id', 'name', 'email', 'role', 'organization', 'research_interests', 'is_active', 'updated_at']);

    res.json({
      message: 'User updated successfully',
      user: {
        ...updatedUser,
        research_interests: JSON.parse(updatedUser.research_interests || '[]')
      }
    });
  } catch (error) {
    console.error('Admin user update error:', error);
    res.status(500).json({
      error: 'User update failed',
      message: 'An error occurred during user update'
    });
  }
});

/**
 * @swagger
 * /api/admin/datasets:
 *   get:
 *     summary: Get all datasets for admin management
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: data_type
 *         schema:
 *           type: string
 *           enum: [oceanographic, taxonomic, otolith, edna, molecular]
 *         description: Filter by data type
 *       - in: query
 *         name: is_public
 *         schema:
 *           type: boolean
 *         description: Filter by public status
 *     responses:
 *       200:
 *         description: Datasets retrieved successfully
 */
router.get('/datasets', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    
    const { data_type, is_public } = req.query;
    
    let query = pg('datasets')
      .select(
        'datasets.*',
        'users.name as uploaded_by_name',
        'users.email as uploaded_by_email'
      )
      .leftJoin('users', 'datasets.uploaded_by', 'users.id')
      .orderBy('datasets.created_at', 'desc');

    if (data_type) {
      query = query.where('datasets.data_type', data_type);
    }

    if (is_public !== undefined) {
      query = query.where('datasets.is_public', is_public === 'true');
    }

    const [datasets, totalCount] = await Promise.all([
      query.limit(limit).offset(offset),
      query.clone().count('* as count').first()
    ]);

    res.json({
      datasets: datasets.map(dataset => ({
        ...dataset,
        keywords: JSON.parse(dataset.keywords || '[]'),
        geographic_scope: JSON.parse(dataset.geographic_scope || '{}'),
        temporal_scope: JSON.parse(dataset.temporal_scope || '{}')
      })),
      pagination: {
        page,
        limit,
        total: parseInt(totalCount.count),
        pages: Math.ceil(totalCount.count / limit)
      }
    });
  } catch (error) {
    console.error('Admin datasets fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch datasets',
      message: 'An error occurred while retrieving dataset information'
    });
  }
});

/**
 * @swagger
 * /api/admin/datasets/{id}:
 *   put:
 *     summary: Update dataset information (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Dataset ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               data_type:
 *                 type: string
 *                 enum: [oceanographic, taxonomic, otolith, edna, molecular]
 *               is_public:
 *                 type: boolean
 *               keywords:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Dataset updated successfully
 *       404:
 *         description: Dataset not found
 */
router.put('/datasets/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { error, value } = datasetUpdateSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    // Check if dataset exists
    const existingDataset = await pg('datasets').where({ id }).first();
    if (!existingDataset) {
      return res.status(404).json({
        error: 'Dataset not found',
        message: 'The specified dataset does not exist'
      });
    }

    // Prepare update data
    const updateData = {
      ...value,
      updated_at: new Date()
    };

    if (value.keywords) {
      updateData.keywords = JSON.stringify(value.keywords);
    }

    // Update dataset
    const [updatedDataset] = await pg('datasets')
      .where({ id })
      .update(updateData)
      .returning('*');

    res.json({
      message: 'Dataset updated successfully',
      dataset: {
        ...updatedDataset,
        keywords: JSON.parse(updatedDataset.keywords || '[]'),
        geographic_scope: JSON.parse(updatedDataset.geographic_scope || '{}'),
        temporal_scope: JSON.parse(updatedDataset.temporal_scope || '{}')
      }
    });
  } catch (error) {
    console.error('Admin dataset update error:', error);
    res.status(500).json({
      error: 'Dataset update failed',
      message: 'An error occurred during dataset update'
    });
  }
});

/**
 * @swagger
 * /api/admin/statistics:
 *   get:
 *     summary: Get platform statistics (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 */
router.get('/statistics', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [
      userStats,
      datasetStats,
      speciesStats,
      occurrenceStats,
      recentActivity
    ] = await Promise.all([
      // User statistics
      pg('users')
        .select('role')
        .count('* as count')
        .groupBy('role'),
      
      // Dataset statistics
      pg('datasets')
        .select('data_type')
        .count('* as count')
        .groupBy('data_type'),
      
      // Species statistics
      pg('species')
        .select('kingdom')
        .count('* as count')
        .groupBy('kingdom')
        .orderBy('count', 'desc')
        .limit(10),
      
      // Occurrence statistics
      pg('occurrences')
        .select(
          pg.raw('COUNT(*) as total_occurrences'),
          pg.raw('COUNT(DISTINCT species_id) as unique_species'),
          pg.raw('COUNT(DISTINCT dataset_id) as datasets_with_occurrences'),
          pg.raw('MIN(date_observed) as earliest_observation'),
          pg.raw('MAX(date_observed) as latest_observation')
        )
        .first(),
      
      // Recent activity
      pg('datasets')
        .select('title', 'data_type', 'created_at', 'users.name as uploaded_by')
        .join('users', 'datasets.uploaded_by', 'users.id')
        .orderBy('created_at', 'desc')
        .limit(10)
    ]);

    res.json({
      user_statistics: userStats,
      dataset_statistics: datasetStats,
      species_statistics: speciesStats,
      occurrence_statistics: occurrenceStats,
      recent_activity: recentActivity,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Admin statistics error:', error);
    res.status(500).json({
      error: 'Failed to fetch statistics',
      message: 'An error occurred while retrieving platform statistics'
    });
  }
});

module.exports = router;
