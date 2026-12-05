'use client';

import { useEffect, useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import type { CmsAdminUser } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { KeyRound, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminProfilePage() {
  const [currentAdmin, setCurrentAdmin] = useState<{
    uid: string;
    email: string;
    name: string;
    role: string;
  } | null>(null);
  const [admins, setAdmins] = useState<(CmsAdminUser & { id: string })[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'editor'>('editor');
  const [deleteTarget, setDeleteTarget] = useState<(CmsAdminUser & { id: string }) | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [sessRes, list] = await Promise.all([
        fetch('/api/admin/session').then((r) => r.json()),
        cmsGetCollection<(CmsAdminUser & { id: string })[]>('admins'),
      ]);
      if (sessRes.authenticated) setCurrentAdmin(sessRes.admin);
      setAdmins(list);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load profile');
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/admin/session').then((r) => r.json()),
      cmsGetCollection<(CmsAdminUser & { id: string })[]>('admins'),
    ])
      .then(([sessRes, list]) => {
        if (!active) return;
        if (sessRes.authenticated) setCurrentAdmin(sessRes.admin);
        setAdmins(list);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load profile');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setBusy(true);
    try {
      await cmsCreate('admins', {
        email: newEmail.trim().toLowerCase(),
        name: newName.trim(),
        role: newRole,
      });
      setNewEmail('');
      setNewName('');
      toast.success('Administrator access granted');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add admin');
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!currentAdmin?.email) return;
    try {
      await sendPasswordResetEmail(auth, currentAdmin.email);
      toast.success(`Password reset link sent to ${currentAdmin.email}`);
    } catch {
      toast.error('Could not send password reset email.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-slate-900">
          Admin Profile &amp; Access
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your administrator account and authorized CMS team members.
        </p>
      </div>

      {currentAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center text-lg font-semibold">
              {currentAdmin.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">{currentAdmin.name}</h2>
              <p className="text-sm text-slate-500">{currentAdmin.email}</p>
              <span className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                {currentAdmin.role.replace('_', ' ')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePasswordReset}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50"
          >
            <KeyRound className="w-4 h-4" />
            Send Password Reset Email
          </button>
        </div>
      )}

      {/* Add Admin */}
      <form
        onSubmit={handleAddAdmin}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
      >
        <h2 className="font-semibold text-slate-900">
          Authorize Additional Administrator
        </h2>
        <p className="text-xs text-slate-500">
          Note: The user must already exist in Firebase Authentication (or sign in
          after being authorized here). Public registration never grants admin access.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="email"
            required
            placeholder="Admin Email *"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Full Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <select
            value={newRole}
            onChange={(e) =>
              setNewRole(e.target.value as 'super_admin' | 'editor')
            }
            className="px-3 py-2 border rounded-xl text-sm bg-white"
          >
            <option value="super_admin">Super Admin</option>
            <option value="editor">Editor</option>
          </select>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
          >
            <Plus className="w-4 h-4" /> Grant Access
          </button>
        </div>
      </form>

      {/* Admin List */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {admins.map((adm) => {
          const isSelf = adm.id === currentAdmin?.uid;
          return (
            <div
              key={adm.id}
              className="p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-semibold text-sm text-slate-900">
                  {adm.name} {isSelf && <span className="text-xs text-emerald-700">(You)</span>}
                </p>
                <p className="text-xs text-slate-500">
                  {adm.email} · {adm.role}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!isSelf && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await cmsUpdate('admins', adm.id, { active: !adm.active });
                          await load();
                          toast.success('Admin status updated');
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : 'Failed');
                        }
                      }}
                      className={`px-3 py-1 text-xs rounded-full ${
                        adm.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {adm.active ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(adm)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Revoke Administrator Access"
        description={`Remove administrator privileges for ${deleteTarget?.email}?`}
        loading={busy}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          try {
            await cmsDelete('admins', deleteTarget.id);
            toast.success('Admin removed');
            setDeleteTarget(null);
            await load();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed');
          } finally {
            setBusy(false);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
