import React, { useState } from "react";

const CreateGroupModal = ({ open, onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !desc.trim()) return;
    await onCreate({ name: name.trim(), description: desc.trim() });
    setName("");
    setDesc("");
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div
        className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                      bg-white rounded-xl shadow-xl w-full max-w-md"
      >
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h3 className="font-semibold">Create Group</h3>
          <button onClick={onClose} className="text-slate-500">
            ✕
          </button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm mb-1">Name</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Team Alpha"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Description</label>
            <textarea
              className="w-full border rounded px-3 py-2"
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="What is this group about?"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 border rounded"
            >
              Cancel
            </button>
            <button className="px-4 py-2 rounded bg-blue-600 text-white">
              Create
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default CreateGroupModal;
