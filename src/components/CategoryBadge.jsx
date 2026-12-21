import { getCategoryStyle } from '../utils/categoryConfig';

function CategoryBadge({ category, size = 'md', showIcon = true }) {
  const style = getCategoryStyle(category);
  const Icon = style.icon;

  return (
    <span
      className={`category-badge category-badge-${size}`}
      style={{
        backgroundColor: style.bg,
        color: style.color,
        borderColor: style.border,
      }}
    >
      {showIcon && <Icon size={size === 'sm' ? 12 : 13} aria-hidden="true" />}
      <span>{category}</span>
    </span>
  );
}

export default CategoryBadge;
