import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Step1AccountType from './Step1AccountType'
import Step2SignUp from './Step2SignUp'
import Step3OtpVerify from './Step3OtpVerify'
import Step4DocumentUpload from './Step4DocumentUpload'
import Step5AiReview from './Step5AiReview'
import Step6ComplianceDeclaration from './Step6ComplianceDeclaration'
import Step7ReviewSubmit from './Step7ReviewSubmit'

export interface WizardData {
  accountType: 'individual' | 'business'
  countryOfResidence: string
  nativeCurrency: 'GBP' | 'EUR' | 'USD'
  firstName: string
  lastName: string
  email: string
  password: string
  phoneNumber: string
  dateOfBirth: string
  identityId: string
  accountId: string
  documentId: string
  selfieDocumentId: string
  parsedData: Record<string, string>
  isPep: boolean
  incomeSource: string
}

const STEP_LABELS = [
  'Account Type',
  'Sign Up',
  'Verify',
  'Documents',
  'AI Review',
  'Compliance',
  'Submit',
]

export default function OnboardingWizard() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<Partial<WizardData>>({})
  const navigate = useNavigate()

  const updateData = (partial: Partial<WizardData>) => {
    setData((prev) => ({ ...prev, ...partial }))
  }

  const next = () => setStep((s) => Math.min(s + 1, 7))
  const prev = () => setStep((s) => Math.max(s - 1, 1))

  const onComplete = () => {
    navigate('/kyc-status')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B4FD8] to-[#1a3a8f] flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Progress stepper */}
        <div className="flex items-center justify-between mb-8">
          {STEP_LABELS.map((label, i) => {
            const stepNum = i + 1
            const isActive = stepNum === step
            const isDone = stepNum < step
            return (
              <div key={label} className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                    ${isDone ? 'bg-[#00C48C] text-white' : isActive ? 'bg-white text-[#0B4FD8]' : 'bg-white/20 text-white/60'}`}
                >
                  {isDone ? '✓' : stepNum}
                </div>
                <span className={`text-xs hidden sm:block ${isActive ? 'text-white' : 'text-white/50'}`}>
                  {label}
                </span>
              </div>
            )
          })}
        </div>

        {/* Step card */}
        <div className="bg-white rounded-card p-8 shadow-2xl">
          {step === 1 && <Step1AccountType data={data} onUpdate={updateData} onNext={next} />}
          {step === 2 && <Step2SignUp data={data} onUpdate={updateData} onNext={next} onBack={prev} />}
          {step === 3 && <Step3OtpVerify data={data} onUpdate={updateData} onNext={next} onBack={prev} />}
          {step === 4 && <Step4DocumentUpload data={data} onUpdate={updateData} onNext={next} onBack={prev} />}
          {step === 5 && <Step5AiReview data={data} onUpdate={updateData} onNext={next} onBack={prev} />}
          {step === 6 && <Step6ComplianceDeclaration data={data} onUpdate={updateData} onNext={next} onBack={prev} />}
          {step === 7 && <Step7ReviewSubmit data={data} onComplete={onComplete} onBack={prev} />}
        </div>
      </div>
    </div>
  )
}
