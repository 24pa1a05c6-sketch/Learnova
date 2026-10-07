const fs = require('fs');
const path = require('path');
const { AUDIO_DIR } = require('../services/ttsService');

/**
 * Stream audio files with HTTP Range support for seamless browser HTML5 audio playback and scrubbing
 */
const streamAudioHandler = (req, res) => {
  const filename = path.basename(req.params.filename);
  const filePath = path.join(AUDIO_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, error: 'Audio file not found' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = (end - start) + 1;
    const file = fs.createReadStream(filePath, { start, end });
    const head = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunksize,
      'Content-Type': 'audio/mpeg',
    };
    res.writeHead(206, head);
    file.pipe(res);
  } else {
    const head = {
      'Content-Length': fileSize,
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400'
    };
    res.writeHead(200, head);
    fs.createReadStream(filePath).pipe(res);
  }
};

/**
 * Direct TTS synthesis endpoint
 */
const synthesizeAudioHandler = async (req, res) => {
  try {
    const { voiceService } = require('../services/ttsService');
    const { text, language = 'en', gender = 'male' } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, error: 'Text parameter is required' });
    }
    const result = await voiceService.synthesizeSpeech({ text, language, gender });
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { streamAudioHandler, synthesizeAudioHandler };

