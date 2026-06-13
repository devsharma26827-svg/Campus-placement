const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, applicationController.applyForJob);
router.get('/:jobId', authMiddleware, applicationController.getJobApplications);
router.get('/:jobId/recommendations', authMiddleware, applicationController.getJobRecommendations);

module.exports = router;
