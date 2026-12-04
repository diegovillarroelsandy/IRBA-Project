interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
}

export default function PageHeader({ eyebrow, title, description }: Props) {
  return (
    <div className="border-b border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 text-4xl font-black tracking-tight text-gray-950 sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-600">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
