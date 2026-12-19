import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { StepTitle } from '../../components/StepTitle'
import { resolveSlot } from '../../domain/delivery'
import { createOrder } from '../../domain/order'
import { canPayCash } from '../../domain/pricing'
import { requestPayment } from '../../services/paymentGateway'
import { useBag } from '../../store/useBag'
import { useBagSummary } from '../../store/useBagSummary'
import { useCheckout } from '../../store/useCheckout'
import { AddressSection } from './AddressSection'
import { OrderSummary } from './OrderSummary'
import { PaymentFailed } from './PaymentFailed'
import { PaymentSection } from './PaymentSection'
import { Processing } from './Processing'
import { SlotSection } from './SlotSection'
import { describePayment, emptyDraft, findProblem, toRequest } from './paymentDraft'
import styles from './Checkout.module.css'

const PAYMENT_FORM = 'payment-form'

export function Checkout() {
  const { lines, totals, coupon } = useBagSummary()
  const { addresses, addressId, slot: savedSlot, lastMethod, placeOrder } = useCheckout()
  const clearBag = useBag((state) => state.clear)
  const navigate = useNavigate()

  const [draft, setDraft] = useState(() =>
    emptyDraft(lastMethod && (lastMethod !== 'cod' || canPayCash(totals.payable)) ? lastMethod : 'upi'),
  )
  const [isProcessing, setIsProcessing] = useState(false)
  const [failure, setFailure] = useState('')
  // Checked once on arrival. The bag is also emptied by paying, and that must not send anyone back.
  const [arrivedEmpty] = useState(lines.length === 0)

  // A ref changes immediately, so a second tap is blocked even before React re-renders.
  const isPaying = useRef(false)
  useEffect(
    () => () => {
      isPaying.current = false
    },
    [],
  )

  if (arrivedEmpty) return <Navigate to="/bag" replace />

  const slot = resolveSlot(savedSlot)
  const address = addresses.find((candidate) => candidate.id === addressId) ?? addresses[0]
  const problem = lines.length === 0 ? 'Your bag is empty.' : findProblem(draft, totals.payable)

  async function pay() {
    if (isPaying.current || problem) return
    isPaying.current = true
    setFailure('')
    setIsProcessing(true)

    const result = await requestPayment(toRequest(draft, totals.payable))

    if (!isPaying.current) return // The shopper left the page, so the attempt is dropped.
    isPaying.current = false

    if (!result.ok) {
      setIsProcessing(false)
      setFailure(result.message)
      return
    }
    placeOrder(
      createOrder({
        lines,
        totals,
        couponCode: totals.couponDiscount > 0 ? (coupon?.code ?? null) : null,
        paidWith: describePayment(draft),
        isCashOnDelivery: draft.method === 'cod',
        address,
        slot,
      }),
      draft.method,
    )
    clearBag()
    void navigate('/success', { replace: true })
  }

  return (
    <div className={styles.page}>
      <title>Checkout | PentaLamp</title>
      <div inert={isProcessing}>
        <StepTitle step={4} title="Checkout" />
        <div className={styles.columns}>
          <div className={styles.sections}>
            {failure && (
              <PaymentFailed
                message={failure}
                canRetry={problem === ''}
                onRetry={() => void pay()}
                onChangeMethod={() => {
                  setFailure('')
                  document.querySelector<HTMLInputElement>('input[name="method"]:checked')?.focus()
                }}
              />
            )}
            <AddressSection selected={address} />
            <SlotSection selected={slot} />
            <form
              id={PAYMENT_FORM}
              noValidate
              onSubmit={(event: SyntheticEvent) => {
                event.preventDefault()
                void pay()
              }}
            >
              <PaymentSection draft={draft} payable={totals.payable} onChange={(changes) => setDraft({ ...draft, ...changes })} />
            </form>
          </div>
          <OrderSummary
            lines={lines}
            totals={totals}
            couponCode={coupon?.code}
            formId={PAYMENT_FORM}
            problem={problem}
            isCash={draft.method === 'cod'}
          />
        </div>
      </div>
      {isProcessing && <Processing draft={draft} payable={totals.payable} />}
    </div>
  )
}
