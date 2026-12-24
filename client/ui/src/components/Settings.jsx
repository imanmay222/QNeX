import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Lock,
  Mail,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { Badge, Button, Card, Input, Modal, Skeleton, useToast } from './ui';

function getInitials(name, username) {
  const source = (name || username || 'Q').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function Settings() {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const auth = async () => {
      try {
        const login = Cookies.get('login');
        const response = await axios.post(
          'http://localhost:8080/authenticate',
          { login },
          { withCredentials: true }
        );
        if (response.data.flag === 'false') {
          navigate('/');
        }
      } catch (err) {
        console.error(err.message);
      }
    };
    auth();
  }, [navigate]);

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(Cookies.get('name') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ attempted: 0, totalQuizzes: 0 });

  // Inline username sync state (POST /updateReviewUser)
  const [newUsername, setNewUsername] = useState('');
  const [updatingUsername, setUpdatingUsername] = useState(false);

  // Danger Zone two-step account deletion modal (POST /deleteUser)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmUsername, setConfirmUsername] = useState('');
  const [deleting, setDeleting] = useState(false);

  const usernameHandle = Cookies.get('username') || '';
  const initials = getInitials(name, usernameHandle);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      const username = Cookies.get('username');
      try {
        const [userRes, dataRes] = await Promise.all([
          axios.post('http://localhost:8080/userData', { username }, { withCredentials: true }),
          axios.post('http://localhost:8080/getData', { username }, { withCredentials: true }),
        ]);

        if (!active) return;

        const details = userRes.data?.data_;
        if (Array.isArray(details) && details[0]) {
          setName(details[0].name || '');
          setEmail(details[0].email || '');
        }

        setStats({
          attempted: Math.max(0, Number(dataRes.data?.T) || 0),
          totalQuizzes: Math.max(0, Number(dataRes.data?.Q) || 0),
        });
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleEditOrSave = async () => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    if (saving) return;
    if (!name.trim() || !email.trim() || !password) {
      toast('Enter your name, email, and password to save profile changes.', 'error');
      return;
    }

    setSaving(true);
    try {
      const username = Cookies.get('username');
      await axios.post(
        'http://localhost:8080/deleteUser',
        { username },
        { withCredentials: true }
      );

      const response = await axios.post(
        'http://localhost:8080/saveUser',
        { Name: name.trim(), Email: email.trim(), Password: password },
        { withCredentials: true }
      );

      const preUserName = response.data?.userCookie;
      let updateMsg = response.data?.message || 'Profile updated successfully.';
      let updateFlag = response.data?.flag || 'success';

      if (preUserName) {
        const updateUsernameRes = await axios.post(
          'http://localhost:8080/updateReviewUser',
          { preUserName, username },
          { withCredentials: true }
        );
        updateMsg = updateUsernameRes.data?.message || updateMsg;
        updateFlag = updateUsernameRes.data?.flag || updateFlag;
      }

      if (response.data?.name) Cookies.set('name', response.data.name);
      if (response.data?.username) Cookies.set('username', response.data.username);

      toast(updateMsg, updateFlag);
      setIsEditing(false);
      setPassword('');
    } catch (err) {
      console.error(err);
      toast('Unable to update profile right now.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateReviewUsername = async (event) => {
    event.preventDefault();
    const target = newUsername.trim();
    if (!target || updatingUsername) {
      if (!target) toast('Enter a new username to update review records.', 'error');
      return;
    }

    setUpdatingUsername(true);
    try {
      const preUserName = Cookies.get('username');
      const response = await axios.post(
        'http://localhost:8080/updateReviewUser',
        { preUserName, username: target },
        { withCredentials: true }
      );
      if (response.data?.flag === 'success') {
        Cookies.set('username', target);
        setNewUsername('');
        toast(response.data.message || 'Review username updated.', 'success');
      } else {
        toast(response.data?.message || 'Could not update username.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Unable to update review username right now.', 'error');
    } finally {
      setUpdatingUsername(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleting) return;
    const currentUsername = Cookies.get('username') || '';
    if (confirmUsername.trim() !== currentUsername) {
      toast('Type your exact username to confirm deletion.', 'error');
      return;
    }

    setDeleting(true);
    try {
      const response = await axios.post(
        'http://localhost:8080/deleteUser',
        { username: currentUsername },
        { withCredentials: true }
      );
      if (response.status === 200 || response.data?.flag === 'success') {
        Cookies.remove('login');
        Cookies.remove('name');
        Cookies.remove('username');
        toast('Account deleted.', 'info');
        navigate('/');
        return;
      }
      toast(response.data?.message || 'Could not delete account.', 'error');
    } catch (err) {
      console.error(err);
      toast(err.response?.data?.message || 'Unable to delete account right now.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Manage your QNeX identity, review handle, and account security."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        {/* Identity Summary Card */}
        <Card className="p-6">
          {loading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EEF2FF] font-mono text-lg font-bold text-[#4F46E5] ring-1 ring-[#C7D2FE]">
                  {initials}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      {name || 'QNeX Learner'}
                    </h2>
                    <Badge tone="success">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Active
                    </Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                    @{usernameHandle || 'unknown'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-center">
                  <p className="font-mono text-sm font-bold text-[#0F172A]">{stats.attempted}</p>
                  <p className="text-[11px] text-[#64748B]">Attempted</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-center">
                  <p className="font-mono text-sm font-bold text-[#0F172A]">{stats.totalQuizzes}</p>
                  <p className="text-[11px] text-[#64748B]">Quizzes</p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Account Details Card */}
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Account Details</h2>
              <p className="text-xs text-[#64748B]">
                Update your profile name, email, and password.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsEditing(false);
                    setPassword('');
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button
                variant={isEditing ? 'success' : 'secondary'}
                size="sm"
                loading={saving}
                onClick={handleToggleEditOrSave}
              >
                {!saving &&
                  (isEditing ? (
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  ))}
                <span>{isEditing ? 'Save changes' : 'Edit profile'}</span>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              id="profile-name"
              label="Full Name"
              icon={User}
              type="text"
              name="username"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isEditing}
            />

            <Input
              id="profile-email"
              label="Email Address"
              icon={Mail}
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isEditing}
            />

            <Input
              id="profile-password"
              label="Password"
              icon={Lock}
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEditing ? 'Enter password to confirm save' : '••••••••••••'}
              disabled={!isEditing}
            />
          </div>
        </Card>

        {/* Review Handle Sync Card (wired to POST /updateReviewUser) */}
        <Card className="p-6">
          <div className="mb-4 border-b border-[#F1F5F9] pb-4">
            <h2 className="text-sm font-bold text-[#0F172A]">Review Record Handle</h2>
            <p className="text-xs text-[#64748B]">
              Reassign your stored review history from <span className="font-mono">@{usernameHandle}</span> to a new username.
            </p>
          </div>

          <form
            onSubmit={handleUpdateReviewUsername}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <Input
              id="new-review-username"
              label="New Username Handle"
              mono
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="e.g., alex_dev"
              wrapperClassName="flex-1"
            />
            <Button
              type="submit"
              variant="secondary"
              loading={updatingUsername}
              className="h-[42px] shrink-0"
            >
              <span>Update handle</span>
            </Button>
          </form>
        </Card>

        {/* Danger Zone Card */}
        <Card className="border-[#FECDD3] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF1F2] text-[#E11D48]">
                <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#9F1239]">Danger Zone</h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Permanently remove your QNeX account and end this session.
                </p>
              </div>
            </div>

            <Button
              variant="danger-outline"
              size="sm"
              onClick={() => {
                setConfirmUsername('');
                setDeleteModalOpen(true);
              }}
              className="shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete account</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Two-Step Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => !deleting && setDeleteModalOpen(false)}
        title="Delete your account?"
        subtitle="This action cannot be undone."
        icon={AlertTriangle}
        iconTone="danger"
      >
        <p className="text-xs leading-relaxed text-[#475569]">
          To confirm deletion, type your username{' '}
          <strong className="font-mono text-[#0F172A]">{usernameHandle}</strong> below.
        </p>

        <Input
          id="confirm-delete-username"
          mono
          value={confirmUsername}
          onChange={(e) => setConfirmUsername(e.target.value)}
          placeholder={usernameHandle}
          wrapperClassName="mt-4"
          autoComplete="off"
        />

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={deleting}
            onClick={() => setDeleteModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={deleting}
            disabled={confirmUsername.trim() !== usernameHandle}
            onClick={handleDeleteAccount}
          >
            <span>{deleting ? 'Deleting...' : 'Permanently Delete'}</span>
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}

export default Settings;
