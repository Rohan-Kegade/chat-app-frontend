export default function DropdownMenu({
  open,
  items,
  onClose,
  position = "right",
}) {
  if (!open) return null;

  return (
    <div
      className={`absolute mt-2 w-36 bg-[#22303C] border border-[#2f3e4b] 
      rounded shadow-md z-50 
      ${position === "right" ? "right-0" : "left-0"}`}
    >
      {items.map((item, idx) => (
        <button
          key={idx}
          onClick={() => {
            item.action();
            onClose();
          }}
          className="block w-full text-left px-3 py-2 text-sm hover:bg-[#2f3e4b] whitespace-nowrap"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
