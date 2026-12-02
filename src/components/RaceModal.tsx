// src/components/RaceModal.tsx
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useApp } from '../hooks/useApp';
import type { Race } from '../types';

interface RaceModalProps {
  race?: Race;
  onClose: () => void;
}

// Проверка: дата в прошлом (сегодня не считается прошедшим)
const isPast = (dateStr: string): boolean => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
};

function RaceModal({ race, onClose }: RaceModalProps) {
  const { shoes, upsertRace, deleteRace } = useApp();
  const isEdit = !!race;

  const [name, setName] = useState<string>(race?.name ?? '');
  const [date, setDate] = useState<string>(race?.date ?? '');
  const [location, setLocation] = useState<string>(race?.location ?? '');
  const [distance, setDistance] = useState<string>(
    race ? String(race.distance) : ''
  );
  const [result, setResult] = useState<string>(race?.result ?? '');
  const [shoeId, setShoeId] = useState<number>(race?.shoeId ?? shoes[0]?.id ?? 0);
  const [mood, setMood] = useState<string>(race?.mood ?? '🙂');

  const past = isPast(date);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const base: Race = {
      id: race?.id ?? Date.now(),
      name: name.trim(),
      date,
      location: location.trim(),
      distance: parseFloat(distance),
    };

    // Прошедшее — сохраняем результат/обувь/самочувствие
    const payload: Race = past
      ? {
          ...base,
          result: result.trim() || undefined,
          shoeId: shoeId || undefined,
          mood: mood || undefined,
          workoutId: race?.workoutId, // сохраняем связь, если была
        }
      : base;

    upsertRace(payload);
    onClose();
  };

  const handleDelete = () => {
    if (!race) return;
    if (window.confirm(`Удалить соревнование «${race.name}»?`)) {
      deleteRace(race.id);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? 'Редактировать соревнование' : 'Добавить соревнование'}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Название:
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label>
            Дата:
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label>
            Место:
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </label>

          <label>
            Дистанция (км):
            <input
              type="number"
              step="0.1"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              required
            />
          </label>

          {/* Поля результата — только для прошедших */}
          {past && (
            <>
              <p className="modal-hint">Соревнование прошло — заполни результат</p>

              <label>
                Результат (ч:мм:сс или мм:сс):
                <input
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                  placeholder="1:48:10"
                />
              </label>

              <label>
                Обувь:
                <select
                  value={shoeId}
                  onChange={(e) => setShoeId(parseInt(e.target.value, 10))}
                >
                  {shoes.map((shoe) => (
                    <option key={shoe.id} value={shoe.id}>
                      {shoe.brand} {shoe.model} (пробег: {shoe.mileage} км)
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Самочувствие:
                <select value={mood} onChange={(e) => setMood(e.target.value)}>
                  <option>😁</option>
                  <option>🙂</option>
                  <option>😐</option>
                  <option>😔</option>
                </select>
              </label>
            </>
          )}

          <div className="modal-buttons">
            <button type="submit">Сохранить</button>
            <button type="button" onClick={onClose}>
              Отмена
            </button>
            {isEdit && (
              <button type="button" className="btn-danger" onClick={handleDelete}>
                Удалить
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default RaceModal;