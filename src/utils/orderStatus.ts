export type CanonicalOrderStatus =
  | 'accepted'
  | 'confirmed'
  | 'assembling'
  | 'dispatching'
  | 'in_transit'
  | 'ready'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export interface OrderStatusInfo {
  canonical: CanonicalOrderStatus;
  title: string;
  isConfirmedOrBeyond: boolean;
  canUserCancel: boolean;
  canLeaveReview: boolean;
}

export interface ProgressStep {
  id: string;
  label: string;
}

export function resolveOrderStatus(rawStatus?: string | null, rawLabel?: string | null): OrderStatusInfo {
  const s = (rawStatus || '').toLowerCase().trim();
  const l = (rawLabel || '').toLowerCase().trim();

  let canonical: CanonicalOrderStatus = 'accepted';
  let title = 'Принят';

  if (s === 'refunded' || l.includes('возвращ') || l.includes('возврат')) {
    canonical = 'refunded';
    title = 'Возвращён';
  } else if (s === 'cancelled' || s === 'canceled' || l.includes('отмен')) {
    canonical = 'cancelled';
    title = 'Отменён';
  } else if (s === 'completed' || s === 'delivered' || l.includes('выполнен') || l.includes('завершен') || l.includes('завершён')) {
    canonical = 'completed';
    title = 'Завершен';
  } else if (
    s === 'ready' ||
    s === 'ready_for_pickup' ||
    s === 'ready_for_issue' ||
    l.includes('готов к выдаче') ||
    l.includes('готов к получению') ||
    l.includes('можно забирать') ||
    (l.includes('готов') && !l.includes('отправк')) ||
    l.includes('получите')
  ) {
    canonical = 'ready';
    title = 'Можно забирать';
  } else if (
    s === 'in_transit' ||
    s === 'transferred_to_delivery' ||
    s === 'shipped' ||
    s === 'shipping' ||
    s === 'delivery' ||
    l.includes('передан в доставку') ||
    l.includes('в пути') ||
    l.includes('отправлен')
  ) {
    canonical = 'in_transit';
    title = 'В пути';
  } else if (
    s === 'awaiting_dispatch' ||
    s === 'awaiting_shipping' ||
    s === 'dispatching' ||
    l.includes('ожидает отправки') ||
    l.includes('передаётся в доставку') ||
    l.includes('передается в доставку')
  ) {
    canonical = 'dispatching';
    title = 'Передаётся в доставку';
  } else if (
    s === 'processing' ||
    s === 'assembling' ||
    s === 'collecting' ||
    s === 'awaiting_assembly' ||
    l.includes('собирается') ||
    l.includes('комплектуется') ||
    l.includes('в сборке') ||
    l.includes('сборк')
  ) {
    canonical = 'assembling';
    title = 'В сборке';
  } else if (
    s === 'confirmed' ||
    s === 'confirm' ||
    l.includes('подтвержден') ||
    l.includes('подтверждён')
  ) {
    canonical = 'confirmed';
    title = 'Подтверждён';
  } else {
    canonical = 'accepted';
    title = 'Принят';
  }

  const isConfirmedOrBeyond =
    canonical === 'confirmed' ||
    canonical === 'assembling' ||
    canonical === 'dispatching' ||
    canonical === 'in_transit' ||
    canonical === 'ready' ||
    canonical === 'completed';

  const canUserCancel = canonical === 'accepted';

  const canLeaveReview = canonical === 'completed';

  return {
    canonical,
    title,
    isConfirmedOrBeyond,
    canUserCancel,
    canLeaveReview,
  };
}

export function getOrderProgressSteps(isPickupOrStore: boolean): ProgressStep[] {
  if (isPickupOrStore) {
    return [
      { id: 'accepted', label: 'Принят' },
      { id: 'confirmed', label: 'Подтверждён' },
      { id: 'assembling', label: 'В сборке' },
      { id: 'ready', label: 'Можно забирать' },
    ];
  }

  return [
    { id: 'accepted', label: 'Принят' },
    { id: 'confirmed', label: 'Подтверждён' },
    { id: 'assembling', label: 'В сборке' },
    { id: 'dispatching', label: 'Передаётся в доставку' },
    { id: 'in_transit', label: 'В пути' },
  ];
}

export function getActiveStepIndex(canonical: CanonicalOrderStatus, isPickupOrStore: boolean): number {
  if (isPickupOrStore) {
    switch (canonical) {
      case 'accepted':
        return 0;
      case 'confirmed':
        return 1;
      case 'assembling':
      case 'dispatching':
        return 2;
      case 'in_transit':
      case 'ready':
      case 'completed':
        return 3;
      default:
        return 0;
    }
  }

  switch (canonical) {
    case 'accepted':
      return 0;
    case 'confirmed':
      return 1;
    case 'assembling':
      return 2;
    case 'dispatching':
      return 3;
    case 'in_transit':
    case 'ready':
    case 'completed':
      return 4;
    default:
      return 0;
  }
}

