import type { Category } from '../../api/types';

interface CategoryTabsProps {
  categories: readonly Category[];
  value: number | null;
  onChange: (categoryId: number) => void;
}

export function CategoryTabs({ categories, value, onChange }: CategoryTabsProps) {
  return (
	<div className="category-tabs" role="tablist" aria-label="Categorias">
	  {categories.map((category) => (
		<button
		  key={category.id}
		  type="button"
		  role="tab"
		  aria-selected={category.id === value}
		  className={`category-tab${category.id === value ? ' is-active' : ''}`}
		  onClick={() => onChange(category.id)}
		>
		  {category.name}
		</button>
	  ))}
	</div>
  );
}
