"use client";
/** Ad budget calculator: the visitor's own numbers in, an estimate out. */
import { useState } from 'react';

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const rupees = (n: number) => `₹${inr.format(n)}`;

const fields = [
    { key: 'budget', label: 'Monthly ad budget', min: 5000, max: 200000, step: 5000, show: rupees },
    { key: 'cpc', label: 'Cost per click', min: 2, max: 60, step: 1, show: rupees },
    { key: 'rate', label: 'Visitors who buy', min: 0.5, max: 10, step: 0.5, show: (n: number) => `${n}%` },
    { key: 'order', label: 'Average order value', min: 200, max: 20000, step: 100, show: rupees },
] as const;

type Values = Record<(typeof fields)[number]['key'], number>;

const BudgetCalculator = () => {
    const [v, setV] = useState<Values>({ budget: 30000, cpc: 12, rate: 2, order: 1500 });

    const visitors = Math.round(v.budget / v.cpc);
    const customersAt = (rate: number) => Math.round((visitors * rate) / 100);
    const customers = customersAt(v.rate);
    const sales = customers * v.order;
    const extra = customersAt(v.rate + 1) - customers;

    return (
        <div className="mk-calc tp_fade_anim">
            <div className="mk-calc-inputs">
                {fields.map((f) => (
                    <label key={f.key}>
                        <span>{f.label}<output>{f.show(v[f.key])}</output></span>
                        <input
                            type="range"
                            min={f.min}
                            max={f.max}
                            step={f.step}
                            value={v[f.key]}
                            aria-valuetext={f.show(v[f.key])}
                            style={{ '--fill': `${((v[f.key] - f.min) / (f.max - f.min)) * 100}%` } as React.CSSProperties}
                            onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })}
                        />
                    </label>
                ))}
            </div>
            <div className="mk-calc-result">
                <span>Estimated monthly sales</span>
                <strong>{rupees(sales)}</strong>
                <dl>
                    <div><dt>Visitors</dt><dd>{inr.format(visitors)}</dd></div>
                    <div><dt>Customers</dt><dd>{inr.format(customers)}</dd></div>
                    <div><dt>Sales per ₹1 spent</dt><dd>₹{(sales / v.budget).toFixed(1)}</dd></div>
                </dl>
                <p>
                    If just 1% more of your visitors buy, that is <b>{inr.format(extra)} more customers</b> on the same budget.
                </p>
                <small>An estimate from the numbers you set, not a promise of results.</small>
            </div>
        </div>
    );
};

export default BudgetCalculator;
