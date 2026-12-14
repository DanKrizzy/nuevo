import { useEffect, useState } from 'react';
import { Calculator, TrendingUp } from 'lucide-react';
import { toolsApi } from '../../services/index.js';
import { getApiError } from '../../services/api.js';
import { formatNumber } from '../../lib/utils.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

const initialFor = (price) => ({
  price: Number(price) || 50000000,
  downPaymentPercent: 20,
  interestRate: 15,
  termYears: 15,
  monthlyRent: Math.round((Number(price) || 50000000) * 0.006),
  occupancyPercent: 90,
  monthlyExpenses: 50000,
  appreciationPercent: 6,
  rentGrowthPercent: 4,
  closingCosts: 0,
});

const money = (value) => `RWF ${formatNumber(value)}`;

export default function InvestmentCalculator({ price, compact = false }) {
  const { t } = useLanguage();
  const [form, setForm] = useState(() => initialFor(price));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (price) setForm(initialFor(price));
  }, [price]);

  const change = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await toolsApi.investment({
        ...form,
        price: Number(form.price),
        downPaymentPercent: Number(form.downPaymentPercent),
        interestRate: Number(form.interestRate),
        termYears: Number(form.termYears),
        monthlyRent: Number(form.monthlyRent),
        occupancyPercent: Number(form.occupancyPercent),
        monthlyExpenses: Number(form.monthlyExpenses),
        appreciationPercent: Number(form.appreciationPercent),
        rentGrowthPercent: Number(form.rentGrowthPercent),
        closingCosts: Number(form.closingCosts),
      });
      setResult(data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-forest-900/10 bg-white/70 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Calculator className="h-5 w-5 text-gold-dark" />
        <h3 className="font-display text-xl text-forest-950">{t('property.investment')}</h3>
      </div>
      <p className="mt-2 text-xs leading-6 text-charcoal/55">
        Test mortgage, rent and occupancy assumptions. Every output is an editable estimate.
      </p>

      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-charcoal/65">
          Property price (RWF)
          <input type="number" min="0" step="100000" value={form.price} onChange={change('price')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Down payment (%)
          <input type="number" min="0" max="100" value={form.downPaymentPercent} onChange={change('downPaymentPercent')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Interest rate (% / year)
          <input type="number" min="0" max="40" step="0.1" value={form.interestRate} onChange={change('interestRate')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Loan term (years)
          <input type="number" min="1" max="30" value={form.termYears} onChange={change('termYears')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Expected monthly rent (RWF)
          <input type="number" min="0" step="10000" value={form.monthlyRent} onChange={change('monthlyRent')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Occupancy (%)
          <input type="number" min="0" max="100" value={form.occupancyPercent} onChange={change('occupancyPercent')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Monthly expenses (RWF)
          <input type="number" min="0" step="10000" value={form.monthlyExpenses} onChange={change('monthlyExpenses')} className="field mt-1.5" />
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Closing costs (RWF)
          <input type="number" min="0" step="10000" value={form.closingCosts} onChange={change('closingCosts')} className="field mt-1.5" />
        </label>
        {!compact && (
          <>
            <label className="text-xs font-semibold text-charcoal/65">
              Annual appreciation (%)
              <input type="number" min="-20" max="30" step="0.5" value={form.appreciationPercent} onChange={change('appreciationPercent')} className="field mt-1.5" />
            </label>
            <label className="text-xs font-semibold text-charcoal/65">
              Annual rent growth (%)
              <input type="number" min="-20" max="30" step="0.5" value={form.rentGrowthPercent} onChange={change('rentGrowthPercent')} className="field mt-1.5" />
            </label>
          </>
        )}
        <button type="submit" disabled={loading} className="btn-primary sm:col-span-2">
          <TrendingUp className="h-4 w-4" />
          {loading ? 'Calculating…' : 'Calculate estimate'}
        </button>
      </form>

      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

      {result?.available && (
        <div className="mt-5 border-t border-forest-900/10 pt-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              ['Monthly mortgage', money(result.summary.estimatedMonthlyMortgage)],
              ['Monthly cash flow', money(result.summary.monthlyCashFlow)],
              ['Cash invested', money(result.summary.cashInvested)],
              ['Gross yield', `${result.summary.grossYield}%`],
              ['Cap rate', `${result.summary.capRate}%`],
              ['Cash-on-cash', `${result.summary.cashOnCash}%`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-sand/55 p-3">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-charcoal/45">{label}</p>
                <p className="mt-1 text-sm font-semibold text-forest-950">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 overflow-x-auto rounded-xl border border-forest-900/10">
            <table className="min-w-full text-left text-xs">
              <thead className="bg-forest-900/5 text-[0.6rem] uppercase tracking-[0.1em] text-charcoal/55">
                <tr>
                  <th className="px-3 py-2">Year</th>
                  <th className="px-3 py-2">Value</th>
                  <th className="px-3 py-2">Annual rent</th>
                  <th className="px-3 py-2">Cumulative cash flow</th>
                  <th className="px-3 py-2">Equity</th>
                </tr>
              </thead>
              <tbody>
                {result.projections.map((row) => (
                  <tr key={row.year} className="border-t border-forest-900/10 text-charcoal/70">
                    <td className="px-3 py-2 font-semibold">{row.year}</td>
                    <td className="px-3 py-2">{money(row.projectedValue)}</td>
                    <td className="px-3 py-2">{money(row.projectedAnnualRent)}</td>
                    <td className="px-3 py-2">{money(row.cumulativeCashFlow)}</td>
                    <td className="px-3 py-2">{money(row.estimatedEquity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[0.64rem] leading-5 text-charcoal/40">{result.disclaimer}</p>
        </div>
      )}
      {result && !result.available && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">{result.message}</p>
      )}
    </div>
  );
}
