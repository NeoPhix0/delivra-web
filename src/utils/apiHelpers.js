/**
 * MOCK API HELPERS - Placeholder pour nouvelle intégration backend
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API
 */

// TODO: Intégrer nouveaux helpers API avec nouvelle architecture backend
console.warn('[TODO] delivra-web/src/utils/apiHelpers.js - À reconnecter avec nouvelle API backend');

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';
export const API_ROOT = API_BASE_URL.replace(/\/api\/?$/, '');

export const assetUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_ROOT}${path.startsWith('/') ? path : `/${path}`}`;
};

export const mapDriverFromApi = (d) => {
  console.warn('[TODO] mapDriverFromApi - À reconnecter avec nouvelle API backend');
  const pricePerKm = parseFloat(d.price_per_km) || 50;
  const minPrice = parseFloat(d.min_price) || pricePerKm * 3.5;
  const distance = 3.5;

  return {
    id: d.user_id,
    name: d.full_name,
    photo: assetUrl(d.profile_picture) || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(d.full_name || 'Driver'),
    rating: parseFloat(d.rating) || 4.8,
    deliveries: d.total_deliveries || d.completed_deliveries || 0,
    pricePerKm,
    distance,
    totalPrice: Math.round(pricePerKm * distance),
    offerPrice: Math.round(minPrice),
    vehicle: (d.vehicle_type || 'car').charAt(0).toUpperCase() + (d.vehicle_type || 'car').slice(1),
    experience: `${d.completed_deliveries || 0}+ deliveries`,
    languages: ['Arabic', 'French'],
    phone: d.phone,
    email: d.email,
    available: d.is_online !== false,
    bio: d.service_zone ? `Service zone: ${d.service_zone}` : 'Professional delivery driver',
    achievements: d.rating >= 4.8 ? ['Top rated driver'] : [],
  };
};

export const mapDeliveryToOrder = (delivery) => {
  console.warn('[TODO] mapDeliveryToOrder - À reconnecter avec nouvelle API backend');
  return {
    id: delivery.id,
    deliveryRequest: {
      category: (delivery.category_name || 'other').toLowerCase(),
      pickupAddress: delivery.pickup_address,
      deliveryAddress: delivery.delivery_address,
    },
    category: (delivery.category_name || 'other').toLowerCase(),
    status: delivery.status === 'on_the_way' ? 'onTheWay' : delivery.status,
    pickupAddress: delivery.pickup_address,
    deliveryAddress: delivery.delivery_address,
    totalPrice: delivery.total_price || 0,
    price: delivery.total_price || 0,
    date: delivery.created_at,
    createdAt: delivery.created_at,
    driver: delivery.driver_name
      ? { name: delivery.driver_name, phone: delivery.driver_phone }
      : null,
    rating: delivery.rating || null,
    review: delivery.review || null,
  };
};
