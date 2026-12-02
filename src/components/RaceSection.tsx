// src/components/RaceSection.tsx
import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import type { Race } from '../types';

interface RaceSectionProps {
  onAdd: () => void;
  onEdit: (race: Race) => void;
}

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

// Разница в днях: сегодня = 0, завтра = 1, вчера = -1
const daysDiff = (iso: string): number => {
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86_400_000);
};

const pluralDays = (n: number): string => {
  const abs = Math.abs(n);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'дня';
  return 'дней';
};

function RaceSection({ onAdd, onEdit }: RaceSectionProps) {
  const { races, deleteRace } = useApp();
  const [showPast, setShowPast] = useState<boolean>(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = races
    .filter((r) => new Date(r.date) >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const past = races
    .filter((r) => new Date(r.date) < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleDelete = (e: React.MouseEvent, race: Race) => {
    e.stopPropagation(); // не открывать модалку редактирования
    if (window.confirm(`Удалить соревнование «${race.name}»?`)) {
      deleteRace(race.id);
    }
  };

  const renderCard = (race: Race, isPastCard: boolean) => {
    const diff = daysDiff(race.date);
    const daysText = isPastCard
      ? `Прошло: ${Math.abs(diff)} ${pluralDays(diff)} назад`
      : diff === 0
        ? 'Сегодня'
        : `Осталось: ${diff} ${pluralDays(diff)}`;

    return (
      <article
        key={race.id}
        className={`comp-card${isPastCard ? ' comp-card--past' : ''}`}
        onClick={() => onEdit(race)}
      >
        <div className="comp-header">
          <strong>{race.name}</strong>
          <button
            className="delete-race"
            aria-label="Удалить соревнование"
            onClick={(e) => handleDelete(e, race)}
          >
            ✖
          </button>
        </div>
        <ul className="race-details">
          <li>📅 {formatDate(race.date)}</li>
          <li>📍 {race.location}</li>
          <li>🏅 {race.distance} км</li>
          <li>⏳ {daysText}</li>
          {isPastCard && race.result && <li>🏁 Результат: {race.result}</li>}
        </ul>
      </article>
    );
  };

  return (
    <>
      <div className="section-header">
        <h2 className="section-title">Соревнования</h2>
        <button className="add-icon-btn" onClick={onAdd} aria-label="Добавить">
          +
        </button>
      </div>

      {/* Предстоящие */}
      <h3 className="subsection-title">Предстоящие</h3>
      {upcoming.length === 0 ? (
        <p className="empty-hint">Пока нет предстоящих соревнований</p>
      ) : (
        upcoming.map((r) => renderCard(r, false))
      )}

      {/* Прошедшие — свёрнуто по умолчанию */}
      <div className="subsection-header">
        <div className="subsection-header">
  <h3 className="subsection-title">Предстоящие</h3>
</div>
        <button
          className="collapse-btn"
          onClick={() => setShowPast((v) => !v)}
          aria-label={showPast ? 'Свернуть' : 'Развернуть'}
        >
          {showPast ? '▲' : '▼'}
        </button>
      </div>
      {showPast &&
        (past.length === 0 ? (
          <p className="empty-hint">Пока нет прошедших соревнований</p>
        ) : (
          past.map((r) => renderCard(r, true))
        ))}
    </>
  );
}

export default RaceSection;