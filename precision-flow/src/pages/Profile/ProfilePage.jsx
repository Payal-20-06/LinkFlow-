import React, { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card, { CardHeader } from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Badge from '../../components/Badge/Badge';
import Avatar from '../../components/Avatar/Avatar';
import Modal from '../../components/Modal/Modal';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { authService } from '../../services/authService';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name:    user?.name || '',
    email:   user?.email || '',
    company: user?.company || '',
    website: user?.website || '',
    bio:     user?.bio || '',
  });

  const [saving, setSaving] = useState(false);

  // Delete account state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingUser, setDeletingUser] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authService.updateProfile({
        name: form.name,
        company: form.company,
        website: form.website,
        bio: form.bio,
      });
      updateUser(updated);
      toast.success('Profile updated successfully!');
    } catch (err) {
      const detail = err.response?.data?.detail;
      toast.error(detail || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      toast.error('Please type DELETE to confirm.');
      return;
    }
    setDeletingUser(true);
    try {
      await authService.deleteAccount();
      logout();
      navigate(ROUTES.LOGIN);
      toast.success('Your account has been deleted.');
    } catch (err) {
      toast.error('Failed to delete account.');
    } finally {
      setDeletingUser(false);
    }
  };

  const STATS = [
    { label: 'Links Created', value: '142' },
    { label: 'Total Clicks', value: '28.3K' },
    { label: 'Member Since', value: 'Jan 2025' },
    { label: 'Plan', value: 'Pro' },
  ];

  return (
    <DashboardLayout title="Profile">
      <div className="pf-profile">
        {/* Left — avatar + stats */}
        <div className="pf-profile__sidebar">
          <Card padding="md" className="pf-profile__avatar-card">
            <div className="pf-profile__avatar-wrap">
              <Avatar name={user?.name} size="xl" />
              <div className="pf-profile__avatar-info">
                <h2 className="pf-profile__name">{user?.name || 'User'}</h2>
                <p className="pf-profile__email">{user?.email}</p>
                <Badge variant="primary">{user?.plan || 'Pro'}</Badge>
              </div>
            </div>

            <div className="pf-profile__stats">
              {STATS.map((s) => (
                <div key={s.label} className="pf-profile__stat">
                  <span className="pf-profile__stat-value">{s.value}</span>
                  <span className="label-caps text-muted">{s.label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Danger zone */}
          <Card padding="md">
            <CardHeader title="Danger Zone" subtitle="Irreversible account actions" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
              <Button variant="ghost" fullWidth>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Export my data
              </Button>
              <Button variant="danger" fullWidth onClick={() => setDeleteModalOpen(true)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                Delete account
              </Button>
            </div>
          </Card>
        </div>

        {/* Right — edit form */}
        <div className="pf-profile__main">
          <Card padding="md">
            <CardHeader title="Personal Information" subtitle="Update your profile details" />
            <form onSubmit={handleSave} className="pf-profile__form">
              <div className="pf-profile__form-row">
                <Input label="Full name" name="name" type="text" value={form.name} onChange={handleChange}
                  icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>} />
                <Input label="Email address" name="email" type="email" value={form.email} onChange={handleChange}
                  icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>} />
              </div>
              <div className="pf-profile__form-row">
                <Input label="Company" name="company" type="text" placeholder="Acme Inc." value={form.company} onChange={handleChange} />
                <Input label="Website" name="website" type="url" placeholder="https://you.com" value={form.website} onChange={handleChange} />
              </div>
              <div>
                <label className="pf-input__label" style={{ display: 'block', marginBottom: 4, fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 500, color: 'var(--color-on-surface)' }}>Bio</label>
                <textarea
                  name="bio"
                  className="pf-input"
                  style={{ width: '100%', minHeight: 90, padding: '12px', background: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius)', color: 'var(--color-on-surface)', fontFamily: 'var(--font-body)', fontSize: 14, resize: 'vertical', outline: 'none' }}
                  placeholder="Tell us about yourself…"
                  value={form.bio}
                  onChange={handleChange}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 'var(--space-2)' }}>
                <Button type="submit" variant="primary" loading={saving}>
                  Save changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDeleteConfirmText('');
        }}
        title="Delete Account"
      >
        <p style={{ marginBottom: '16px', color: 'var(--color-on-surface-variant)', lineHeight: 1.5 }}>
          This action is <strong>irreversible</strong>. Your account, URLs, and all analytics data will be permanently deleted.
        </p>
        <p style={{ marginBottom: '16px', color: 'var(--color-on-surface-variant)', lineHeight: 1.5 }}>
          Please type <strong>DELETE</strong> to confirm.
        </p>
        <Input
          type="text"
          placeholder="DELETE"
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
          <Button variant="ghost" onClick={() => {
            setDeleteModalOpen(false);
            setDeleteConfirmText('');
          }}>
            Cancel
          </Button>
          <Button variant="danger" loading={deletingUser} onClick={handleDeleteAccount}>
            Permanently delete
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ProfilePage;
