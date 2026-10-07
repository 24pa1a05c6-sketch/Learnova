const express = require('express');
const router = express.Router();
const { streamAudioHandler, synthesizeAudioHandler } = require('../controllers/audioController');

router.post('/synthesize', synthesizeAudioHandler);
router.post('/test-synthesis', synthesizeAudioHandler);
router.get('/:filename', streamAudioHandler);

module.exports = router;

