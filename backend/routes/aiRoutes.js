const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/resume-analyzer', authMiddleware, aiController.analyzeResume);
router.post('/skill-gap', authMiddleware, aiController.analyzeSkillGap);
router.post('/roadmap', authMiddleware, aiController.generateRoadmap);
router.post('/career-recommendations', authMiddleware, aiController.recommendCareers);
router.post('/mentor', authMiddleware, aiController.mentorChat);
router.post('/interview/start', authMiddleware, aiController.generateMockInterview);
router.post('/interview/evaluate', authMiddleware, aiController.evaluateInterview);

module.exports = router;
