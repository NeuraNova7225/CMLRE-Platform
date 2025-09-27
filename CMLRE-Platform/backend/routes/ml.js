const express = require('express');
const multer = require('multer');
const axios = require('axios');
const Joi = require('joi');
const { authenticateToken, requireScientist } = require('../middleware/auth');

const router = express.Router();

// Configure multer for ML service file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit for ML processing
  }
});

// Validation schemas
const classificationSchema = Joi.object({
  text: Joi.string().min(10).max(5000).required(),
  model_type: Joi.string().valid('taxonomy', 'morphology', 'behavior').default('taxonomy')
});

const otolithAnalysisSchema = Joi.object({
  analysis_type: Joi.string().valid('shape', 'morphometry', 'age', 'all').default('all'),
  species_hint: Joi.string().optional()
});

const ednaSearchSchema = Joi.object({
  sequence: Joi.string().min(20).max(10000).required(),
  database: Joi.string().valid('ncbi', 'bold', 'unite', 'all').default('all'),
  similarity_threshold: Joi.number().min(0.7).max(1.0).default(0.95)
});

/**
 * @swagger
 * /api/ml/classify:
 *   post:
 *     summary: Classify text using AI models
 *     tags: [Machine Learning]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *                 example: "Large marine fish with elongated body and silver scales"
 *               model_type:
 *                 type: string
 *                 enum: [taxonomy, morphology, behavior]
 *                 default: taxonomy
 *     responses:
 *       200:
 *         description: Classification completed successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: ML service error
 */
router.post('/classify', authenticateToken, requireScientist, async (req, res) => {
  try {
    const { error, value } = classificationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const { text, model_type } = value;

    // Call ML service for classification
    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/classify`, {
      text,
      model_type,
      user_id: req.user.id
    }, {
      timeout: 30000 // 30 second timeout
    });

    res.json({
      message: 'Classification completed successfully',
      input: { text, model_type },
      results: mlResponse.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Classification error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        error: 'ML service unavailable',
        message: 'The machine learning service is currently unavailable'
      });
    }

    if (error.response) {
      return res.status(error.response.status).json({
        error: 'ML service error',
        message: error.response.data.message || 'An error occurred in the ML service'
      });
    }

    res.status(500).json({
      error: 'Classification failed',
      message: 'An error occurred during text classification'
    });
  }
});

/**
 * @swagger
 * /api/ml/otolith/analyze:
 *   post:
 *     summary: Analyze otolith images using computer vision
 *     tags: [Machine Learning]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Otolith image file
 *               analysis_type:
 *                 type: string
 *                 enum: [shape, morphometry, age, all]
 *                 default: all
 *               species_hint:
 *                 type: string
 *                 description: Optional species hint for better analysis
 *     responses:
 *       200:
 *         description: Otolith analysis completed successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: ML service error
 */
router.post('/otolith/analyze', authenticateToken, requireScientist, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No image provided',
        message: 'An otolith image is required for analysis'
      });
    }

    const { error, value } = otolithAnalysisSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const { analysis_type, species_hint } = value;

    // Prepare form data for ML service
    const FormData = require('form-data');
    const formData = new FormData();
    
    formData.append('image', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });
    formData.append('analysis_type', analysis_type);
    formData.append('user_id', req.user.id);
    
    if (species_hint) {
      formData.append('species_hint', species_hint);
    }

    // Call ML service for otolith analysis
    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/otolith/analyze`, formData, {
      headers: {
        ...formData.getHeaders()
      },
      timeout: 60000 // 60 second timeout for image processing
    });

    res.json({
      message: 'Otolith analysis completed successfully',
      input: {
        filename: req.file.originalname,
        file_size: req.file.size,
        analysis_type,
        species_hint
      },
      results: mlResponse.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Otolith analysis error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        error: 'ML service unavailable',
        message: 'The machine learning service is currently unavailable'
      });
    }

    if (error.response) {
      return res.status(error.response.status).json({
        error: 'ML service error',
        message: error.response.data.message || 'An error occurred in the ML service'
      });
    }

    res.status(500).json({
      error: 'Analysis failed',
      message: 'An error occurred during otolith analysis'
    });
  }
});

/**
 * @swagger
 * /api/ml/edna/search:
 *   post:
 *     summary: Search eDNA sequences for species identification
 *     tags: [Machine Learning]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sequence
 *             properties:
 *               sequence:
 *                 type: string
 *                 example: "ATCGATCGATCGATCGATCG"
 *                 description: DNA sequence to search
 *               database:
 *                 type: string
 *                 enum: [ncbi, bold, unite, all]
 *                 default: all
 *               similarity_threshold:
 *                 type: number
 *                 minimum: 0.7
 *                 maximum: 1.0
 *                 default: 0.95
 *     responses:
 *       200:
 *         description: eDNA search completed successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: ML service error
 */
router.post('/edna/search', authenticateToken, requireScientist, async (req, res) => {
  try {
    const { error, value } = ednaSearchSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details[0].message
      });
    }

    const { sequence, database, similarity_threshold } = value;

    // Call ML service for eDNA search
    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/edna/search`, {
      sequence: sequence.toUpperCase(),
      database,
      similarity_threshold,
      user_id: req.user.id
    }, {
      timeout: 120000 // 2 minute timeout for sequence search
    });

    res.json({
      message: 'eDNA search completed successfully',
      input: { 
        sequence_length: sequence.length,
        database,
        similarity_threshold
      },
      results: mlResponse.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('eDNA search error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        error: 'ML service unavailable',
        message: 'The machine learning service is currently unavailable'
      });
    }

    if (error.response) {
      return res.status(error.response.status).json({
        error: 'ML service error',
        message: error.response.data.message || 'An error occurred in the ML service'
      });
    }

    res.status(500).json({
      error: 'Search failed',
      message: 'An error occurred during eDNA sequence search'
    });
  }
});

/**
 * @swagger
 * /api/ml/models/status:
 *   get:
 *     summary: Get status of ML models
 *     tags: [Machine Learning]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Model status retrieved successfully
 *       503:
 *         description: ML service unavailable
 */
router.get('/models/status', authenticateToken, async (req, res) => {
  try {
    const mlResponse = await axios.get(`${process.env.ML_SERVICE_URL}/models/status`, {
      timeout: 10000
    });

    res.json({
      message: 'Model status retrieved successfully',
      models: mlResponse.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Model status error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        error: 'ML service unavailable',
        message: 'The machine learning service is currently unavailable',
        models: {
          taxonomy_classifier: 'offline',
          otolith_analyzer: 'offline',
          edna_matcher: 'offline'
        }
      });
    }

    res.status(500).json({
      error: 'Failed to get model status',
      message: 'An error occurred while checking model status'
    });
  }
});

/**
 * @swagger
 * /api/ml/jobs/{jobId}:
 *   get:
 *     summary: Get status of a specific ML job
 *     tags: [Machine Learning]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: ML job ID
 *     responses:
 *       200:
 *         description: Job status retrieved successfully
 *       404:
 *         description: Job not found
 */
router.get('/jobs/:jobId', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;

    const mlResponse = await axios.get(`${process.env.ML_SERVICE_URL}/jobs/${jobId}`, {
      timeout: 10000
    });

    res.json({
      job_id: jobId,
      status: mlResponse.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Job status error:', error);
    
    if (error.response && error.response.status === 404) {
      return res.status(404).json({
        error: 'Job not found',
        message: 'The specified ML job does not exist'
      });
    }

    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        error: 'ML service unavailable',
        message: 'The machine learning service is currently unavailable'
      });
    }

    res.status(500).json({
      error: 'Failed to get job status',
      message: 'An error occurred while checking job status'
    });
  }
});

module.exports = router;
