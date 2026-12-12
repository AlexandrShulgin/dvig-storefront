import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanAddressWithoutCity, getDeliveryMethodTitle, isPickupPointOrder } from '../src/utils/orderDelivery.ts';

test('courier delivery does not use a pickup barcode', () => {
  for (const delivery_method of ['city_courier', 'courier', 'delivery_to_door']) {
    assert.equal(isPickupPointOrder({ delivery_method }), false);
  }
  assert.equal(isPickupPointOrder({ delivery_method: 'network_pickup_point' }), true);
  assert.equal(isPickupPointOrder(null), false);
});

test('delivery method names preserve distinctions between pickup and carriers', () => {
  assert.equal(getDeliveryMethodTitle({ delivery_method: 'terminal', carrier_code: 'dellin' }), 'Терминал Деловые Линии');
  assert.equal(getDeliveryMethodTitle({ network_pickup_point: { carrier: 'cdek' } }), 'Пункт СДЭК');
  assert.equal(getDeliveryMethodTitle({ delivery_method: 'network_pickup_point' }), 'Пункт выдачи');
  assert.equal(getDeliveryMethodTitle({ delivery_method: 'pickup_point' }), 'Самовывоз');
});

test('pickup address keeps street and building after removing city and postal code', () => {
  assert.equal(cleanAddressWithoutCity('620000, Россия, Екатеринбург, ул. Индустрии, 57/1', 'Екатеринбург'), 'ул. Индустрии, 57/1');
  assert.equal(cleanAddressWithoutCity(), '');
});
