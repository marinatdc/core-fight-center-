export default function Input({
  id,
  name,
  type = "text",
  label,
  value,
  onChange,
  placeholder,
  required = false,
  icon,
  rightElement,
}) {
  return (
    <div className="space-y-3">
      {label && (
        <label
          htmlFor={id}
          className="flex flex-col text-[11px] text-on-surface-variant uppercase tracking-wider"
        >
          {label}
        </label>
      )}

      <div className="relative group">
        {icon && (
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary-fixed transition-colors">
            {icon}
          </span>
        )}

        <input
          id={id}
          name={name}
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-surface-container-lowest text-on-surface py-3 rounded-lg outline-none transition-all placeholder:text-on-surface-variant/40
            ${icon ? "pl-10" : "pl-3"}
            ${rightElement ? "pr-10" : "pr-3"}`}
        />

        {rightElement && (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}