import React, { useState } from 'react';
import { Venue, Property, Review } from '../types';
import { Star, X, Check, ShieldCheck, HeartHandshake } from 'lucide-react';

interface ReviewModalProps {
  target: Venue | Property | null;
  targetType: 'venue' | 'property';
  onClose: () => void;
  onSubmitReview: (review: Review) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  target,
  targetType,
  onClose,
  onSubmitReview,
}) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [stayUnit, setStayUnit] = useState('Oceanfront Sunrise Villa #804');
  const [comment, setComment] = useState('');
  const [insiderTip, setInsiderTip] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      targetId: target.id,
      targetName: target.name,
      targetType,
      author: `${authorName.trim()} (${stayUnit})`,
      rating,
      date: 'Just now',
      comment: comment.trim(),
      insiderTip: insiderTip.trim() || undefined,
      verifiedGuest: true,
    };

    onSubmitReview(newReview);
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const ratingDescriptions: Record<number, string> = {
    1: '1 Star · Unsatisfactory',
    2: '2 Stars · Below Expectations',
    3: '3 Stars · Good / Average',
    4: '4 Stars · Great Experience',
    5: '5 Stars · Exceptional / Highlight of Stay',
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative border border-slate-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
          aria-label="Close review"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                Honest & Verified Guest Feedback
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                Review {target.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Your authentic feedback helps future vacationers and continuously elevates our curated recommendations.
              </p>
            </div>

            {/* Star Rating */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center">
              <div className="text-xs font-semibold text-slate-700 mb-2">Overall Rating</div>
              <div className="flex items-center justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                    aria-label={`${star} Stars`}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        (hoverRating || rating) >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="text-xs font-medium text-slate-600 mt-1.5">
                {ratingDescriptions[hoverRating || rating]}
              </div>
            </div>

            {/* Guest Name & Property */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rachel & Chris"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Staying At</label>
                <select
                  value={stayUnit}
                  onChange={(e) => setStayUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
                >
                  <option>Oceanfront Sunrise Villa #804</option>
                  <option>Boardwalk Sunset Penthouse #502</option>
                  <option>Bayside Mariner Condo #12</option>
                  <option>Fenwick Dune Retreat</option>
                  <option>Visiting Ocean City Guest</option>
                </select>
              </div>
            </div>

            {/* Honest Review */}
            <div className="text-xs">
              <label className="font-semibold text-slate-700 block mb-1">
                Your Honest Feedback & Experience
              </label>
              <textarea
                rows={3}
                required
                placeholder="What did you order? How was the service, atmosphere, and value? Please be honest and direct!"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              ></textarea>
            </div>

            {/* Optional Insider Tip */}
            <div className="text-xs">
              <label className="font-semibold text-slate-700 block mb-1">
                Pro Tip for Future Guests <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Arrive by 4:45 PM for easy parking / Ask for extra Old Bay"
                value={insiderTip}
                onChange={(e) => setInsiderTip(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition shadow-sm"
              >
                Publish Honest Review
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Review Published!</h4>
            <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto">
              Thank you for providing honest and accurate feedback. The guide has updated with your rating and tips!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
