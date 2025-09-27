const express = require('express');
const multer = require('multer');
const AWS = require('aws-sdk');
const Joi = require('joi');
const { pg } = require('../config/database');
const { authenticateToken, requireScientist } = require('../middleware/auth');

const router = express.Router();

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'text/csv',
      'application/json',
      'application/xml',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/tiff',
      'application/zip'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// Validation schemas
const datasetSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().min(10).max(2000).required(),
  data_type: Joi.string().valid('oceanographic', 'taxonomic', 'otolith', 'edna', 'molecular').required(),
  format: Joi.string().valid('csv', 'json', 'xml', 'fasta', 'image', 'zip').required(),
  standard: Joi.string().valid('darwin_core', 'obis', 'iso_19115', 'custom').optional(),
  geographic_scope: Joi.object({
    min_lat: Joi.number().min(-90).max(90).required(),
    max_lat: Joi.number().min(-90).max(90).required(),
    min_lon: Joi.number().min(-180).max(180).required(),
    max_lon: Joi.number().min(-180).max(180).required()
  }).optional(),
  temporal_scope: Joi.object({
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional()
  }).optional(),
  keywords: Joi.array().items(Joi.string()).optional(),
  is_public: Joi.boolean().default(false)
});

/**
 * @swagger
 * /api/datasets:
 *   get:
 *     summary: Get all datasets with filtering and pagination
 *     tags: [Datasets]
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
 *           default: 10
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
 *         description: Filter by public datasets
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title and description
 *     responses:
 *       200:
 *         description: List of datasets retrieved successfully
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const { data_type, is_public, search } = req.query;
    
    let query = pg('datasets')
      .select('*')
      .orderBy('created_at', 'desc');

    // Apply filters based on user role
    if (req.user.role === 'public') {
      query = query.where('is_public', true);
    }

    if (data_type) {
      query = query.where('data_type', data_type);
    }

    if (is_public !== undefined) {
      query = query.where('is_public', is_public === 'true');
    }

    if (search) {
      query = query.where(function() {
        this.where('title', 'ilike', `%${search}%`)
            .orWhere('description', 'ilike', `%${search}%`);
      });
    }

    const [datasets, totalCount] = await Promise.all([
      query.limit(limit).offset(offset),
      query.clone().count('* as count').first()
    ]);

    res.json({
      datasets,
      pagination: {
        page,
        limit,
        total: parseInt(totalCount.count),
        pages: Math.ceil(totalCount.count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching datasets:', error);
    res.status(500).json({
      error: 'Failed to fetch datasets',
      message: 'An error occurred while retrieving datasets'
    });
  }
});

/**
 * @swagger
 * /api/datasets/{id}:
 *   get:
 *     summary: Get dataset by ID
 *     tags: [Datasets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Dataset ID
 *     responses:
 *       200:
 *         description: Dataset retrieved successfully
 *       404:
 *         description: Dataset not found
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    let query = pg('datasets').where('id', id);
    
    // Check access permissions
    if (req.user.role === 'public') {
      query = query.where('is_public', true);
    }
    
    const dataset = await query.first();
    
    if (!dataset) {
      return res.status(404).json({
        error: 'Dataset not found',
        message: 'The requested dataset does not exist or you do not have access to it'
      });
    }

    // Get file information
    const files = await pg('dataset_files')
      .where('dataset_id', id)
      .select('id', 'filename', 'file_size', 'file_type', 's3_key', 'created_at');

    res.json({
      dataset: {
        ...dataset,
        keywords: JSON.parse(dataset.keywords || '[]'),
        geographic_scope: JSON.parse(dataset.geographic_scope || '{}'),
        temporal_scope: JSON.parse(dataset.temporal_scope || '{}')
      },
      files
    });
  } catch (error) {
    console.error('Error fetching dataset:', error);
    res.status(500).json({
      error: 'Failed to fetch dataset',
      message: 'An error occurred while retrieving the dataset'
    });
  }
});

/**
 * @swagger
 * /api/datasets/upload:
 *   post:
 *     summary: Upload a new dataset
 *     tags: [Datasets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - data_type
 *               - format
 *               - files
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Marine Species Survey 2024"
 *               description:
 *                 type: string
 *                 example: "Comprehensive survey of marine species in the Arabian Sea"
 *               data_type:
 *                 type: string
 *                 enum: [oceanographic, taxonomic, otolith, edna, molecular]
 *                 example: "taxonomic"
 *               format:
 *                 type: string
 *                 enum: [csv, json, xml, fasta, image, zip]
 *                 example: "csv"
 *               standard:
 *                 type: string
 *                 enum: [darwin_core, obis, iso_19115, custom]
 *                 example: "darwin_core"
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Dataset uploaded successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Insufficient permissions
 */
router.post('/upload', authenticateToken, requireScientist, upload.array('files', 10), async (req, res) => {
  try {
    // Validate dataset metadata
    const { error, value } = datasetSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: 'No files provided',
        message: 'At least one file is required'
      });
    }

    const {
      title,
      description,
      data_type,
      format,
      standard,
      geographic_scope,
      temporal_scope,
      keywords,
      is_public
    } = value;

    // Create dataset record
    const [dataset] = await pg('datasets').insert({
      title,
      description,
      data_type,
      format,
      standard,
      geographic_scope: JSON.stringify(geographic_scope || {}),
      temporal_scope: JSON.stringify(temporal_scope || {}),
      keywords: JSON.stringify(keywords || []),
      is_public: is_public || false,
      uploaded_by: req.user.id,
      created_at: new Date(),
      updated_at: new Date()
    }).returning('*');

    // Upload files to S3
    const uploadedFiles = [];
    for (const file of req.files) {
      const s3Key = `datasets/${dataset.id}/${Date.now()}-${file.originalname}`;
      
      const uploadParams = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype,
        Metadata: {
          dataset_id: dataset.id.toString(),
          uploaded_by: req.user.id.toString()
        }
      };

      const s3Result = await s3.upload(uploadParams).promise();

      // Save file record
      const [fileRecord] = await pg('dataset_files').insert({
        dataset_id: dataset.id,
        filename: file.originalname,
        file_size: file.size,
        file_type: file.mimetype,
        s3_key: s3Key,
        s3_url: s3Result.Location,
        uploaded_by: req.user.id,
        created_at: new Date()
      }).returning('*');

      uploadedFiles.push(fileRecord);
    }

    res.status(201).json({
      message: 'Dataset uploaded successfully',
      dataset: {
        ...dataset,
        keywords: JSON.parse(dataset.keywords || '[]'),
        geographic_scope: JSON.parse(dataset.geographic_scope || '{}'),
        temporal_scope: JSON.parse(dataset.temporal_scope || '{}')
      },
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Dataset upload error:', error);
    res.status(500).json({
      error: 'Upload failed',
      message: 'An error occurred during dataset upload'
    });
  }
});

/**
 * @swagger
 * /api/datasets/{id}/download:
 *   get:
 *     summary: Download dataset files
 *     tags: [Datasets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Dataset ID
 *       - in: query
 *         name: file_id
 *         schema:
 *           type: integer
 *         description: Specific file ID to download
 *     responses:
 *       200:
 *         description: File download initiated
 *       404:
 *         description: Dataset or file not found
 */
router.get('/:id/download', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { file_id } = req.query;

    // Check dataset access
    let datasetQuery = pg('datasets').where('id', id);
    if (req.user.role === 'public') {
      datasetQuery = datasetQuery.where('is_public', true);
    }
    
    const dataset = await datasetQuery.first();
    if (!dataset) {
      return res.status(404).json({
        error: 'Dataset not found',
        message: 'The requested dataset does not exist or you do not have access to it'
      });
    }

    let filesQuery = pg('dataset_files').where('dataset_id', id);
    if (file_id) {
      filesQuery = filesQuery.where('id', file_id);
    }
    
    const files = await filesQuery.select('*');

    if (files.length === 0) {
      return res.status(404).json({
        error: 'Files not found',
        message: 'No files found for this dataset'
      });
    }

    // Generate signed URLs for S3 downloads
    const downloadUrls = await Promise.all(
      files.map(async (file) => {
        const signedUrl = s3.getSignedUrl('getObject', {
          Bucket: process.env.S3_BUCKET_NAME,
          Key: file.s3_key,
          Expires: 3600 // 1 hour
        });

        return {
          id: file.id,
          filename: file.filename,
          file_size: file.file_size,
          download_url: signedUrl,
          expires_in: 3600
        };
      })
    );

    res.json({
      dataset: {
        id: dataset.id,
        title: dataset.title
      },
      files: downloadUrls
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      error: 'Download failed',
      message: 'An error occurred while generating download links'
    });
  }
});

module.exports = router;
