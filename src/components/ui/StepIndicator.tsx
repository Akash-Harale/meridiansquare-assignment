import React from 'react';

export interface Step {
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number; // 0-indexed
}

/**
 * StepIndicator
 * Visual progress bar for multi-step flows (onboarding, KYC, etc.)
 */
export const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStep }) => {
  return (
    <div className="step-indicator">
      {steps.map((step, i) => {
        const isDone = i < currentStep;
        const isActive = i === currentStep;

        return (
          <React.Fragment key={step.label}>
            <div className="step-indicator__step">
              <div
                className={[
                  'step-indicator__circle',
                  isDone ? 'step-indicator__circle--done' : '',
                  isActive ? 'step-indicator__circle--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {isDone ? <i className="bi bi-check" style={{ fontSize: '0.875rem' }} /> : i + 1}
              </div>
              <span
                className={[
                  'step-indicator__label',
                  isActive ? 'step-indicator__label--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {step.label}
              </span>
            </div>

            {i < steps.length - 1 && (
              <div
                className={[
                  'step-indicator__connector',
                  isDone ? 'step-indicator__connector--done' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
