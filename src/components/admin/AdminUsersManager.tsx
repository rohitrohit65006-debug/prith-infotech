import { useState, type FormEvent } from 'react';
import {
  Loader2,
  Plus,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createOrInviteAdmin,
  removeAdminAccess,
  revokeOrDeleteInvite,
  updateAdminAccess,
} from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import type {
  AdminInviteDoc,
  AdminRole,
  AdminStatus,
  AdminUserDoc,
} from '../../types/cms';
import { ConfirmModal } from './ConfirmModal';
import { formatFirestoreDate } from './adminTypes';

interface AdminUsersManagerProps {
  admins: AdminUserDoc[];
  invites: AdminInviteDoc[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

export function AdminUsersManager({
  admins,
  invites,
  onRefresh,
  onToast,
}: AdminUsersManagerProps) {
  const { user, adminProfile, isSuperAdmin } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminRole>('admin');
  const [initialPassword, setInitialPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteAdminTarget, setDeleteAdminTarget] =
    useState<AdminUserDoc | null>(null);
  const [deleteInviteTarget, setDeleteInviteTarget] =
    useState<AdminInviteDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!isSuperAdmin) {
    return (
      <div className="rounded-2xl bg-white border border-[#DCE7F8] p-10 text-center space-y-3 shadow-xs">
        <ShieldAlert
          className="mx-auto h-10 w-10 text-[#F20D20]"
          aria-hidden="true"
        />
        <h2 className="font-display text-lg font-bold text-[#061A3A]">
          Super-Admin Access Required
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Only Super Admins can create, enable/disable, or remove other
          administrator accounts.
        </p>
      </div>
    );
  }

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      onToast('error', 'Admin email is required.');
      return;
    }
    if (initialPassword && initialPassword.length < 8) {
      onToast(
        'error',
        'Initial password must be at least 8 characters (or leave blank to send a Google-claimable invite).',
      );
      return;
    }

    setSaving(true);
    try {
      const result = await createOrInviteAdmin({
        email,
        displayName,
        role,
        invitedByEmail: adminProfile?.email || user?.email || 'super_admin',
        initialPassword: initialPassword.trim() || undefined,
      });
      await onRefresh();
      setModalOpen(false);
      setEmail('');
      setDisplayName('');
      setRole('admin');
      setInitialPassword('');
      onToast(
        'success',
        result.mode === 'created_auth'
          ? 'Admin account created in Firebase Auth and Firestore.'
          : 'Admin invite created. They can claim access by signing in with Google.',
      );
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to add admin.'));
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (
    target: AdminUserDoc,
    nextRole: AdminRole,
  ) => {
    if (target.uid === user?.uid) return;
    try {
      await updateAdminAccess(target.id, {
        displayName: target.displayName,
        role: nextRole,
        status: target.status,
      });
      await onRefresh();
      onToast('success', `Updated role for ${target.displayName}.`);
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to update role.'));
    }
  };

  const handleStatusToggle = async (target: AdminUserDoc) => {
    if (target.uid === user?.uid) return;
    const nextStatus: AdminStatus =
      target.status === 'active' ? 'disabled' : 'active';
    try {
      await updateAdminAccess(target.id, {
        displayName: target.displayName,
        role: target.role,
        status: nextStatus,
      });
      await onRefresh();
      onToast(
        'success',
        `${target.displayName} is now ${nextStatus}.`,
      );
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to update status.'));
    }
  };

  const handleConfirmDeleteAdmin = async () => {
    if (!deleteAdminTarget) return;
    setDeleting(true);
    try {
      await removeAdminAccess(deleteAdminTarget.id);
      setDeleteAdminTarget(null);
      await onRefresh();
      onToast('success', 'Administrator access removed.');
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Unable to remove admin access.'),
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDeleteInvite = async () => {
    if (!deleteInviteTarget) return;
    setDeleting(true);
    try {
      await revokeOrDeleteInvite(deleteInviteTarget.id);
      setDeleteInviteTarget(null);
      await onRefresh();
      onToast('success', 'Admin invite deleted.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to delete invite.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-[#DCE7F8] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#061A3A]">
            Authorized Administrators
          </h2>
          <p className="text-xs text-slate-500">
            Manage who can sign in to the Prith Infotech Admin Console.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white btn-red-gradient cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Admin User</span>
        </button>
      </div>

      {/* Active / Disabled Admins Table */}
      <div className="rounded-2xl bg-white border border-[#DCE7F8] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4F8FF] border-b border-[#DCE7F8] text-xs font-bold uppercase tracking-wider text-[#061A3A]">
              <tr>
                <th className="px-4 py-3.5">Administrator</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7F8]/70">
              {admins.map((adm) => {
                const isSelf = adm.uid === user?.uid;
                return (
                  <tr key={adm.id} className="hover:bg-[#F4F8FF]/40">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#061A3A]">
                        {adm.displayName}{' '}
                        {isSelf && (
                          <span className="text-[11px] font-semibold text-[#087BFF]">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">{adm.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {isSelf ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#061A3A] px-2.5 py-1 text-xs font-semibold text-white">
                          <Shield className="h-3 w-3 text-[#3B99FF]" aria-hidden="true" />
                          {adm.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                        </span>
                      ) : (
                        <select
                          value={adm.role}
                          onChange={(e) =>
                            void handleRoleChange(
                              adm,
                              e.target.value as AdminRole,
                            )
                          }
                          aria-label={`Role for ${adm.email}`}
                          className="rounded-lg border border-[#DCE7F8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#061A3A]"
                        >
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${
                          adm.status === 'active'
                            ? 'bg-emerald-50 text-[#128C4A]'
                            : 'bg-red-50 text-[#F20D20]'
                        }`}
                      >
                        {adm.status === 'active' ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatFirestoreDate(adm.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {!isSelf && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleStatusToggle(adm)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
                          >
                            {adm.status === 'active' ? (
                              <>
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Disable</span>
                              </>
                            ) : (
                              <>
                                <UserCheck
                                  className="h-3.5 w-3.5 text-[#128C4A]"
                                  aria-hidden="true"
                                />
                                <span>Enable</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteAdminTarget(adm)}
                            aria-label={`Remove ${adm.email}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F20D20]/30 text-[#F20D20] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending / Claimed Invites */}
      {invites.length > 0 && (
        <div className="rounded-2xl bg-white border border-[#DCE7F8] shadow-xs overflow-hidden">
          <div className="border-b border-[#DCE7F8] px-5 py-3.5">
            <h3 className="font-display text-sm font-bold text-[#061A3A]">
              Admin Invites
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F8FF] border-b border-[#DCE7F8] text-xs font-bold uppercase tracking-wider text-[#061A3A]">
                <tr>
                  <th className="px-4 py-3">Invited Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE7F8]/70">
                {invites.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#061A3A]">
                        {inv.displayName}
                      </p>
                      <p className="text-xs text-slate-500">{inv.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {inv.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-[#F4F8FF] px-2 py-0.5 text-xs font-bold text-[#087BFF]">
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteInviteTarget(inv)}
                        aria-label={`Delete invite for ${inv.email}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F20D20]/30 text-[#F20D20] hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Admin Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041229]/70 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#DCE7F8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4 bg-[#061A3A] text-white">
              <h2 className="font-display text-base font-bold">
                Add Administrator
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Admin Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@example.com"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Staff Name"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
                >
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Initial Password{' '}
                  <span className="font-normal text-slate-500">
                    (Optional — leave blank for Google Sign-In invite)
                  </span>
                </label>
                <input
                  type="password"
                  minLength={8}
                  value={initialPassword}
                  onChange={(e) => setInitialPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#DCE7F8]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#DCE7F8] bg-white px-4 py-2 text-xs font-semibold text-[#061A3A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white btn-blue-glow cursor-pointer disabled:opacity-70"
                >
                  {saving && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>Save Administrator</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteAdminTarget)}
        title="Remove Administrator?"
        description={`Remove admin access for "${deleteAdminTarget?.email}"? They will no longer be able to access the Admin Panel.`}
        confirmLabel="Remove Admin"
        busy={deleting}
        onCancel={() => setDeleteAdminTarget(null)}
        onConfirm={handleConfirmDeleteAdmin}
      />

      <ConfirmModal
        open={Boolean(deleteInviteTarget)}
        title="Delete Admin Invite?"
        description={`Delete invite for "${deleteInviteTarget?.email}"?`}
        confirmLabel="Delete Invite"
        busy={deleting}
        onCancel={() => setDeleteInviteTarget(null)}
        onConfirm={handleConfirmDeleteInvite}
      />
    </div>
  );
}
