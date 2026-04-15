export default function ProgressBar({ step, total }) {
  return (
    <div className="flex items-center gap-3 px-8 py-4">
      <div className="flex gap-2 flex-1">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-all duration-300 ${
              i < step ? 'bg-blue-500' : i === step ? 'bg-blue-300' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
      <span className="text-kiosk-sm text-gray-500 font-medium whitespace-nowrap">
        Paso {step + 1} de {total}
      </span>
    </div>
  );
}
