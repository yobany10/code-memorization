import React, { StrictMode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Flashcard from './Flashcard';
import { executeJavaScript } from '../utils/executeJavaScript';

jest.mock('./MarkdownRenderer', () => ({ content }) => <div>{content}</div>);

jest.mock('../utils/executeJavaScript', () => ({
  executeJavaScript: jest.fn(),
}));

const basicCard = {
  id: 'card-1',
  question: 'What does Array.map do?',
  answerMd: 'Creates a new array by applying a function to each item.',
  tags: ['array-methods'],
  type: 'basic',
};

describe('Flashcard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('keeps existing answer buttons working', async () => {
    const onAnswer = jest.fn();

    render(<Flashcard card={basicCard} onAnswer={onAnswer} />);

    await userEvent.click(screen.getByRole('button', { name: /i got it wrong/i }));
    await userEvent.click(screen.getByRole('button', { name: /i got it right/i }));

    expect(onAnswer).toHaveBeenNthCalledWith(1, false);
    expect(onAnswer).toHaveBeenNthCalledWith(2, true);
  });

  test('shows the practice panel only after the card is flipped', async () => {
    render(<Flashcard card={basicCard} onAnswer={() => {}} />);

    expect(screen.queryByRole('button', { name: /practice this in javascript/i })).not.toBeInTheDocument();

    await userEvent.click(screen.getByText(/what does array.map do\?/i));

    expect(screen.getByRole('button', { name: /practice this in javascript/i })).toBeInTheDocument();
  });

  test('runs practice code and renders output', async () => {
    executeJavaScript.mockResolvedValue({
      logs: [{ level: 'log', text: '3' }],
      result: '[1, 2, 100]',
      error: null,
      timedOut: false,
    });

    render(<Flashcard card={basicCard} onAnswer={() => {}} />);

  await userEvent.click(screen.getByText(/what does array.map do\?/i));
  await userEvent.click(screen.getByRole('button', { name: /practice this in javascript/i }));
    fireEvent.change(screen.getByLabelText(/javascript practice editor/i), {
      target: { value: 'const arr = [1, 2]; console.log(arr.push(100)); arr' },
    });
  await userEvent.click(screen.getByRole('button', { name: /^run$/i }));

    await waitFor(() => {
      expect(executeJavaScript).toHaveBeenCalledWith('const arr = [1, 2]; console.log(arr.push(100)); arr');
    });

    expect(await screen.findByText('3')).toBeInTheDocument();
    expect(screen.getByText('[1, 2, 100]')).toBeInTheDocument();
  });

  test('recovers when the runner fails to start', async () => {
    executeJavaScript.mockRejectedValue(new Error('Worker startup failed'));

    render(<Flashcard card={basicCard} onAnswer={() => {}} />);

    await userEvent.click(screen.getByText(/what does array.map do\?/i));
    await userEvent.click(screen.getByRole('button', { name: /practice this in javascript/i }));
    fireEvent.change(screen.getByLabelText(/javascript practice editor/i), {
      target: { value: 'console.log(1)' },
    });
    await userEvent.click(screen.getByRole('button', { name: /^run$/i }));

    expect(await screen.findByText('Worker startup failed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^run$/i })).toBeEnabled();
  });

  test('clears the running state in strict mode after a successful run', async () => {
    executeJavaScript.mockResolvedValue({
      logs: [{ level: 'log', text: '1' }],
      result: 'undefined',
      error: null,
      timedOut: false,
    });

    render(
      <StrictMode>
        <Flashcard card={basicCard} onAnswer={() => {}} />
      </StrictMode>
    );

    await userEvent.click(screen.getByText(/what does array.map do\?/i));
    await userEvent.click(screen.getByRole('button', { name: /practice this in javascript/i }));
    fireEvent.change(screen.getByLabelText(/javascript practice editor/i), {
      target: { value: 'console.log(1)' },
    });
    await userEvent.click(screen.getByRole('button', { name: /^run$/i }));

    expect(await screen.findByText('1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^run$/i })).toBeEnabled();
  });

  test('resets practice state when the card changes', async () => {
    const { rerender } = render(<Flashcard key="card-1" card={basicCard} onAnswer={() => {}} />);

    await userEvent.click(screen.getByText(/what does array.map do\?/i));
    await userEvent.click(screen.getByRole('button', { name: /practice this in javascript/i }));
    fireEvent.change(screen.getByLabelText(/javascript practice editor/i), {
      target: { value: 'console.log(1)' },
    });

    rerender(
      <Flashcard
        key="card-2"
        card={{
          ...basicCard,
          id: 'card-2',
          question: 'What does Array.filter do?',
        }}
        onAnswer={() => {}}
      />
    );

    expect(screen.queryByLabelText(/javascript practice editor/i)).not.toBeInTheDocument();

    await userEvent.click(screen.getByText(/what does array.filter do\?/i));
    await userEvent.click(screen.getByRole('button', { name: /practice this in javascript/i }));

    expect(screen.getByLabelText(/javascript practice editor/i)).toHaveValue('');
  });
});