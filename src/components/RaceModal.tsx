// src/components/RaceModal.tsx
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useApp } from '../hooks/useApp';
import type { Race, PresetId, WorkoutPreset } from '../types';

interface RaceModalProps {
  race?: Race;
  onClose: () => void;
}

// Быстрый выбор дистанции — как в AddWorkoutModal
const RACE_PRESETS: WorkoutPreset[] = [
  { id: '10km', label: '10 км', value: 10 },
  { id: 'half', label: 'Полумарафон', value: 21.0975 },
  { id: 'marathon', label: 'Марафон', value: 42.195 },
];

// Проверка: дата в прошлом (сегодня не считается прошедшим)
const isPast = (dateStr: string): boolean => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
};

// Совпадает ли дистанция с одним из пресетов
const matchPreset = (distance: number): PresetId | '' => {
  const matched = RACE_PRESETS.find((p) => Math.abs(distance - p.value) < 0.01);
  return matched ? matched.id : '';
};

function RaceModal({ race, onClose }: RaceModalProps) {
  const { shoes, upsertRace, deleteRace } = useApp();
  const isEdit = !!race;

  const [name, setName] = useState<string>(race?.name ?? '');
  const [date, setDate] = useState<string>(race?.date ?? '');
  const [location, setLocation] = useState<string>(race?.location ?? '');
  const [result, setResult] = useState<string>(race?.result ?? '');
  const [shoeId, setShoeId] = useState<number>(race?.shoeId ?? shoes[0]?.id ?? 0);
  const [mood, setMood] = useState<string>(race?.mood ?? '🙂');
  // Дистанция всегда из пресета. При редактировании — подхватываем по значению,
  // если не совпало (старые данные) — 10 км по умолчанию.
  const [selectedPreset, setSelectedPreset] = useState<PresetId>(
    (race ? matchPreset(race.distance) : '') || '10km'
  );

  const past = isPast(date);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const preset = RACE_PRESETS.find((p) => p.id === selectedPreset);
    const distanceValue = preset?.value ?? 10;

    const base: Race = {
      id: race?.id ?? Date.now(),
      name: name.trim(),
      date,
      location: location.trim(),
      distance: distanceValue,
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

          {/* Дистанция — только из трёх вариантов */}
          <div className="preset-group">
            <span className="preset-label">Дистанция:</span>
            <div className="preset-options">
              {RACE_PRESETS.map((p) => (
                <label key={p.id} className="preset-option">
                  <input
                    type="radio"
                    name="race-preset"
                    value={p.id}
                    checked={selectedPreset === p.id}
                    onChange={() => setSelectedPreset(p.id)}
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>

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