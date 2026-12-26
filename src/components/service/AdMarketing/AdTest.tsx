"use client";
/**
 * A small ad test the visitor can run: back one of four ads, then watch the
 * budget move from week to week. The figures are examples and say so.
 */
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { samples } from './samples';

const photo = samples[0]!.photo;
const ads = [
    { name: 'A', line: 'Clay cups, ₹120 each', at: '66% 22%', zoom: 1.9, taps: 1.1 },
    { name: 'B', line: 'Made by hand, made to last', at: '55% 55%', zoom: 1, taps: 2.4 },
    { name: 'C', line: 'Tea tastes better in clay', at: '87% 45%', zoom: 2.7, taps: 3.8 },
    { name: 'D', line: 'Festive sale now on', at: '22% 70%', zoom: 1.9, taps: 0.7 },
];
const BUDGET = 20000;
const WINNER = 2;
const weeks = [
    { split: [25, 25, 25, 25], text: 'Every ad starts with the same money, so the test is fair.' },
    { split: [20, 30, 40, 10], text: 'People tap C most often. D gets the fewest taps, so it gets less.' },
    { split: [0, 35, 65, 0], text: 'A and D are stopped. Their money goes to the two that work.' },
    { split: [0, 20, 80, 0], text: 'C leads. B keeps running beside it, and a new ad is ready to challenge them.' },
];
const inr = new Intl.NumberFormat('en-IN');

const AdTest = () => {
    const [week, setWeek] = useState(0);
    const [pick, setPick] = useState<number | null>(null);
    const [running, setRunning] = useState(false);

    useEffect(() => {
        if (!running) return;
        if (week === weeks.length - 1) {
            const stop = setTimeout(() => setRunning(false));
            return () => clearTimeout(stop);
        }
        const timer = setTimeout(() => setWeek(week + 1), 1900);
        return () => clearTimeout(timer);
    }, [running, week]);

    const back = (i: number) => {
        setPick(i);
        setWeek(0);
        setRunning(true);
    };
    const now = weeks[week]!;
    const over = pick !== null && week === weeks.length - 1;
    const said = over
        ? pick === WINNER ? 'You backed the winner. ' : `You backed ${ads[pick]!.name}. ${ads[WINNER]!.name} won this one, which is why we test. `
        : '';

    return (
        <div className="am-test tp_fade_anim">
            <div className="am-test-row">
                {ads.map((ad, i) => {
                    const share = now.split[i]!;
                    return (
                        <button
                            key={ad.name}
                            type="button"
                            className={`am-test-ad${share ? '' : ' is-stopped'}${pick === i ? ' is-pick' : ''}`}
                            style={{ '--share': share } as React.CSSProperties}
                            aria-pressed={pick === i}
                            onClick={() => back(i)}
                        >
                            <span className="am-test-photo">
                                <Image src={photo} alt="" fill sizes="(max-width: 767px) 90vw, 900px" style={{ objectPosition: ad.at, scale: ad.zoom, transformOrigin: ad.at }} />
                                <span className="am-test-name">{ad.name}</span>
                                {pick === i && <span className="am-test-pick">Your pick</span>}
                            </span>
                            <span className="am-test-info">
                                <strong>{ad.line}</strong>
                                <span>{share ? `₹${inr.format((BUDGET * share) / 100)} this week` : 'Stopped'}</span>
                                <span>{week ? `${ad.taps} taps per 100 views` : 'No results yet'}</span>
                            </span>
                        </button>
                    );
                })}
            </div>
            <div className="am-test-foot">
                <div role="group" aria-label="Week of the test">
                    {weeks.map((w, i) => (
                        <button key={w.text} type="button" aria-pressed={i === week} onClick={() => { setRunning(false); setWeek(i); }}>Week {i + 1}</button>
                    ))}
                </div>
                <p role="status">{pick === null && week === 0 ? 'Tap the ad you think will win.' : <><b>{said}</b>{now.text}</>}</p>
                <small>Example figures, to show how a test works.</small>
            </div>
        </div>
    );
};

export default AdTest;
