const fs = require('fs');
const path = require('path');

class DataPipeline {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.files = this._getSortedFiles();
    this.currentFileIndex = 0;
    this.currentData = null;
    this.currentDataIndex = 0;
    this.loading = false;
  }

  _getSortedFiles() {
    try {
        const files = fs.readdirSync(this.dataDir)
        .filter(file => file.startsWith('rplace_2022_') && file.endsWith('.json'))
        .sort((a, b) => {
            const numA = parseInt(a.match(/(\d+)\.json$/)[1]);
            const numB = parseInt(b.match(/(\d+)\.json$/)[1]);
            return numA - numB;
        });
        return files;
    } catch (e) {
        console.error("Error reading data directory", e);
        return [];
    }
  }

  async _loadNextFile() {
    if (this.currentFileIndex >= this.files.length) {
      this.currentFileIndex = 0; // Loop back to the start
    }

    const filename = this.files[this.currentFileIndex];
    if (!filename) return false;

    const filePath = path.join(this.dataDir, filename);
    console.log(`Loading file: ${filename}`);

    try {
      const data = await fs.promises.readFile(filePath, 'utf8');
      this.currentData = JSON.parse(data);
      this.currentDataIndex = 0;
      this.currentFileIndex++;
      return true;
    } catch (err) {
      console.error(`Error loading file ${filename}:`, err);
      return false;
    }
  }

  async initialize() {
     // Ensure first file is loaded
     if (!this.currentData) {
         await this._loadNextFile();
     }
  }

  getCurrentTimestamp() {
      if (this.currentData && this.currentData[this.currentDataIndex]) {
          return this.currentData[this.currentDataIndex].timestamp;
      }
      return null;
  }

  async getNextChunk(chunkSize = 100) {
    if (!this.currentData || this.currentDataIndex >= this.currentData.length) {
      const success = await this._loadNextFile();
      if (!success) return [];
    }

    const chunk = this.currentData.slice(this.currentDataIndex, this.currentDataIndex + chunkSize);
    this.currentDataIndex += chunkSize;
    return chunk;
  }

  getState() {
      return {
          currentFileIndex: this.currentFileIndex,
          currentDataIndex: this.currentDataIndex
      };
  }

  setState(state) {
      if (state) {
          this.currentFileIndex = state.currentFileIndex || 0;
          this.currentDataIndex = state.currentDataIndex || 0;
          this.currentData = null; // Forces reload on next getNextChunk
          this.loading = false;
          console.log(`Restored DataPipeline state: File ${this.currentFileIndex}, Index ${this.currentDataIndex}`);
      }
  }
}

module.exports = DataPipeline;
