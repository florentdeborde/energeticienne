import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './CardSection.css';

const CardSection = ({ id, title, items }) => {
  return (
    <section id={id} className="card-section">
      {title && <h2 className="card-section-title">{title}</h2>}

      <div className="card-grid">
        {items.map((item, index) =>
          item.link ? (
            <Link
              key={index}
              to={item.link}
              state={{ scrollToBook: true }}
              className="card-item card-item-link"
              style={{ backgroundColor: item.color }}
            >
              <span className="card-item-text">{item.text}</span>
              <span className="card-item-more">En savoir plus <ArrowRight size={13} strokeWidth={2} /></span>
            </Link>
          ) : (
            <div
              key={index}
              className="card-item"
              style={{ backgroundColor: item.color }}
            >
              {item.text}
            </div>
          )
        )}
      </div>
    </section>
  );
};

export default CardSection;
