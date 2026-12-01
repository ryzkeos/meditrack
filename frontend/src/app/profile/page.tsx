'use client';

import { useEffect } from 'react';
import { Banner } from '@/components/common/banner';
import { Button } from '@/components/common/button';
import { DefinitionList } from '@/components/common/definition_list';
import { FormActions, FormGrid, FormSection } from '@/components/common/form_layout';
import { PageHead } from '@/components/common/page_head';
import { PhotoField } from '@/components/common/photo_field';
import { SectionHead } from '@/components/common/section_head';
import { Tag } from '@/components/common/tag';
import { PasswordField, TextArea, TextField } from '@/components/common/text_field';
import { api, ApiRequestError } from '@/services/api';
import { use_form } from '@/shared/hooks/use_form';
import { format_date, format_datetime } from '@/shared/utils/format';
import { ROLE_LABELS } from '@/shared/utils/role';
import { use_auth } from '@/state/auth_context';
import { use_toast } from '@/state/toast_context';

export default function ProfilePage() {
  const { user, refresh } = use_auth();
  const toast = use_toast();
  const info = use_form<Record<string, string>>({ display_name: '', email: '', phone: '', bio: '' });
  const secret = use_form<Record<string, string>>({ current_password: '', new_password: '', confirm_password: '' });
  const { set_values: set_info_values } = info;

  useEffect(() => {
    if (user) set_info_values({ display_name: user.display_name, email: user.email, phone: user.phone ?? '', bio: user.bio ?? '' });
  }, [user, set_info_values]);

  if (!user) return null;

  const save_info = (event: React.FormEvent) => {
    event.preventDefault();
    info.submit(async (values) => {
      await api.put('/auth/me', { display_name: values.display_name.trim(), email: values.email.trim(), phone: values.phone.trim() || null, bio: values.bio.trim() || null });
      await refresh();
      toast.success('Profile updated.');
    }, info.values);
  };

  const change_password = (event: React.FormEvent) => {
    event.preventDefault();
    secret.submit(async (values) => {
      if (values.new_password !== values.confirm_password) {
        throw new ApiRequestError(422, 'validation_error', 'Check the highlighted fields.', { confirm_password: 'Passwords do not match.' });
      }
      await api.post('/auth/password', { current_password: values.current_password, new_password: values.new_password });
      secret.set_values({ current_password: '', new_password: '', confirm_password: '' });
      toast.success('Password changed.');
    }, secret.values);
  };

  return (
    <>
      <PageHead title="My Profile" subtitle={<Tag tone={user.role === 'admin' ? 'accent' : 'neutral'} icon={user.role === 'admin' ? 'shield' : 'eye'}>{ROLE_LABELS[user.role]}</Tag>} />
      <div className="profile_layout">
        <div className="profile_side">
          <section className="card profile_identity" aria-label="Account summary">
            <PhotoField
              embedded
              name={user.display_name}
              photo_url={user.avatar_url}
              on_upload={async (file) => { await api.upload('/auth/avatar', file); await refresh(); }}
              on_remove={async () => { await api.del('/auth/avatar'); await refresh(); }}
            />
            <h2>{user.display_name}</h2>
            <p>{user.email}</p>
          </section>
          <section className="card" aria-label="Account details">
            <DefinitionList items={[{ label: 'Role', value: ROLE_LABELS[user.role] }, { label: 'Member Since', value: format_date(user.created_at) }, { label: 'Last Sign In', value: format_datetime(user.last_login_at) }]} />
            <p className="profile_note">{user.role === 'admin' ? 'Admins can add, edit, reorder and delete slides and categories.' : 'Viewers can browse and present every medicine. Only admins can make changes.'}</p>
          </section>
        </div>
        <div className="stack">
          <form className="card" onSubmit={save_info} noValidate>
            <SectionHead title="Personal Information" />
            {info.form_error ? <Banner tone="error">{info.form_error}</Banner> : null}
            <FormSection title="Contact">
              <FormGrid>
                <TextField label="Full Name" required autoComplete="name" value={info.values.display_name} on_change={(v) => info.set('display_name', v)} error={info.errors.display_name} maxLength={100} />
                <TextField label="Email" required type="email" autoComplete="email" value={info.values.email} on_change={(v) => info.set('email', v)} error={info.errors.email} />
                <TextField label="Phone" type="tel" autoComplete="tel" value={info.values.phone} on_change={(v) => info.set('phone', v)} error={info.errors.phone} />
              </FormGrid>
              <TextArea label="About" value={info.values.bio} on_change={(v) => info.set('bio', v)} error={info.errors.bio} maxLength={280} rows={3} />
            </FormSection>
            <FormActions><Button type="submit" variant="primary" icon="check" loading={info.submitting}>Save Profile</Button></FormActions>
          </form>
          <form className="card" onSubmit={change_password} noValidate>
            <SectionHead title="Change Password" />
            {secret.form_error ? <Banner tone="error">{secret.form_error}</Banner> : null}
            <PasswordField label="Current Password" required autoComplete="current-password" value={secret.values.current_password} on_change={(v) => secret.set('current_password', v)} error={secret.errors.current_password} />
            <FormGrid>
              <PasswordField label="New Password" required show_help autoComplete="new-password" value={secret.values.new_password} on_change={(v) => secret.set('new_password', v)} error={secret.errors.new_password} />
              <PasswordField label="Confirm Password" required autoComplete="new-password" value={secret.values.confirm_password} on_change={(v) => secret.set('confirm_password', v)} error={secret.errors.confirm_password} />
            </FormGrid>
            <FormActions><Button type="submit" variant="primary" icon="key" loading={secret.submitting}>Update Password</Button></FormActions>
          </form>
        </div>
      </div>
    </>
  );
}
