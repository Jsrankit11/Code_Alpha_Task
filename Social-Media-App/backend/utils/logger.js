import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class Logger {
  constructor() {
    this.logsDir = path.join(__dirname, '../../logs');
    this.ensureLogsDir();
  }

  ensureLogsDir() {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  getLogFileName(level) {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logsDir, `${level}-${date}.log`);
  }

  formatMessage(level, message, data = {}) {
    return JSON.stringify({
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
    });
  }

  writeLog(level, message, data) {
    const logFile = this.getLogFileName(level);
    const logMessage = this.formatMessage(level, message, data) + '\n';

    fs.appendFile(logFile, logMessage, (err) => {
      if (err) {
        console.error('Failed to write to log file:', err);
      }
    });

    // Also log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${level}] ${message}`, data);
    }
  }

  info(message, data = {}) {
    this.writeLog('INFO', message, data);
  }

  warn(message, data = {}) {
    this.writeLog('WARN', message, data);
  }

  error(message, data = {}) {
    this.writeLog('ERROR', message, data);
  }

  debug(message, data = {}) {
    if (process.env.NODE_ENV === 'development') {
      this.writeLog('DEBUG', message, data);
    }
  }
}

export default new Logger();
