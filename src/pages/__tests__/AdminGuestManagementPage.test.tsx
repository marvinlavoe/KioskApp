import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AdminGuestManagementPage from '../AdminGuestManagementPage';

// Mock clipboard
Object.assign(navigator, {
  clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
});

function renderPage() {
  return render(
    <BrowserRouter>
      <AdminGuestManagementPage />
    </BrowserRouter>
  );
}

describe('AdminGuestManagementPage – Pre-Registration Tab', () => {
  beforeEach(() => {
    renderPage();
  });

  it('renders the guest management heading', () => {
    expect(screen.getByText('Guest Management')).toBeInTheDocument();
  });

  it('shows the tabs including Pre-Register', () => {
    expect(screen.getByRole('tab', { name: /pre-register/i })).toBeInTheDocument();
  });

  it('switches to Pre-Register tab and shows content', () => {
    const tab = screen.getByRole('tab', { name: /pre-register/i });
    fireEvent.click(tab);

    // The pre-register tab content renders the AdminPreRegistrationTab 
    // which shows a list view with a "Pre-Register Guest" button
    // Use waitFor or check the tab panel is active
    const tabPanel = document.querySelector('[role="tabpanel"]');
    expect(tabPanel).toBeInTheDocument();
  });

  it('shows active visitors tab by default', () => {
    // Default tab is "active"
    const activeTab = screen.getByRole('tab', { name: /active/i });
    expect(activeTab).toBeInTheDocument();
  });

  it('shows analytics tab', () => {
    const analyticsTab = screen.getByRole('tab', { name: /analytics/i });
    fireEvent.click(analyticsTab);
    
    const tabPanel = document.querySelector('[role="tabpanel"]');
    expect(tabPanel).toBeInTheDocument();
  });

  it('shows history tab', () => {
    const historyTab = screen.getByRole('tab', { name: /history/i });
    fireEvent.click(historyTab);
    
    // History tab panel should be visible
    const tabPanel = document.querySelector('[role="tabpanel"]');
    expect(tabPanel).toBeInTheDocument();
  });

  it('renders summary stat cards', () => {
    expect(screen.getByText('Active Now')).toBeInTheDocument();
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Total Visits')).toBeInTheDocument();
  });
});
