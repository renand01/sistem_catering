import { Check, Circle, X } from 'lucide-react';
import {
  CUSTOMER_TIMELINE_STEPS,
  getTimelineStepState,
} from '../../../lib/orderWorkflow';

type OrderStatusTimelineProps = {
  status: string;
  compact?: boolean;
};

export function OrderStatusTimeline({ status, compact }: OrderStatusTimelineProps) {
  return (
    <div className={compact ? 'mt-3' : 'mt-4'}>
      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
        Alur BPMN — Status Pemesanan
      </p>
      <ol className="space-y-0">
        {CUSTOMER_TIMELINE_STEPS.map((step, index) => {
          const state = getTimelineStepState(index, status);
          const isLast = index === CUSTOMER_TIMELINE_STEPS.length - 1;

          return (
            <li key={step.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    state === 'done'
                      ? 'bg-emerald-600 text-white'
                      : state === 'current'
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : state === 'cancelled'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-stone-100 text-stone-400'
                  }`}
                >
                  {state === 'done' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : state === 'cancelled' ? (
                    <X className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-2 h-2 fill-current" />
                  )}
                </div>
                {!isLast && (
                  <div
                    className={`w-0.5 flex-1 min-h-[20px] ${
                      state === 'done' ? 'bg-emerald-300' : 'bg-stone-200'
                    }`}
                  />
                )}
              </div>
              <div className={`pb-4 ${isLast ? 'pb-0' : ''}`}>
                <p
                  className={`text-sm font-medium ${
                    state === 'current'
                      ? 'text-blue-800'
                      : state === 'cancelled'
                        ? 'text-red-700 line-through'
                        : state === 'done'
                          ? 'text-stone-800'
                          : 'text-stone-400'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[10px] text-stone-400 mt-0.5">{step.bpmnLane}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
