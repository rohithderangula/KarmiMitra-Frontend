import { Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from '../auth/ProtectedRoute';
import { ApplicationsReceived } from '../pages/ApplicationsReceived';
import { BrowseJobs } from '../pages/BrowseJobs';
import { EditJob } from '../pages/EditJob';
import { EmployerDashboard } from '../pages/EmployerDashboard';
import { EmployerProfile } from '../pages/EmployerProfile';
import { Home } from '../pages/Home';
import { JobDetails } from '../pages/JobDetails';
import { Login } from '../pages/Login';
import { MyApplications } from '../pages/MyApplications';
import { MyJobs } from '../pages/MyJobs';
import { NotFound } from '../pages/NotFound';
import { PostJob } from '../pages/PostJob';
import { Register } from '../pages/Register';
import { WorkerDashboard } from '../pages/WorkerDashboard';
import { WorkerProfile } from '../pages/WorkerProfile';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/jobs" element={<BrowseJobs />} />
      <Route path="/jobs/:jobId" element={<JobDetails />} />

      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      <Route
        path="/worker/dashboard"
        element={
          <ProtectedRoute allowedRole="WORKER">
            <WorkerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/worker/profile"
        element={
          <ProtectedRoute allowedRole="WORKER">
            <WorkerProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/worker/applications"
        element={
          <ProtectedRoute allowedRole="WORKER">
            <MyApplications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/employer/dashboard"
        element={
          <ProtectedRoute allowedRole="EMPLOYER">
            <EmployerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/profile"
        element={
          <ProtectedRoute allowedRole="EMPLOYER">
            <EmployerProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/jobs"
        element={
          <ProtectedRoute allowedRole="EMPLOYER">
            <MyJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/jobs/new"
        element={
          <ProtectedRoute allowedRole="EMPLOYER">
            <PostJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/jobs/:jobId/edit"
        element={
          <ProtectedRoute allowedRole="EMPLOYER">
            <EditJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/applications"
        element={
          <ProtectedRoute allowedRole="EMPLOYER">
            <ApplicationsReceived />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
