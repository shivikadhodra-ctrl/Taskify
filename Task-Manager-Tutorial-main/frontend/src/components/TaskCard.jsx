import React from "react"
import Progress from "./Progress"
import moment from "moment"
import AvatarGroup from "./AvatarGroup"
/*import { FaFileAlt } from "react-icons/fa"*/
import { FaFileLines } from "react-icons/fa6"

const TaskCard = ({
  title,
  description,
  priority,
  status,
  progress,
  createdAt,
  dueDate,
  assignedTo,
  attachments,
  completedTodoCount,
  todoChecklist,
  onClick,
}) => {
  const getStatusTagColor = () => {
    switch (status) {
      case "todo":        return "bg-yellow-100 text-yellow-800"
      case "in-progress": return "bg-blue-100 text-blue-800"
      case "done":        return "bg-green-100 text-green-800"
      default:            return "bg-yellow-100 text-yellow-800"
    }
  }

  const getStatusLabel = () => {
    switch (status) {
      case "todo":        return "Todo"
      case "in-progress": return "In Progress"
      case "done":        return "Done"
      default:            return status || "—"
    }
  }

  const getPriorityTagColor = () => {
    switch (priority) {
      case "High":   return "bg-red-100 text-red-800"
      case "Medium": return "bg-yellow-100 text-yellow-800"
      case "Low":    return "bg-green-100 text-green-800"
      default:       return "bg-gray-100 text-gray-800"
    }
  }

  const getBorderColor = () => {
    switch (status) {
      case "in-progress": return "border-cyan-500"
      case "done":        return "border-indigo-500"
      default:            return "border-violet-500"
    }
  }

  const attachmentCount = attachments?.length || 0
  const checklistTotal  = todoChecklist?.length || 0
  const checklistDone   = completedTodoCount ?? 0

  const isOverdue =
    status !== "done" &&
    dueDate &&
    new Date(dueDate) < new Date()

  return (
    <div
      className="bg-white rounded-xl py-4 shadow-md shadow-gray-100 border border-gray-200/50 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onClick}
    >
      {/* Tags */}
      <div className="flex items-center gap-2 px-4 flex-wrap">
        <span className={`text-[11px] font-medium ${getStatusTagColor()} px-3 py-0.5 rounded-lg`}>
          {getStatusLabel()}
        </span>

        <span className={`text-[11px] font-medium ${getPriorityTagColor()} px-3 py-0.5 rounded-lg`}>
          {priority} Priority
        </span>

        {isOverdue && (
          <span className="text-[11px] font-medium bg-red-100 text-red-700 px-3 py-0.5 rounded-lg">
            Overdue
          </span>
        )}
      </div>

      {/* Content */}
      <div className={`px-4 border-l-[3px] mt-3 ${getBorderColor()}`}>
        <p className="text-base font-semibold text-gray-800 line-clamp-2">
          {title}
        </p>

        <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-[18px]">
          {description}
        </p>

        <p className="text-[13px] text-gray-700/80 font-medium mt-2 mb-2">
          Task Done:{" "}
          <span className="font-semibold text-gray-700">
            {checklistDone} / {checklistTotal}
          </span>
        </p>

        <Progress progress={progress} status={status} />
      </div>

      {/* Footer */}
      <div className="px-4 mt-3">
        <div className="flex items-center justify-between">
          <div>
            <label className="text-xs text-gray-400">Start Date</label>
            <p className="text-[13px] font-medium text-gray-900">
              {createdAt ? moment(createdAt).format("Do MMM YYYY") : "—"}
            </p>
          </div>

          <div className="text-right">
            <label className="text-xs text-gray-400">Due Date</label>
            <p
              className={`text-[13px] font-medium ${
                isOverdue ? "text-red-500" : "text-gray-900"
              }`}
            >
              {dueDate ? moment(dueDate).format("Do MMM YYYY") : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <AvatarGroup avatars={assignedTo || []} />

          {attachmentCount > 0 && (
            <div className="flex items-center gap-1.5 bg-blue-50 px-2.5 py-1.5 rounded-lg">
              <FaFileLines className="text-primary text-sm" />
              <span className="text-xs text-gray-700">{attachmentCount}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TaskCard