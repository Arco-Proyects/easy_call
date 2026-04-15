export default function NumericKeypad({ value, onChange, maxLength = 8 }) {
  const append = (ch) => { if (value.length < maxLength) onChange(value + ch); };
  const backspace = () => onChange(value.slice(0, -1));

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', ''];

  return (
    <div className="w-full max-w-xs mx-auto space-y-4">
      {/* Display */}
      <div className="bg-gray-100 rounded-2xl px-6 py-4 text-center min-h-[80px] flex items-center justify-center">
        <span className="text-kiosk-xl font-bold text-gray-900 tracking-widest">
          {value || <span className="text-gray-300">_ _ _ _ _ _ _ _</span>}
        </span>
      </div>

      {/* Keys */}
      <div className="grid grid-cols-3 gap-3">
        {keys.map((key, i) => {
          if (key === '') return <div key={i} />;
          const isBack = key === '←';
          return (
            <button
              key={i}
              onClick={() => (isBack ? backspace() : append(key))}
              className={`
                min-h-[80px] rounded-2xl text-kiosk-xl font-bold
                transition-all duration-100 active:scale-95 select-none
                ${isBack
                  ? 'bg-red-100 text-red-600 active:bg-red-200'
                  : 'bg-white border-2 border-gray-200 text-gray-900 active:bg-blue-50 active:border-blue-400 shadow-sm'
                }
              `}
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
}
