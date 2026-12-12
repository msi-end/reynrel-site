// Shared helpers for Admin → Customers.
import { fmtDay } from './api';

/** Renewal state of a licence (or a customer's next renewal). */
export function renewalState(r) {
  if (!r || r.daysLeft === null || r.daysLeft === undefined) return { tone: 'gray', label: 'No licence', key: 'none' };
  if (r.daysLeft < 0) return { tone: 'red', label: `Expired ${-r.daysLeft} day${r.daysLeft === -1 ? '' : 's'} ago`, key: 'expired' };
  if (r.daysLeft === 0) return { tone: 'red', label: 'Renews today', key: 'due' };
  if (r.daysLeft <= 30) return { tone: 'amber', label: `Due in ${r.daysLeft} day${r.daysLeft === 1 ? '' : 's'}`, key: 'due' };
  return { tone: 'green', label: 'Active', key: 'active' };
}

export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/** wa.me link with a 91 prefix for 10-digit Indian numbers. */
export function whatsappUrl(mobile, text) {
  let d = String(mobile || '').replace(/\D/g, '');
  if (d.length === 10) d = `91${d}`;
  if (!d) return '';
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function reminderText(customer, licence, company) {
  const from = company || 'our team';
  if (!licence) return `Hi ${customer.name}, this is ${from}. Just checking in — let us know if you need anything.`;
  const when = fmtDay(licence.endDate);
  return licence.daysLeft < 0
    ? `Hi ${customer.name}, this is ${from}. Your ${licence.productName} licence expired on ${when}. Reply here and we will help you renew it.`
    : `Hi ${customer.name}, this is ${from}. Your ${licence.productName} licence renews on ${when}. Reply here if you would like to renew or have any questions.`;
}
