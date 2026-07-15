import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Upload, AlertCircle, CheckCircle, Clock } from 'lucide-react';

export default function Leaves() {
  const { token, user } = useAuth();
  const [leaves, setLeaves] = useState([]);

  // Form states
  const [leaveType, setLeaveType] = useState('Medical');
  const [reason, setReason] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/leaves', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setLeaves(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!reason || !fromDate || !toDate) return;

    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch('http://localhost:5000/api/leaves/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          leaveType,
          reason,
          fromDate,
          toDate,
          attachment: attachmentName || ''
        })
      });

      if (res.ok) {
        setSuccess(true);
        setReason('');
        setFromDate('');
        setToDate('');
        setAttachmentName('');
        fetchLeaves();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 p-6">
      {/* Title Header */}
      <div className="mb-8">
        <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest">ABSENCE SYSTEM</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Leave Portal</h1>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Left column: Apply Leave Form */}
        <div className="md:col-span-2">
          <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
            <h2 className="font-bold text-lg text-white mb-2">Apply for Leave</h2>

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-3 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Leave application submitted successfully.
              </div>
            )}

            <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
              <div>
                <label className="block text-dark-400 font-semibold mb-1">LEAVE TYPE</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Medical">Medical Leave</option>
                  <option value="Casual">Casual Leave</option>
                  <option value="Duty Leave">Duty Leave (College represent)</option>
                  <option value="On Duty">On Duty (OD)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">FROM DATE</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">TO DATE</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-dark-400 font-semibold mb-1">REASON / DESCRIPTION</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  rows="3"
                  placeholder="Provide supporting details..."
                  className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-dark-400 font-semibold mb-1">SUPPORTING ATTACHMENT (MOCK)</label>
                <div className="border-2 border-dashed border-dark-800 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/50 transition">
                  <Upload className="w-6 h-6 text-dark-400 mb-1" />
                  <span className="text-[10px] text-dark-400">PDF, JPG, PNG up to 5MB</span>
                  <input
                    type="file"
                    id="mock-upload"
                    className="hidden"
                    onChange={(e) => setAttachmentName(e.target.files[0]?.name || '')}
                  />
                  <label htmlFor="mock-upload" className="mt-2 px-3 py-1 bg-dark-900 hover:bg-emerald-500/10 border border-dark-800 text-[10px] font-bold text-white rounded cursor-pointer transition">
                    Choose File
                  </label>
                  {attachmentName && (
                    <span className="text-[10px] text-emerald-400 font-semibold mt-2 truncate max-w-full">
                      📎 {attachmentName}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition shadow-lg shadow-emerald-500/10"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Status History */}
        <div className="md:col-span-3">
          <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
            <h2 className="font-bold text-lg text-white mb-2">Leave History</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase">
                    <th className="pb-3 pr-4">Type</th>
                    <th className="pb-3 px-4">Dates</th>
                    <th className="pb-3 px-4">Reason</th>
                    <th className="pb-3 pl-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-900">
                  {leaves.map((leave, i) => (
                    <tr key={i} className="text-xs text-dark-300">
                      <td className="py-4 pr-4 font-bold text-white">
                        {leave.leaveType}
                      </td>
                      <td className="py-4 px-4 font-medium">
                        {leave.fromDate} to {leave.toDate}
                      </td>
                      <td className="py-4 px-4 max-w-xs truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <span className={`px-2.5 py-1 rounded text-[9px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1 ${
                          leave.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                          leave.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400' :
                          'bg-amber-500/10 text-amber-400'
                        }`}>
                          {leave.status === 'Approved' && <CheckCircle className="w-2.5 h-2.5" />}
                          {leave.status === 'Rejected' && <AlertCircle className="w-2.5 h-2.5" />}
                          {leave.status === 'Pending' && <Clock className="w-2.5 h-2.5" />}
                          {leave.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {leaves.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-xs text-dark-500">
                        No leave history found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
