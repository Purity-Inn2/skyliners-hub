import api from "./api";

// Get monthly contributions for a player
export const getContributions = (playerId) => api.get(`/contributions/player/${playerId}`);

// Create a new contribution
export const createContribution = (playerId, data) =>
  api.post(`/contributions/player/${playerId}`, data);

// Update a contribution
export const updateContribution = (id, data) =>
  api.put(`/contributions/${id}`, data);

// Delete a contribution
export const deleteContribution = (id) => api.delete(`/contributions/${id}`);

// Get all contributions (admin)
export const getAllContributions = () => api.get("/contributions");
