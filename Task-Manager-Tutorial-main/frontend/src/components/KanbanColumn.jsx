import React from "react"
import { useDroppable } from "@dnd-kit/core"

const COLUMN_META = {
  todo: {
    label: "Todo",
    dot: "bg-amber-400",
    header: "from-amber-50 to-orange-50",
    border: "border-amber-200",
    ring: "ring-amber-300",
    badge: "bg-amber-100 text-amber-700",
    accent: "bg-amber-400",
    icon: "○",
  },
  "in-progress": {
    label: "In Progress",
    dot: "bg-blue-400",
    header: "from-blue-50 to-indigo-50",
    border: "border-blue-200",
    ring: "ring-blue-300",
    badge: "bg-blue-100 text-blue-700",
    accent: "bg-blue-400",
    icon: "◑",
  },
  done: {
    label: "Done",
    dot: "bg-emerald-400",
    header: "from-emerald-50 to-teal-50",
    border: "border-emerald-200",
    ring: "ring-emerald-300",
    badge: "bg-emerald-100 text-emerald-700",
    accent: "bg-emerald-400",
    icon: "●",
  },
}

const KanbanColumn = ({ id, children, count }) => {
  const { setNodeRef, isOver } = useDroppable({ id })
  const meta = COLUMN_META[id] || COLUMN_META["todo"]

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-2xl border transition-all duration-200 min-h-[520px]
        ${isOver
          ? `bg-gradient-to-b ${meta.header} ${meta.border} ring-2 ${meta.ring} shadow-lg scale-[1.01]`
          : "bg-gray-50/80 border-gray-200/70 shadow-sm"
        }`}
    >
      {/* Column header */}
      <div className={`px-4 py-3.5 rounded-t-2xl bg-gradient-to-r ${meta.header} border-b ${meta.border}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className={`text-base leading-none ${meta.dot === "bg-amber-400" ? "text-amber-500" : meta.dot === "bg-blue-400" ? "text-blue-500" : "text-emerald-500"}`}>
              {meta.icon}
            </span>
            <h3 className="text-sm font-semibold text-gray-700 tracking-wide">
              {meta.label}
            </h3>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${meta.badge}`}>
            {count}
          </span>
        </div>

        {/* Accent bar */}
        <div className={`mt-2.5 h-0.5 w-10 rounded-full ${meta.accent} opacity-60`} />
      </div>

      {/* Cards area */}
      <div className="flex flex-col gap-3 p-3 flex-1">
        {children}

        {count === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 gap-2 py-10">
            <div className={`w-10 h-10 rounded-full ${meta.header.includes("amber") ? "bg-amber-100" : meta.header.includes("blue") ? "bg-blue-100" : "bg-emerald-100"} flex items-center justify-center`}>
              <span className="text-xl text-gray-300">{meta.icon}</span>
            </div>
            <p className="text-xs text-gray-400 font-medium">No tasks here</p>
            <p className="text-[11px] text-gray-300">Drag a card to add</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default KanbanColumn