import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import SortModal from '@/features/Catalog/Mobile/Components/SortModal/SortModal';
import MobileCardPriceTitle from '@/features/Card/Mobile/Components/MobileCardPriceTitle/MobileCardPriceTitle';

test('выбранная сортировка обозначена, новая сортировка применяется при нажатии', async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  const onClose = vi.fn();
  render(<SortModal isOpen currentValue="price" onSelect={onSelect} onClose={onClose} />);

  const dialog = await screen.findByRole('dialog', { name: 'Показать сначала' });
  expect(within(dialog).getByRole('button', { name: 'Дешевле', pressed: true })).toBeVisible();
  await user.click(within(dialog).getByRole('button', { name: 'Дороже' }));
  expect(onSelect).toHaveBeenCalledWith('-price');
  expect(onClose).toHaveBeenCalledOnce();
});

test('карточка показывает цену доступного товара и состояние отсутствия', () => {
  const product = { name: 'Масляный фильтр', price: 1200, oldPrice: 1600 };
  const view = render(<MobileCardPriceTitle {...product} isAvailable />);
  expect(screen.getByRole('heading', { name: product.name })).toBeVisible();
  expect(screen.getByText(/^1\s200 ₽$/)).toBeVisible();
  expect(screen.getByText(/^1\s600 ₽$/)).toBeVisible();

  view.rerender(<MobileCardPriceTitle {...product} isAvailable={false} />);
  expect(screen.getByText('Нет в наличии')).toBeVisible();
  expect(screen.queryByText(/^1\s200 ₽$/)).not.toBeInTheDocument();
});
