import {
  AirVent,
  Baby,
  BrushCleaning,
  CarFront,
  ChefHat,
  CookingPot,
  Hammer,
  HeartHandshake,
  HousePlus,
  PaintRoller,
  Sparkles,
  SprayCan,
  Stethoscope,
  Wrench,
  Zap,
} from 'lucide-react'

export const serviceCategories = [
  {
    title: 'Home & Household',
    accent: 'lavender',
    services: [
      { name: 'Maid / Domestic Help', description: 'Reliable everyday household support.', icon: HousePlus, slug: 'maid-domestic-help' },
      { name: 'Cooking Services', description: 'Fresh meals prepared with care.', icon: ChefHat, slug: 'cooking-services' },
      { name: 'Babysitting', description: 'Attentive care for little ones.', icon: Baby, slug: 'babysitting' },
      { name: 'Elderly Care', description: 'Compassionate, respectful support.', icon: HeartHandshake, slug: 'elderly-care' },
      { name: 'Cleaning Services', description: 'Thoughtful care for every corner.', icon: BrushCleaning, slug: 'cleaning-services' },
      { name: 'Packing & Moving', description: 'Move smoothly with trained help.', icon: SprayCan, slug: 'packing-moving' },
    ],
  },
  {
    title: 'Home Maintenance',
    accent: 'peach',
    services: [
      { name: 'Plumbing', description: 'Dependable repairs and fittings.', icon: Wrench, slug: 'plumbing' },
      { name: 'Electrical Services', description: 'Safe help for electrical needs.', icon: Zap, slug: 'electrical-services' },
      { name: 'Painting', description: 'Fresh finishes for every space.', icon: PaintRoller, slug: 'painting' },
      { name: 'Carpentry', description: 'Precise work for wood and fittings.', icon: Hammer, slug: 'carpentry' },
      { name: 'AC Repair', description: 'Restore comfort in every season.', icon: AirVent, slug: 'ac-repair' },
      { name: 'Home Appliance Repair', description: 'Practical support for daily appliances.', icon: CookingPot, slug: 'home-appliance-repair' },
    ],
  },
  {
    title: 'Personal Care & Lifestyle',
    accent: 'rose',
    services: [
      { name: 'Beautician Services', description: 'Personalised beauty care at home.', icon: Sparkles, slug: 'beautician-services' },
      { name: "Women's Salon & Spa", description: 'Comfortable, professional wellness care.', icon: Stethoscope, slug: 'womens-salon-spa' },
      { name: "Men's Grooming & Salon", description: 'Grooming services on your schedule.', icon: BrushCleaning, slug: 'mens-grooming-salon' },
    ],
  },
  {
    title: 'Transportation',
    accent: 'sage',
    services: [
      { name: 'Driver Services', description: 'Trusted drivers for local journeys.', icon: CarFront, slug: 'driver-services' },
    ],
  },
]
