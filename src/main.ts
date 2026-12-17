import { PRODUCTS, type Product } from './catalog';
import {
  calculateQuote,
  DISCOUNT_RATE_PERCENT,
  DISCOUNT_THRESHOLD,
  type QuoteTotals,
} from './pricing';
import { loadQuotes, saveQuote } from './storage';
import type { QuoteLineSnapshot, SavedQuote } from './quote-types';
import { parseQuantity } from './validation';
import './styles.css';

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required UI element is missing: ${selector}`);
  return element;
}

const app = requireElement<HTMLDivElement>('#app');

app.innerHTML = `
  <div class="page-shell">
    <header class="page-header">
      <p class="eyebrow">Sales tools</p>
      <h1>Tiny quote calculator</h1>
      <p class="intro">Choose products and quantities to build a quote. Lines of ${DISCOUNT_THRESHOLD} or more receive a ${DISCOUNT_RATE_PERCENT}% volume discount.</p>
    </header>

    <section class="card" aria-labelledby="new-quote-heading">
      <div class="section-heading">
        <div>
          <p class="eyebrow">New quote</p>
          <h2 id="new-quote-heading">Products</h2>
        </div>
        <p class="hint">Prices are in USD.</p>
      </div>
      <form id="quote-form">
        <div id="form-message" class="form-message" role="status" aria-live="polite"></div>
        <div class="table-wrap">
          <table class="product-table">
            <caption class="visually-hidden">Select product quantities</caption>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Unit price</th>
                <th scope="col">Quantity</th>
              </tr>
            </thead>
            <tbody>${PRODUCTS.map(productRow).join('')}</tbody>
          </table>
        </div>
        <div class="form-actions">
          <button id="save-quote" class="button button-primary" type="submit" disabled>Save quote</button>
        </div>
      </form>
    </section>

    <section class="card" aria-labelledby="current-quote-heading">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Live calculation</p>
          <h2 id="current-quote-heading">Current quote</h2>
        </div>
      </div>
      <div id="current-quote"></div>
    </section>

    <section class="card" aria-labelledby="saved-quotes-heading">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Local history</p>
          <h2 id="saved-quotes-heading">Saved quotes</h2>
        </div>
        <p class="hint">Stored only in this browser.</p>
      </div>
      <div id="saved-quotes"></div>
      <div id="saved-quote-detail" class="saved-detail" hidden></div>
    </section>
  </div>
`;

const form = requireElement<HTMLFormElement>('#quote-form');
const formMessage = requireElement<HTMLDivElement>('#form-message');
const currentQuoteElement = requireElement<HTMLDivElement>('#current-quote');
const savedQuotesElement = requireElement<HTMLDivElement>('#saved-quotes');
const savedQuoteDetailElement = requireElement<HTMLDivElement>('#saved-quote-detail');
const saveButton = requireElement<HTMLButtonElement>('#save-quote');

let currentQuote: { lineItems: QuoteLineSnapshot[]; totals: QuoteTotals } | null = null;
let savedQuotes = loadQuotes();

function formatCents(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character];
  });
}

function productRow(product: Product): string {
  return `
    <tr>
      <th scope="row">${product.name}</th>
      <td>${formatCents(product.unitPriceCents)}</td>
      <td>
        <label class="visually-hidden" for="quantity-${product.id}">Quantity for ${product.name}</label>
        <input id="quantity-${product.id}" data-product-id="${product.id}" type="number" min="0" step="1" inputmode="numeric" autocomplete="off" aria-describedby="form-message" />
      </td>
    </tr>
  `;
}

function lineRows(lines: QuoteLineSnapshot[]): string {
  if (lines.length === 0) {
    return '<tr><td class="empty-state" colspan="5">No products selected yet.</td></tr>';
  }

  return lines.map((line) => `
    <tr>
      <th scope="row">${escapeHtml(line.productName)}</th>
      <td>${line.quantity}</td>
      <td>${formatCents(line.unitPriceCents)}</td>
      <td>${line.discountApplied ? `${DISCOUNT_RATE_PERCENT}% (${formatCents(line.discountCents)})` : '—'}</td>
      <td>${formatCents(line.totalCents)}</td>
    </tr>
  `).join('');
}

function quoteTable(lines: QuoteLineSnapshot[]): string {
  return `
    <div class="table-wrap">
      <table class="quote-table">
        <caption class="visually-hidden">Quote line items</caption>
        <thead>
          <tr><th scope="col">Product</th><th scope="col">Quantity</th><th scope="col">Unit price</th><th scope="col">Discount</th><th scope="col">Line total</th></tr>
        </thead>
        <tbody>${lineRows(lines)}</tbody>
      </table>
    </div>
  `;
}

function quoteTotals(totals: QuoteTotals): string {
  const discount = totals.discountCents === 0 ? formatCents(0) : `-${formatCents(totals.discountCents)}`;
  return `
    <dl class="totals">
      <div><dt>Subtotal</dt><dd>${formatCents(totals.subtotalCents)}</dd></div>
      <div><dt>Total discount</dt><dd>${discount}</dd></div>
      <div class="grand-total"><dt>Grand total</dt><dd>${formatCents(totals.totalCents)}</dd></div>
    </dl>
  `;
}

function renderCurrentQuote(): void {
  if (!currentQuote) {
    currentQuoteElement.innerHTML = '<p class="empty-state">Enter valid quantities to see the quote total.</p>';
    saveButton.disabled = true;
    return;
  }

  currentQuoteElement.innerHTML = `${quoteTable(currentQuote.lineItems)}${quoteTotals(currentQuote.totals)}`;
  saveButton.disabled = currentQuote.lineItems.length === 0;
}

function updateQuote(): void {
  const lineInputs: { productId: string; productName: string; unitPriceCents: number; quantity: number }[] = [];
  let hasInvalidInput = false;

  document.querySelectorAll<HTMLInputElement>('input[data-product-id]').forEach((input) => {
    const product = PRODUCTS.find((item) => item.id === input.dataset.productId);
    if (!product) return;

    const result = parseQuantity(input.value);
    input.setCustomValidity(result.error ?? '');
    input.toggleAttribute('aria-invalid', !result.valid);

    if (!result.valid || result.value === null) {
      hasInvalidInput = true;
      return;
    }

    if (result.value > 0) {
      lineInputs.push({
        productId: product.id,
        productName: product.name,
        unitPriceCents: product.unitPriceCents,
        quantity: result.value,
      });
    }
  });

  if (hasInvalidInput) {
    currentQuote = null;
    formMessage.textContent = 'Fix the highlighted quantities before saving.';
    formMessage.className = 'form-message error-message';
    renderCurrentQuote();
    return;
  }

  const calculated = calculateQuote(lineInputs);
  currentQuote = {
    lineItems: calculated.lines.map((line, index) => ({ ...lineInputs[index], ...line })),
    totals: {
      subtotalCents: calculated.subtotalCents,
      discountCents: calculated.discountCents,
      totalCents: calculated.totalCents,
    },
  };
  formMessage.textContent = lineInputs.length === 0 ? 'Blank quantities are treated as zero.' : '';
  formMessage.className = 'form-message';
  renderCurrentQuote();
}

function displayTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? timestamp : date.toLocaleString();
}

function renderSavedQuotes(): void {
  if (savedQuotes.length === 0) {
    savedQuotesElement.innerHTML = '<p class="empty-state">No saved quotes yet.</p>';
    return;
  }

  savedQuotesElement.innerHTML = `
    <ul class="saved-list">
      ${savedQuotes.map((quote, index) => `
        <li>
          <div><strong>Quote ${index + 1}</strong><span>${escapeHtml(displayTimestamp(quote.timestamp))} · ${formatCents(quote.totals.totalCents)}</span></div>
          <button class="button button-secondary" type="button" data-quote-id="${escapeHtml(quote.id)}">View</button>
        </li>
      `).join('')}
    </ul>
  `;
}

function renderSavedQuoteDetail(quote: SavedQuote): void {
  savedQuoteDetailElement.hidden = false;
  savedQuoteDetailElement.innerHTML = `
    <div class="detail-heading">
      <div><p class="eyebrow">Saved quote</p><h3>Quote from ${escapeHtml(displayTimestamp(quote.timestamp))}</h3></div>
      <button id="close-detail" class="button button-secondary" type="button">Close</button>
    </div>
    ${quoteTable(quote.lineItems)}
    ${quoteTotals(quote.totals)}
  `;
  savedQuoteDetailElement.querySelector<HTMLButtonElement>('#close-detail')?.addEventListener('click', () => {
    savedQuoteDetailElement.hidden = true;
    savedQuoteDetailElement.innerHTML = '';
  });
}

form.addEventListener('input', updateQuote);
form.addEventListener('change', updateQuote);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!currentQuote || currentQuote.lineItems.length === 0) {
    formMessage.textContent = 'Add at least one product before saving.';
    formMessage.className = 'form-message error-message';
    return;
  }

  const quote: SavedQuote = {
    id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    timestamp: new Date().toISOString(),
    lineItems: currentQuote.lineItems,
    totals: currentQuote.totals,
  };

  if (!saveQuote(quote)) {
    formMessage.textContent = 'This browser could not save the quote.';
    formMessage.className = 'form-message error-message';
    return;
  }

  savedQuotes = [quote, ...savedQuotes];
  renderSavedQuotes();
  formMessage.textContent = 'Quote saved.';
  formMessage.className = 'form-message success-message';
});

savedQuotesElement.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const quote = savedQuotes.find((item) => item.id === target.dataset.quoteId);
  if (quote) renderSavedQuoteDetail(quote);
});

updateQuote();
renderSavedQuotes();
window.addEventListener('pageshow', updateQuote);
requestAnimationFrame(updateQuote);
