import React from "react";

const GroupsSidebar = ({
  groups,
  userId,
  selectedId,
  onSelect,
  onJoin,
  onLeave,
  onCreate,
  isMember,
  onLogout,
  onDelete,
}) => {
  const selectedGroup = groups?.find((g) => g._id === selectedId);
  const selectedIsMember = selectedGroup ? isMember(selectedGroup) : false;
  const selectedIsAdmin =
    selectedGroup && selectedGroup.admin && selectedGroup.admin._id === userId;

  return (
    <aside className="w-[340px] border-r bg-white h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* groups icon */}
          <svg
            className="w-5 h-5 text-slate-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm7 9v-1a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v1"
              strokeWidth="1.6"
            />
          </svg>
          <span className="font-semibold text-lg">Groups</span>
        </div>
        <button
          onClick={onCreate}
          className="w-8 h-8 rounded-full bg-blue-600 text-white text-xl leading-[30px] flex items-center justify-center"
          title="Create group"
        >
          +
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {groups?.map((g) => {
          const member = isMember(g);
          const selected = selectedId === g._id;
          const isAdmin = g.admin && g.admin._id === userId;
          return (
            <div
              key={g._id}
              className={`rounded-lg border p-4 hover:border-blue-300 cursor-pointer
                ${selected ? "bg-blue-50 border-blue-300" : "bg-slate-50"}`}
              onClick={() => onSelect(g)}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{g.name}</div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {g.description}
                  </div>
                </div>
                {member && (
                  <span className="text-[11px] bg-blue-200 text-blue-900 px-2 py-[2px] rounded">
                    Joined
                  </span>
                )}
              </div>

              <div className="mt-3 flex justify-end">
                {member ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onLeave(g._id);
                    }}
                    className="px-3 py-1 rounded bg-blue-600 text-white text-sm"
                  >
                    Leave
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onJoin(g._id);
                    }}
                    className="px-3 py-1 rounded bg-blue-600 text-white text-sm"
                  >
                    Join
                  </button>
                )}

                
              </div>
              {isAdmin && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(g._id);
                    }}
                    className="px-3 py-1 rounded bg-blue-600 text-white text-sm"
                  >
                    Delete
                  </button>
                )}
            </div>
          );
        })}
      </div>
      {/* ✅ Footer (Logout) */}
      <div className="border-t p-3">
        <button
          onClick={onLogout}
          className="w-full py-2 text-blue-900 rounded-lg border border-blue-300 hover:bg-blue-100 transition"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default GroupsSidebar;
