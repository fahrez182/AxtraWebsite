'use client';

import React from 'react';
import type { GitHubReleaseInfo } from '@/lib/github-releases';
import { ChapterNav } from './ChapterNav';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';
import { PhoneMockup } from './PhoneMockup';
import { HeroReleaseBar, ReleaseSection } from './ReleaseSection';
import { Rising } from './Rising';
import { ScrollReveal } from './ScrollReveal';
import { SiteFooter, SiteNav } from './SiteChrome';
import { SkyCanvas } from './SkyCanvas';
import { TimePicker } from './TimePicker';
import { MoreDemos } from './demos/MoreDemos';
import { PathDemo } from './demos/PathDemo';
import { SpecDemo } from './demos/SpecDemo';
import { StageDemo } from './demos/StageDemo';

interface HomeViewProps {
  release: GitHubReleaseInfo;
  playstoreUrl?: string | null;
}

export function HomeView({ release, playstoreUrl }: HomeViewProps) {
  const { t } = useLanguage();
  const { path: P, proof: Q, dsp: D, more: M, lab } = t;

  return (
    <>
      <header className="hero">
        <SkyCanvas variant="hero" id="herosky" />
        <div className="w">
          <SiteNav />

          <div className="hero-grid">
            <div className="copy">
              <Rising
                text={
                  release.hasRelease && release.tagName
                    ? `${release.tagName} · Android`
                    : t.common.soon
                }
              />
              <h1>
                {t.common.heroLine1}
                <br />
                {t.common.heroLine2}
              </h1>
              <p>{t.common.body}</p>
              <HeroReleaseBar release={release} playstoreUrl={playstoreUrl} />
              <TimePicker />
            </div>
            <PhoneMockup />
          </div>
        </div>
      </header>

      <main className="w">
        <ScrollReveal />
        <section className="pillars" aria-label={t.common.gist} data-reveal="">
          {t.pillars.map((p) => (
            <a className="pillar" key={p.id} href={`#${p.id}`}>
              <span className="k">{p.k}</span>
              <b>{p.h}</b>
              <span className="fig">{p.fig}</span>
              <p>{p.p}</p>
              <em>{p.proof}</em>
            </a>
          ))}
        </section>

        <ChapterNav />

        <section className="chap primary" id="path" data-reveal="">
          <header className="chap-head">
            <div>
              <div className="k">{P.k}</div>
              <h2>{P.h}</h2>
            </div>
            <p>{P.p}</p>
          </header>
          <div className="lead-grid">
            <PathDemo />
            <ul className="specs">
              {P.specs.map((spec) => (
                <li key={spec.name}>
                  <Icon name={spec.icon} />
                  <div>
                    <b>{spec.name}</b>
                    <span>{spec.body}</span>
                  </div>
                  <em className={spec.kind ? `tag ${spec.kind}` : 'tag'}>{spec.tag}</em>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="chap primary" id="proof" data-reveal="">
          <header className="chap-head">
            <div>
              <div className="k">{Q.k}</div>
              <h2>{Q.h}</h2>
            </div>
            <p>{Q.p}</p>
          </header>
          <div className="lead-grid flip">
            <SpecDemo />
            <ul className="specs">
              {Q.specs.map((spec) => (
                <li key={spec.name}>
                  <Icon name={spec.icon} />
                  <div>
                    <b>{spec.name}</b>
                    <span>{spec.body}</span>
                  </div>
                  <em className={spec.kind ? `tag ${spec.kind}` : 'tag'}>{spec.tag}</em>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="chap primary" id="dsp" data-reveal="">
          <header className="chap-head">
            <div>
              <div className="k">{D.k}</div>
              <h2>{D.h}</h2>
            </div>
            <p>{D.p}</p>
          </header>
          <div className="lead-grid">
            <StageDemo />
            <ul className="specs">
              {D.specs.map((spec) => (
                <li key={spec.name}>
                  <Icon name={spec.icon} />
                  <div>
                    <b>{spec.name}</b>
                    <span>{spec.body}</span>
                  </div>
                  <em className={spec.kind ? `tag ${spec.kind}` : 'tag'}>{spec.tag}</em>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="chap more" id="more" data-reveal="">
          <header className="chap-head">
            <div>
              <div className="k">{M.k}</div>
              <h2>{M.h}</h2>
            </div>
            <p>{M.p}</p>
          </header>
          <MoreDemos />
        </section>

        <section className="chap lab" id="lab" data-reveal="">
          <header className="chap-head">
            <div>
              <div className="k">{lab.k}</div>
              <h2>{lab.h}</h2>
            </div>
            <p>{lab.p}</p>
          </header>
          <ol className="road">
            {lab.road.map((item) => (
              <li key={item.name} className={item.state || undefined}>
                <Icon name={item.icon} size={22} />
                <b>{item.name}</b>
                <span>{item.body}</span>
                <em>{item.when}</em>
              </li>
            ))}
          </ol>
        </section>

        <ReleaseSection release={release} playstoreUrl={playstoreUrl} />
      </main>

      <SiteFooter />
    </>
  );
}
