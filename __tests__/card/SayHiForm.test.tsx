import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SayHiForm } from '@/components/card/SayHiForm';

const EVENT = 'Buehler open house';

const fill = (name = ' Jane Rivera ') => {
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Email or phone'), { target: { value: 'jane@example.com' } });
  fireEvent.change(screen.getByLabelText(/What should I remember about you\?/), { target: { value: 'Recharge in Yolo County.' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Say hi' }).closest('form')!);
};

afterEach(() => {
  jest.restoreAllMocks();
});

test('asks for a name, a way to reach them, and something to remember them by', () => {
  render(<SayHiForm event={EVENT} />);
  expect(screen.getByLabelText('Your name')).toBeRequired();
  expect(screen.getByLabelText('Email or phone')).toBeRequired();
  const remember = screen.getByLabelText(/What should I remember about you\?/);
  expect(remember.tagName).toBe('TEXTAREA');
  expect(remember).not.toBeRequired();
  expect(remember).toHaveAccessibleName('What should I remember about you?');
  expect(remember).toHaveAccessibleDescription('What we talked about, or what you work on.');
});

test('sends the note to Netlify Forms, with the event in the subject line and the person’s name after it', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true } as Response);
  render(<SayHiForm event={EVENT} />);
  fill();
  const thanks = await screen.findByText('Thanks, Jane. I’ll write back soon.');
  // The form and its focused button are gone, so focus moves to the thanks and a screen reader reads it.
  expect(thanks).toHaveFocus();
  const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
  expect(url).toBe('/__forms.html');
  expect(init.method).toBe('POST');
  expect(init.signal).toBeInstanceOf(AbortSignal);
  expect(init.headers).toEqual({ 'Content-Type': 'application/x-www-form-urlencoded' });
  expect(Object.fromEntries(new URLSearchParams(init.body))).toEqual({
    'form-name': 'say-hi',
    name: 'Jane Rivera',
    contact: 'jane@example.com',
    remember: 'Recharge in Yolo County.',
    event: EVENT,
    subject: `Met at the ${EVENT}: Jane Rivera`,
    'bot-field': '',
  });
  expect(screen.queryByRole('button', { name: 'Say hi' })).toBeNull();
});

test('a name of only spaces still sends, with a plain thanks and the event alone in the subject', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true } as Response);
  render(<SayHiForm event={EVENT} />);
  fill('   ');
  await screen.findByText('Thanks. I’ll write back soon.');
  const [, init] = (global.fetch as jest.Mock).mock.calls[0];
  expect(new URLSearchParams(init.body).get('subject')).toBe(`Met at the ${EVENT}`);
});

test('a send that hangs on a weak signal gives up after 15 seconds and offers the email address', async () => {
  const timeout = jest.spyOn(AbortSignal, 'timeout');
  global.fetch = jest.fn().mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'));
  render(<SayHiForm event={EVENT} />);
  fill();
  await screen.findByRole('alert');
  expect(timeout).toHaveBeenCalledWith(15000);
});

test.each([
  ['Netlify refuses it', () => jest.fn().mockResolvedValue({ ok: false } as Response)],
  ['the phone is offline', () => jest.fn().mockRejectedValue(new TypeError('Failed to fetch'))],
])('when %s, the note stays in the form and the email address is offered instead', async (_case, mock) => {
  global.fetch = mock();
  render(<SayHiForm event={EVENT} />);
  fill();
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('That didn’t send. Try again, or email me at contact@devinhunt.com.');
  expect(screen.getByRole('link', { name: 'contact@devinhunt.com' })).toHaveAttribute('href', 'mailto:contact@devinhunt.com');
  expect(screen.getByLabelText('Your name')).toHaveValue(' Jane Rivera ');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Say hi' })).toBeEnabled());
});

test('without JavaScript it posts to the card itself, which Netlify answers with its own thank-you page', () => {
  const { container } = render(<SayHiForm event={EVENT} />);
  const form = container.querySelector('form')!;
  expect(form).toHaveAttribute('method', 'POST');
  expect(form).not.toHaveAttribute('action');
  expect(form.querySelector('input[name="form-name"]')).toHaveValue('say-hi');
  expect(form.querySelector('input[name="subject"]')).toHaveValue(`Met at the ${EVENT}`);
});

test('the copy Netlify reads at deploy has the same fields as the form people fill in, and the honeypot', () => {
  const { container } = render(<SayHiForm event={EVENT} />);
  const names = (root: ParentNode) => Array.from(root.querySelectorAll('[name]'), (el) => el.getAttribute('name')).sort();
  const page = new DOMParser().parseFromString(readFileSync(join(__dirname, '..', '..', 'public', '__forms.html'), 'utf8'), 'text/html');
  const form = page.querySelector('form[name="say-hi"]')!;
  expect(form.getAttribute('data-netlify')).toBe('true');
  expect(form.getAttribute('netlify-honeypot')).toBe('bot-field');
  expect(form.querySelector('[name="subject"]')!.hasAttribute('data-remove-prefix')).toBe(true);
  expect(names(form)).toEqual(names(container.querySelector('form')!));
});
