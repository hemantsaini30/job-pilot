import type { ReactNode } from "react";

type Props = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export function FormSection({ title, action, children }: Props) {
  return (
    <section className="py-8 sm:py-12">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-base font-semibold text-text-primary">{title}</h3>
        {action}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
