import React, { useState } from 'react';
import { X, Star, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Property, ReviewRatings } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { api } from '../../services/api.ts';

interface ReviewModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
  onReviewSubmitted: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  property,
  isOpen,
  onClose,
  onReviewSubmitted,
}) => {
  const { user } = useAuth();

  const [ratings, setRatings] = useState<Omit<ReviewRatings, 'overall'>>({
    cleanliness: 5,
    foodQuality: 4,
    safety: 5,
    location: 5,
    facilities: 4,
    valueForMoney: 5,
  });

  const [comment, setComment] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleRatingChange = (category: keyof typeof ratings, score: number) => {
    setRatings((prev) => ({ ...prev, [category]: score }));
  };

  const calculatedOverall = Number(
    (
      (ratings.cleanliness +
        ratings.foodQuality +
        ratings.safety +
        ratings.location +
        ratings.facilities +
        ratings.valueForMoney) /
      6
    ).toFixed(1)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Please provide feedback comments describing your experience.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.submitReview({
        propertyId: property.id,
        ratings: {
          ...ratings,
          overall: calculatedOverall,
        },
        comment: comment.trim(),
        pros: pros.trim() || undefined,
        cons: cons.trim() || undefined,
      });

      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
      });

      setSubmitted(true);
      onReviewSubmitted();
      setTimeout(() => {
        onClose();
        setSubmitted(false);
      }, 1800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit review.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { key: 'cleanliness', label: 'Cleanliness & Hygiene', desc: 'Room, bathroom & common areas' },
    { key: 'foodQuality', label: 'Food Quality & Taste', desc: 'Freshness, hygiene & quantity' },
    { key: 'safety', label: 'Safety & Security', desc: 'CCTV, wardens & curfew protocols' },
    { key: 'location', label: 'College Vicinity', desc: 'Distance to college & transit' },
    { key: 'facilities', label: 'Facilities & Wi-Fi', desc: 'Internet speed, power backup, geysers' },
    { key: 'valueForMoney', label: 'Price & Value', desc: 'Rent worthiness compared to peers' },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Write a Student Review</h3>
            <p className="text-xs text-slate-500 truncate max-w-md">{property.title}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-600 border border-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Review Submitted!</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Thank you, {user?.name}! To maintain genuine quality for fellow students, all reviews are verified by our moderation team before appearing publicly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Notice */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <p>
                  Your feedback helps fellow Pune students find honest accommodations. Rate each category based on your genuine stay or dining experience.
                </p>
              </div>

              {/* 6 Category Rating Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div key={cat.key} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-900">{cat.label}</span>
                      <span className="text-xs font-bold text-teal-700">{ratings[cat.key]}/5</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mb-2">{cat.desc}</p>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRatingChange(cat.key, star)}
                          className="p-1 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= ratings[cat.key]
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-200'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Overall Preview */}
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-teal-900">Overall Rating Score:</span>
                  <p className="text-[11px] text-teal-700">Calculated average across all categories</p>
                </div>
                <div className="flex items-center gap-1 text-base font-bold text-teal-900">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <span className="tabular-nums">{calculatedOverall}</span>
                  <span className="text-xs text-teal-600 font-normal">/ 5.0</span>
                </div>
              </div>

              {/* Detailed comment */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Written Feedback &amp; Experience
                </label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details about room ventilation, food variety, landlord friendliness, quiet study atmosphere, etc."
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:border-teal-600 resize-none"
                />
              </div>

              {/* Pros & Cons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-teal-800 mb-1">
                    Key Highlights (Pros)
                  </label>
                  <input
                    type="text"
                    value={pros}
                    onChange={(e) => setPros(e.target.value)}
                    placeholder="e.g. Fast Wi-Fi, near college gate, clean bathrooms"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Room for Improvement (Cons)
                  </label>
                  <input
                    type="text"
                    value={cons}
                    onChange={(e) => setCons(e.target.value)}
                    placeholder="e.g. Strict 10 PM curfew, crowded lunch hours"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {loading ? 'Submitting Review...' : 'Submit Student Review for Verification'}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
