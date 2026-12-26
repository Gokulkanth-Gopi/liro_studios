"use client";
/**
 * Ad budget calculator drawn as a funnel. Each stage sits above the slider
 * that controls it: budget, cost per click, buying rate, order value.
 */
import { useState } from 'react';

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const ratio = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });
const rupees = (n: number) => `₹${inr.format(n)}`;

const fields = [
    { key: 'budget', stage: 'You spend', label: 'Monthly ad budget', min: 5000, max: 200000, step: 5000, show: rupees },
    { key: 'cpc', stage: 'Visitors', label: 'Cost per click', min: 2, max: 60, step: 1, show: rupees },
    { key: 'rate', stage: 'Customers', label: 'Visitors who buy', min: 0.5, max: 10, step: 0.5, show: (n: number) => `${n}%` },
    { key: 'order', stage: 'Sales', label: 'Average order value', min: 200, max: 20000, step: 100, show: rupees },
] as const;

type Values = Record<(typeof fields)[number]['key'], number>;

/** A band through the middle of four columns, as thick as each stage's share */
const funnelPath = (shares: number[]) => {
    const half = shares.map((s) => 8 + 132 * Math.min(1, Math.max(0, s)));
    const x = [0, 125, 375, 625, 875, 1000];
    const h = [half[0]!, ...half, half[3]!];
    const edge = (sign: number, order: number[]) => order.slice(1).map((i, n) => {
        const from = order[n]!;
        const mid = (x[from]! + x[i]!) / 2;
        return `C${mid} ${150 + sign * h[from]!} ${mid} ${150 + sign * h[i]!} ${x[i]} ${150 + sign * h[i]!}`;
    }).join('');
    return `M0 ${150 - h[0]!}${edge(-1, [0, 1, 2, 3, 4, 5])}V${150 + h[5]!}${edge(1, [5, 4, 3, 2, 1, 0])}Z`;
};

const BudgetCalculator = () => {
    const [v, setV] = useState<Values>({ budget: 30000, cpc: 12, rate: 2, order: 1500 });

    const visitors = Math.round(v.budget / v.cpc);
    const customersAt = (rate: number) => Math.round((visitors * rate) / 100);
    const customers = customersAt(v.rate);
    const sales = customers * v.order;
    const extra = customersAt(v.rate + 1) - customers;

    const values = [rupees(v.budget), inr.format(visitors), inr.format(customers), rupees(sales)];
    // Rupees share one scale so spend and sales can be compared; people share another
    const money = Math.max(v.budget, sales, 1);
    const shares = [Math.sqrt(v.budget / money), Math.sqrt(visitors / 20000), Math.sqrt(customers / 20000), Math.sqrt(sales / money)];

    return (
        <div className="mk-funnel tp_fade_anim">
            <div className="mk-funnel-stage">
                <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                        <linearGradient id="mk-funnel-fill" x1="0" x2="1">
                            <stop offset="0" stopColor="#3f5493" />
                            <stop offset=".5" stopColor="#4fb3c9" />
                            <stop offset="1" stopColor="#69c45b" />
                        </linearGradient>
                    </defs>
                    <path d={funnelPath(shares)} fill="url(#mk-funnel-fill)" />
                </svg>
                <div className="mk-funnel-cols">
                    {fields.map((f, i) => (
                        <div key={f.key}>
                            <div className="mk-funnel-value"><span>{f.stage}</span><strong>{values[i]}</strong></div>
                            <label>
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
                        </div>
                    ))}
                </div>
            </div>
            <div className="mk-funnel-foot">
                <p>Every ₹1 brings back <b>₹{ratio.format(sales / v.budget)}</b> in sales.</p>
                <p>If just 1% more visitors buy, that is <b>{inr.format(extra)} more customers</b> on the same budget.</p>
                <small>An estimate from the numbers you set, not a promise of results.</small>
            </div>
        </div>
    );
};

export default BudgetCalculator;
