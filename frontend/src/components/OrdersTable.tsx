import { asText, getOrderFields, statusLabel } from '../orders'
import type { Order } from '../types'

export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <table className="orders-table">
      <thead><tr><th>מס׳ הזמנה</th><th>ספק</th><th>תאריך הזמנה</th><th>סטטוס</th><th>סכום</th></tr></thead>
      <tbody>
        {orders.map((order, index) => {
          const { orderId, supplier, date, orderStatus, amount } = getOrderFields(order)
          return (
            <tr key={String(orderId ?? index)}>
              <td><span className="order-number">{asText(orderId)}</span></td>
              <td><span className="supplier-cell">{asText(supplier)}</span></td>
              <td>{date ? new Date(String(date)).toLocaleDateString('he-IL') : '—'}</td>
              <td><span className={`status-badge ${String(orderStatus ?? '').toLowerCase()}`}>{statusLabel(orderStatus)}</span></td>
              <td className="amount-cell">{amount === undefined ? '—' : `${asText(amount)} ₪`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
