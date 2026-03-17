import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./components/Navbar', () => () => <div>Mock Navbar</div>);
jest.mock('./pages/Dashboard', () => () => <div>Dashboard Page</div>);
jest.mock('./pages/Review', () => () => <div>Review Page</div>);
jest.mock('./pages/Decks', () => () => <div>Decks Page</div>);
jest.mock('./pages/DeckDetail', () => () => <div>Deck Detail Page</div>);
jest.mock('./pages/EditDeck', () => () => <div>Edit Deck Page</div>);
jest.mock('./pages/DeckEditor', () => () => <div>Deck Editor Page</div>);
jest.mock('./pages/PublicExplore', () => () => <div>Public Explore Page</div>);
jest.mock('./pages/Settings', () => () => <div>Settings Page</div>);
jest.mock('./pages/NotFound', () => () => <div>Not Found Page</div>);
jest.mock('./pages/CardEditor', () => () => <div>Card Editor Page</div>);

test('renders the app shell on the default route', () => {
  render(<App />);

  expect(screen.getByText(/mock navbar/i)).toBeInTheDocument();
  expect(screen.getByText(/dashboard page/i)).toBeInTheDocument();
});
