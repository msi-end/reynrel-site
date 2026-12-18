import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiError, fmtDay } from '../../api';
import { Btn, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Table, Td, cx, inputCls, useToast } from '../../ui';
import { PAYOUT_TONE, StatusPill, inr, usePartnerMeta } from './shared';

export function PayoutTo({ to }) {
  if (!to) return <span className="text-slate-400">Not given</span>;
  if (to.method === 'bank') return <span>{to.accountName} · A/c {to.accountNumber} · {to.ifsc}</span>;
  return <span>UPI: <b>{to.upiId || '—'}</b></span>;
}

/** Mark a withdrawal request as paid (with the UTR) or reject it. */
export function PayoutModal({ payout, onClose, onSaved }) {
  const { toast } = useToast();
  const [v, setV] = useState({ status: payout.status === 'requested' ? 'paid' : payout.status, reference: payout.reference || '', note: payout.publicNote || '' });
  const [errors, setErrors] = useState({});
  const save = async () => {
    try { const r = await api.put(`/admin/partners/payouts/${payout.id}`, v); toast('Saved'); onSaved(r.data); } catch (e) { setErrors(apiError(e).fields); }
  };
  return (
    <Modal open onClose={onClose} title={`${inr(payout.amount)} to ${payout.partnerName || 'partner'}`}
      footer={<><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={save}>Save</Btn></>}>
      <div className="rounded-lg bg-slate-50 p-4 text-sm"><p className="text-xs text-slate-500">Pay to</p><p className="mt-1"><PayoutTo to={payout.payoutTo} /></p>{payout.payoutTo?.pan && <p className="mt-1 text-xs text-slate-500">PAN {payout.payoutTo.pan}</p>}</div>
      <div className="mt-4 grid gap-3">
        <Field label="Status">
          <div className="grid grid-cols-3 gap-1.5">
            {[['requested', 'Waiting'], ['paid', 'Paid'], ['rejected', 'Rejected']].map(([k, l]) => (
              <button key={k} type="button" onClick={() => setV((x) => ({ ...x, status: k }))} className={cx('rounded-lg border px-2 py-2 text-sm font-medium', v.status === k ? 'border-rv-blue bg-blue-50 text-rv-blue' : 'border-slate-200 text-slate-600')}>{l}</button>
            ))}
          </div>
        </Field>
        {v.status === 'paid' && <Field label="UPI / bank reference (UTR)" required error={errors.reference}><input className={inputCls} value={v.reference} onChange={(e) => setV((x) => ({ ...x, reference: e.target.value }))} /></Field>}
        <Field label="Note for the partner" help={v.status === 'rejected' ? 'Say why, e.g. the UPI ID did not work. The amount goes back to their balance.' : 'Optional.'}>
          <input className={inputCls} value={v.note} onChange={(e) => setV((x) => ({ ...x, note: e.target.value }))} />
        </Field>
      </div>
    </Modal>
  );
}

export default function PartnerPayouts() {
  const meta = usePartnerMeta();
  const [status, setStatus] = useState('requested');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(null);
  const load = () => api.get('/admin/partners/payouts', { params: { status } }).then((r) => setItems(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { setItems(null); load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = (items || []).reduce((a, x) => a + x.amount, 0);
  return (
    <>
      <PageHeader title="Payouts" text={`Withdrawal requests from partners. Partners can ask once their balance reaches ${inr(meta?.minWithdrawal || 5000)}. Pay by UPI or bank transfer, then mark it paid with the reference.`} />
      <ErrorBox>{error}</ErrorBox>
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {[['requested', 'Waiting to be paid'], ['paid', 'Paid'], ['rejected', 'Rejected'], ['', 'All']].map(([k, l]) => <button key={k} type="button" onClick={() => setStatus(k)} className={cx('rounded-full px-3.5 py-1.5 text-sm', status === k ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{l}</button>)}
        {items?.length > 0 && <span className="ml-auto text-sm text-slate-500">Total: <b className="text-slate-900">{inr(total)}</b></span>}
      </div>
      <Card>
        {!items ? <Loading /> : !items.length ? <Empty title={status === 'requested' ? 'No payouts waiting' : 'Nothing here'} text="Requests appear here when a partner withdraws." /> : (
          <Table head={['Partner', 'Amount', 'Pay to', 'Status', 'Requested', '']}>
            {items.map((x) => (
              <tr key={x.id} className="hover:bg-slate-50">
                <Td><Link to={`/admin/partners/${x.partnerId}`} className="font-medium text-slate-900 hover:text-rv-blue">{x.partnerName}</Link><span className="block text-xs text-slate-500">{x.partnerPhone}</span></Td>
                <Td className="whitespace-nowrap text-base font-semibold">{inr(x.amount)}</Td>
                <Td className="text-xs text-slate-600"><PayoutTo to={x.payoutTo} /></Td>
                <Td><StatusPill list={meta?.payoutStatuses} value={x.status} tones={PAYOUT_TONE} />{x.reference && <span className="block text-xs text-slate-500">Ref {x.reference}</span>}</Td>
                <Td className="whitespace-nowrap text-slate-500">{fmtDay(x.requestedAt)}</Td>
                <Td className="text-right"><Btn size="sm" variant={x.status === 'requested' ? 'primary' : 'secondary'} onClick={() => setEdit(x)}>{x.status === 'requested' ? 'Mark paid' : 'Edit'}</Btn></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {edit && <PayoutModal payout={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
    </>
  );
}
