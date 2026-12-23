import { useEffect, useState } from 'react'

interface CountdownTimerProps {
  targetDate: Date
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

const getTimeLeft = (target: Date): TimeLeft => {
  const diff = Math.max(0, target.getTime() - Date.now())
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

const pad = (value: number) => String(value).padStart(2, '0')

const CountdownTimer = ({ targetDate }: CountdownTimerProps) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    getTimeLeft(targetDate),
  )

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [targetDate])

  const units = [
    { label: 'Days', value: pad(timeLeft.days) },
    { label: 'Hrs', value: pad(timeLeft.hours) },
    { label: 'Min', value: pad(timeLeft.minutes) },
    { label: 'Sec', value: pad(timeLeft.seconds) },
  ]

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.75">
      {units.map((unit, index) => (
        <div key={unit.label} className="flex items-center gap-3 sm:gap-3.75">
          <div className="size-20 rounded-control bg-brand-white border border-secondary-soft flex flex-col items-center justify-center gap-0.5">
            <span className="display-2 text-grey-900 leading-none">
              {unit.value}
            </span>
            <span className="text-xlarge font-medium text-grey-600">
              {unit.label}
            </span>
          </div>
          {index < units.length - 1 && (
            <span className="text-xlarge font-medium text-grey-900">:</span>
          )}
        </div>
      ))}
    </div>
  )
}

export default CountdownTimer
