import React from "react";

const Backdrop = ({ onClick }) => (
  <div
    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
    onClick={onClick}
  />
);

const GroupDetailsModal = ({ open, onClose, group }) => {
  if (!open || !group) return null;

  const createdAt = group?.createdAt
    ? new Date(group.createdAt).toLocaleString()
    : "-";
  const adminName = group?.admin?.username || group?.admin?.name || "-";
  const members = Array.isArray(group?.members) ? group.members : [];

  return (
    <>
      <Backdrop onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border border-slate-200">
          <div className="px-5 py-4 border-b flex items-center justify-between">
            <div className="font-semibold">Group Details</div>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-700"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <div className="px-5 py-4 space-y-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500 ">
                Name
              </div>
              <div className="text-slate-800 font-medium">{group.name}</div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Description
              </div>
              <div className="text-slate-700 whitespace-pre-wrap">
                {group.description || "-"}
              </div>
            </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Created at
                </div>
                <div className="text-slate-700">{createdAt}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  Admin
                </div>
                <div className="text-slate-700">{adminName}</div>
              </div>

            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">
                Members ({members.length})
              </div>
              <div className="max-h-60 overflow-y-auto border rounded-lg">
                {members.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-slate-500">
                    No members
                  </div>
                ) : (
                  <ul className="divide-y">
                    {members.map((m) => (
                      <li
                        key={m._id}
                        className="px-4 py-2 flex items-center justify-between"
                      >
                        <div className="text-sm text-slate-800">
                          {m.username || m.name || m.email || m._id}
                        </div>
                        {group?.admin?._id === m._id && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                            Admin
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="px-5 py-4 border-t flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded bg-slate-800 text-white hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default GroupDetailsModal;
