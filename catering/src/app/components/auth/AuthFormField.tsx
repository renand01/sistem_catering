import type { LucideIcon } from 'lucide-react';

type Accent = 'admin' | 'customer';

interface AuthFormFieldProps {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: LucideIcon;
  required?: boolean;
  minLength?: number;
  rightSlot?: React.ReactNode;
  accent?: Accent;
}

const focusRing = {
  admin: 'focus:border-emerald-500 focus:ring-emerald-500/20',
  customer: 'focus:border-blue-500 focus:ring-blue-500/20',
};

export function AuthFormField({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon: Icon,
  required,
  minLength,
  rightSlot,
  accent = 'admin',
}: AuthFormFieldProps) {
  const padding = Icon
    ? rightSlot
      ? 'pl-10 pr-10'
      : 'pl-10 pr-3'
    : rightSlot
      ? 'pl-3 pr-10'
      : 'px-3';

  return (
    <div>
      <label className="block text-sm font-medium text-stone-700 mb-1.5">{label}</label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          className={`w-full py-2.5 text-sm text-stone-900 placeholder:text-stone-400 bg-white border border-stone-200 rounded-lg focus:ring-2 focus:outline-none transition-shadow ${padding} ${focusRing[accent]}`}
        />
        {rightSlot && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</div>
        )}
      </div>
    </div>
  );
}
