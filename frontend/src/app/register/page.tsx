'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthCard } from '@/components/auth/auth_card';
import { Banner } from '@/components/common/banner';
import { Button } from '@/components/common/button';
import { FormActions } from '@/components/common/form_layout';
import { PasswordField, TextField } from '@/components/common/text_field';
import { use_form } from '@/shared/hooks/use_form';
import { ApiRequestError } from '@/services/api';
import { use_auth } from '@/state/auth_context';
import { use_toast } from '@/state/toast_context';

export default function RegisterPage() {
  const { register } = use_auth();
  const router = useRouter();
  const toast = use_toast();
  const { values, set, errors, submit, submitting, form_error } = use_form<Record<string, string>>({ display_name: '', email: '', phone: '', password: '', confirm_password: '' });

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    submit(async (current) => {
      if (current.password !== current.confirm_password) {
        throw new ApiRequestError(422, 'validation_error', 'Check the highlighted fields.', { confirm_password: 'Passwords do not match.' });
      }
      await register(current);
      toast.success('Account created. Welcome to MediTrack.');
      router.replace('/');
    }, values);
  };

  return (
    <AuthCard title="Create Account" subtitle="View every medicine presentation for free." footer={<>Already registered? <Link href="/login">Sign In</Link></>}>
      <form onSubmit={create} noValidate>
        {form_error ? <Banner tone="error">{form_error}</Banner> : null}
        <TextField label="Full Name" name="display_name" autoComplete="name" required value={values.display_name} on_change={(value) => set('display_name', value)} error={errors.display_name} maxLength={100} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required value={values.email} on_change={(value) => set('email', value)} error={errors.email} />
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" value={values.phone} on_change={(value) => set('phone', value)} error={errors.phone} />
        <PasswordField label="Password" name="password" autoComplete="new-password" required show_help value={values.password} on_change={(value) => set('password', value)} error={errors.password} />
        <PasswordField label="Confirm Password" name="confirm_password" autoComplete="new-password" required show_help value={values.confirm_password} on_change={(value) => set('confirm_password', value)} error={errors.confirm_password} />
        <FormActions><Button type="submit" variant="primary" loading={submitting}>Create Account</Button></FormActions>
      </form>
    </AuthCard>
  );
}
