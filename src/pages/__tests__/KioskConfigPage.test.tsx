import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import KioskConfigPage from '../KioskConfigPage';

// Wrap in a simple container since the component doesn't use routing
function renderPage() {
  return render(<KioskConfigPage />);
}

describe('KioskConfigPage – Access Points', () => {
  beforeEach(() => {
    renderPage();
  });

  it('renders the page heading and summary cards', () => {
    expect(screen.getByText('Access Points')).toBeInTheDocument();
    expect(screen.getByText('Total Points')).toBeInTheDocument();
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByText('Maintenance')).toBeInTheDocument();
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('lists the initial access points', () => {
    expect(screen.getByText('Main Lobby Kiosk')).toBeInTheDocument();
    expect(screen.getByText('Parking Gate A')).toBeInTheDocument();
    expect(screen.getByText('Side Entrance Turnstile')).toBeInTheDocument();
    expect(screen.getByText('Executive Floor Kiosk')).toBeInTheDocument();
  });

  it('opens the Add Access Point slide-out and creates a new point', () => {
    fireEvent.click(screen.getByText('Add Access Point'));

    // Panel should be visible
    expect(screen.getByText('Add Access Point', { selector: 'h2' })).toBeInTheDocument();

    // Fill in name
    const nameInput = screen.getByPlaceholderText('e.g. Main Lobby Kiosk');
    fireEvent.change(nameInput, { target: { value: 'Test Biometric Reader' } });

    // Fill in location
    const locationInput = screen.getByPlaceholderText('e.g. Ground Floor, East Wing');
    fireEvent.change(locationInput, { target: { value: '2nd Floor' } });

    // Select Biometric Terminal type
    fireEvent.click(screen.getByText('Biometric Terminal'));

    // Save
    fireEvent.click(screen.getByText('Add Access Point', { selector: 'button.w-full' }));

    // Verify it appears in the list
    expect(screen.getByText('Test Biometric Reader')).toBeInTheDocument();
    expect(screen.getByText('2nd Floor')).toBeInTheDocument();
  });

  it('edits an existing access point', () => {
    // Click the first edit button (Main Lobby Kiosk)
    const editButtons = screen.getAllByRole('button').filter(btn => {
      const svg = btn.querySelector('svg');
      return svg && btn.closest('.teams-card');
    });

    // Find the edit button for "Main Lobby Kiosk" card
    const mainLobbyCard = screen.getByText('Main Lobby Kiosk').closest('.teams-card') as HTMLElement;
    const editBtn = within(mainLobbyCard).getAllByRole('button')[0]; // first button is Edit
    fireEvent.click(editBtn);

    // Panel should show "Edit Access Point"
    expect(screen.getByText('Edit Access Point')).toBeInTheDocument();

    // Change the name
    const nameInput = screen.getByDisplayValue('Main Lobby Kiosk');
    fireEvent.change(nameInput, { target: { value: 'Main Lobby Kiosk Updated' } });

    // Save
    fireEvent.click(screen.getByText('Save Changes'));

    // Verify updated name in list
    expect(screen.getByText('Main Lobby Kiosk Updated')).toBeInTheDocument();
    expect(screen.queryByText('Main Lobby Kiosk')).not.toBeInTheDocument();
  });

  it('deletes an access point', () => {
    expect(screen.getByText('Parking Gate A')).toBeInTheDocument();

    const card = screen.getByText('Parking Gate A').closest('.teams-card') as HTMLElement;
    const deleteBtn = within(card).getAllByRole('button')[1]; // second button is Delete
    fireEvent.click(deleteBtn);

    expect(screen.queryByText('Parking Gate A')).not.toBeInTheDocument();
  });

  it('shows all device types in the add form', () => {
    fireEvent.click(screen.getByText('Add Access Point'));

    // Use getAllByText since "Kiosk" appears in list badges too
    expect(screen.getAllByText('Kiosk').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Turnstile').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Gate').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Biometric Terminal')).toBeInTheDocument();
    expect(screen.getByText('Desktop Client')).toBeInTheDocument();
    expect(screen.getByText('Mobile Reader')).toBeInTheDocument();
  });

  it('updates summary counts after adding a point', () => {
    // Initially 4 total
    const totalCard = screen.getByText('Total Points').closest('.teams-card') as HTMLElement;
    expect(within(totalCard).getByText('4')).toBeInTheDocument();

    // Add a new point
    fireEvent.click(screen.getByText('Add Access Point'));
    fireEvent.change(screen.getByPlaceholderText('e.g. Main Lobby Kiosk'), { target: { value: 'New Device' } });
    fireEvent.click(screen.getByText('Add Access Point', { selector: 'button.w-full' }));

    // Now should be 5
    const updatedTotalCard = screen.getByText('Total Points').closest('.teams-card') as HTMLElement;
    expect(within(updatedTotalCard).getByText('5')).toBeInTheDocument();
  });
});
