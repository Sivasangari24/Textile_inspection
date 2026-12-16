/**
 * Builds a MongoDB date range filter for a target date field.
 */
function buildDateRangeFilter(startDate, endDate) {
  if (!startDate && !endDate) return null;
  const range = {};
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime())) {
      start.setHours(0, 0, 0, 0);
      range.$gte = start;
    }
  }
  if (endDate) {
    const end = new Date(endDate);
    if (!Number.isNaN(end.getTime())) {
      end.setHours(23, 59, 59, 999);
      range.$lte = end;
    }
  }
  return Object.keys(range).length > 0 ? range : null;
}

/**
 * Normalizes an incoming images field (array or JSON string) into an array of valid strings.
 */
function parseImagesPayload(imagesInput) {
  if (!imagesInput) return [];
  if (Array.isArray(imagesInput)) {
    return imagesInput.filter((item) => typeof item === 'string' && item.trim() !== '');
  }
  if (typeof imagesInput === 'string') {
    try {
      const parsed = JSON.parse(imagesInput);
      return Array.isArray(parsed)
        ? parsed.filter((item) => typeof item === 'string' && item.trim() !== '')
        : [];
    } catch {
      return imagesInput.trim() ? [imagesInput.trim()] : [];
    }
  }
  return [];
}

module.exports = { buildDateRangeFilter, parseImagesPayload };
