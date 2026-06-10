import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Get subscription tiers
export const getSubscriptionTiers = async () => {
  try {
    const response = await axios.get(`${API_URL}/subscriptions/tiers/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching subscription tiers:', error);
    throw error;
  }
};

// Get user's current subscription
export const getUserSubscription = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/subscriptions/current/`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user subscription:', error);
    throw error;
  }
};

// Subscribe to a tier
export const subscribeTier = async (tierId, token) => {
  try {
    const response = await axios.post(
      `${API_URL}/subscriptions/subscribe/`,
      { tier_id: tierId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Error subscribing to tier:', error);
    throw error;
  }
};

// Claim monthly bonus points
export const claimBonusPoints = async (token) => {
  try {
    const response = await axios.post(
      `${API_URL}/subscriptions/claim-bonus/`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Error claiming bonus points:', error);
    throw error;
  }
};

// Feature a plant
export const featurePlant = async (plantId, token) => {
  try {
    const response = await axios.post(
      `${API_URL}/plants/${plantId}/feature/`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Error featuring plant:', error);
    throw error;
  }
};

// Get featured listings
export const getFeaturedListings = async () => {
  try {
    const response = await axios.get(`${API_URL}/subscriptions/featured/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching featured listings:', error);
    throw error;
  }
};

// Get leaderboard
export const getLeaderboard = async (limit = 10) => {
  try {
    const response = await axios.get(`${API_URL}/leaderboard/?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    throw error;
  }
};

// Get subscription analytics (admin only)
export const getSubscriptionAnalytics = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/admin/subscriptions/`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);
    throw error;
  }
};

// Get admin commissions (admin only)
export const getAdminCommissions = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/admin/commissions/`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching admin commissions:', error);
    throw error;
  }
};
