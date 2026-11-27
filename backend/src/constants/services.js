const SERVICE_CATEGORIES = [
  'Home & Household',
  'Home Maintenance',
  'Personal Care & Lifestyle',
  'Transportation',
]

const SERVICE_CATEGORY_BY_NAME = {
  'Maid / Domestic Help': 'Home & Household',
  'Cooking Services': 'Home & Household',
  Babysitting: 'Home & Household',
  'Elderly Care': 'Home & Household',
  'Cleaning Services': 'Home & Household',
  'Packing & Moving': 'Home & Household',
  Plumbing: 'Home Maintenance',
  'Electrical Services': 'Home Maintenance',
  Painting: 'Home Maintenance',
  Carpentry: 'Home Maintenance',
  'AC Repair': 'Home Maintenance',
  'Home Appliance Repair': 'Home Maintenance',
  'Beautician Services': 'Personal Care & Lifestyle',
  "Women's Salon & Spa": 'Personal Care & Lifestyle',
  "Men's Grooming & Salon": 'Personal Care & Lifestyle',
  'Driver Services': 'Transportation',
}

const SERVICE_NAMES = Object.keys(SERVICE_CATEGORY_BY_NAME)

const normalizeServiceName = (value) => typeof value === 'string'
  ? value.trim().toLowerCase().replace(/\s*([/&])\s*/g, '$1').replace(/\s+/g, ' ')
  : ''

const canonicalServiceName = (value) => {
  const normalizedName = normalizeServiceName(value)
  return SERVICE_NAMES.find((name) => normalizeServiceName(name) === normalizedName) || null
}

const serviceNamePattern = (name) => {
  const escapedName = name
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s*([/&])\s*/g, '\\s*$1\\s*')
    .replace(/\s+/g, '\\s+')
  return `^\\s*${escapedName}\\s*$`
}

const AVAILABLE_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

module.exports = {
  SERVICE_CATEGORIES,
  SERVICE_NAMES,
  SERVICE_CATEGORY_BY_NAME,
  AVAILABLE_DAYS,
  canonicalServiceName,
  serviceNamePattern,
}
