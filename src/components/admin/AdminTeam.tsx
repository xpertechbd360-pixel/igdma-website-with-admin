import { FormEvent, useState } from 'react';
import { CheckCircle2, Copy, Shield, Trash2, UserPlus } from 'lucide-react';
import { useCms } from '../../lib/cmsStore';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';

interface AdminTeamProps {
  onNotify: (message: string) => void;
}

export function AdminTeam({ onNotify }: AdminTeamProps) {
  const { user, projectId, admins, addAdmin, removeAdmin } = useCms();

  const [uidInput, setUidInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmRemoveUid, setConfirmRemoveUid] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    const cleanUid = uidInput.trim();
    const cleanEmail = emailInput.trim().toLowerCase();
    const uidRegex = /^[a-zA-Z0-9_-]{1,128}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!uidRegex.test(cleanUid)) {
      setFormError('Enter a valid Firebase User UID (letters, numbers, hyphens, or underscores).');
      return;
    }
    if (!emailRegex.test(cleanEmail)) {
      setFormError('Enter a valid Google email address.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await addAdmin(cleanUid, cleanEmail);
      setUidInput('');
      setEmailInput('');
      onNotify(`Granted admin access to ${cleanEmail}.`);
    } catch {
      setFormError('Could not save admin user in Firestore. Verify your permissions and UID.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyCurrentUid = () => {
    if (!user?.uid) return;
    navigator.clipboard?.writeText(user.uid).catch(() => undefined);
    setCopiedUid(true);
    window.setTimeout(() => setCopiedUid(false), 1600);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
          Team &amp; access
        </h1>
        <p className="text-[13.5px] text-[#5F6368] mt-1">
          Control who can sign into the admin console and edit live Firestore data for project{' '}
          <span className="font-mono text-[#202124]">{projectId}</span>.
        </p>
      </div>

      {/* Current Session Summary */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName ?? user.email ?? 'Admin'}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-[#DADCE0]"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-[#1A73E8] text-white font-semibold flex items-center justify-center text-[15px]">
              {(user?.email ?? 'A').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[14.5px] font-semibold text-[#202124] truncate">
              {user?.displayName || user?.email}
            </div>
            <div className="text-[12.5px] text-[#5F6368] flex flex-wrap items-center gap-1.5 mt-0.5">
              <span>{user?.email}</span>
              <span aria-hidden="true">·</span>
              <span>
                {user?.email === BOOTSTRAPPED_ADMIN_EMAIL ? 'Primary owner' : 'Administrator'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#1E8E3E] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Google account
              </span>
            </div>
          </div>
        </div>

        {user?.uid && (
          <button
            type="button"
            onClick={copyCurrentUid}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DADCE0] bg-white text-[12.5px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedUid ? 'UID copied' : 'Copy my UID'}
          </button>
        )}
      </div>

      {/* Add Admin Form */}
      <form
        onSubmit={(e) => void handleAdd(e)}
        className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4"
      >
        <div className="flex items-start gap-3">
          <UserPlus className="w-5 h-5 text-[#1A73E8] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-[15px] font-semibold text-[#202124]">Grant admin access</h2>
            <p className="text-[12.5px] text-[#5F6368] mt-0.5 leading-relaxed">
              Have your teammate sign in once with Google, or locate their UID inside Firebase
              Console under Authentication → Users, then add it below.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="admin-uid"
              className="block text-[12px] font-medium text-[#3C4043] mb-1"
            >
              Firebase User UID
            </label>
            <input
              id="admin-uid"
              type="text"
              value={uidInput}
              onChange={(e) => setUidInput(e.target.value)}
              placeholder="e.g. aB3xY9zK..."
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] bg-white font-mono text-[13px] text-[#202124]"
            />
          </div>
          <div className="md:col-span-5">
            <label
              htmlFor="admin-email"
              className="block text-[12px] font-medium text-[#3C4043] mb-1"
            >
              Google Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="teammate@igdma.com"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13.5px] text-[#202124]"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 px-4 rounded-lg bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {submitting ? 'Adding…' : 'Add admin'}
            </button>
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-[12.5px] text-[#D93025]">
            {formError}
          </p>
        )}
      </form>

      {/* Authorized Users Table */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
          <h2 className="text-[14.5px] font-semibold text-[#202124]">
            Authorized administrators ({admins.length + 1})
          </h2>
          <span className="text-[12px] text-[#5F6368]">Protected by Firestore security rules</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[#E8EAED] text-[#5F6368] font-medium bg-[#F8F9FA]">
                <th className="py-2.5 px-5">Account</th>
                <th className="py-2.5 px-4">UID</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4">Added</th>
                <th className="py-2.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              <tr className="hover:bg-[#F8F9FA]">
                <td className="py-3.5 px-5 font-medium text-[#202124]">
                  {BOOTSTRAPPED_ADMIN_EMAIL}
                </td>
                <td className="py-3.5 px-4 font-mono text-[12px] text-[#5F6368]">
                  Bootstrapped owner
                </td>
                <td className="py-3.5 px-4 text-[#174EA6] font-medium">Primary owner</td>
                <td className="py-3.5 px-4 text-[#5F6368]">System</td>
                <td className="py-3.5 px-5 text-right text-[12px] text-[#5F6368]">
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-[#1A73E8]" />
                    Protected
                  </span>
                </td>
              </tr>

              {admins.map((admin) => (
                <tr key={admin.uid} className="hover:bg-[#F8F9FA]">
                  <td className="py-3.5 px-5 font-medium text-[#202124]">{admin.email}</td>
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#5F6368] max-w-[180px] truncate">
                    {admin.uid}
                  </td>
                  <td className="py-3.5 px-4 text-[#202124]">Administrator</td>
                  <td className="py-3.5 px-4 text-[#5F6368] tabular-nums whitespace-nowrap">
                    {new Date(admin.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    {confirmRemoveUid === admin.uid ? (
                      <span className="inline-flex items-center gap-2 text-[12.5px]">
                        <button
                          type="button"
                          onClick={() => {
                            void removeAdmin(admin.uid)
                              .then(() => {
                                setConfirmRemoveUid(null);
                                onNotify(`Revoked admin access for ${admin.email}.`);
                              })
                              .catch(() => onNotify('Could not revoke admin access.'));
                          }}
                          className="font-semibold text-[#D93025] hover:underline cursor-pointer"
                        >
                          Confirm revoke
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveUid(null)}
                          className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveUid(admin.uid)}
                        className="inline-flex items-center gap-1 text-[12.5px] text-[#D93025] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
