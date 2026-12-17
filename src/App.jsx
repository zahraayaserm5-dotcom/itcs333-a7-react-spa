// ITCS333 A7 starter — root component.
// Build your app here (or split into components in src/components/).
// The API base is /api/items (mocked in tests and in dev via src/mocks).

import { useEffect, useState } from 'react';

const url = window.location.origin + '/api/items';

function ItemList({ items, onSelect }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          <button onClick={() => onSelect(item)}>{item.name}</button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetails({ item, onBack }) {
  return (
    <div>
      <h2>{item.name}</h2>
      <p>Price: {item.price ?? 'Not provided'}</p>
      <button onClick={onBack}>Back</button>
    </div>
  );
}

function AddForm({ onAdd }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });

      if (!response.ok) throw new Error();

      const item = await response.json();
      onAdd(item);
      setName('');
    } catch {
      setError('Failed to add item');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={event => setName(event.target.value)}
        disabled={saving}
      />
      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Add Item'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadItems() {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error();

        const data = await response.json();
        setItems(data);
      } catch {
        setError('Failed to load items');
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  return (
    <div>
      <h1>Items</h1>
      {/* TODO: list view, detail view, add-form, loading & error states */}
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {selected ? (
        <ItemDetails item={selected} onBack={() => setSelected(null)} />
      ) : (
        !loading && !error && (
          <>
            <ItemList items={items} onSelect={setSelected} />
            <AddForm onAdd={item => setItems(prev => [...prev, item])} />
          </>
        )
      )}
    </div>
  );
}
