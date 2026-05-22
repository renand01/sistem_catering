import type { LucideIcon } from 'lucide-react';

type PortalVariant = 'admin' | 'customer';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  variant: PortalVariant;
  icon: LucideIcon;
  children: React.ReactNode;
  footer?: React.ReactNode;
  demoBox?: React.ReactNode;
}

const variants = {
  admin: {
    badge: 'Admin',
    iconBg: 'bg-emerald-700',
    ring: 'focus:ring-emerald-500/30',
    label: 'Portal Administrator',
  },
  customer: {
    badge: 'Pelanggan',
    iconBg: 'bg-blue-600',
    ring: 'focus:ring-blue-500/30',
    label: 'Portal Pelanggan',
  },
};

export function AuthLayout({
  title,
  subtitle,
  variant,
  icon: Icon,
  children,
  footer,
  demoBox,
}: AuthLayoutProps) {
  const v = variants[variant];

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px]">
        <div className="text-center mb-8">
          <div
            className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-4 shadow-sm ${v.iconBg}`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
            {v.label}
          </p>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">CaterCase</h1>
          <p className="text-sm text-stone-600 mt-2 max-w-xs mx-auto">{subtitle}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-stone-200/80 overflow-hidden">
          <div className="px-6 pt-6 pb-2 border-b border-stone-100">
            <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
          </div>
          <div className="px-6 py-5">
            {children}
            {demoBox}
          </div>
          {footer ? (
            <div className="px-6 py-4 bg-stone-50 border-t border-stone-100">{footer}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
