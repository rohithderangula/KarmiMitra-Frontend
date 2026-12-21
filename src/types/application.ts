export interface ApplicationCreatePayload {
  message?: string | null;
}

export interface ApplicationResponse {
  id: number;
  job: {
    id: number;
    title: string;
    category: string;
    city: string;
    employment_type: string;
    status: string;
    employer: {
      company_name: string | null;
      city: string | null;
    };
  };
  worker: {
    full_name: string | null;
    city: string | null;
  };
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
}
