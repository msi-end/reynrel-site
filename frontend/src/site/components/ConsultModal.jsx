import React, { createContext, useCallback, useContext, useState } from 'react';
import LeadForm from './LeadForm';
import Dialog from './Dialog';
import { track } from '../analytics';

const ConsultContext = createContext(null);

// open({ type, productId, productName, interest, source, title, text })
// Without a provider (e.g. the shared header on custom HTML pages) it goes to the consultation page.
export function useConsult() {
  return useContext(ConsultContext) || {
    open: (o = {}) => { window.location.href = `/book-a-consultation${o.interest ? `?interest=${encodeURIComponent(o.interest)}` : ''}`; }
  };
}

export function ConsultProvider({ children }) {
  const [state, setState] = useState(null);
  const open = useCallback((o = {}) => {
    setState({ ...o, key: Date.now() });
    track(o.productId ? 'demo_open' : 'consultation_open', { product: o.productName || '', source: o.source || '' });
  }, []);
  const close = useCallback(() => setState(null), []);
  return (
    <ConsultContext.Provider value={{ open }}>
      {children}
      {state && <ConsultDialog key={state.key} {...state} onClose={close} />}
    </ConsultContext.Provider>
  );
}

function ConsultDialog({ onClose, type = 'consultation', productId, productName, interest, source, title, text }) {
  const [done, setDone] = useState(false);
  const isProduct = !!productId;
  return (
    <Dialog onClose={onClose} labelledBy="consult-title">
      {!done && (
        <div className="mb-6 pr-8">
          <h2 id="consult-title" className="text-2xl font-semibold tracking-[-0.02em] text-rv-ink">{title || (isProduct ? `Request a ${productName} demo` : 'Book a consultation')}</h2>
          <p className="mt-1.5 text-[15px] text-rv-slate">{text || (isProduct ? 'We’ll show you the parts that matter to your business, on a call or video meeting.' : 'Tell us what you need. We’ll call you to understand your business and suggest the right software or service.')}</p>
        </div>
      )}
      <LeadForm
        source={source || (isProduct ? 'product-demo' : 'consultation-modal')} type={isProduct ? 'product' : type} productId={productId} interest={interest}
        fields={{ company: 'optional', email: 'optional', interest: isProduct ? 'hidden' : 'optional', message: 'optional' }}
        messageLabel="Anything we should know?" messagePlaceholder="Your type of business, number of users or branches, the software you use today"
        submitLabel={isProduct ? 'Request a demo' : 'Book a consultation'} onDone={() => setDone(true)}
      />
    </Dialog>
  );
}
