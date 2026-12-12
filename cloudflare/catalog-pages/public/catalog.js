const supplierNames = {
  autotrade: 'AutoTrade',
  rossko: 'Rossko',
  forum_auto: 'ForumAuto',
  shatem: 'Шате-М',
  japancar: 'JapanCar',
};
const query = document.querySelector('#query');
const supplier = document.querySelector('#supplier');
const status = document.querySelector('#status');
const table = document.querySelector('table');
const body = document.querySelector('tbody');
const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });

for (const [value, name] of Object.entries(supplierNames)) {
  supplier.add(new Option(name, value));
}

try {
  const response = await fetch('/api/catalog/products?limit=100');
  if (!response.ok) throw new Error('Catalog unavailable');
  const catalog = await response.json();
  if (catalog.data_mode !== 'demo') throw new Error('Demo disabled');

  function render() {
    const text = query.value.trim().toLocaleLowerCase('ru');
    const items = catalog.results.filter(item => (!supplier.value || supplier.value === item.supplier)
      && `${item.article} ${item.description}`.toLocaleLowerCase('ru').includes(text));
    body.replaceChildren(...items.map(item => {
      const row = document.createElement('tr');
      const values = [item.description, item.article, supplierNames[item.supplier],
        rubles.format(item.price), item.quantity];
      for (const value of values) row.insertCell().textContent = value;
      return row;
    }));
    status.textContent = items.length ? `Найдено предложений: ${items.length}`
      : catalog.count ? 'Совпадений нет.' : 'Первый демоимпорт ещё выполняется. Обновите страницу через несколько минут.';
    table.hidden = items.length === 0;
  }

  query.addEventListener('input', render);
  supplier.addEventListener('change', render);
  render();
} catch {
  status.textContent = 'Каталог временно недоступен. Обновите страницу позже.';
}
