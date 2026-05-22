import type { LucideIcon } from 'lucide-react';

export type TabItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

type TabNavProps = {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  accent?: 'admin' | 'customer';
};

const accentClass = {
  admin: 'border-emerald-700 text-emerald-800 bg-emerald-50/50',
  customer: 'border-blue-600 text-blue-700 bg-blue-50/50',
};

export function TabNav({ tabs, activeTab, onChange, accent = 'admin' }: TabNavProps) {
  const active = accentClass[accent];

  return (
    <nav className="flex gap-1 overflow-x-auto pb-px -mx-1 px-1 scrollbar-thin">
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
              isActive
                ? active
                : 'text-stone-600 hover:text-stone-900 hover:bg-white border border-transparent'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
