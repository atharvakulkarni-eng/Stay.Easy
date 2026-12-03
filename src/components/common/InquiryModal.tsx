import React, { useState } from 'react';
import { X, Send, Phone, MessageSquare, Check, Calendar, Users } from 'lucide-react';
import { Property } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { api } from '../../services/api.ts';

interface InquiryModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
  property,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [message, setMessage] = useState(
    `Hello ${property.ownerName}, I saw your listing for "${property.title}" on StayEasy and would like to check availability and schedule a visit.`
  );
  const [moveInDate, setMoveInDate] = useState('2026-07-01');
  const [sharingPreference, setSharingPreference] = useState(
    property.roomTypes?.[0]?.type || '2 Sharing Room'
  );
  const [phone, setPhone] = useState(user?.mobile || '');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setError(null);

    try {
      await api.submitInquiry({
        propertyId: property.id,
        message: message.trim(),
        moveInDate,
        sharingPreference,
        phone: phone.trim(),
      });
      setSubmitted(true);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        onClose();
        setSubmitted(false);
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send inquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Contact Property Owner</h3>
            <p className="text-xs text-slate-500 truncate max-w-xs">{property.title}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-600 border border-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Inquiry Sent Successfully!</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {property.ownerName} has received your inquiry and contact details. You can also view this in your Student Dashboard.
              </p>
            </div>
          ) : (
            <>
              {/* Quick direct contact pill banner */}
              <div className="p-3 bg-teal-50/60 border border-teal-200 rounded-xl mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">{property.ownerName}</p>
                  <p className="text-[11px] text-teal-800">Direct Verified Owner</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${property.ownerPhone}`}
                    className="p-2 bg-white hover:bg-slate-100 rounded-lg text-slate-700 border border-slate-200 text-xs flex items-center gap-1 font-semibold"
                    title="Direct Phone Call"
                  >
                    <Phone className="w-3.5 h-3.5 text-teal-600" />
                    <span>Call</span>
                  </a>
                  {property.ownerWhatsApp && (
                    <a
                      href={`https://wa.me/${property.ownerWhatsApp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                        `Hi ${property.ownerName}, I found "${property.title}" on StayEasy and would like to ask about availability.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs flex items-center gap-1 font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Expected Move-In</span>
                    </label>
                    <input
                      type="date"
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>Room / Sharing Type</span>
                    </label>
                    <select
                      value={sharingPreference}
                      onChange={(e) => setSharingPreference(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 bg-white"
                    >
                      {property.roomTypes.map((rt) => (
                        <option key={rt.type} value={rt.type}>
                          {rt.type} (₹{rt.price}/mo)
                        </option>
                      ))}
                      {property.roomTypes.length === 0 && (
                        <option value="General Monthly Plan">General Monthly Plan</option>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 94235 67890"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Message to Owner
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-teal-400" />
                  <span>{loading ? 'Sending Inquiry...' : 'Send Inquiry to Owner'}</span>
                </button>
              </form>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
