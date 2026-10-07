/**
 * Abstract Base Class for TTS Providers
 */
class TTSProvider {
  constructor(name) {
    if (new.target === TTSProvider) {
      throw new TypeError('Cannot construct TTSProvider instances directly.');
    }
    this.name = name;
  }

  /**
   * Synthesizes text into an audio file
   * @param {Object} options
   * @param {string} options.text - Narration text to synthesize
   * @param {string} options.language - Language code ('en', 'te', 'hi')
   * @param {string} [options.gender='male'] - Voice gender preference
   * @param {string} options.targetFilePath - File path where resulting audio should be saved
   * @returns {Promise<{ durationSeconds: number, format: string }>}
   */
  async synthesize(options) {
    throw new Error(`synthesize() not implemented in ${this.name}`);
  }

  /**
   * Checks if this provider is currently available and configured with credentials
   * @returns {Promise<boolean>|boolean}
   */
  isAvailable() {
    return true;
  }
}

module.exports = TTSProvider;
