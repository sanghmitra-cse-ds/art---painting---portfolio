import { api } from '../../lib/api';

export async function fetchCommentsRequest(artworkId) {
  const { data } = await api.get(`/artworks/${artworkId}/comments`);
  return data.comments;
}

export async function addCommentRequest(artworkId, text) {
  const { data } = await api.post(`/artworks/${artworkId}/comments`, { text });
  return data.comment;
}

export async function deleteCommentRequest(commentId) {
  const { data } = await api.delete(`/comments/${commentId}`);
  return data;
}
