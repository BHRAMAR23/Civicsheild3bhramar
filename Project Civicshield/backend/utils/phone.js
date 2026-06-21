/**
 * Centralized utility for normalizing phone numbers
 */
const normalizePhone = (phone) => {
  if (!phone) return '';
  let cleaned = String(phone).trim();
  if (!cleaned.startsWith('+')) {
    if (cleaned.length === 10) {
      cleaned = '+91' + cleaned;
    } else {
      cleaned = '+' + cleaned;
    }
  }
  return cleaned;
};

module.exports = { normalizePhone };
