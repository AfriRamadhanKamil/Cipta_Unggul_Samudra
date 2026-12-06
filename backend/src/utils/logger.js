function writeLog(level, payload) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    ...payload,
  };
  const line = JSON.stringify(entry);
  if (level === 'ERROR') {
    console.error(line);
  } else if (level === 'WARN') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

const logger = {
  info: (payload) => writeLog('INFO', payload),
  warn: (payload) => writeLog('WARN', payload),
  error: (payload) => writeLog('ERROR', payload),
};

module.exports = { logger };
