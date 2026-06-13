const express = require('express');
const router = express.Router();
const recruiterController = require('../controllers/recruiterController');
const authMiddleware = require('../middlewares/authMiddleware');

// GET /api/recruiter/top-candidates - returns top students based on avg AI score
router.get('/top-candidates', authMiddleware, recruiterController.getTopCandidates);

// GET /api/recruiter/profile - returns recruiter profile info
router.get('/profile', authMiddleware, recruiterController.getProfile);

// PUT /api/recruiter/profile - updates recruiter profile info
router.put('/profile', authMiddleware, recruiterController.updateProfile);

// GET /api/recruiter/stats - returns stats like total jobs, total applicants
router.get('/stats', authMiddleware, recruiterController.getStats);

module.exports = router;
