import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { createJob } from '../api/employer';
import { useAuth } from '../auth/useAuth';
import { JobForm } from '../components/JobForm';
import { EmployerLayout } from '../layouts/EmployerLayout';
import type { JobCreatePayload } from '../types/job';

export function PostJob() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function handlePublish(payload: JobCreatePayload) {
    setApiError(null);
    setIsSubmitting(true);
    try {
      await createJob(payload);
      navigate('/employer/jobs', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          await refreshUser();
          setApiError('Your session expired. Please sign in again.');
          return;
        }
        setApiError(err.message);
      } else {
        setApiError('Unable to publish job right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <EmployerLayout contactName={user?.username}>
      <main className="flex-1 max-w-3xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Post a Job
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-xs">
            Share clear details so the right workers can find and apply for your opening.
          </p>
        </div>

        <JobForm
          initialValues={{
            title: '',
            description: '',
            category: 'Delivery',
            city: '',
            employment_type: 'FULL_TIME',
            salary_min: '',
            salary_max: '',
          }}
          submitLabel="Publish Job"
          submittingLabel="Publishing..."
          isSubmitting={isSubmitting}
          apiError={apiError}
          showSectionHeading
          onSubmit={handlePublish}
        />
      </main>
    </EmployerLayout>
  );
}
