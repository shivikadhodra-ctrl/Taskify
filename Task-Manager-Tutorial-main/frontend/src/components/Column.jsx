import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"

const Column = ({ title, color, items, children }) => {
  return (
    <div className={`${color} rounded-xl p-3 min-h-[500px]`}>
      <h3 className="font-semibold mb-3">
        {title} ({items.length})
      </h3>

      <SortableContext
        items={items.map((t) => t._id)}
        strategy={verticalListSortingStrategy}
      >
        {children}
      </SortableContext>
    </div>
  )
}

export default Column