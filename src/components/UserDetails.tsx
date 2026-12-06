import { useApp } from '../hooks/useApp';
import { pluralYears } from '../utils/dateUtils';

function UserDetails() {
  const { user } = useApp();

  return (
    <div className="user-details">
      <dl className="info-list">
        <div className="info-field">
          <dt>Имя</dt>
          <dd>{user.name || '—'}</dd>
        </div>
        <div className="info-field">
          <dt>Возраст</dt>
          {/* pluralYears: 34 → "лет", 21 → "год", 32 → "года" */}
          <dd>{user.age ? `${user.age} ${pluralYears(user.age)}` : '—'}</dd>
        </div>
        <div className="info-field">
          <dt>Вес</dt>
          <dd>{user.weight ?? '—'} кг</dd>
        </div>
      </dl>
    </div>
  );
}

export default UserDetails;