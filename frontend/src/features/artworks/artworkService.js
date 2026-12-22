import { api } from '../../lib/api';

export async function fetchArtworksRequest(params = {}) {
  const { data } = await api.get('/artworks', { params });
  return data;
}

export async function fetchArtworkByIdRequest(id) {
  const { data } = await api.get(`/artworks/${id}`);
  return data.artwork;
}

export async function createArtworkRequest(formData) {
  const { data } = await api.post('/artworks', formData);
  return data.artwork;
}

export async function updateArtworkRequest(id, formData) {
  const { data } = await api.put(`/artworks/${id}`, formData);
  return data.artwork;
}

export async function deleteArtworkRequest(id) {
  const { data } = await api.delete(`/artworks/${id}`);
  return data;
}

export async function toggleLikeRequest(id) {
  const { data } = await api.post(`/artworks/${id}/like`);
  return data;
}
