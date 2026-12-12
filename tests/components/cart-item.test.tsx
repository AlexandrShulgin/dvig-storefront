import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import MobileCartItem, { type MobileCartItemProps } from '@/features/Cart/Mobile/Components/MobileCartItem/MobileCartItem';

function renderItem(overrides: Partial<MobileCartItemProps> = {}) {
  const props: MobileCartItemProps = {
    title: 'Масляный фильтр',
    price: '1 200 ₽',
    quantity: 1,
    availableQty: 4,
    checked: false,
    onToggle: vi.fn(),
    onDelete: vi.fn(),
    onUpdateQuantity: vi.fn(),
    ...overrides,
  };
  const user = userEvent.setup();
  render(<MobileCartItem {...props} />);
  return { props, user };
}

test('выбор товара доступен с клавиатуры', async () => {
  const { props, user } = renderItem({ checked: true });
  const selection = screen.getByRole('button', { name: 'Выбрать товар', pressed: true });
  await user.tab();
  expect(selection).toHaveFocus();
  await user.keyboard(' ');
  expect(props.onToggle).toHaveBeenCalledOnce();
});

test('недоступный товар нельзя выбрать', async () => {
  const { props, user } = renderItem({ outOfStock: true });
  const selection = screen.getByRole('button', { name: 'Выбрать товар' });
  expect(selection).toBeDisabled();
  await user.click(selection);
  expect(props.onToggle).not.toHaveBeenCalled();
  expect(screen.getByText('Товар закончился')).toBeVisible();
});

test('количество нельзя увеличить сверх остатка', () => {
  renderItem({ quantity: 4 });
  expect(screen.getByRole('button', { name: 'Увеличить количество' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Уменьшить количество' })).toBeEnabled();
});
