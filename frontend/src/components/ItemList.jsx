import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatCalendarDate } from '../utils/date';

export default function ItemList({ items }) {
  return (
    <div className="item-list">
      {/* Desktop table view */}
      <div className="table-wrapper">
        <table className="items-table">
          <thead>
            <tr>
              <th scope="col">Item Name</th>
              <th scope="col">Type</th>
              <th scope="col">Category</th>
              <th scope="col">Location</th>
              <th scope="col">Date</th>
              <th scope="col">Status</th>
              <th scope="col" className="items-table__action-col">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id}>
                <td className="items-table__name">
                  <Link to={`/items/${item._id}`} className="table-item-link">
                    {item.itemName}
                  </Link>
                </td>
                <td>
                  <StatusBadge value={item.reportType} variant="type" />
                </td>
                <td>{item.category}</td>
                <td>{item.location}</td>
                <td className="items-table__date">{formatCalendarDate(item.reportDate)}</td>
                <td>
                  <StatusBadge value={item.status} variant="status" />
                </td>
                <td className="items-table__action-col">
                  <Link to={`/items/${item._id}`} className="btn btn--outline btn--sm">
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <ul className="item-cards" aria-label="Submitted reports">
        {items.map((item) => (
          <li key={item._id} className="item-card">
            <div className="item-card__header">
              <h3 className="item-card__title">{item.itemName}</h3>
              <StatusBadge value={item.status} variant="status" />
            </div>
            <div className="item-card__badges">
              <StatusBadge value={item.reportType} variant="type" />
              <span className="category-pill">{item.category}</span>
            </div>
            <dl className="item-card__meta">
              <div>
                <dt>Location</dt>
                <dd>{item.location}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{formatCalendarDate(item.reportDate)}</dd>
              </div>
            </dl>
            <Link to={`/items/${item._id}`} className="btn btn--outline btn--full">
              View Details
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
