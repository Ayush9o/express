import { Outlet } from 'react-router';
import { AppShell } from '../components/AppShell';
import { ProjectNotifications } from '../components/ProjectNotifications';
import { VerifyEmailBanner } from '../components/VerifyEmailBanner';

export function AppLayout() {
  return (
    <AppShell>
      <VerifyEmailBanner />
      <Outlet />
      <ProjectNotifications />
    </AppShell>
  );
}
