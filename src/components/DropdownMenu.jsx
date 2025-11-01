export default function DropdownMenu({ open, items, onClose }) {
  if (!open) return null;

  return (
    <div className="absolute right-0 mt-2 w-36 bg-[#22303C] border border-[#2f3e4b] rounded shadow-md z-50">
      {items.map((item, idx) => (
        <button
          key={idx}
          onClick={() => {
            item.action();
            onClose();
          }}
          className="block w-full text-left px-3 py-2 text-sm hover:bg-[#2f3e4b]"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
