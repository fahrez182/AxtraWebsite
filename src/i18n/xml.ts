import fs from 'node:fs';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import {
  LANGS,
  type Lang,
  type LicenseComponentRow,
  type LocaleBundle,
  type LocaleData,
  type PillarItem,
  type RoadItem,
  type SectionId,
  type SpecCase,
  type SpecItem,
  type TimeKey,
} from './types';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: false,
  parseTagValue: false,
  isArray: (tagName) =>
    ['item', 'pillar', 'state', 'case', 'row', 'section'].includes(tagName),
});

function str(val: unknown): string {
  if (val == null) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object' && '#text' in (val as Record<string, unknown>)) {
    return String((val as Record<string, unknown>)['#text'] ?? '');
  }
  return '';
}

function asArray<T>(val: unknown): T[] {
  if (Array.isArray(val)) return val as T[];
  if (val == null) return [];
  return [val as T];
}

function parseSpecs(raw: unknown): SpecItem[] {
  const container = raw as { spec?: unknown };
  return asArray<Record<string, unknown>>(container?.spec).map((s) => ({
    icon: str(s['@_icon']),
    tag: str(s['@_tag']),
    kind: (str(s['@_kind']) as SpecItem['kind']) || '',
    name: str(s.name),
    body: str(s.body),
  }));
}

function parseItems(raw: unknown): string[] {
  const container = raw as { item?: unknown };
  return asArray<unknown>(container?.item).map((item) => str(item));
}

function parseLicenseRows(raw: unknown): LicenseComponentRow[] {
  const container = raw as { row?: unknown };
  return asArray<Record<string, unknown>>(container?.row).map((r) => ({
    name: str(r.name),
    version: str(r.version),
    license: str(r.license),
    author: str(r.author),
    purpose: str(r.purpose),
    url: str(r.url),
  }));
}

function parseLocaleFile(lang: Lang): LocaleData {
  const filePath = path.join(process.cwd(), 'src', 'i18n', 'locales', `${lang}.xml`);
  const xmlText = fs.readFileSync(filePath, 'utf-8');
  const parsed = parser.parse(xmlText);
  const root = parsed.locale;

  const timesRaw = asArray<Record<string, unknown>>(root.common.times.item);
  const times = {} as Record<TimeKey, string>;
  for (const item of timesRaw) {
    times[str(item['@_key']) as TimeKey] = str(item);
  }

  const nav = asArray<Record<string, unknown>>(root.common.nav.item).map((item) => ({
    id: str(item['@_id']) as SectionId,
    label: str(item),
  }));

  const pillars: PillarItem[] = asArray<Record<string, unknown>>(root.pillars.pillar).map((p) => ({
    id: str(p['@_id']) as SectionId,
    k: str(p.k),
    h: str(p.h),
    fig: str(p.fig),
    p: str(p.p),
    proof: str(p.proof),
  }));

  const road: RoadItem[] = asArray<Record<string, unknown>>(root.lab.road.item).map((item) => ({
    state: (str(item['@_state']) as RoadItem['state']) || '',
    icon: str(item['@_icon']),
    name: str(item.name),
    body: str(item.body),
    when: str(item.when),
  }));

  const pathStates = asArray<Record<string, unknown>>(root.demo.path.state).map((s) => ({
    accent: str(s.accent),
    rest: str(s.rest),
    label: str(s.label),
  }));

  const specCases: SpecCase[] = asArray<Record<string, unknown>>(root.demo.spec.cases.case).map(
    (c) => ({
      short: str(c['@_short']),
      fmt: str(c.fmt),
      verdict: str(c.verdict),
      plate: str(c.plate),
      reason: str(c.reason),
    })
  );

  const sentOutRows = asArray<Record<string, unknown>>(root.privacy.sentOut.rows.row).map((r) => ({
    service: str(r.service),
    serviceNote: str(r.serviceNote),
    data: str(r.data),
    when: str(r.when),
  }));

  const permissionRows = asArray<Record<string, unknown>>(root.privacy.permissions.rows.row).map(
    (r) => ({
      name: str(r.name),
      purpose: str(r.purpose),
    })
  );

  const privacySections = asArray<Record<string, unknown>>(root.privacy.sections.section).map(
    (s) => ({
      heading: str(s.heading),
      body: str(s.body),
    })
  );

  return {
    lang,
    meta: {
      title: str(root.meta.title),
      desc: str(root.meta.desc),
      og: str(root.meta.og),
      privacyTitle: str(root.meta.privacyTitle),
      privacyDesc: str(root.meta.privacyDesc),
      termsTitle: str(root.meta.termsTitle),
      termsDesc: str(root.meta.termsDesc),
      contactTitle: str(root.meta.contactTitle),
      contactDesc: str(root.meta.contactDesc),
      licensesTitle: str(root.meta.licensesTitle),
      licensesDesc: str(root.meta.licensesDesc),
      developersTitle: str(root.meta.developersTitle),
      developersDesc: str(root.meta.developersDesc),
      pluginsTitle: str(root.meta.pluginsTitle),
      pluginsDesc: str(root.meta.pluginsDesc),
      notFoundTitle: str(root.meta.notFoundTitle),
      notFoundDesc: str(root.meta.notFoundDesc),
    },
    common: {
      soon: str(root.common.soon),
      heroLine1: str(root.common.heroLine1),
      heroLine2: str(root.common.heroLine2),
      body: str(root.common.body),
      timesLabel: str(root.common.timesLabel),
      times,
      timesHint: str(root.common.timesHint),
      gist: str(root.common.gist),
      chapNav: str(root.common.chapNav),
      nav,
      privacy: str(root.common.privacy),
      terms: str(root.common.terms),
      contact: str(root.common.contact),
      licenses: str(root.common.licenses),
      developers: str(root.common.developers),
      dev: str(root.common.dev),
      plugins: str(root.common.plugins),
      footerNote: str(root.common.footerNote),
      footerExplore: str(root.common.footerExplore),
      footerLegal: str(root.common.footerLegal),
      backHome: str(root.common.backHome),
      webBy: str(root.common.webBy),
      langLabel: str(root.common.langLabel),
      lyricsCreditName: str(root.common.lyricsCreditName),
      lyricsCreditRest: str(root.common.lyricsCreditRest),
    },
    release: {
      kicker: str(root.release.kicker),
      heading: str(root.release.heading),
      downloadApk: str(root.release.downloadApk),
      playStore: str(root.release.playStore),
      viewReleases: str(root.release.viewReleases),
      allReleases: str(root.release.allReleases),
      followReleases: str(root.release.followReleases),
      prereleaseBadge: str(root.release.prereleaseBadge),
      latestBadge: str(root.release.latestBadge),
      publishedPrefix: str(root.release.publishedPrefix),
      packagesLabel: str(root.release.packagesLabel),
      notesLabel: str(root.release.notesLabel),
      noReleaseTitle: str(root.release.noReleaseTitle),
      noReleaseBody: str(root.release.noReleaseBody),
      downloadsUnit: str(root.release.downloadsUnit),
      interactiveHint: str(root.release.interactiveHint),
      otherVersions: str(root.release.otherVersions),
      previousVersions: str(root.release.previousVersions),
      noOlderVersions: str(root.release.noOlderVersions),
      viewOnGithub: str(root.release.viewOnGithub),
      officialBadge: str(root.release.officialBadge),
      comingSoonBadge: str(root.release.comingSoonBadge),
    },
    pillars,
    path: {
      k: str(root.path.k),
      h: str(root.path.h),
      p: str(root.path.p),
      lead: {
        h: str(root.path.lead.h),
        p: str(root.path.lead.p),
        measured: str(root.path.lead.measured),
        read: str(root.path.lead.read),
        now: str(root.path.lead.now),
        nodes: parseItems(root.path.lead.nodes),
        modes: parseItems(root.path.lead.modes),
      },
      specs: parseSpecs(root.path.specs),
    },
    proof: {
      k: str(root.proof.k),
      h: str(root.proof.h),
      p: str(root.proof.p),
      steps: parseItems(root.proof.steps),
      bits: str(root.proof.bits),
      specs: parseSpecs(root.proof.specs),
    },
    dsp: {
      k: str(root.dsp.k),
      h: str(root.dsp.h),
      p: str(root.dsp.p),
      lead: {
        h: str(root.dsp.lead.h),
        p: str(root.dsp.lead.p),
        center: str(root.dsp.lead.center),
        crossfeed: str(root.dsp.lead.crossfeed),
        levels: parseItems(root.dsp.lead.levels),
        legendOriginal: str(root.dsp.lead.legendOriginal),
        legendHeard: str(root.dsp.lead.legendHeard),
      },
      specs: parseSpecs(root.dsp.specs),
    },
    more: {
      k: str(root.more.k),
      h: str(root.more.h),
      p: str(root.more.p),
      lyrics: { h: str(root.more.lyrics.h), items: parseItems(root.more.lyrics.items) },
      library: { h: str(root.more.library.h), items: parseItems(root.more.library.items) },
      sky: { h: str(root.more.sky.h), items: parseItems(root.more.sky.items) },
    },
    lab: {
      k: str(root.lab.k),
      h: str(root.lab.h),
      p: str(root.lab.p),
      road,
    },
    demo: {
      path: pathStates,
      queueWaitTitle: str(root.demo.queueWaitTitle),
      queueWaitSub: str(root.demo.queueWaitSub),
      checking: str(root.demo.checking),
      moods: parseItems(root.demo.moods),
      spec: {
        working: parseItems(root.demo.spec.working),
        decimal: str(root.demo.spec.decimal),
        wall: str(root.demo.spec.wall),
        fade: str(root.demo.spec.fade),
        cases: specCases,
      },
      stage: {
        below: str(root.demo.stage.below),
        notes: parseItems(root.demo.stage.notes),
      },
      phone: {
        title: str(root.demo.phone.title),
        artist: str(root.demo.phone.artist),
        lines: parseItems(root.demo.phone.lines),
      },
    },
    privacy: {
      title: str(root.privacy.title),
      updated: str(root.privacy.updated),
      intro: str(root.privacy.intro),
      onDevice: {
        heading: str(root.privacy.onDevice.heading),
        p1: str(root.privacy.onDevice.p1),
        p2: str(root.privacy.onDevice.p2),
      },
      sentOut: {
        heading: str(root.privacy.sentOut.heading),
        colService: str(root.privacy.sentOut.colService),
        colData: str(root.privacy.sentOut.colData),
        colWhen: str(root.privacy.sentOut.colWhen),
        rows: sentOutRows,
        googleNoteBefore: str(root.privacy.sentOut.googleNoteBefore),
        googleLinkText: str(root.privacy.sentOut.googleLinkText),
        googleNoteAfter: str(root.privacy.sentOut.googleNoteAfter),
      },
      permissions: {
        heading: str(root.privacy.permissions.heading),
        colPermission: str(root.privacy.permissions.colPermission),
        colPurpose: str(root.privacy.permissions.colPurpose),
        rows: permissionRows,
      },
      sections: privacySections,
    },
    terms: {
      title: str(root.terms.title),
      updated: str(root.terms.updated),
      intro: str(root.terms.intro),
      sections: asArray<Record<string, unknown>>(root.terms.sections.section).map((s) => ({
        heading: str(s.heading),
        body: str(s.body),
      })),
    },
    contact: {
      title: str(root.contact.title),
      intro: str(root.contact.intro),
      topicLabel: str(root.contact.topicLabel),
      topics: asArray<Record<string, unknown>>(root.contact.topics.item).map((i) => ({
        key: str(i['@_key']),
        label: str(i),
      })),
      emailLabel: str(root.contact.emailLabel),
      emailHint: str(root.contact.emailHint),
      messageLabel: str(root.contact.messageLabel),
      messageHint: str(root.contact.messageHint),
      send: str(root.contact.send),
      sending: str(root.contact.sending),
      sent: str(root.contact.sent),
      failed: str(root.contact.failed),
      invalid: str(root.contact.invalid),
    },
    licenses: {
      title: str(root.licenses.title),
      updated: str(root.licenses.updated),
      intro: str(root.licenses.intro),
      colComponent: str(root.licenses.colComponent),
      colLicense: str(root.licenses.colLicense),
      colPurpose: str(root.licenses.colPurpose),
      runtime: {
        heading: str(root.licenses.runtime.heading),
        rows: parseLicenseRows(root.licenses.runtime.rows),
      },
      tooling: {
        heading: str(root.licenses.tooling.heading),
        rows: parseLicenseRows(root.licenses.tooling.rows),
      },
      assets: {
        heading: str(root.licenses.assets.heading),
        rows: parseLicenseRows(root.licenses.assets.rows),
      },
      textsHeading: str(root.licenses.textsHeading),
      textsNote: str(root.licenses.textsNote),
      rawOflLink: str(root.licenses.rawOflLink),
    },
    developers: {
      title: str(root.developers.title),
      updated: str(root.developers.updated),
      intro: parseItems(root.developers.intro),
      howHeading: str(root.developers.howHeading),
      how: parseItems(root.developers.how),
      abilitiesHeading: str(root.developers.abilitiesHeading),
      colCan: str(root.developers.colCan),
      colCannot: str(root.developers.colCannot),
      abilities: asArray<Record<string, unknown>>(root.developers.abilities.row).map((r) => ({
        can: str(r.can),
        cannot: str(r.cannot),
      })),
      abilitiesNote: str(root.developers.abilitiesNote),
      startHeading: str(root.developers.startHeading),
      startDeps: str(root.developers.startDeps),
      startSource: str(root.developers.startSource),
      startManifest: str(root.developers.startManifest),
      startTry: str(root.developers.startTry),
      versionsHeading: str(root.developers.versionsHeading),
      versions: parseItems(root.developers.versions),
      limitsHeading: str(root.developers.limitsHeading),
      limits: asArray<Record<string, unknown>>(root.developers.limits.row).map((r) => ({
        what: str(r.what),
        limit: str(r.limit),
      })),
      licenseHeading: str(root.developers.licenseHeading),
      licenseBody: str(root.developers.licenseBody),
      moreHeading: str(root.developers.moreHeading),
      moreBody: str(root.developers.moreBody),
      docGuide: str(root.developers.docGuide),
      docReference: str(root.developers.docReference),
      docTroubleshooting: str(root.developers.docTroubleshooting),
    },
    plugins: {
      kicker: str(root.plugins.kicker),
      title: str(root.plugins.title),
      subtitle: str(root.plugins.subtitle),
      searchPlaceholder: str(root.plugins.searchPlaceholder),
      allCategories: str(root.plugins.allCategories),
      submitPlugin: str(root.plugins.submitPlugin),
      sdkGuide: str(root.plugins.sdkGuide),
      downloadApk: str(root.plugins.downloadApk),
      details: str(root.plugins.details),
      backToStore: str(root.plugins.backToStore),
      noPluginsTitle: str(root.plugins.noPluginsTitle),
      noPluginsBody: str(root.plugins.noPluginsBody),
      noSearchResults: str(root.plugins.noSearchResults),
      noReleaseYet: str(root.plugins.noReleaseYet),
      byAuthor: str(root.plugins.byAuthor),
      minAxtra: str(root.plugins.minAxtra),
      packageLabel: str(root.plugins.packageLabel),
      schemeLabel: str(root.plugins.schemeLabel),
      licenseLabel: str(root.plugins.licenseLabel),
      repoLabel: str(root.plugins.repoLabel),
      starsUnit: str(root.plugins.starsUnit),
      downloadsUnit: str(root.plugins.downloadsUnit),
      latestRelease: str(root.plugins.latestRelease),
      releaseNotes: str(root.plugins.releaseNotes),
      availableFiles: str(root.plugins.availableFiles),
      olderVersions: str(root.plugins.olderVersions),
      installHeading: str(root.plugins.installHeading),
      installSteps: parseItems(root.plugins.installSteps),
      syncedPrefix: str(root.plugins.syncedPrefix),
      sortLatest: str(root.plugins.sortLatest),
      sortPopular: str(root.plugins.sortPopular),
      sortName: str(root.plugins.sortName),
      clearFilters: str(root.plugins.clearFilters),
      aboutHeading: str(root.plugins.aboutHeading),
      verifiedBadge: str(root.plugins.verifiedBadge),
      verifiedPublisher: str(root.plugins.verifiedPublisher),
      sdkUnsupported: str(root.plugins.sdkUnsupported),
      sdkOutdated: str(root.plugins.sdkOutdated),
      sdkDeprecated: str(root.plugins.sdkDeprecated),
      sdkUnsupportedHint: str(root.plugins.sdkUnsupportedHint),
      sdkOutdatedHint: str(root.plugins.sdkOutdatedHint),
      sdkDeprecatedHint: str(root.plugins.sdkDeprecatedHint),
      prevPage: str(root.plugins.prevPage),
      nextPage: str(root.plugins.nextPage),
      pagePrefix: str(root.plugins.pagePrefix),
      ofConnector: str(root.plugins.ofConnector),
      loadingPlugins: str(root.plugins.loadingPlugins),
    },
    status: {
      notFoundKicker: str(root.status.notFoundKicker),
      notFoundTitle: str(root.status.notFoundTitle),
      notFoundBody: str(root.status.notFoundBody),
      pathLabel: str(root.status.pathLabel),
      quickLinksLabel: str(root.status.quickLinksLabel),
      errorKicker: str(root.status.errorKicker),
      errorTitle: str(root.status.errorTitle),
      errorBody: str(root.status.errorBody),
      tryAgain: str(root.status.tryAgain),
      reportIssue: str(root.status.reportIssue),
      digestLabel: str(root.status.digestLabel),
      loadingLabel: str(root.status.loadingLabel),
    },
  };
}

let cachedBundle: LocaleBundle | null = null;

export function getLocaleBundle(): LocaleBundle {
  if (process.env.NODE_ENV === 'production' && cachedBundle) {
    return cachedBundle;
  }
  const bundle = Object.fromEntries(LANGS.map((l) => [l, parseLocaleFile(l)])) as LocaleBundle;
  if (process.env.NODE_ENV === 'production') {
    cachedBundle = bundle;
  }
  return bundle;
}

export function getLocale(lang: Lang): LocaleData {
  return getLocaleBundle()[lang];
}

export function normalizeLang(value?: string | null): Lang {
  return value === 'en' ? 'en' : 'id';
}
