import { Copy, Delete, GripHorizontal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface QuickCalculatorProps {
  isOpen: boolean
  onClose: () => void
}

type Op = '+' | '-' | '*' | '/' | null

function compute(a: number, b: number, op: Op): number {
  switch (op) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '*':
      return a * b
    case '/':
      return b === 0 ? 0 : a / b
    default:
      return b
  }
}

function formatNum(value: number): string {
  if (!Number.isFinite(value)) return '0'
  const rounded = Math.round(value * 1_000_000) / 1_000_000
  return String(rounded)
}

const QuickCalculator = ({ isOpen, onClose }: QuickCalculatorProps) => {
  const [pos, setPos] = useState({ x: 24, y: 76 })
  const dragRef = useRef<{
    startX: number
    startY: number
    origX: number
    origY: number
  } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const [display, setDisplay] = useState('0')
  const [stored, setStored] = useState<number | null>(null)
  const [operator, setOperator] = useState<Op>(null)
  const [waitingNext, setWaitingNext] = useState(false)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const flashTimerRef = useRef<number | null>(null)

  const flashKey = (key: string) => {
    setActiveKey(key)
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current)
    flashTimerRef.current = window.setTimeout(() => setActiveKey(null), 140)
  }

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }

      if (
        document.activeElement instanceof HTMLButtonElement &&
        cardRef.current?.contains(document.activeElement)
      ) {
        document.activeElement.blur()
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault()
        flashKey(e.key)
        if (waitingNext) {
          setDisplay(e.key)
          setWaitingNext(false)
        } else {
          setDisplay((prev) => (prev === '0' ? e.key : prev + e.key))
        }
      } else if (e.key === '.') {
        e.preventDefault()
        flashKey('.')
        if (waitingNext) {
          setDisplay('0.')
          setWaitingNext(false)
        } else {
          setDisplay((prev) => (prev.includes('.') ? prev : `${prev}.`))
        }
      } else if (
        e.key === '+' ||
        e.key === '-' ||
        e.key === '*' ||
        e.key === '/'
      ) {
        e.preventDefault()
        flashKey(e.key)
        const current = Number(display) || 0
        if (stored === null) {
          setStored(current)
        } else if (operator && !waitingNext) {
          const result = compute(stored, current, operator)
          setStored(result)
          setDisplay(formatNum(result))
        }
        setOperator(e.key)
        setWaitingNext(true)
      } else if (e.key === 'Enter' || e.key === '=') {
        if (operator === null || stored === null) return
        e.preventDefault()
        flashKey('=')
        const current = Number(display) || 0
        const result = compute(stored, current, operator)
        setDisplay(formatNum(result))
        setStored(null)
        setOperator(null)
        setWaitingNext(true)
      } else if (e.key === '%') {
        e.preventDefault()
        flashKey('%')
        setDisplay(formatNum((Number(display) || 0) / 100))
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        flashKey('Backspace')
        if (!waitingNext) {
          setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'))
        }
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault()
        flashKey('C')
        setDisplay('0')
        setStored(null)
        setOperator(null)
        setWaitingNext(false)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, display, stored, operator, waitingNext, onClose])

  if (!isOpen) return null

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return
    const width = cardRef.current?.offsetWidth ?? 264
    const height = cardRef.current?.offsetHeight ?? 360
    const nextX = dragRef.current.origX + (e.clientX - dragRef.current.startX)
    const nextY = dragRef.current.origY + (e.clientY - dragRef.current.startY)
    setPos({
      x: Math.min(Math.max(8, nextX), window.innerWidth - width - 8),
      y: Math.min(Math.max(8, nextY), window.innerHeight - height - 8),
    })
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const inputDigit = (digit: string) => {
    if (waitingNext) {
      setDisplay(digit === '.' ? '0.' : digit)
      setWaitingNext(false)
      return
    }
    if (digit === '.' && display.includes('.')) return
    setDisplay(display === '0' && digit !== '.' ? digit : display + digit)
  }

  const chooseOperator = (nextOp: Exclude<Op, null>) => {
    const current = Number(display) || 0
    if (stored === null) {
      setStored(current)
    } else if (operator && !waitingNext) {
      const result = compute(stored, current, operator)
      setStored(result)
      setDisplay(formatNum(result))
    }
    setOperator(nextOp)
    setWaitingNext(true)
  }

  const handleEquals = () => {
    if (operator === null || stored === null) return
    const current = Number(display) || 0
    const result = compute(stored, current, operator)
    setDisplay(formatNum(result))
    setStored(null)
    setOperator(null)
    setWaitingNext(true)
  }

  const handlePercent = () => {
    const current = Number(display) || 0
    setDisplay(formatNum(current / 100))
  }

  const handleBackspace = () => {
    if (waitingNext) return
    setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'))
  }

  const handleClear = () => {
    setDisplay('0')
    setStored(null)
    setOperator(null)
    setWaitingNext(false)
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(display).catch(() => {})
    toast.success(`Copied ${display}`)
  }

  const opSymbol =
    operator === '*'
      ? '×'
      : operator === '/'
        ? '÷'
        : operator === '-'
          ? '−'
          : operator ?? ''

  const keyCls = (key: string, base: string) =>
    cn(
      base,
      'transition-all duration-100 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
      activeKey === key && 'scale-95 ring-2 ring-brand-primary/50 brightness-95',
    )

  return (
    <div
      ref={cardRef}
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-50 w-66 rounded-card border border-secondary-soft bg-brand-white shadow-xl overflow-hidden select-none"
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex items-center justify-between gap-2 px-3 py-2 bg-brand-secondary text-brand-white cursor-grab active:cursor-grabbing touch-none"
      >
        <div className="flex items-center gap-1.5 text-small font-semibold">
          <GripHorizontal className="size-4 text-brand-white/70" />
          Calculator
        </div>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          aria-label="Close calculator"
          className="size-6 rounded-control hover:bg-brand-white/15 flex items-center justify-center cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="p-3 flex flex-col gap-2.5">
        <div className="rounded-control bg-light-400 border border-secondary-soft px-3 py-2 text-right">
          <p className="text-xsmall text-grey-500 h-4 tabular-nums">
            {stored !== null ? `${formatNum(stored)} ${opSymbol}` : ''}
          </p>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleCopy}
              title="Copy result"
              className="text-grey-400 hover:text-brand-primary cursor-pointer"
            >
              <Copy className="size-3.5" />
            </button>
            <p className="heading-4 text-grey-900 tabular-nums truncate">
              {display}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => {
              flashKey('C')
              handleClear()
            }}
            className={keyCls(
              'C',
              'h-10 rounded-control bg-danger-soft text-danger text-medium font-semibold cursor-pointer hover:opacity-85',
            )}
          >
            C
          </button>
          <button
            type="button"
            onClick={() => {
              flashKey('Backspace')
              handleBackspace()
            }}
            aria-label="Backspace"
            className={keyCls(
              'Backspace',
              'h-10 rounded-control bg-light-400 text-grey-700 flex items-center justify-center cursor-pointer hover:bg-light-600',
            )}
          >
            <Delete className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              flashKey('%')
              handlePercent()
            }}
            className={keyCls(
              '%',
              'h-10 rounded-control bg-light-400 text-grey-800 text-medium font-semibold cursor-pointer hover:bg-light-600',
            )}
          >
            %
          </button>
          <button
            type="button"
            onClick={() => {
              flashKey('/')
              chooseOperator('/')
            }}
            className={keyCls(
              '/',
              'h-10 rounded-control bg-primary-100 text-brand-primary text-large font-bold cursor-pointer hover:opacity-85',
            )}
          >
            ÷
          </button>

          {['7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                flashKey(d)
                inputDigit(d)
              }}
              className={keyCls(
                d,
                'h-10 rounded-control border border-secondary-soft bg-brand-white text-grey-900 text-medium font-semibold cursor-pointer hover:bg-light-400',
              )}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              flashKey('*')
              chooseOperator('*')
            }}
            className={keyCls(
              '*',
              'h-10 rounded-control bg-primary-100 text-brand-primary text-large font-bold cursor-pointer hover:opacity-85',
            )}
          >
            ×
          </button>

          {['4', '5', '6'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                flashKey(d)
                inputDigit(d)
              }}
              className={keyCls(
                d,
                'h-10 rounded-control border border-secondary-soft bg-brand-white text-grey-900 text-medium font-semibold cursor-pointer hover:bg-light-400',
              )}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              flashKey('-')
              chooseOperator('-')
            }}
            className={keyCls(
              '-',
              'h-10 rounded-control bg-primary-100 text-brand-primary text-large font-bold cursor-pointer hover:opacity-85',
            )}
          >
            −
          </button>

          {['1', '2', '3'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                flashKey(d)
                inputDigit(d)
              }}
              className={keyCls(
                d,
                'h-10 rounded-control border border-secondary-soft bg-brand-white text-grey-900 text-medium font-semibold cursor-pointer hover:bg-light-400',
              )}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              flashKey('+')
              chooseOperator('+')
            }}
            className={keyCls(
              '+',
              'h-10 rounded-control bg-primary-100 text-brand-primary text-large font-bold cursor-pointer hover:opacity-85',
            )}
          >
            +
          </button>

          <button
            type="button"
            onClick={() => {
              flashKey('0')
              inputDigit('0')
            }}
            className={keyCls(
              '0',
              'col-span-2 h-10 rounded-control border border-secondary-soft bg-brand-white text-grey-900 text-medium font-semibold cursor-pointer hover:bg-light-400',
            )}
          >
            0
          </button>
          <button
            type="button"
            onClick={() => {
              flashKey('.')
              inputDigit('.')
            }}
            className={keyCls(
              '.',
              'h-10 rounded-control border border-secondary-soft bg-brand-white text-grey-900 text-large font-bold cursor-pointer hover:bg-light-400',
            )}
          >
            .
          </button>
          <button
            type="button"
            onClick={() => {
              flashKey('=')
              handleEquals()
            }}
            className={keyCls(
              '=',
              'h-10 rounded-control bg-brand-primary text-brand-white text-large font-bold cursor-pointer hover:opacity-90',
            )}
          >
            =
          </button>
        </div>
      </div>
    </div>
  )
}

export default QuickCalculator
