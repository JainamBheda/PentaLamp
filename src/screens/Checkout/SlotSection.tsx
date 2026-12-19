import { ChoiceCard } from '../../components/ChoiceCard'
import { deliveryDays, formatDay, WINDOWS } from '../../domain/delivery'
import type { DeliverySlot } from '../../domain/types'
import { useCheckout } from '../../store/useCheckout'
import styles from './SlotSection.module.css'

export function SlotSection({ selected }: { selected: DeliverySlot }) {
  const chooseSlot = useCheckout((state) => state.chooseSlot)

  return (
    <section aria-labelledby="slot-heading">
      <h2 id="slot-heading">When should we come?</h2>
      <fieldset className={styles.days}>
        <legend className="visually-hidden">Delivery day</legend>
        {deliveryDays().map((date) => (
          <ChoiceCard key={date} name="day" checked={selected.date === date} onChoose={() => chooseSlot({ ...selected, date })}>
            {formatDay(date)}
          </ChoiceCard>
        ))}
      </fieldset>
      <fieldset className={styles.windows}>
        <legend className="visually-hidden">Delivery time</legend>
        {WINDOWS.map((window) => (
          <ChoiceCard key={window} name="window" checked={selected.window === window} onChoose={() => chooseSlot({ ...selected, window })}>
            {window}
          </ChoiceCard>
        ))}
      </fieldset>
    </section>
  )
}
