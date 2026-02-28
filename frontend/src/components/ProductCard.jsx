import { Link } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const discount = product.original_price 
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <Link to={`/product/${product.slug}`} className="product-card">
      <div className="product-image">
        <img 
          src={product.image || 'https://via.placeholder.com/300x400'} 
          alt={product.name}
        />
        {discount > 0 && <span className="discount-badge">-{discount}%</span>}
      </div>
      <div className="product-info">
        <span className="product-category">{product.category_name}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-price">
          <span className="current-price">${product.price.toFixed(2)}</span>
          {product.original_price && (
            <span className="original-price">${product.original_price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
