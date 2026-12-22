import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { inputBaseClass } from '../../components/ui/FormField';
import { extractApiError, formatDate, resolveMediaUrl } from '../../lib/api';
import { FIELD_LIMITS } from '../../lib/constants';
import { useAuth } from '../auth/AuthContext';
import { addCommentRequest, deleteCommentRequest } from './commentService';

export function CommentSection({ artworkId, comments, onCommentsChange }) {
  const { user, isAuthenticated } = useAuth();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    const trimmed = text.trim();

    if (!trimmed) {
      setErrorMsg('Please write a comment before posting.');
      return;
    }
    if (trimmed.length > FIELD_LIMITS.COMMENT_MAX) {
      setErrorMsg(`Comment cannot exceed ${FIELD_LIMITS.COMMENT_MAX} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await addCommentRequest(artworkId, trimmed);
      onCommentsChange([created, ...comments]);
      setText('');
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to post comment.');
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId) {
    setErrorMsg('');
    setDeletingId(commentId);
    try {
      await deleteCommentRequest(commentId);
      onCommentsChange(comments.filter((c) => c._id !== commentId));
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to delete comment.');
      setErrorMsg(parsed.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      aria-labelledby="comments-heading"
      className="border-t border-[var(--line)] pt-8 mt-10"
    >
      <div className="flex items-baseline justify-between mb-6">
        <h2 id="comments-heading" className="text-2xl font-editorial">
          Notes &amp; comments ({comments.length})
        </h2>
      </div>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-8" noValidate>
          <label htmlFor="new-comment-input" className="sr-only">
            Add a comment
          </label>
          <textarea
            id="new-comment-input"
            rows={3}
            maxLength={FIELD_LIMITS.COMMENT_MAX}
            className={inputBaseClass}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share a thoughtful note about this painting..."
          />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--muted)]">
              {text.length}/{FIELD_LIMITS.COMMENT_MAX} characters
            </span>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? 'Posting...' : 'Post comment'}
            </Button>
          </div>
          {errorMsg && (
            <p role="alert" className="mt-2 text-xs text-[var(--danger)]">
              {errorMsg}
            </p>
          )}
        </form>
      ) : (
        <div className="mb-8 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-sm text-[var(--muted)]">
          <Link to="/login" className="text-[var(--accent)] font-medium hover:underline">
            Sign in
          </Link>{' '}
          to leave a comment on this painting.
        </div>
      )}

      {!isAuthenticated && errorMsg && (
        <p role="alert" className="mb-4 text-xs text-[var(--danger)]">
          {errorMsg}
        </p>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-[var(--muted)] py-4">
          No comments yet. Be the first to leave a note.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
          {comments.map((comment) => {
            const author = comment.user || {};
            const isOwner = user && author._id === user._id;
            const avatarUrl = resolveMediaUrl(author.avatar);

            return (
              <li key={comment._id} className="py-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={author.name || 'Artist'}
                      className="h-8 w-8 rounded-full object-cover border border-[var(--line)] shrink-0 mt-0.5"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="h-8 w-8 rounded-full bg-[var(--surface-muted)] border border-[var(--line)] flex items-center justify-center text-xs font-medium text-[var(--ink)] shrink-0 mt-0.5"
                    >
                      {(author.name || 'A').charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      {author._id ? (
                        <Link
                          to={`/artists/${author._id}`}
                          className="text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                        >
                          {author.name}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-[var(--ink)]">
                          Artist
                        </span>
                      )}
                      <span className="text-xs text-[var(--muted)]">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--ink)]/90 mt-1 whitespace-pre-wrap break-words">
                      {comment.text}
                    </p>
                  </div>
                </div>

                {isOwner && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    disabled={deletingId === comment._id}
                    aria-label="Delete your comment"
                    className="text-xs text-[var(--muted)] hover:text-[var(--danger)] p-1.5 rounded-[var(--radius-sm)] transition-quiet cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
