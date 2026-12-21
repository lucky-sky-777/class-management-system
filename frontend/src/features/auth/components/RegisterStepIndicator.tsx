import React from "react";

interface RegisterStepIndicatorProps {
  step: 1 | 2 | 3;
}

export const RegisterStepIndicator: React.FC<RegisterStepIndicatorProps> = ({
  step,
}) => {
  return (
    <div className="w-full max-w-[460px] mb-6 sm:mb-8">
      <div className="flex items-center justify-between relative px-6 sm:px-8">
        {/* Connecting Line 1 -> 2 */}
        <div
          className={`absolute top-4 left-[20%] right-[50%] h-[2px] -translate-y-1/2 transition-colors duration-300 ${
            step >= 2 ? "bg-[#00a8e8]" : "bg-gray-300 dark:bg-slate-600"
          }`}
        />
        {/* Connecting Line 2 -> 3 */}
        <div
          className={`absolute top-4 left-[50%] right-[20%] h-[2px] -translate-y-1/2 transition-colors duration-300 ${
            step >= 3 ? "bg-[#00a8e8]" : "bg-gray-300 dark:bg-slate-600"
          }`}
        />

        {([1, 2, 3] as const).map((stepNumber) => (
          <div
            key={stepNumber}
            className="flex flex-col items-center relative z-10"
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-[transform,background-color,border-color,color,opacity,box-shadow] duration-300 bg-white dark:bg-slate-800 ${
                step >= stepNumber
                  ? "border-2 border-[#00a8e8] text-[#00a8e8]"
                  : "border-2 border-gray-300 dark:border-slate-600 text-gray-400"
              }`}
            >
              {stepNumber}
            </div>
            <span
              className={`text-xs mt-1.5 font-medium ${
                step >= stepNumber ? "text-[#00a8e8]" : "text-gray-400"
              }`}
            >
              Bước {stepNumber}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
