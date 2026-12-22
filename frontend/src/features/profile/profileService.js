import { api } from '../../lib/api';

export async function fetchArtistProfileRequest(artistId, params = {}) {
  const { data } = await api.get(`/users/${artistId}`, { params });
  return data;
}

export async function updateOwnProfileRequest(formData) {
  const { data } = await api.put('/users/me', formData);
  return data.user;
}
